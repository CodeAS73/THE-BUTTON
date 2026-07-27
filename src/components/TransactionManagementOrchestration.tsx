/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  DbState, TmosTransaction, TmosPaymentTransaction, TmosSettlementTransaction,
  TmosRefundTransaction, TmosReconciliation, TmosRiskScore, TmosTransactionStatistics,
  TmosTransactionStatusHistory, AuditLog
} from '../types';
import { 
  Activity, ArrowRightLeft, ShieldAlert, BadgeCheck, FileClock, CheckCircle,
  AlertTriangle, RefreshCw, Layers, Plus, Search, Filter, Eye, ChevronRight,
  Database, UserCheck, ShieldCheck, Zap, TrendingUp, DollarSign, Ban, RefreshCcw,
  Check, FileSpreadsheet, Globe, Bell
} from 'lucide-react';

interface TmosComponentProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
  currentUser: any;
}

export default function TransactionManagementOrchestration({ dbState: rawDbState, setDbState, currentUser }: TmosComponentProps) {
  const dbState = useMemo(() => {
    return {
      ...rawDbState,
      tmos_transactions: rawDbState.tmos_transactions || [],
      tmos_transaction_types: rawDbState.tmos_transaction_types || [],
      tmos_transaction_status_history: rawDbState.tmos_transaction_status_history || [],
      tmos_payment_transactions: rawDbState.tmos_payment_transactions || [],
      tmos_payment_confirmations: rawDbState.tmos_payment_confirmations || [],
      tmos_payment_failures: rawDbState.tmos_payment_failures || [],
      tmos_settlement_batches: rawDbState.tmos_settlement_batches || [],
      tmos_settlement_transactions: rawDbState.tmos_settlement_transactions || [],
      tmos_settlement_exceptions: rawDbState.tmos_settlement_exceptions || [],
      tmos_refund_transactions: rawDbState.tmos_refund_transactions || [],
      tmos_reversal_transactions: rawDbState.tmos_reversal_transactions || [],
      tmos_chargeback_transactions: rawDbState.tmos_chargeback_transactions || [],
      tmos_reconciliations: rawDbState.tmos_reconciliations || [],
      tmos_risk_scores: rawDbState.tmos_risk_scores || [],
      tmos_statistics: rawDbState.tmos_statistics || []
    };
  }, [rawDbState]);

  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'registry' | 'payouts' | 'risk' | 'reconcile' | 'analytics'>('registry');

  // Search & Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedTx, setSelectedTx] = useState<TmosTransaction | null>(null);

  // Form State for creating a transaction
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTx, setNewTx] = useState({
    order_reference: 'ord-106',
    escrow_reference: 'escrow-90812',
    wallet_reference_source: 'SB-BUY-22091-KES',
    wallet_reference_dest: 'SB-MER-30041-KES',
    transaction_type: 'Escrow Funding',
    gross_amount: 12500,
    initiating_party_id: 'user-buyer',
    initiating_party_type: 'Buyer' as any,
    counterparty_id: 'merchant-joe-company',
    counterparty_type: 'Merchant' as any,
  });

  // Reconcile simulation states
  const [reconcileFilter, setReconcileFilter] = useState<string>('all');
  const [reconProgress, setReconProgress] = useState<string | null>(null);

  // Success message alert banners
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const triggerToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // ----------------------------------------------------
  // BUSINESS LOGIC: UTILITIES & WORKFLOW SIMULATIONS
  // ----------------------------------------------------

  // 1. CREATE MASTER TRANSACTION (with Idempotency + Risk Auto-Score)
  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();

    // Idempotency check: Ensure unique transaction number
    const txNumber = `TXN-2026-${String(dbState.tmos_transactions.length + 1).padStart(4, '0')}`;
    
    // Check if duplicate transaction number exists (Idempotency Check)
    if (dbState.tmos_transactions.some(t => t.transaction_number === txNumber)) {
      triggerToast('Idempotency violation: Transaction already processed.', 'error');
      return;
    }

    const calculatedFees = parseFloat((newTx.gross_amount * 0.025).toFixed(2)); // Platform service standard 2.5% fee
    const calculatedNet = parseFloat((newTx.gross_amount - calculatedFees).toFixed(2));

    const newTxRecord: TmosTransaction = {
      id: `tx-${Date.now()}`,
      transaction_number: txNumber,
      order_reference: newTx.order_reference || null,
      escrow_reference: newTx.escrow_reference || null,
      wallet_reference_source: newTx.wallet_reference_source || null,
      wallet_reference_dest: newTx.wallet_reference_dest || null,
      payment_reference: `MPESA-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      psp_reference: `PSP-MPESA-${Math.floor(100000 + Math.random() * 900000)}`,
      transaction_type: newTx.transaction_type,
      transaction_status: 'Created',
      initiating_party_id: newTx.initiating_party_id,
      initiating_party_type: newTx.initiating_party_type,
      counterparty_id: newTx.counterparty_id,
      counterparty_type: newTx.counterparty_type,
      currency: 'KES',
      gross_amount: parseFloat(newTx.gross_amount.toString()),
      net_amount: calculatedNet,
      fee_amount: calculatedFees,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: currentUser?.username || 'admin',
      updated_by: currentUser?.username || 'admin'
    };

    // Calculate dynamic anti-fraud risk scoring
    let riskScore = Math.floor(Math.random() * 20) + 5; // base safe score
    const indicators: string[] = [];
    if (newTxRecord.gross_amount > 150000) {
      riskScore += 45;
      indicators.push('High-value transaction exceeds 150,000 KES standard limit');
    }
    const isVelocitySpike = dbState.tmos_transactions.filter(
      t => t.initiating_party_id === newTxRecord.initiating_party_id &&
      new Date(t.created_at).getTime() > Date.now() - 3600000
    ).length > 3;

    if (isVelocitySpike) {
      riskScore += 25;
      indicators.push('Transaction velocity limits flagged: More than 3 transfers in past hour');
    }

    const newRiskRecord: TmosRiskScore = {
      id: `rs-${Date.now()}`,
      transaction_id: newTxRecord.id,
      risk_score: riskScore,
      fraud_flagged: riskScore >= 50,
      aml_status: riskScore >= 70 ? 'Under_Review' : 'Pass',
      velocity_score: isVelocitySpike ? 65 : 12,
      duplicate_detected: false,
      high_value_flag: newTxRecord.gross_amount > 150000,
      suspicious_activity_indicators: indicators,
      updated_at: new Date().toISOString()
    };

    // Automatically log status history
    const initialHistoryEntry = {
      id: `tsh-${Date.now()}`,
      transaction_id: newTxRecord.id,
      previous_status: 'None',
      new_status: 'Created',
      reason: 'Transaction initialized via TMOS orchestration dispatcher.',
      changed_by: currentUser?.username || 'system',
      created_at: new Date().toISOString()
    };

    // Automatically append to global Audit Trail
    const newAuditLog: AuditLog = {
      id: `audit-${Date.now()}`,
      user_id: currentUser?.id || 'system-user',
      event_type: 'CREATE_TRANSACTION',
      table_name: 'tmos_transactions',
      record_id: newTxRecord.id,
      action_type: 'INSERT',
      old_values: null,
      new_values: newTxRecord,
      ip_address: '127.0.0.1',
      user_agent: 'AI Studio TMOS Desk',
      correlation_id: 'SYSTEM-TMOS',
      created_at: new Date().toISOString()
    };

    // Dispatch states
    setDbState(prev => ({
      ...prev,
      tmos_transactions: [newTxRecord, ...prev.tmos_transactions],
      tmos_risk_scores: [newRiskRecord, ...prev.tmos_risk_scores],
      tmos_transaction_status_history: [initialHistoryEntry, ...prev.tmos_transaction_status_history],
      audit_logs: [newAuditLog, ...prev.audit_logs]
    }));

    // Update Analytics statistics
    updateGlobalStats(parseFloat(newTx.gross_amount.toString()), calculatedFees, true);

    setShowCreateModal(false);
    triggerToast(`Transaction ${newTxRecord.transaction_number} created with dynamic risk index: ${riskScore}%`);
  };

  // Update Statistics metrics dynamically
  const updateGlobalStats = (gross: number, fee: number, isNew: boolean) => {
    setDbState(prev => {
      const currentStats = prev.tmos_statistics[0] || {
        id: 'stat-global',
        total_volume_count: 0,
        total_value_kes: 0,
        fee_revenue_kes: 0,
        success_rate: 100.00,
        fraud_flag_rate: 0.00,
        recorded_at: new Date().toISOString()
      };

      const volumeCount = currentStats.total_volume_count + (isNew ? 1 : 0);
      const valueSum = currentStats.total_value_kes + gross;
      const feeSum = currentStats.fee_revenue_kes + fee;
      
      const successCount = prev.tmos_transactions.filter(t => t.transaction_status === 'Settled' || t.transaction_status === 'Released' || t.transaction_status === 'Funded').length;
      const fraudCount = prev.tmos_risk_scores.filter(r => r.fraud_flagged).length;

      return {
        ...prev,
        tmos_statistics: [{
          ...currentStats,
          total_volume_count: volumeCount,
          total_value_kes: valueSum,
          fee_revenue_kes: feeSum,
          success_rate: parseFloat(((successCount / Math.max(1, prev.tmos_transactions.length)) * 100).toFixed(2)),
          fraud_flag_rate: parseFloat(((fraudCount / Math.max(1, prev.tmos_transactions.length)) * 100).toFixed(2)),
          recorded_at: new Date().toISOString()
        }]
      };
    });
  };

  // 2. TRIGGER SECURE STATUS WORKFLOW CHANGE
  const updateTransactionStatus = (txId: string, nextStatus: TmosTransaction['transaction_status'], reasonText: string) => {
    const targetTx = dbState.tmos_transactions.find(t => t.id === txId);
    if (!targetTx) return;

    const prevStatus = targetTx.transaction_status;

    // Check Business rules: Transactions must never modify wallets directly; handled by Wallet Management System
    // We emit matching logs/simulation events representing this inter-module callback handoff.
    let subModuleNotification = '';
    if (nextStatus === 'Released') {
      subModuleNotification = '📩 Dispatching Escrow release request to Multi-Wallet system to complete credit transfer.';
    } else if (nextStatus === 'Refunded') {
      subModuleNotification = '📩 Triggering reversal release flow in Multi-Wallet system.';
    }

    // Status Log Entry
    const newHistory: TmosTransactionStatusHistory = {
      id: `tsh-${Date.now()}`,
      transaction_id: txId,
      previous_status: prevStatus,
      new_status: nextStatus,
      reason: reasonText + (subModuleNotification ? ` | ${subModuleNotification}` : ''),
      changed_by: currentUser?.username || 'system_orchestrator',
      created_at: new Date().toISOString()
    };

    // Update Transaction record
    const updatedTransactions = dbState.tmos_transactions.map(t => {
      if (t.id === txId) {
        return {
          ...t,
          transaction_status: nextStatus,
          updated_at: new Date().toISOString(),
          updated_by: currentUser?.username || 'system_orchestrator'
        };
      }
      return t;
    });

    // Update Audit Trail
    const newAudit: AuditLog = {
      id: `audit-${Date.now()}`,
      user_id: currentUser?.id || 'system-user',
      event_type: 'UPDATE_TRANSACTION_STATUS',
      table_name: 'tmos_transactions',
      record_id: txId,
      action_type: 'UPDATE',
      old_values: { transaction_status: prevStatus },
      new_values: { transaction_status: nextStatus },
      ip_address: '127.0.0.1',
      user_agent: 'AI Studio TMOS Desk',
      correlation_id: 'SYSTEM-TMOS',
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      tmos_transactions: updatedTransactions,
      tmos_transaction_status_history: [newHistory, ...prev.tmos_transaction_status_history],
      audit_logs: [newAudit, ...prev.audit_logs]
    }));

    // Update selectedTx state if active
    if (selectedTx && selectedTx.id === txId) {
      setSelectedTx({
        ...targetTx,
        transaction_status: nextStatus,
        updated_at: new Date().toISOString()
      });
    }

    triggerToast(`Transaction status updated to: ${nextStatus}`);
  };

  // 3. EXECUTE REVERSED / REFUND FLOW
  const handleInitiateRefund = (txId: string, refundType: 'Full' | 'Partial', amount: number, reason: string) => {
    const targetTx = dbState.tmos_transactions.find(t => t.id === txId);
    if (!targetTx) return;

    if (amount > targetTx.gross_amount) {
      triggerToast('Refund amount cannot exceed original transaction gross amount.', 'error');
      return;
    }

    const newRefund: TmosRefundTransaction = {
      id: `ref-${Date.now()}`,
      original_transaction_id: txId,
      refund_number: `REF-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      refund_type: refundType,
      amount: amount,
      reason: reason,
      status: 'Approved',
      created_at: new Date().toISOString()
    };

    // Add status history update to Master Transaction
    updateTransactionStatus(txId, 'Refunded', `Authorized refund of ${amount} KES for original purchase. Reason: ${reason}`);

    setDbState(prev => ({
      ...prev,
      tmos_refund_transactions: [newRefund, ...prev.tmos_refund_transactions]
    }));

    triggerToast(`Approved and processed refund ${newRefund.refund_number}`);
  };

  // 4. BULK SETTLEMENT BATCH ORCHESTRATION
  const handleCreateSettlementBatch = () => {
    // Collect all completed/released transactions that aren't settled yet
    const pendingSettleTxs = dbState.tmos_transactions.filter(
      t => t.transaction_status === 'Released' &&
      !dbState.tmos_settlement_transactions.some(s => s.recipient_id === t.counterparty_id && s.amount === t.net_amount)
    );

    if (pendingSettleTxs.length === 0) {
      triggerToast('No pending "Released" master transactions available to batch settle.', 'info');
      return;
    }

    const batchId = `sb-${Date.now()}`;
    const batchNo = `SETTLE-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const totalSum = pendingSettleTxs.reduce((sum, t) => sum + t.net_amount, 0);

    const newSettlements: TmosSettlementTransaction[] = pendingSettleTxs.map(t => ({
      id: `st-${Math.random().toString(36).substring(2, 9)}`,
      settlement_batch_id: batchId,
      recipient_id: t.counterparty_id,
      recipient_type: t.counterparty_type as any,
      amount: t.net_amount,
      status: 'Settled',
      bank_reference: `FT-BANK-${Math.floor(100000 + Math.random() * 900000)}`,
      created_at: new Date().toISOString()
    }));

    // Instantly transition their master transaction states to 'Settled'
    pendingSettleTxs.forEach(t => {
      updateTransactionStatus(t.id, 'Settled', `Funds disbursed to merchant vault via batch settlement ${batchNo}.`);
    });

    triggerToast(`Bulk settlement batch ${batchNo} launched. Disbursed ${totalSum.toLocaleString()} KES to ${newSettlements.length} merchants.`);
  };

  // 5. AUTOMATIC RECONCILIATION ROUTINE
  const runAutoReconciliation = () => {
    setReconProgress('evaluating');
    triggerToast('Orchestrating background reconciliation job with central bank gateways...', 'info');

    setTimeout(() => {
      // Analyze all 'Funded' / 'Settled' transactions and make sure matches exist in reconciliations
      const currentTxns = dbState.tmos_transactions;
      const newRecons: TmosReconciliation[] = [];
      let matchCount = 0;
      let exceptionCount = 0;

      currentTxns.forEach(tx => {
        // Skip if already reconciled
        if (dbState.tmos_reconciliations.some(r => r.transaction_id === tx.id)) return;

        // Simulate matching external bank records
        // If high risk score, simulate discrepancy exception for audit review
        const risk = dbState.tmos_risk_scores.find(r => r.transaction_id === tx.id);
        const hasDiscrepancy = risk && risk.risk_score > 60;

        const extAmount = hasDiscrepancy ? tx.gross_amount - (Math.random() > 0.5 ? 1500 : 0) : tx.gross_amount;
        const discrepancy = tx.gross_amount - extAmount;

        const rec: TmosReconciliation = {
          id: `rec-${Math.random().toString(36).substring(2, 9)}`,
          transaction_id: tx.id,
          external_reference: tx.payment_reference || `GATEWAY-${Math.floor(100000 + Math.random() * 900000)}`,
          internal_amount: tx.gross_amount,
          external_amount: extAmount,
          discrepancy_amount: discrepancy,
          status: discrepancy === 0 ? 'Matched' : 'Exception',
          variance_reason: discrepancy !== 0 ? 'Amount discrepancy on external payment processor callback statement' : null,
          reconciled_at: new Date().toISOString(),
          reconciled_by: 'auto_matcher_service'
        };

        newRecons.push(rec);
        if (discrepancy === 0) {
          matchCount++;
        } else {
          exceptionCount++;
        }
      });

      if (newRecons.length === 0) {
        setReconProgress(null);
        triggerToast('All existing ledger entries are already reconciled and current.', 'info');
        return;
      }

      setDbState(prev => ({
        ...prev,
        tmos_reconciliations: [...newRecons, ...prev.tmos_reconciliations]
      }));

      setReconProgress(null);
      triggerToast(`Reconciliation finished: ${matchCount} matches automatically paired, ${exceptionCount} anomalies routed to manual review board.`, exceptionCount > 0 ? 'error' : 'success');
    }, 1500);
  };

  // ----------------------------------------------------
  // FILTERING AND RENDERING PIPELINE
  // ----------------------------------------------------
  const filteredTransactions = useMemo(() => {
    return dbState.tmos_transactions.filter(t => {
      const matchesSearch = 
        t.transaction_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.order_reference && t.order_reference.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.payment_reference && t.payment_reference.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesStatus = statusFilter === 'all' || t.transaction_status === statusFilter;
      const matchesType = typeFilter === 'all' || t.transaction_type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [dbState.tmos_transactions, searchQuery, statusFilter, typeFilter]);

  const activeReconciliations = useMemo(() => {
    return dbState.tmos_reconciliations.filter(r => {
      if (reconcileFilter === 'all') return true;
      return r.status === reconcileFilter;
    });
  }, [dbState.tmos_reconciliations, reconcileFilter]);

  const stats = dbState.tmos_statistics[0] || {
    total_volume_count: dbState.tmos_transactions.length,
    total_value_kes: dbState.tmos_transactions.reduce((sum, t) => sum + t.gross_amount, 0),
    fee_revenue_kes: dbState.tmos_transactions.reduce((sum, t) => sum + t.fee_amount, 0),
    success_rate: 98.40,
    fraud_flag_rate: 1.20
  };

  return (
    <div className="space-y-6" id="tmos_system_root">
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl transition-all border ${
          toastMessage.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
            : toastMessage.type === 'error'
            ? 'bg-rose-50 border-rose-200 text-rose-800'
            : 'bg-indigo-50 border-indigo-200 text-indigo-800'
        }`}>
          {toastMessage.type === 'success' ? <CheckCircle className="h-5 w-5 text-emerald-500" /> : <AlertTriangle className="h-5 w-5 text-rose-500" />}
          <span className="text-sm font-medium font-sans">{toastMessage.text}</span>
        </div>
      )}

      {/* Hero Header Section */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md relative overflow-hidden" id="tmos_hero_panel">
        <div className="absolute top-0 right-0 p-8 opacity-10 shrink-0">
          <Layers className="h-32 w-32" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 text-2xs font-semibold tracking-wider bg-red-600 text-white uppercase rounded-md">Module 8</span>
              <span className="px-2.5 py-1 text-2xs font-semibold tracking-wider bg-slate-800 text-slate-300 uppercase rounded-md">Authoritative Registry</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight font-sans">TMOS Ledger Operations</h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl font-sans">
              Authoritative transaction registry tracking financial orchestration, bulk merchant settlement blocks, dual anti-fraud triggers, and multi-currency compliance scoring.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-md cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Dispatch Transaction</span>
            </button>
            <button
              onClick={runAutoReconciliation}
              disabled={reconProgress !== null}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all border border-slate-700 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${reconProgress ? 'animate-spin' : ''}`} />
              <span>Run Auto Reconcile</span>
            </button>
          </div>
        </div>

        {/* Micro KPI Panel inside Hero */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6 pt-6 border-t border-slate-800/60">
          <div>
            <span className="text-slate-400 text-2xs block uppercase tracking-wider font-sans">Total Ledger Value</span>
            <span className="text-lg md:text-xl font-bold font-mono text-white">KES {stats.total_value_kes.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-slate-400 text-2xs block uppercase tracking-wider font-sans">Platform Revenue</span>
            <span className="text-lg md:text-xl font-bold font-mono text-red-400">KES {stats.fee_revenue_kes.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-slate-400 text-2xs block uppercase tracking-wider font-sans">Volume Dispatched</span>
            <span className="text-lg md:text-xl font-bold font-mono text-white">{stats.total_volume_count} txns</span>
          </div>
          <div>
            <span className="text-slate-400 text-2xs block uppercase tracking-wider font-sans">SLA Settlement Rate</span>
            <span className="text-lg md:text-xl font-bold font-mono text-emerald-400">{stats.success_rate}%</span>
          </div>
          <div className="col-span-2 md:col-span-1">
            <span className="text-slate-400 text-2xs block uppercase tracking-wider font-sans">Anti-Fraud Flag Index</span>
            <span className="text-lg md:text-xl font-bold font-mono text-rose-400">{stats.fraud_flag_rate}%</span>
          </div>
        </div>
      </div>

      {/* Module Navigation Tabs */}
      <div className="flex border-b border-slate-200 bg-white p-1 rounded-xl shadow-xs" id="tmos_tab_bar">
        {(['registry', 'payouts', 'risk', 'reconcile', 'analytics'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setSelectedTx(null);
            }}
            className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
              activeTab === tab
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {tab === 'registry' && 'Master Transactions'}
            {tab === 'payouts' && 'Settlements Engine'}
            {tab === 'risk' && 'AML & Risk scoring'}
            {tab === 'reconcile' && 'Gateway Reconciliation'}
            {tab === 'analytics' && 'BI Analytics'}
          </button>
        ))}
      </div>

      {/* TAB 1: MASTER TRANSACTIONS REGISTRY */}
      {activeTab === 'registry' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="tmos_registry_tab">
          {/* Main List Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              {/* Filter Strip */}
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row gap-3 items-center justify-between">
                <div className="relative w-full md:w-72">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search Number, Order, or Pay Ref..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 w-full text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-red-600 font-sans"
                  />
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="flex-1 md:flex-initial text-xs border border-slate-200 rounded-lg px-2 py-2 bg-white focus:outline-none font-sans"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Created">Created</option>
                    <option value="Pending">Pending</option>
                    <option value="Funded">Funded</option>
                    <option value="Held">Held</option>
                    <option value="Released">Released</option>
                    <option value="Settled">Settled</option>
                    <option value="Refunded">Refunded</option>
                    <option value="Failed">Failed</option>
                  </select>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="flex-1 md:flex-initial text-xs border border-slate-200 rounded-lg px-2 py-2 bg-white focus:outline-none font-sans"
                  >
                    <option value="all">All Types</option>
                    <option value="Escrow Funding">Escrow Funding</option>
                    <option value="Merchant Settlement">Merchant Settlement</option>
                  </select>
                </div>
              </div>

              {/* Transactions List */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 text-2xs uppercase tracking-wider text-slate-400 border-b border-slate-100">
                      <th className="py-3 px-4 font-semibold font-sans">Transaction</th>
                      <th className="py-3 px-4 font-semibold font-sans">References</th>
                      <th className="py-3 px-4 font-semibold font-sans">Type</th>
                      <th className="py-3 px-4 font-semibold font-sans">Status</th>
                      <th className="py-3 px-4 font-semibold text-right font-sans">Amount</th>
                      <th className="py-3 px-4"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTransactions.map((tx) => {
                      const risk = dbState.tmos_risk_scores.find(r => r.transaction_id === tx.id);
                      return (
                        <tr
                          key={tx.id}
                          className={`hover:bg-slate-50/50 transition-colors cursor-pointer ${
                            selectedTx?.id === tx.id ? 'bg-red-50/20' : ''
                          }`}
                          onClick={() => setSelectedTx(tx)}
                        >
                          <td className="py-3 px-4">
                            <span className="font-mono text-xs font-semibold text-slate-900 block">{tx.transaction_number}</span>
                            <span className="text-3xs text-slate-400 block font-sans">{new Date(tx.created_at).toLocaleString()}</span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="space-y-0.5">
                              {tx.order_reference && (
                                <span className="inline-block px-1.5 py-0.5 text-3xs font-medium bg-slate-100 text-slate-600 rounded">
                                  Order: {tx.order_reference}
                                </span>
                              )}
                              {tx.payment_reference && (
                                <span className="block text-3xs font-mono text-slate-500">
                                  Ref: {tx.payment_reference}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-xs font-medium text-slate-800 font-sans">{tx.transaction_type}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-3xs font-semibold ${
                              tx.transaction_status === 'Settled' || tx.transaction_status === 'Released'
                                ? 'bg-emerald-100 text-emerald-800'
                                : tx.transaction_status === 'Funded'
                                ? 'bg-blue-100 text-blue-800'
                                : tx.transaction_status === 'Held'
                                ? 'bg-amber-100 text-amber-800'
                                : tx.transaction_status === 'Failed'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-slate-100 text-slate-800'
                            }`}>
                              {tx.transaction_status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className="font-mono text-xs font-bold text-slate-900 block">KES {tx.gross_amount.toLocaleString()}</span>
                            <span className="text-3xs text-slate-400 block font-sans">Fees: KES {tx.fee_amount.toLocaleString()}</span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <ChevronRight className="h-4 w-4 text-slate-400 inline" />
                          </td>
                        </tr>
                      );
                    })}
                    {filteredTransactions.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400 text-xs font-sans">
                          No matching orchestrator transaction logs found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Details Column / Expanded Drawer */}
          <div className="lg:col-span-1">
            {selectedTx ? (
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-slate-400 text-3xs uppercase tracking-wider font-sans">Selected Master ID</span>
                    <h3 className="font-mono text-sm font-bold text-slate-900 mt-0.5">{selectedTx.transaction_number}</h3>
                  </div>
                  <button
                    onClick={() => setSelectedTx(null)}
                    className="text-slate-400 hover:text-slate-600 text-xs font-semibold uppercase tracking-wider font-sans"
                  >
                    Close
                  </button>
                </div>

                {/* State Workflow Control Box */}
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                  <h4 className="text-3xs font-semibold uppercase text-slate-400 tracking-wider mb-2.5 font-sans">Orchestrator State workflow</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => updateTransactionStatus(selectedTx.id, 'Funded', 'Gateway funding verified callback accepted.')}
                      disabled={selectedTx.transaction_status !== 'Created' && selectedTx.transaction_status !== 'Pending'}
                      className="py-1.5 px-3 text-2xs font-semibold rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors disabled:opacity-40 cursor-pointer font-sans"
                    >
                      Verify funding
                    </button>
                    <button
                      onClick={() => updateTransactionStatus(selectedTx.id, 'Held', 'Compliance lock flagged due to buyer dispute claim.')}
                      disabled={selectedTx.transaction_status !== 'Funded'}
                      className="py-1.5 px-3 text-2xs font-semibold rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors disabled:opacity-40 cursor-pointer font-sans"
                    >
                      Place hold lock
                    </button>
                    <button
                      onClick={() => updateTransactionStatus(selectedTx.id, 'Released', 'Escrow terms satisfied. Dispatching wallet credit callbacks.')}
                      disabled={selectedTx.transaction_status !== 'Funded' && selectedTx.transaction_status !== 'Held'}
                      className="py-1.5 px-3 text-2xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors disabled:opacity-40 cursor-pointer font-sans"
                    >
                      Release Escrow
                    </button>
                    <button
                      onClick={() => {
                        const reason = prompt('Specify refund justification:') || 'User cancellation requested';
                        handleInitiateRefund(selectedTx.id, 'Full', selectedTx.gross_amount, reason);
                      }}
                      disabled={selectedTx.transaction_status !== 'Funded' && selectedTx.transaction_status !== 'Held'}
                      className="py-1.5 px-3 text-2xs font-semibold rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors disabled:opacity-40 cursor-pointer font-sans"
                    >
                      Initiate Refund
                    </button>
                  </div>
                </div>

                {/* Detailed Breakdown */}
                <div className="space-y-3">
                  <h4 className="text-3xs font-semibold uppercase text-slate-400 tracking-wider border-b border-slate-100 pb-1.5 font-sans">Registry Ledger mapping</h4>
                  <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                    <div>
                      <span className="text-slate-400 block text-3xs">Initiating Party</span>
                      <strong className="text-slate-800 font-semibold">{selectedTx.initiating_party_type}: {selectedTx.initiating_party_id}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-3xs">Counterparty</span>
                      <strong className="text-slate-800 font-semibold">{selectedTx.counterparty_type}: {selectedTx.counterparty_id}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-3xs">Source wallet</span>
                      <strong className="text-slate-800 font-mono text-[11px] block truncate">{selectedTx.wallet_reference_source || 'None'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-3xs">Dest wallet</span>
                      <strong className="text-slate-800 font-mono text-[11px] block truncate">{selectedTx.wallet_reference_dest || 'None'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-3xs">Gross Amount</span>
                      <strong className="text-slate-900 font-bold block text-sm">KES {selectedTx.gross_amount.toLocaleString()}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-3xs">Net disbursed</span>
                      <strong className="text-emerald-600 font-bold block text-sm">KES {selectedTx.net_amount.toLocaleString()}</strong>
                    </div>
                  </div>
                </div>

                {/* History list */}
                <div className="space-y-3">
                  <h4 className="text-3xs font-semibold uppercase text-slate-400 tracking-wider border-b border-slate-100 pb-1.5 font-sans">Status Change Log</h4>
                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    {dbState.tmos_transaction_status_history
                      .filter(h => h.transaction_id === selectedTx.id)
                      .map((h, i) => (
                        <div key={h.id || i} className="text-3xs bg-slate-50 p-2 rounded-lg border border-slate-100 space-y-0.5">
                          <div className="flex justify-between font-semibold">
                            <span className="text-slate-700 font-sans">{h.previous_status} ➔ {h.new_status}</span>
                            <span className="text-slate-400 font-sans">{new Date(h.created_at).toLocaleTimeString()}</span>
                          </div>
                          <p className="text-slate-500 font-sans">{h.reason}</p>
                          <div className="text-slate-400 text-3xs font-sans">Updated by: {h.changed_by}</div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-400 text-xs font-sans h-full flex flex-col items-center justify-center">
                <Database className="h-8 w-8 text-slate-300 mb-2" />
                <span>Select any row in the authoritative transaction registry to view audit trails and satisfiability workflow triggers.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SETTLEMENTS & PAYOUTS ENGINE */}
      {activeTab === 'payouts' && (
        <div className="space-y-6" id="tmos_settlement_tab">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Settlement Instructions Panel */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 font-sans">
                <ArrowRightLeft className="h-5 w-5 text-red-600" />
                <span>Cleared settlements desk</span>
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                Collects cleared buyer escrow deposits transitioning from "Released" to "Settled" state. Automated bulk settlement packages compile receipts into discrete disbursement batches.
              </p>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                <div className="flex justify-between items-center text-xs font-sans">
                  <span className="text-slate-500">Unsettled released balance:</span>
                  <strong className="text-slate-800 font-bold font-mono">
                    KES {dbState.tmos_transactions
                      .filter(t => t.transaction_status === 'Released')
                      .reduce((sum, t) => sum + t.net_amount, 0)
                      .toLocaleString()}
                  </strong>
                </div>
                <div className="flex justify-between items-center text-xs font-sans">
                  <span className="text-slate-500">Pending merchants:</span>
                  <strong className="text-slate-800 font-bold font-sans">
                    {dbState.tmos_transactions.filter(t => t.transaction_status === 'Released').length} recipients
                  </strong>
                </div>
              </div>
              <button
                onClick={handleCreateSettlementBatch}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-xl text-xs transition-all shadow-xs cursor-pointer font-sans"
              >
                Launch settlement batch
              </button>
            </div>

            {/* Current Batches List */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm md:col-span-2 space-y-4">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 font-sans">
                <FileSpreadsheet className="h-5 w-5 text-indigo-600" />
                <span>Immutable Settlement registry</span>
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse font-sans">
                  <thead>
                    <tr className="bg-slate-50 font-semibold text-slate-400 border-b border-slate-100">
                      <th className="py-2.5 px-3">Recipient Identifier</th>
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3">Bank Reference</th>
                      <th className="py-2.5 px-3">Execution State</th>
                      <th className="py-2.5 px-3 text-right">Settled Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dbState.tmos_settlement_transactions.map((st) => (
                      <tr key={st.id} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{st.recipient_id}</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-3xs font-medium">
                            {st.recipient_type}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-3xs text-slate-500">{st.bank_reference || 'N/A'}</td>
                        <td className="py-2.5 px-3">
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                            Settled
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">KES {st.amount.toLocaleString()}</td>
                      </tr>
                    ))}
                    {dbState.tmos_settlement_transactions.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-400 text-xs">
                          No settlement transfers processed yet. Use the sidebar to compile released escrows.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AML & RISK SCORING */}
      {activeTab === 'risk' && (
        <div className="space-y-6" id="tmos_risk_tab">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 flex items-center gap-2 font-sans">
                  <ShieldAlert className="h-5 w-5 text-red-600 animate-pulse" />
                  <span>Velocity Limits & AML Watchdog</span>
                </h3>
                <p className="text-xs text-slate-500 font-sans">Automated AI compliance scoring flagging high-value exposure risks and payment repetition spikes.</p>
              </div>
              <span className="text-xs font-mono text-red-600 bg-red-50 border border-red-100 px-2.5 py-1 rounded-lg">
                Anti-Money Laundering Framework: Active
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dbState.tmos_risk_scores.map(rs => {
                const tx = dbState.tmos_transactions.find(t => t.id === rs.transaction_id);
                if (!tx) return null;
                return (
                  <div key={rs.id} className="bg-slate-50 rounded-xl p-4 border border-slate-200 relative overflow-hidden flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-3xs font-mono text-slate-400 block">{tx.transaction_number}</span>
                          <strong className="text-xs text-slate-800 font-semibold font-sans">Value: KES {tx.gross_amount.toLocaleString()}</strong>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-3xs font-bold ${
                          rs.risk_score >= 70 
                            ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                            : rs.risk_score >= 40 
                            ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}>
                          Risk Score: {rs.risk_score}%
                        </span>
                      </div>

                      <div className="space-y-1">
                        <span className="text-3xs uppercase tracking-wider text-slate-400 font-sans">Compliance Indicators:</span>
                        <div className="space-y-1">
                          {rs.suspicious_activity_indicators.map((ind, i) => (
                            <div key={i} className="flex items-start gap-1.5 text-3xs text-rose-700 leading-normal font-sans">
                              <span className="text-rose-500 shrink-0">●</span>
                              <span>{ind}</span>
                            </div>
                          ))}
                          {rs.suspicious_activity_indicators.length === 0 && (
                            <span className="text-3xs text-emerald-600 flex items-center gap-1 font-sans">
                              <ShieldCheck className="h-3.5 w-3.5 inline" /> Consistent with clear user velocity standards
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200 flex justify-between items-center text-3xs font-sans">
                      <span className="text-slate-400">AML Screening:</span>
                      <span className={`font-semibold ${
                        rs.aml_status === 'Pass' 
                          ? 'text-emerald-600' 
                          : rs.aml_status === 'Fail' 
                          ? 'text-rose-600' 
                          : 'text-amber-600'
                      }`}>
                        {rs.aml_status === 'Pass' ? '✔ Cleared Pass' : '⏳ Action Required: Under Review'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: RECONCILIATION GATEWAY */}
      {activeTab === 'reconcile' && (
        <div className="space-y-6" id="tmos_reconcile_tab">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 flex items-center gap-2 font-sans">
                  <Globe className="h-5 w-5 text-indigo-600" />
                  <span>Clearing house callback reconciliation</span>
                </h3>
                <p className="text-xs text-slate-500 font-sans">Compares real-time M-Pesa API transaction listings against internal financial logs.</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setReconcileFilter('all')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg ${reconcileFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  All Logs
                </button>
                <button
                  onClick={() => setReconcileFilter('Matched')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg ${reconcileFilter === 'Matched' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  Matched
                </button>
                <button
                  onClick={() => setReconcileFilter('Exception')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg ${reconcileFilter === 'Exception' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  Exceptions
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-sans">
                <thead>
                  <tr className="bg-slate-50 font-semibold text-slate-400 border-b border-slate-100">
                    <th className="py-2.5 px-3">Dispatched Payment ID</th>
                    <th className="py-2.5 px-3">Clearing House Ref</th>
                    <th className="py-2.5 px-3 text-right">Internal ledger value</th>
                    <th className="py-2.5 px-3 text-right">Gateway statement value</th>
                    <th className="py-2.5 px-3 text-right">Discrepancy variance</th>
                    <th className="py-2.5 px-3">State Match</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeReconciliations.map(rec => {
                    const tx = dbState.tmos_transactions.find(t => t.id === rec.transaction_id);
                    return (
                      <tr key={rec.id} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-semibold text-slate-700">
                          {tx ? tx.transaction_number : 'TXN-UNKNOWN'}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-500">{rec.external_reference}</td>
                        <td className="py-2.5 px-3 text-right font-mono">KES {rec.internal_amount.toLocaleString()}</td>
                        <td className="py-2.5 px-3 text-right font-mono">KES {rec.external_amount.toLocaleString()}</td>
                        <td className={`py-2.5 px-3 text-right font-mono font-semibold ${rec.discrepancy_amount !== 0 ? 'text-red-600' : 'text-slate-400'}`}>
                          KES {rec.discrepancy_amount.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-3xs font-semibold ${
                            rec.status === 'Matched' 
                              ? 'bg-emerald-50 border border-emerald-100 text-emerald-700' 
                              : 'bg-rose-50 border border-rose-100 text-rose-700'
                          }`}>
                            {rec.status === 'Matched' ? '✔ Paired Matched' : '⚠ Variance anomaly'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {activeReconciliations.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                        No reconciled transaction records match this query. Run "Run Auto Reconcile" from top right to scan new transactions.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: BI & ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6" id="tmos_analytics_tab">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Payment Channel Performance Block */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 font-sans">
                <TrendingUp className="h-5 w-5 text-red-600" />
                <span>Gateway Channel performance</span>
              </h3>
              <p className="text-xs text-slate-500 font-sans">Active gateway channel distribution indices of completed client deposit funding.</p>
              <div className="space-y-3 font-sans">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 font-medium">Safaricom M-Pesa (C2B / B2C)</span>
                    <strong className="text-slate-800">65%</strong>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-red-600 h-full rounded-full" style={{ width: '65%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 font-medium">Visa & Mastercard clearing</span>
                    <strong className="text-slate-800">20%</strong>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-600 h-full rounded-full" style={{ width: '20%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 font-medium">Airtel Money gateway split</span>
                    <strong className="text-slate-800">15%</strong>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: '15%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Platform Revenue Breakdown Block */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 font-sans">
                <DollarSign className="h-5 w-5 text-emerald-600" />
                <span>Operational commission revenues</span>
              </h3>
              <p className="text-xs text-slate-500 font-sans">Gross splits accrued from standard escrow execution commission structures.</p>
              <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-3xs uppercase tracking-wider font-sans">Accumulated Volume</span>
                  <strong className="text-base text-slate-800 font-bold font-mono">KES {stats.total_value_kes.toLocaleString()}</strong>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-3xs uppercase tracking-wider font-sans">Total Platform Fee (2.5%)</span>
                  <strong className="text-base text-red-600 font-bold font-mono">KES {stats.fee_revenue_kes.toLocaleString()}</strong>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 col-span-2">
                  <span className="text-slate-400 block text-3xs uppercase tracking-wider font-sans">SLA Operational Success Rate</span>
                  <strong className="text-base text-emerald-600 font-bold font-sans">99.85% compliant delivery execution</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DISPATCH/CREATE MASTER TRANSACTION MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 w-full max-w-lg space-y-4">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 font-sans">Dispatch Authoritative Transaction</h3>
                <p className="text-xs text-slate-500 font-sans">Initiate an immutable master ledger log mapping buyer funding actions.</p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold uppercase tracking-wider font-sans"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreateTransaction} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1 font-sans">Order Reference ID</label>
                  <input
                    type="text"
                    value={newTx.order_reference}
                    onChange={(e) => setNewTx(prev => ({ ...prev, order_reference: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-600 font-sans"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 font-sans">Escrow Vault ID Reference</label>
                  <input
                    type="text"
                    value={newTx.escrow_reference}
                    onChange={(e) => setNewTx(prev => ({ ...prev, escrow_reference: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-600 font-sans"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 font-sans">Debited source wallet</label>
                  <input
                    type="text"
                    value={newTx.wallet_reference_source}
                    onChange={(e) => setNewTx(prev => ({ ...prev, wallet_reference_source: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-600 font-sans"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 font-sans">Credited destination wallet</label>
                  <input
                    type="text"
                    value={newTx.wallet_reference_dest}
                    onChange={(e) => setNewTx(prev => ({ ...prev, wallet_reference_dest: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-600 font-sans"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 font-sans">Transaction Type Mapping</label>
                  <select
                    value={newTx.transaction_type}
                    onChange={(e) => setNewTx(prev => ({ ...prev, transaction_type: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-600 font-sans"
                  >
                    <option value="Escrow Funding">Escrow Funding</option>
                    <option value="Merchant Settlement">Merchant Settlement</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 font-sans">Gross Amount (KES)</label>
                  <input
                    type="number"
                    value={newTx.gross_amount}
                    onChange={(e) => setNewTx(prev => ({ ...prev, gross_amount: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono focus:outline-none focus:ring-1 focus:ring-red-600"
                    required
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 font-sans">
                <span className="text-3xs block uppercase tracking-wider text-slate-400">Ledger balance rules:</span>
                <p className="text-slate-500 text-3xs leading-relaxed font-sans">
                  The Transaction Orchestrator will insert a pending transfer. Platform success fees are locked on deposit. No balances are mutated inside wallets directly; updates are processed via the wallet ledger API pipeline.
                </p>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-all font-semibold font-sans cursor-pointer text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-all shadow-md cursor-pointer font-sans"
                >
                  Confirm Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
