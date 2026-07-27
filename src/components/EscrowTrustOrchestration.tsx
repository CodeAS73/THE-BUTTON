/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DbState, EtoeEscrow, EtoeEscrowLedgerEntry, EtoeEscrowTimeline, EtoeEscrowHold, EtoeEscrowRefund, EtoeEscrowRelease, EtoeReservationEscrow, EtoeEscrowFeeRule, EtoeTrustScore, EtoeTrustEvent, EtoeEscrowStatusHistory, EtoeEscrowFunding } from '../types';
import { ShieldCheck, Calendar, DollarSign, ArrowRight, User, Percent, AlertTriangle, CheckCircle2, XCircle, Clock, Plus, BookOpen, RefreshCw, Send, FileText, Settings, Award } from 'lucide-react';

interface EscrowTrustOrchestrationProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export default function EscrowTrustOrchestration({ dbState, setDbState }: EscrowTrustOrchestrationProps) {
  const [selectedEscrowId, setSelectedEscrowId] = useState<string>(dbState.etoe_escrows[1]?.id || dbState.etoe_escrows[0]?.id || '');
  const [activeSubTab, setActiveSubTab] = useState<'orchestration' | 'rules' | 'trust' | 'ledger'>('orchestration');

  // Input States for New Actions
  const [otpInput, setOtpInput] = useState('');
  const [holdReason, setHoldReason] = useState<'Fraud_Risk' | 'AML_Alert' | 'Buyer_Dispute' | 'Compliance_Audit' | 'Court_Order' | 'Chargeback_Hold'>('Buyer_Dispute');
  const [holdDescription, setHoldDescription] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [newRuleName, setNewRuleName] = useState('');
  const [newRulePercentage, setNewRulePercentage] = useState(1.5);
  const [newRuleType, setNewRuleType] = useState<'Fixed' | 'Percentage'>('Percentage');
  const [newRuleFixed, setNewRuleFixed] = useState(0);
  const [newRuleTarget, setNewRuleTarget] = useState<'Buyer' | 'Merchant' | 'PSP'>('Merchant');

  // Find Currently Active Selected Escrow
  const selectedEscrow = dbState.etoe_escrows.find(e => e.id === selectedEscrowId);
  const relatedOrder = dbState.oms_orders.find(o => o.id === selectedEscrow?.order_id);
  const selectedBalance = dbState.etoe_escrow_balances.find(b => b.escrow_id === selectedEscrowId);
  const selectedTimeline = dbState.etoe_escrow_timelines.filter(t => t.escrow_id === selectedEscrowId).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const selectedLedgerEntries = dbState.etoe_escrow_ledger_entries.filter(l => l.escrow_id === selectedEscrowId).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  const selectedHolds = dbState.etoe_escrow_holds.filter(h => h.escrow_id === selectedEscrowId);
  const activeHold = selectedHolds.find(h => h.hold_status === 'Active');
  const selectedInsurance = dbState.etoe_escrow_insurances.find(ins => ins.escrow_id === selectedEscrowId);
  const selectedReservation = dbState.etoe_reservation_escrows.find(r => r.escrow_id === selectedEscrowId);

  // Compute Live Metrics
  const computedStats = React.useMemo(() => {
    let totalEscrowed = 0;
    let totalReleased = 0;
    let totalRefunded = 0;
    let activeHolding = 0;

    dbState.etoe_escrow_balances.forEach(b => {
      totalReleased += b.released_balance;
      totalRefunded += b.refunded_balance;
      activeHolding += b.holding_balance;
    });

    totalEscrowed = totalReleased + totalRefunded + activeHolding;

    return {
      total_escrows_opened: dbState.etoe_escrows.length,
      total_funds_escrowed: totalEscrowed,
      total_funds_released: totalReleased,
      total_funds_refunded: totalRefunded,
      active_secure_holding_pool: activeHolding,
      total_disputes_filed: dbState.etoe_escrow_holds.length,
      successful_settlement_rate_pct: Math.round((totalReleased / (totalReleased + totalRefunded || 1)) * 100)
    };
  }, [dbState]);

  // Handle funding simulations
  const handleFundEscrow = (fundingSource: 'M-Pesa' | 'Airtel_Money' | 'T-Cash' | 'Card' | 'Bank_Transfer' | 'Wallet') => {
    if (!selectedEscrow) return;

    if (selectedEscrow.funding_status === 'Fully_Funded') {
      alert('This escrow contract is already fully funded.');
      return;
    }

    // Get order price breakdown
    const priceBreakdown = dbState.oms_order_price_breakdowns.find(pb => pb.order_id === selectedEscrow.order_id);
    const amountToFund = priceBreakdown?.total_payable || 150000.00;

    // Generate simulated payment references
    const paymentRef = `TXN-REF-${Math.floor(100000 + Math.random() * 900000)}`;
    const pspRef = `PSP-MP-${Math.floor(100000 + Math.random() * 900000)}`;

    // Generate new ledger credit entry (immutability rule - post credit for payment)
    const newLedgerEntry: EtoeEscrowLedgerEntry = {
      id: `ele-new-${Date.now()}`,
      escrow_id: selectedEscrow.id,
      entry_type: 'Buyer_Payment',
      debit_amount: 0.00,
      credit_amount: amountToFund,
      description: `Secured buyer deposit via ${fundingSource}. Ref: ${paymentRef}.`,
      created_at: new Date().toISOString(),
      created_by: 'mpesa_web_receiver'
    };

    // Update balances
    const currentBalance = dbState.etoe_escrow_balances.find(b => b.escrow_id === selectedEscrow.id);
    const updatedBalances = dbState.etoe_escrow_balances.map(b => {
      if (b.escrow_id === selectedEscrow.id) {
        return {
          ...b,
          holding_balance: amountToFund,
          updated_at: new Date().toISOString()
        };
      }
      return b;
    });

    // Update escrow overall and funding status
    const updatedEscrows = dbState.etoe_escrows.map(e => {
      if (e.id === selectedEscrow.id) {
        return {
          ...e,
          overall_status: 'Funded' as const,
          funding_status: 'Fully_Funded' as const,
          updated_at: new Date().toISOString()
        };
      }
      return e;
    });

    // Add status history record
    const newStatusHistory: EtoeEscrowStatusHistory = {
      id: `esh-new-${Date.now()}`,
      escrow_id: selectedEscrow.id,
      previous_status: selectedEscrow.overall_status,
      new_status: 'Funded',
      changed_at: new Date().toISOString(),
      changed_by: 'ledger_trigger_srv',
      reason: `Verified ${fundingSource} webhook confirmation. Ledger accounts credited.`
    };

    // Add timeline record
    const newTimeline: EtoeEscrowTimeline = {
      id: `etl-new-${Date.now()}`,
      escrow_id: selectedEscrow.id,
      event_type: 'Funds_Held_Securely',
      title: 'Escrow Trust Funded',
      description: `Held KES ${amountToFund.toLocaleString()} in secure holding pool via ${fundingSource}.`,
      created_at: new Date().toISOString()
    };

    // Add funding payment record
    const newFunding: EtoeEscrowFunding = {
      id: `ef-new-${Date.now()}`,
      escrow_id: selectedEscrow.id,
      funding_source: fundingSource,
      payment_reference: paymentRef,
      psp_reference: pspRef,
      amount: amountToFund,
      fees: priceBreakdown?.psp_fee || 3300.00,
      funding_time: new Date().toISOString(),
      confirmation_status: 'Confirmed'
    };

    setDbState(prev => ({
      ...prev,
      etoe_escrows: updatedEscrows,
      etoe_escrow_balances: updatedBalances,
      etoe_escrow_ledger_entries: [...prev.etoe_escrow_ledger_entries, newLedgerEntry],
      etoe_escrow_status_history: [...prev.etoe_escrow_status_history, newStatusHistory],
      etoe_escrow_timelines: [...prev.etoe_escrow_timelines, newTimeline],
      etoe_escrow_fundings: [...prev.etoe_escrow_fundings, newFunding]
    }));
  };

  // Handle Escrow Releases
  const handleReleaseEscrow = (requestType: 'OTP_Confirmation' | 'Buyer_Confirmation' | 'Inspection_Approval' | 'Manual_Finance_Approval') => {
    if (!selectedEscrow || !selectedBalance) return;

    if (activeHold) {
      alert('COMPLIANCE LOCKOUT: Release is blocked. Clear active Dispute Hold first!');
      return;
    }

    if (selectedEscrow.overall_status !== 'Funded') {
      alert('RELEASE ERROR: Escrow must be in "Funded" status to execute settlement payouts.');
      return;
    }

    // OTP confirmation check
    if (requestType === 'OTP_Confirmation' && otpInput.trim() !== '123456') {
      alert('SECURITY GATEWAY ERROR: Invalid OTP verification code. Please enter compliance standard 123456.');
      return;
    }

    const priceBreakdown = dbState.oms_order_price_breakdowns.find(pb => pb.order_id === selectedEscrow.order_id);
    const orderTotal = priceBreakdown?.total_payable || 150000.00;

    // Calculate payouts
    const escrowTrustFee = priceBreakdown?.escrow_trust_fee || (orderTotal * 0.015);
    const platformServiceFee = priceBreakdown?.platform_service_fee || (orderTotal * 0.01);
    const merchantSuccessFee = priceBreakdown?.merchant_success_fee || (orderTotal * 0.035);
    const courierAllocation = priceBreakdown?.shipping_total || 450.00;
    const insurancePremium = priceBreakdown?.insurance_total || 150.00;

    // Net merchant receipt (Total Payable minus all service surcharges and delivery components)
    const netMerchantReceivable = orderTotal - (escrowTrustFee + platformServiceFee + merchantSuccessFee + courierAllocation + insurancePremium);

    // Multi-Ledger Entries (Immutable entries mapping the settlement breakdown)
    const releaseTime = new Date().toISOString();
    const ledgerEntries: EtoeEscrowLedgerEntry[] = [
      {
        id: `ele-rel-1-${Date.now()}`,
        escrow_id: selectedEscrow.id,
        entry_type: 'Escrow_Trust_Fee',
        debit_amount: escrowTrustFee,
        credit_amount: 0.00,
        description: '1.5% Escrow trust security cover commission collected.',
        created_at: releaseTime,
        created_by: 'compliance_service'
      },
      {
        id: `ele-rel-2-${Date.now()}`,
        escrow_id: selectedEscrow.id,
        entry_type: 'Platform_Service_Fee',
        debit_amount: platformServiceFee,
        credit_amount: 0.00,
        description: '1.0% Core platform infrastructure service fee charged.',
        created_at: releaseTime,
        created_by: 'compliance_service'
      },
      {
        id: `ele-rel-3-${Date.now()}`,
        escrow_id: selectedEscrow.id,
        entry_type: 'Merchant_Success_Fee',
        debit_amount: merchantSuccessFee,
        credit_amount: 0.00,
        description: '3.5% Merchant platform commission charged.',
        created_at: releaseTime,
        created_by: 'compliance_service'
      },
      {
        id: `ele-rel-4-${Date.now()}`,
        escrow_id: selectedEscrow.id,
        entry_type: 'Insurance_Premium',
        debit_amount: insurancePremium,
        credit_amount: 0.00,
        description: 'Underwritten cargo protection insurance disbursed to insurer.',
        created_at: releaseTime,
        created_by: 'compliance_service'
      },
      {
        id: `ele-rel-5-${Date.now()}`,
        escrow_id: selectedEscrow.id,
        entry_type: 'Courier_Allocation',
        debit_amount: courierAllocation,
        credit_amount: 0.00,
        description: 'Fulfillment courier shipping fee disbursed.',
        created_at: releaseTime,
        created_by: 'compliance_service'
      },
      {
        id: `ele-rel-6-${Date.now()}`,
        escrow_id: selectedEscrow.id,
        entry_type: 'Merchant_Receivable',
        debit_amount: netMerchantReceivable,
        credit_amount: 0.00,
        description: `Disbursed net payout of KES ${netMerchantReceivable.toLocaleString()} to Merchant.`,
        created_at: releaseTime,
        created_by: 'compliance_service'
      }
    ];

    // Update balances
    const updatedBalances = dbState.etoe_escrow_balances.map(b => {
      if (b.escrow_id === selectedEscrow.id) {
        return {
          ...b,
          holding_balance: 0.00,
          released_balance: netMerchantReceivable,
          updated_at: releaseTime
        };
      }
      return b;
    });

    // Update escrow master status
    const updatedEscrows = dbState.etoe_escrows.map(e => {
      if (e.id === selectedEscrow.id) {
        return {
          ...e,
          overall_status: 'Released' as const,
          settlement_status: 'Settled' as const,
          updated_at: releaseTime
        };
      }
      return e;
    });

    // Save release authorization
    const newRelease: EtoeEscrowRelease = {
      id: `er-new-${Date.now()}`,
      escrow_id: selectedEscrow.id,
      request_type: requestType,
      amount: orderTotal,
      status: 'Approved',
      authorized_by: 'system_auto_compliance',
      created_at: releaseTime,
      completed_at: releaseTime
    };

    // Save trust events and scores for both Buyer and Merchant
    const trustEvents: EtoeTrustEvent[] = [
      {
        id: `te-b-${Date.now()}`,
        user_id: selectedEscrow.buyer_id,
        event_type: 'Successful_Escrow',
        score_impact: 2,
        description: `Successfully completed order ${relatedOrder?.order_number || ''} with correct handover OTP confirmation.`,
        created_at: releaseTime
      },
      {
        id: `te-m-${Date.now()}`,
        user_id: selectedEscrow.merchant_id,
        event_type: 'Successful_Escrow',
        score_impact: 3,
        description: `Successfully delivered protected order ${relatedOrder?.order_number || ''} within SLA bounds.`,
        created_at: releaseTime
      }
    ];

    const updatedTrustScores = dbState.etoe_trust_scores.map(ts => {
      if (ts.user_id === selectedEscrow.buyer_id) {
        const newScore = Math.min(100, ts.current_score + 2);
        return { ...ts, current_score: newScore, updated_at: releaseTime };
      }
      if (ts.user_id === selectedEscrow.merchant_id) {
        const newScore = Math.min(100, ts.current_score + 3);
        return { ...ts, current_score: newScore, updated_at: releaseTime };
      }
      return ts;
    });

    const newTimeline: EtoeEscrowTimeline = {
      id: `etl-rel-${Date.now()}`,
      escrow_id: selectedEscrow.id,
      event_type: 'Release_Approved',
      title: 'Funds Disbursed',
      description: `Double-entry payout successfully completed via ${requestType}. Net merchant allocation: KES ${netMerchantReceivable.toLocaleString()}.`,
      created_at: releaseTime
    };

    setOtpInput('');
    setDbState(prev => ({
      ...prev,
      etoe_escrows: updatedEscrows,
      etoe_escrow_balances: updatedBalances,
      etoe_escrow_ledger_entries: [...prev.etoe_escrow_ledger_entries, ...ledgerEntries],
      etoe_escrow_releases: [...prev.etoe_escrow_releases, newRelease],
      etoe_trust_events: [...prev.etoe_trust_events, ...trustEvents],
      etoe_trust_scores: updatedTrustScores,
      etoe_escrow_timelines: [...prev.etoe_escrow_timelines, newTimeline]
    }));
  };

  // Handle Dispute Holds
  const handleApplyDisputeHold = () => {
    if (!selectedEscrow) return;

    if (activeHold) {
      alert('ACTIVE FREEZE: An active dispute hold is already active on this contract.');
      return;
    }

    if (selectedEscrow.overall_status === 'Released' || selectedEscrow.overall_status === 'Refunded') {
      alert('STATE ERROR: Cannot lock a completed or refunded escrow ledger.');
      return;
    }

    const holdTime = new Date().toISOString();
    const newHold: EtoeEscrowHold = {
      id: `eh-new-${Date.now()}`,
      escrow_id: selectedEscrow.id,
      hold_reason: holdReason,
      hold_status: 'Active',
      description: holdDescription || 'Manual operational lock requested.',
      created_by: 'root_compliance_manager',
      created_at: holdTime,
      released_at: null
    };

    const updatedEscrows = dbState.etoe_escrows.map(e => {
      if (e.id === selectedEscrow.id) {
        return {
          ...e,
          overall_status: 'Disputed_Hold' as const,
          dispute_status: 'Under_Review' as const,
          updated_at: holdTime
        };
      }
      return e;
    });

    const newTimeline: EtoeEscrowTimeline = {
      id: `etl-hold-${Date.now()}`,
      escrow_id: selectedEscrow.id,
      event_type: 'Dispute_Hold_Activated',
      title: `Dispute Hold Applied [${holdReason}]`,
      description: holdDescription || 'A security freeze was applied to protect ledger balances during review.',
      created_at: holdTime
    };

    // Trust Score impact for merchant on disputes (-5 points)
    const updatedTrustScores = dbState.etoe_trust_scores.map(ts => {
      if (ts.user_id === selectedEscrow.merchant_id) {
        const newScore = Math.max(0, ts.current_score - 5);
        return { ...ts, current_score: newScore, updated_at: holdTime };
      }
      return ts;
    });

    setHoldDescription('');
    setDbState(prev => ({
      ...prev,
      etoe_escrows: updatedEscrows,
      etoe_escrow_holds: [...prev.etoe_escrow_holds, newHold],
      etoe_escrow_timelines: [...prev.etoe_escrow_timelines, newTimeline],
      etoe_trust_scores: updatedTrustScores
    }));
  };

  // Handle Hold Releases
  const handleReleaseHold = () => {
    if (!selectedEscrow || !activeHold) return;

    const releaseTime = new Date().toISOString();
    const updatedHolds = dbState.etoe_escrow_holds.map(h => {
      if (h.id === activeHold.id) {
        return {
          ...h,
          hold_status: 'Released' as const,
          released_at: releaseTime
        };
      }
      return h;
    });

    const updatedEscrows = dbState.etoe_escrows.map(e => {
      if (e.id === selectedEscrow.id) {
        return {
          ...e,
          overall_status: 'Funded' as const, // restore active state
          dispute_status: 'No_Dispute' as const,
          updated_at: releaseTime
        };
      }
      return e;
    });

    const newTimeline: EtoeEscrowTimeline = {
      id: `etl-hold-rel-${Date.now()}`,
      escrow_id: selectedEscrow.id,
      event_type: 'Dispute_Hold_Released',
      title: 'Dispute Freeze Cleared',
      description: 'The secure ledger freeze was successfully authorized and removed.',
      created_at: releaseTime
    };

    setDbState(prev => ({
      ...prev,
      etoe_escrows: updatedEscrows,
      etoe_escrow_holds: updatedHolds,
      etoe_escrow_timelines: [...prev.etoe_escrow_timelines, newTimeline]
    }));
  };

  // Handle Refunds
  const handleProcessRefund = () => {
    if (!selectedEscrow || !selectedBalance) return;

    if (selectedEscrow.overall_status === 'Released' || selectedEscrow.overall_status === 'Refunded') {
      alert('STATE ERROR: Cannot trigger refunds for finalized or pre-refunded contracts.');
      return;
    }

    const priceBreakdown = dbState.oms_order_price_breakdowns.find(pb => pb.order_id === selectedEscrow.order_id);
    const orderTotal = priceBreakdown?.total_payable || 150000.00;

    const refundTime = new Date().toISOString();

    // Ledger Refund entry (Immutable Debit Entry balancing the initial Deposit credit)
    const ledgerRefundEntry: EtoeEscrowLedgerEntry = {
      id: `ele-ref-${Date.now()}`,
      escrow_id: selectedEscrow.id,
      entry_type: 'Refund',
      debit_amount: orderTotal,
      credit_amount: 0.00,
      description: `Disbursed full refund back to Buyer wallet. Reason: ${refundReason || 'Order Cancelled'}`,
      created_at: refundTime,
      created_by: 'root_compliance_manager'
    };

    // Update balances
    const updatedBalances = dbState.etoe_escrow_balances.map(b => {
      if (b.escrow_id === selectedEscrow.id) {
        return {
          ...b,
          holding_balance: 0.00,
          refunded_balance: orderTotal,
          updated_at: refundTime
        };
      }
      return b;
    });

    // Update escrow master status
    const updatedEscrows = dbState.etoe_escrows.map(e => {
      if (e.id === selectedEscrow.id) {
        return {
          ...e,
          overall_status: 'Refunded' as const,
          dispute_status: 'Resolved_Refunded' as const,
          updated_at: refundTime
        };
      }
      return e;
    });

    // Save refund record
    const newRefund: EtoeEscrowRefund = {
      id: `eref-new-${Date.now()}`,
      escrow_id: selectedEscrow.id,
      refund_type: 'Full',
      amount: orderTotal,
      status: 'Disbursed',
      reason: refundReason || 'Standard buyer return execution.',
      created_at: refundTime
    };

    const newTimeline: EtoeEscrowTimeline = {
      id: `etl-refund-${Date.now()}`,
      escrow_id: selectedEscrow.id,
      event_type: 'Escrow_Refunded',
      title: 'Escrow Refund Disbursed',
      description: `Refunded KES ${orderTotal.toLocaleString()} to Buyer account. Reason: ${refundReason || 'Order Cancelled'}`,
      created_at: refundTime
    };

    // Add Dispute Incident score penalty on buyer if refund is manual fraud, or merchant if seller failed
    const updatedTrustScores = dbState.etoe_trust_scores.map(ts => {
      if (ts.user_id === selectedEscrow.merchant_id) {
        const newScore = Math.max(0, ts.current_score - 3);
        return { ...ts, current_score: newScore, updated_at: refundTime };
      }
      return ts;
    });

    setRefundReason('');
    setDbState(prev => ({
      ...prev,
      etoe_escrows: updatedEscrows,
      etoe_escrow_balances: updatedBalances,
      etoe_escrow_ledger_entries: [...prev.etoe_escrow_ledger_entries, ledgerRefundEntry],
      etoe_escrow_refunds: [...prev.etoe_escrow_refunds, newRefund],
      etoe_escrow_timelines: [...prev.etoe_escrow_timelines, newTimeline],
      etoe_trust_scores: updatedTrustScores
    }));
  };

  // Handle fee rule additions
  const handleAddFeeRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;

    const newRule: EtoeEscrowFeeRule = {
      id: `fr-new-${Date.now()}`,
      rule_name: newRuleName,
      fee_type: newRuleType,
      fee_percentage: newRulePercentage,
      fixed_fee_amount: newRuleFixed,
      min_fee: 10.00,
      max_fee: 5000.00,
      target_role: newRuleTarget,
      is_active: true,
      effective_date: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      etoe_escrow_fee_rules: [...prev.etoe_escrow_fee_rules, newRule]
    }));

    setNewRuleName('');
    setNewRulePercentage(1.5);
    setNewRuleFixed(0);
    alert('Rule added successfully. Calculations are now globally bound!');
  };

  return (
    <div className="flex flex-col gap-6" id="etoe_module_root">
      {/* 1. Module Overview Premium Stats Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="etoe_metric_banner">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Trust Volume</span>
            <h3 className="text-xl font-bold text-slate-800 truncate">
              KES {computedStats.total_funds_escrowed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[10px] text-slate-400">Total contracts: {computedStats.total_escrows_opened}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
            <DollarSign className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Secure Holding Vault</span>
            <h3 className="text-xl font-bold text-amber-600 truncate">
              KES {computedStats.active_secure_holding_pool.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[10px] text-slate-400">SLA Pending Handover</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Released to Merchants</span>
            <h3 className="text-xl font-bold text-emerald-600 truncate">
              KES {computedStats.total_funds_released.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[10px] text-slate-400">Handover OTP Verified</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600 shrink-0">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Settlement Success Rate</span>
            <h3 className="text-xl font-bold text-rose-600 truncate">
              {computedStats.successful_settlement_rate_pct}%
            </h3>
            <p className="text-[10px] text-slate-400">Total disputes filed: {computedStats.total_disputes_filed}</p>
          </div>
        </div>
      </div>

      {/* 2. Sub-Tabs Header Selection */}
      <div className="flex border-b border-slate-200 bg-white px-6 py-3 rounded-xl border">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveSubTab('orchestration')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeSubTab === 'orchestration'
                ? 'bg-slate-900 text-white'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            Escrow Orchestrator Workspace
          </button>
          <button
            onClick={() => setActiveSubTab('ledger')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeSubTab === 'ledger'
                ? 'bg-slate-900 text-white'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            Double-Entry Audit Ledgers
          </button>
          <button
            onClick={() => setActiveSubTab('rules')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeSubTab === 'rules'
                ? 'bg-slate-900 text-white'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            Dynamic Fee Matrix (SLA rules)
          </button>
          <button
            onClick={() => setActiveSubTab('trust')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeSubTab === 'trust'
                ? 'bg-slate-900 text-white'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            Behavioral Trust Score Ledger
          </button>
        </div>
      </div>

      {/* 3. Tab Contents Layout */}
      {activeSubTab === 'orchestration' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="etoe_orchestrator_workspace">
          {/* List of Escrow Contracts */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col gap-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Escrow Contracts Ledger</h3>
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {dbState.etoe_escrows.map(escrow => {
                const order = dbState.oms_orders.find(o => o.id === escrow.order_id);
                const isSelected = escrow.id === selectedEscrowId;
                const balance = dbState.etoe_escrow_balances.find(b => b.escrow_id === escrow.id);

                return (
                  <div
                    key={escrow.id}
                    onClick={() => setSelectedEscrowId(escrow.id)}
                    className={`p-3.5 rounded-lg border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50/50 border-indigo-200'
                        : 'border-slate-150 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-mono text-xs font-bold text-slate-800">{escrow.escrow_number}</span>
                      <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                        escrow.overall_status === 'Released'
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                          : escrow.overall_status === 'Funded'
                          ? 'bg-blue-50 text-blue-600 border border-blue-100'
                          : escrow.overall_status === 'Disputed_Hold'
                          ? 'bg-rose-50 text-rose-600 border border-rose-100'
                          : escrow.overall_status === 'Refunded'
                          ? 'bg-amber-50 text-amber-600 border border-amber-100'
                          : 'bg-slate-50 text-slate-600 border border-slate-100'
                      }`}>
                        {escrow.overall_status}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-slate-400">
                      <span>Order: {order?.order_number || 'N/A'}</span>
                      <span className="font-semibold text-slate-600">
                        {balance?.holding_balance ? `KES ${balance.holding_balance.toLocaleString()}` : 'KES 0'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center Details Pane */}
          {selectedEscrow ? (
            <div className="lg:col-span-2 flex flex-col gap-6">
              {/* Top Summary Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col gap-4">
                <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-base font-bold text-slate-800">{selectedEscrow.escrow_number}</h4>
                      <span className="px-2.5 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-600 rounded-full">
                        {selectedEscrow.escrow_type} Escrow Model
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Orchestrating secure escrow between <span className="font-semibold text-slate-600">{selectedEscrow.buyer_id}</span> and <span className="font-semibold text-slate-600">{selectedEscrow.merchant_id}</span>
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Held Balance</span>
                    <span className="text-lg font-mono font-bold text-indigo-600">
                      KES {selectedBalance?.holding_balance.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                    </span>
                  </div>
                </div>

                {/* Sub Components: Reservation or Insurance status details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-50/50 p-4 rounded-lg border border-slate-100 flex flex-col gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Compliance Coordinates</span>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Funding Status:</span>
                        <span className="font-semibold text-slate-600">{selectedEscrow.funding_status}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Settlement Status:</span>
                        <span className="font-semibold text-slate-600">{selectedEscrow.settlement_status}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">PSP Provider Account:</span>
                        <span className="font-semibold text-slate-600 font-mono text-[10px]">{selectedEscrow.psp_provider}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50/50 p-4 rounded-lg border border-slate-100 flex flex-col gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Protected Surcharges (Fee Engine)</span>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Estimated Surcharge Total:</span>
                        <span className="font-semibold text-slate-600">
                          KES {dbState.oms_order_price_breakdowns.find(pb => pb.order_id === selectedEscrow.order_id)?.escrow_trust_fee.toLocaleString() || '0'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Cargo Transit Insurance:</span>
                        <span className={`font-semibold ${selectedInsurance?.is_active ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {selectedInsurance ? `${selectedInsurance.insurer} (Active)` : 'Not Protected'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Active Freeze Holds:</span>
                        <span className={`font-semibold ${activeHold ? 'text-rose-500' : 'text-slate-400'}`}>
                          {activeHold ? `YES [${activeHold.hold_reason}]` : 'None'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Secure Compliance Hold Alert Banner if hold is active */}
                {activeHold && (
                  <div className="bg-rose-50 border border-rose-100 p-4 rounded-lg flex gap-3 items-start text-xs text-rose-800">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                    <div>
                      <span className="font-bold">COMPLIANCE WARNING LOCKOUT: Dispute Hold Active [Reason: {activeHold.hold_reason}]</span>
                      <p className="mt-0.5 text-rose-600">{activeHold.description}</p>
                      <button
                        onClick={handleReleaseHold}
                        className="mt-2 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-semibold px-2.5 py-1 rounded-md cursor-pointer flex items-center gap-1.5"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" /> Clear Dispute Hold and Restore Ledger
                      </button>
                    </div>
                  </div>
                )}

                {/* Action Operational Desk Actions Panel */}
                <div className="border-t border-slate-100 pt-4 flex flex-col gap-3">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">Operational Action Controls</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Funding Actions */}
                    <div className="border border-slate-100 rounded-lg p-4 flex flex-col gap-2">
                      <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-indigo-500" /> 1. Funding Desk Gateway
                      </span>
                      <p className="text-[10px] text-slate-400">Receive M-Pesa/Card STK Push deposit trigger webhook signals.</p>
                      <div className="flex gap-1.5 mt-1">
                        <button
                          onClick={() => handleFundEscrow('M-Pesa')}
                          disabled={selectedEscrow.funding_status === 'Fully_Funded'}
                          className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-semibold py-1.5 rounded-md cursor-pointer disabled:opacity-50"
                        >
                          Trigger M-Pesa IPN
                        </button>
                        <button
                          onClick={() => handleFundEscrow('Card')}
                          disabled={selectedEscrow.funding_status === 'Fully_Funded'}
                          className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-semibold py-1.5 rounded-md cursor-pointer disabled:opacity-50"
                        >
                          Trigger Card Webhook
                        </button>
                      </div>
                    </div>

                    {/* Settlement Release Actions */}
                    <div className="border border-slate-100 rounded-lg p-4 flex flex-col gap-2">
                      <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" /> 2. Multi-Factor Release Desk
                      </span>
                      <p className="text-[10px] text-slate-400">Approve transaction payout releases based on compliance benchmarks.</p>
                      <div className="flex flex-col gap-2 mt-1">
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            placeholder="OTP Code (123456)"
                            value={otpInput}
                            onChange={(e) => setOtpInput(e.target.value)}
                            className="flex-1 border border-slate-200 px-2.5 py-1 text-xs rounded-md bg-white focus:outline-none focus:border-indigo-400"
                          />
                          <button
                            onClick={() => handleReleaseEscrow('OTP_Confirmation')}
                            disabled={selectedEscrow.overall_status !== 'Funded' || !!activeHold}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold px-3 py-1 rounded-md cursor-pointer disabled:opacity-50"
                          >
                            Verify OTP Release
                          </button>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => handleReleaseEscrow('Buyer_Confirmation')}
                            disabled={selectedEscrow.overall_status !== 'Funded' || !!activeHold}
                            className="flex-1 border border-slate-200 text-slate-600 hover:bg-slate-50 text-[10px] font-semibold py-1 rounded-md cursor-pointer disabled:opacity-50"
                          >
                            Buyer Deliver Approved
                          </button>
                          <button
                            onClick={() => handleReleaseEscrow('Inspection_Approval')}
                            disabled={selectedEscrow.overall_status !== 'Funded' || !!activeHold}
                            className="flex-1 border border-slate-200 text-slate-600 hover:bg-slate-50 text-[10px] font-semibold py-1 rounded-md cursor-pointer disabled:opacity-50"
                          >
                            Inspector Verified Release
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Dispute Hold / Freeze Actions */}
                    <div className="border border-slate-100 rounded-lg p-4 flex flex-col gap-2">
                      <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <AlertTriangle className="h-4 w-4 text-rose-500" /> 3. Secure Dispute Freeze
                      </span>
                      <p className="text-[10px] text-slate-400">Lock escrow ledger to prevent all payouts during dispute reviews.</p>
                      <div className="flex flex-col gap-2 mt-1">
                        <select
                          value={holdReason}
                          onChange={(e: any) => setHoldReason(e.target.value)}
                          className="border border-slate-200 px-2.5 py-1 text-xs rounded-md bg-white focus:outline-none focus:border-indigo-400"
                        >
                          <option value="Buyer_Dispute">Buyer Dispute Incident</option>
                          <option value="Fraud_Risk">Fraud & Counterfeit Warning</option>
                          <option value="AML_Alert">AML Webhook Alert</option>
                          <option value="Compliance_Audit">Compliance Audit Hold</option>
                        </select>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            placeholder="Hold description notes..."
                            value={holdDescription}
                            onChange={(e) => setHoldDescription(e.target.value)}
                            className="flex-1 border border-slate-200 px-2.5 py-1 text-xs rounded-md bg-white focus:outline-none focus:border-indigo-400"
                          />
                          <button
                            onClick={handleApplyDisputeHold}
                            disabled={!!activeHold || selectedEscrow.overall_status === 'Released' || selectedEscrow.overall_status === 'Refunded'}
                            className="bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-semibold px-3 py-1 rounded-md cursor-pointer disabled:opacity-50 shrink-0"
                          >
                            Apply Hold
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Refund Actions */}
                    <div className="border border-slate-100 rounded-lg p-4 flex flex-col gap-2">
                      <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <XCircle className="h-4 w-4 text-amber-500" /> 4. Refund / Disburse Back
                      </span>
                      <p className="text-[10px] text-slate-400">Disburse complete collateral balances back to buyer wallet.</p>
                      <div className="flex gap-1.5 mt-1">
                        <input
                          type="text"
                          placeholder="Disbursement reason..."
                          value={refundReason}
                          onChange={(e) => setRefundReason(e.target.value)}
                          className="flex-1 border border-slate-200 px-2.5 py-1 text-xs rounded-md bg-white"
                        />
                        <button
                          onClick={handleProcessRefund}
                          disabled={selectedEscrow.overall_status === 'Released' || selectedEscrow.overall_status === 'Refunded'}
                          className="bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-semibold px-3 py-1 rounded-md cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          Refund Buyer
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Timelines */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col gap-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Escrow Security Timelines & Auditing</h4>
                <div className="relative border-l border-slate-150 pl-5 ml-2.5 space-y-4">
                  {selectedTimeline.map(evt => (
                    <div key={evt.id} className="relative text-xs">
                      <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-indigo-500 border-2 border-white ring-4 ring-indigo-50/50 shrink-0" />
                      <div className="flex justify-between items-center mb-0.5">
                        <span className="font-semibold text-slate-800">{evt.title}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{new Date(evt.created_at).toLocaleString()}</span>
                      </div>
                      <p className="text-slate-500">{evt.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
              <ShieldCheck className="h-10 w-10 text-slate-300" />
              <span>Select an escrow contract to inspect compliance lifecycle</span>
            </div>
          )}
        </div>
      )}

      {/* 4. Sub-Tab: Double-Entry Audit Ledger Sheet */}
      {activeSubTab === 'ledger' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col gap-4" id="etoe_double_entry_ledgers">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-800">Double-Entry Immutable Escrow Ledger</h4>
              <p className="text-xs text-slate-400">Strict regulatory compliance ledger sheet with absolute debit-credit parity.</p>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-xs text-slate-500 bg-slate-50 border px-3 py-1 rounded-lg">
              <BookOpen className="h-4 w-4" /> Balanced Trust Accounts
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-400 border-b">
                  <th className="p-3">Posting Time</th>
                  <th className="p-3">Escrow Number</th>
                  <th className="p-3">Posting Reference</th>
                  <th className="p-3">Sub-Ledger Division</th>
                  <th className="p-3 text-right">Debit (Released/Disbursed)</th>
                  <th className="p-3 text-right">Credit (Held Deposits)</th>
                  <th className="p-3">Authorized Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedEscrow ? (
                  selectedLedgerEntries.map(entry => (
                    <tr key={entry.id} className="hover:bg-slate-50/50">
                      <td className="p-3 text-slate-500 font-mono">{new Date(entry.created_at).toLocaleString()}</td>
                      <td className="p-3 font-mono font-semibold text-slate-700">{selectedEscrow.escrow_number}</td>
                      <td className="p-3 text-slate-600">{entry.description}</td>
                      <td className="p-3 font-medium text-slate-700">
                        <span className="px-2 py-0.5 rounded-md text-[10px] bg-slate-100 text-slate-700">
                          {entry.entry_type}
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono text-rose-600 font-semibold">
                        {entry.debit_amount > 0 ? `KES ${entry.debit_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '—'}
                      </td>
                      <td className="p-3 text-right font-mono text-emerald-600 font-semibold">
                        {entry.credit_amount > 0 ? `KES ${entry.credit_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '—'}
                      </td>
                      <td className="p-3 text-slate-400 font-mono text-[10px]">{entry.created_by}</td>
                    </tr>
                  ))
                ) : (
                  dbState.etoe_escrow_ledger_entries.map(entry => {
                    const esc = dbState.etoe_escrows.find(e => e.id === entry.escrow_id);
                    return (
                      <tr key={entry.id} className="hover:bg-slate-50/50">
                        <td className="p-3 text-slate-500 font-mono">{new Date(entry.created_at).toLocaleString()}</td>
                        <td className="p-3 font-mono font-semibold text-slate-700">{esc?.escrow_number || 'N/A'}</td>
                        <td className="p-3 text-slate-600">{entry.description}</td>
                        <td className="p-3 font-medium text-slate-700">
                          <span className="px-2 py-0.5 rounded-md text-[10px] bg-slate-100 text-slate-700">
                            {entry.entry_type}
                          </span>
                        </td>
                        <td className="p-3 text-right font-mono text-rose-600 font-semibold">
                          {entry.debit_amount > 0 ? `KES ${entry.debit_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '—'}
                        </td>
                        <td className="p-3 text-right font-mono text-emerald-600 font-semibold">
                          {entry.credit_amount > 0 ? `KES ${entry.credit_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '—'}
                        </td>
                        <td className="p-3 text-slate-400 font-mono text-[10px]">{entry.created_by}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Sub-Tab: Dynamic Fee Configuration */}
      {activeSubTab === 'rules' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="etoe_fee_matrix">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Add SLA Fee Rule Agreement</h4>
            <form onSubmit={handleAddFeeRule} className="flex flex-col gap-4 text-xs">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-600">Agreement Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Premium Flash Sale Surcharge"
                  value={newRuleName}
                  onChange={(e) => setNewRuleName(e.target.value)}
                  className="border border-slate-200 px-3 py-2 rounded-lg bg-white"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-600">Computation Model</label>
                <select
                  value={newRuleType}
                  onChange={(e: any) => setNewRuleType(e.target.value)}
                  className="border border-slate-200 px-3 py-2 rounded-lg bg-white"
                >
                  <option value="Percentage">Percentage of Subtotal</option>
                  <option value="Fixed">Flat Fixed SLA Rate</option>
                </select>
              </div>

              {newRuleType === 'Percentage' ? (
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-600">Percentage Fee (%)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    max="10"
                    value={newRulePercentage}
                    onChange={(e) => setNewRulePercentage(parseFloat(e.target.value))}
                    className="border border-slate-200 px-3 py-2 rounded-lg bg-white"
                  />
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-slate-600">Fixed Fee (KES)</label>
                  <input
                    type="number"
                    min="0"
                    value={newRuleFixed}
                    onChange={(e) => setNewRuleFixed(parseFloat(e.target.value))}
                    className="border border-slate-200 px-3 py-2 rounded-lg bg-white"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-600">Charged Target Role</label>
                <select
                  value={newRuleTarget}
                  onChange={(e: any) => setNewRuleTarget(e.target.value)}
                  className="border border-slate-200 px-3 py-2 rounded-lg bg-white"
                >
                  <option value="Merchant">Merchant Commission</option>
                  <option value="Buyer">Buyer Escrow Premium</option>
                  <option value="PSP">PSP Gateway Surcharge</option>
                </select>
              </div>

              <button
                type="submit"
                className="mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus className="h-4 w-4" /> Save SLA Rules Override
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Platform Escrow SLA Surcharge Rules</h4>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 border-b">
                    <th className="p-3">Rule Name</th>
                    <th className="p-3">Pricing Style</th>
                    <th className="p-3">Calculated Value</th>
                    <th className="p-3">Target Obligation</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Effective Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dbState.etoe_escrow_fee_rules.map(rule => (
                    <tr key={rule.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-semibold text-slate-800">{rule.rule_name}</td>
                      <td className="p-3">{rule.fee_type}</td>
                      <td className="p-3 font-mono font-semibold text-slate-700">
                        {rule.fee_type === 'Percentage' ? `${rule.fee_percentage}%` : `KES ${rule.fixed_fee_amount.toLocaleString()}`}
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-indigo-50 text-indigo-700 font-semibold">
                          {rule.target_role} Surcharge
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="text-emerald-600 font-semibold">Active</span>
                      </td>
                      <td className="p-3 text-slate-400 font-mono">{new Date(rule.effective_date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 6. Sub-Tab: Behavioral Trust Score Grid */}
      {activeSubTab === 'trust' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="etoe_behavior_trust">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col gap-4">
            <h4 className="text-sm font-bold text-slate-800">Behavioral Scoring Framework</h4>
            <p className="text-xs text-slate-400">
              Safe Buy automatically calculates trust grades based on compliance behavior, delivery SLA success, and audit disputes.
            </p>
            <div className="space-y-4 text-xs mt-2 border-t border-slate-100 pt-4">
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold font-mono">90+</div>
                <div>
                  <span className="font-semibold text-slate-800">Excellent Grade</span>
                  <p className="text-slate-500">Premium checkout privileges, lowest escrow fees (0.5% discount).</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold font-mono">75+</div>
                <div>
                  <span className="font-semibold text-slate-800">Good Grade</span>
                  <p className="text-slate-500">Standard security coverage. Dynamic fees at standard rate.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold font-mono">30+</div>
                <div>
                  <span className="font-semibold text-slate-800">Risky Grade</span>
                  <p className="text-slate-500">Mandatory multi-factor release conditions and pre-shipping audits active.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold font-mono">&lt;30</div>
                <div>
                  <span className="font-semibold text-slate-800">Suspended Grade</span>
                  <p className="text-slate-500">Escrow payouts frozen, account locked out pending human AML review.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Live User Trust Ledger</h4>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 border-b">
                    <th className="p-3">User ID Reference</th>
                    <th className="p-3">Account Role</th>
                    <th className="p-3 text-center">Score (0-100)</th>
                    <th className="p-3">Trust Grade</th>
                    <th className="p-3">Audit Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dbState.etoe_trust_scores.map(ts => (
                    <tr key={ts.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-mono font-semibold text-slate-800">{ts.user_id}</td>
                      <td className="p-3">{ts.user_role}</td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1.5 font-mono font-bold text-slate-700">
                          <span className={`w-2.5 h-2.5 rounded-full ${
                            ts.current_score >= 90
                              ? 'bg-emerald-500'
                              : ts.current_score >= 75
                              ? 'bg-blue-500'
                              : ts.current_score >= 30
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`} />
                          {ts.current_score}
                        </div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          ts.trust_grade === 'Excellent'
                            ? 'bg-emerald-50 text-emerald-700'
                            : ts.trust_grade === 'Good'
                            ? 'bg-blue-50 text-blue-700'
                            : ts.trust_grade === 'Risky'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}>
                          {ts.trust_grade}
                        </span>
                      </td>
                      <td className="p-3 text-slate-400 font-mono">{new Date(ts.updated_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-t border-slate-100 pt-4 mt-2">Compliance Action Logs</h4>
            <div className="space-y-2 max-h-[200px] overflow-y-auto text-xs">
              {dbState.etoe_trust_events.map(te => (
                <div key={te.id} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <div>
                    <span className="font-mono font-bold text-slate-700">{te.user_id}</span>
                    <p className="text-slate-500 mt-0.5">{te.description}</p>
                  </div>
                  <span className={`font-mono font-bold px-2 py-0.5 rounded-md ${te.score_impact >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                    {te.score_impact >= 0 ? `+${te.score_impact}` : te.score_impact} pts
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
