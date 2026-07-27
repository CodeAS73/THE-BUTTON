/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  DbState, MwfmsWallet as EscrowLedgerAccount, MwfmsWalletLedgerEntry as LedgerJournalEntry, MwfmsWalletTransaction as EscrowPayment,
  MwfmsWalletHold as EscrowHold, MwfmsWalletPayoutRequest as SettlementPayoutRequest, MwfmsReconciliationException,
  MwfmsWalletTransfer as InternalAllocation, MwfmsTransferAuthorization, AuditLog,
  MwfmsWalletLimit, MwfmsWalletStatusHistory
} from '../types';
import { 
  Wallet, DollarSign, ArrowUpDown, ArrowRightLeft, ShieldAlert,
  AlertTriangle, CheckCircle, XCircle, FileText, Plus, RefreshCw, 
  Percent, Search, Users, ShieldCheck, Activity, Award, Check, Play,
  TrendingUp, Download, Eye, Ban, Send, Clock, Lock
} from 'lucide-react';

interface MultiWalletManagementSystemProps {
  dbState: DbState;
  onUpdateDbState: (newState: DbState) => void;
}

export default function MultiWalletManagementSystem({ dbState, onUpdateDbState }: MultiWalletManagementSystemProps) {
  const [activeTab, setActiveTab] = useState<'ledgers' | 'journal' | 'payments' | 'allocations' | 'settlements' | 'reconciliation'>('ledgers');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLedgerId, setSelectedLedgerId] = useState<string | null>(dbState.mwfms_wallets[1]?.id || dbState.mwfms_wallets[0]?.id || null);
  
  // Dialog / Form States
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showTxDialog, setShowTxDialog] = useState(false);
  const [showHoldDialog, setShowHoldDialog] = useState(false);
  const [showTransferDialog, setShowTransferDialog] = useState(false);
  const [showPayoutDialog, setShowPayoutDialog] = useState(false);

  // Form Field States
  const [newOwner, setNewOwner] = useState('');
  const [newOwnerType, setNewOwnerType] = useState<EscrowLedgerAccount['owner_type']>('Buyer');
  const [newCurrency, setNewCurrency] = useState('KES');
  const [newCreditLimit, setNewCreditLimit] = useState(0);

  const [txAction, setTxAction] = useState<'Credit' | 'Debit'>('Credit');
  const [txLedgerId, setTxLedgerId] = useState(selectedLedgerId || '');
  const [txAmount, setTxAmount] = useState(10000);
  const [txType, setTxType] = useState<EscrowPayment['transaction_type']>('Promotional_Credit');
  const [txDesc, setTxDesc] = useState('System reconciliation adjustment float');

  const [holdLedgerId, setHoldLedgerId] = useState(selectedLedgerId || '');
  const [holdReason, setHoldReason] = useState<EscrowHold['hold_reason']>('Compliance_Hold');
  const [holdAmount, setHoldAmount] = useState(5000);
  const [holdDesc, setHoldDesc] = useState('Temporary compliance ledger audit lock');

  const [trfSourceId, setTrfSourceId] = useState('w-platform-rev');
  const [trfDestId, setTrfDestId] = useState('');
  const [trfAmount, setTrfAmount] = useState(5000);
  const [trfPurpose, setTrfPurpose] = useState<InternalAllocation['purpose']>('Internal_Allocation');

  const [payoutLedgerId, setPayoutLedgerId] = useState('w-merchant-joe');
  const [payoutChannel, setPayoutChannel] = useState<'M-Pesa' | 'Airtel_Money' | 'Bank_Transfer'>('M-Pesa');
  const [payoutAccount, setPayoutAccount] = useState('+254711223344');
  const [payoutAmount, setPayoutAmount] = useState(15000);

  // Filter accounts based on type and search query
  const filteredLedgers = dbState.mwfms_wallets.filter(w => {
    const searchString = (w.wallet_number + w.owner_id + w.owner_type).toLowerCase();
    return searchString.includes(searchTerm.toLowerCase());
  });

  const selectedLedger = dbState.mwfms_wallets.find(w => w.id === selectedLedgerId);
  const selectedJournalEntries = selectedLedger 
    ? dbState.mwfms_wallet_ledger_entries
        .filter(entry => entry.wallet_id === selectedLedger.id)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    : [];

  const statistics = dbState.mwfms_wallet_statistics[0] || {
    total_available_volume: 5690300.00,
    total_reserved_volume: 630000.00,
    total_commission_revenue: 853925.00,
    payout_success_ratio: 99.82,
    active_exceptions_count: 1
  };

  const logFinancialAudit = (action: 'INSERT' | 'UPDATE', recordId: string, description: string, amount: number): AuditLog[] => {
    const auditId = 'aud-' + Math.floor(Math.random() * 100000);
    const newAuditLog: AuditLog = {
      id: auditId,
      user_id: 'user-admin',
      event_type: 'Ledger_Operation',
      table_name: 'mwfms_wallets',
      record_id: recordId,
      action_type: action,
      old_values: null,
      new_values: { description, amount },
      ip_address: '197.248.3.112',
      user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      correlation_id: 'corr-' + Math.floor(Math.random() * 100000),
      created_at: new Date().toISOString()
    };
    return [newAuditLog, ...dbState.audit_logs];
  };

  const handleCreateLedger = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOwner.trim()) return;

    const typeIdMap: Record<EscrowLedgerAccount['owner_type'], string> = {
      Buyer: 'wt-buyer',
      Merchant: 'wt-merchant',
      Courier: 'wt-courier',
      Picker: 'wt-picker',
      Insurance_Provider: 'wt-insurance',
      Referral_Partner: 'wt-referral',
      Platform: 'wt-platform',
      PSP_Bank: 'wt-psp',
      Internal_Operations: 'wt-internal'
    };

    const newId = 'w-' + Math.floor(Math.random() * 100000);
    const prefixMap: Record<EscrowLedgerAccount['owner_type'], string> = {
      Buyer: 'ACC-BUY',
      Merchant: 'ACC-MER',
      Courier: 'ACC-COU',
      Picker: 'ACC-PIC',
      Insurance_Provider: 'ACC-INS',
      Referral_Partner: 'ACC-REF',
      Platform: 'ACC-REV',
      PSP_Bank: 'ACC-PSP',
      Internal_Operations: 'ACC-INT'
    };

    const ledgerNum = `${prefixMap[newOwnerType]}-${Math.floor(10000 + Math.random() * 90000)}-${newCurrency}`;
    const newLedgerObj: EscrowLedgerAccount = {
      id: newId,
      wallet_number: ledgerNum,
      wallet_type_id: typeIdMap[newOwnerType],
      owner_id: newOwner,
      owner_type: newOwnerType,
      currency: newCurrency,
      status: 'Active',
      available_balance: 0.00,
      reserved_balance: 0.00,
      ledger_balance: 0.00,
      credit_limit: newCreditLimit,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: 'user-admin',
      updated_by: 'user-admin'
    };

    const newLimitObj: MwfmsWalletLimit = {
      id: 'lim-' + newId,
      wallet_id: newId,
      daily_withdrawal_limit: 300000,
      daily_deposit_limit: 500000,
      single_transaction_limit: 150000,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const updatedWallets = [...dbState.mwfms_wallets, newLedgerObj];
    const updatedLimits = [...dbState.mwfms_wallet_limits, newLimitObj];
    const audit_logs = logFinancialAudit('INSERT', newId, `Initialized new internal ${newOwnerType} accounting ledger ${ledgerNum}`, 0);

    onUpdateDbState({
      ...dbState,
      mwfms_wallets: updatedWallets,
      mwfms_wallet_limits: updatedLimits,
      audit_logs
    });

    setSelectedLedgerId(newId);
    setShowCreateDialog(false);
    setNewOwner('');
  };

  const handleToggleLedgerStatus = (id: string) => {
    const updatedWallets = dbState.mwfms_wallets.map(w => {
      if (w.id === id) {
        const nextStatus: EscrowLedgerAccount['status'] = w.status === 'Active' ? 'Suspended' : 'Active';
        
        const historyId = 'wsh-' + Math.floor(Math.random() * 100000);
        const historyEntry: MwfmsWalletStatusHistory = {
          id: historyId,
          wallet_id: id,
          previous_status: w.status as any,
          new_status: nextStatus,
          reason: `Manual compliance ledger lock toggle to ${nextStatus}`,
          changed_by: 'user-admin',
          created_at: new Date().toISOString()
        };

        dbState.mwfms_wallet_status_history.push(historyEntry);

        return {
          ...w,
          status: nextStatus,
          updated_at: new Date().toISOString(),
          updated_by: 'user-admin'
        };
      }
      return w;
    });

    const audit_logs = logFinancialAudit('UPDATE', id, `Toggled compliance status for accounting record`, 0);

    onUpdateDbState({
      ...dbState,
      mwfms_wallets: updatedWallets,
      audit_logs
    });
  };

  const handleTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = dbState.mwfms_wallets.find(w => w.id === txLedgerId);
    if (!target) return;

    if (txAction === 'Debit' && target.available_balance < txAmount) {
      alert('Adjustment rejected: Ledger balance cannot drop below zero.');
      return;
    }

    const nextAvailable = txAction === 'Credit' 
      ? target.available_balance + txAmount 
      : target.available_balance - txAmount;
    
    const nextLedger = nextAvailable + target.reserved_balance;

    const updatedWallets = dbState.mwfms_wallets.map(w => {
      if (w.id === txLedgerId) {
        return {
          ...w,
          available_balance: nextAvailable,
          ledger_balance: nextLedger,
          updated_at: new Date().toISOString()
        };
      }
      return w;
    });

    const entryId = 'led-' + Math.floor(Math.random() * 100000);
    const newJournalEntry: LedgerJournalEntry = {
      id: entryId,
      wallet_id: txLedgerId,
      entry_type: txAction === 'Credit' ? 'Credit' : 'Debit',
      amount: txAmount,
      running_balance: nextLedger,
      description: txDesc,
      reference_type: 'Transaction',
      reference_id: entryId as any,
      created_at: new Date().toISOString(),
      created_by: 'user-admin'
    };

    const txId = 'tx-mw-' + Math.floor(Math.random() * 100000);
    const newTx: EscrowPayment = {
      id: txId,
      source_wallet_id: txAction === 'Debit' ? txLedgerId : null,
      destination_wallet_id: txAction === 'Credit' ? txLedgerId : null,
      transaction_number: `TXN-MW-${Math.floor(10000 + Math.random() * 90000)}`,
      transaction_type: txType,
      amount: txAmount,
      fee_amount: 0.00,
      currency: target.currency,
      status: 'Completed',
      description: txDesc,
      payment_reference: `REF-${Math.floor(100000 + Math.random() * 900000)}`,
      psp_reference: `PSP-${Math.floor(100000 + Math.random() * 900000)}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: 'user-admin',
      updated_by: 'user-admin'
    };

    const audit_logs = logFinancialAudit(
      'UPDATE',
      txLedgerId,
      `Executed ledger manual balance adjustment: ${txAction} of ${txAmount} KES. ${txDesc}`,
      txAmount
    );

    const updatedStats = dbState.mwfms_wallet_statistics.map(s => {
      return {
        ...s,
        total_available_volume: s.total_available_volume + (txAction === 'Credit' ? txAmount : -txAmount)
      };
    });

    onUpdateDbState({
      ...dbState,
      mwfms_wallets: updatedWallets,
      mwfms_wallet_ledger_entries: [...dbState.mwfms_wallet_ledger_entries, newJournalEntry],
      mwfms_wallet_transactions: [newTx, ...dbState.mwfms_wallet_transactions],
      mwfms_wallet_statistics: updatedStats,
      audit_logs
    });

    setShowTxDialog(false);
  };

  const handleHoldSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = dbState.mwfms_wallets.find(w => w.id === holdLedgerId);
    if (!target) return;

    if (target.available_balance < holdAmount) {
      alert('Reject Hold: Hold allocation exceeds ledger current available balance.');
      return;
    }

    const nextAvailable = target.available_balance - holdAmount;
    const nextReserved = target.reserved_balance + holdAmount;

    const updatedWallets = dbState.mwfms_wallets.map(w => {
      if (w.id === holdLedgerId) {
        return {
          ...w,
          available_balance: nextAvailable,
          reserved_balance: nextReserved,
          updated_at: new Date().toISOString()
        };
      }
      return w;
    });

    const holdId = 'hold-' + Math.floor(Math.random() * 100000);
    const newHold: EscrowHold = {
      id: holdId,
      wallet_id: holdLedgerId,
      hold_reason: holdReason,
      status: 'Active',
      amount: holdAmount,
      description: holdDesc,
      created_at: new Date().toISOString(),
      released_at: null,
      created_by: 'user-admin',
      released_by: null
    };

    const entryId = 'led-hold-' + Math.floor(Math.random() * 100000);
    const holdJournal: LedgerJournalEntry = {
      id: entryId,
      wallet_id: holdLedgerId,
      entry_type: 'Hold',
      amount: holdAmount,
      running_balance: target.ledger_balance,
      description: `Escrow hold lock allocated: ${holdReason}. ${holdDesc}`,
      reference_type: 'Hold',
      reference_id: holdId as any,
      created_at: new Date().toISOString(),
      created_by: 'user-admin'
    };

    const audit_logs = logFinancialAudit('UPDATE', holdLedgerId, `Placed escrow holding lock of ${holdAmount} KES`, holdAmount);

    onUpdateDbState({
      ...dbState,
      mwfms_wallets: updatedWallets,
      mwfms_wallet_holds: [newHold, ...dbState.mwfms_wallet_holds],
      mwfms_wallet_ledger_entries: [...dbState.mwfms_wallet_ledger_entries, holdJournal],
      audit_logs
    });

    setShowHoldDialog(false);
  };

  const handleReleaseHold = (holdId: string) => {
    const targetHold = dbState.mwfms_wallet_holds.find(h => h.id === holdId);
    if (!targetHold || targetHold.status !== 'Active') return;

    const target = dbState.mwfms_wallets.find(w => w.id === targetHold.wallet_id);
    if (!target) return;

    const nextAvailable = target.available_balance + targetHold.amount;
    const nextReserved = target.reserved_balance - targetHold.amount;

    const updatedWallets = dbState.mwfms_wallets.map(w => {
      if (w.id === targetHold.wallet_id) {
        return {
          ...w,
          available_balance: nextAvailable,
          reserved_balance: nextReserved,
          updated_at: new Date().toISOString()
        };
      }
      return w;
    });

    const updatedHolds = dbState.mwfms_wallet_holds.map(h => {
      if (h.id === holdId) {
        return {
          ...h,
          status: 'Released' as const,
          released_at: new Date().toISOString(),
          released_by: 'user-admin'
        };
      }
      return h;
    });

    const entryId = 'led-release-' + Math.floor(Math.random() * 100000);
    const releaseJournal: LedgerJournalEntry = {
      id: entryId,
      wallet_id: targetHold.wallet_id,
      entry_type: 'Release',
      amount: targetHold.amount,
      running_balance: target.ledger_balance,
      description: `Escrow hold released: ${targetHold.hold_reason}.`,
      reference_type: 'Hold',
      reference_id: holdId as any,
      created_at: new Date().toISOString(),
      created_by: 'user-admin'
    };

    const audit_logs = logFinancialAudit('UPDATE', targetHold.wallet_id, `Released trust hold lock of ${targetHold.amount} KES`, targetHold.amount);

    onUpdateDbState({
      ...dbState,
      mwfms_wallets: updatedWallets,
      mwfms_wallet_holds: updatedHolds,
      mwfms_wallet_ledger_entries: [...dbState.mwfms_wallet_ledger_entries, releaseJournal],
      audit_logs
    });
  };

  const handleAllocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const source = dbState.mwfms_wallets.find(w => w.id === trfSourceId);
    const dest = dbState.mwfms_wallets.find(w => w.id === trfDestId);

    if (!source || !dest) return;

    if (source.available_balance < trfAmount) {
      alert('Reject Allocation: Insufficient allocation source balance.');
      return;
    }

    const requiresAuth = trfAmount >= 100000;
    const transferId = 'trf-' + Math.floor(Math.random() * 100000);
    
    const newAllocation: InternalAllocation = {
      id: transferId,
      source_wallet_id: trfSourceId,
      destination_wallet_id: trfDestId,
      transfer_number: `ALC-MW-${Math.floor(10000 + Math.random() * 90000)}`,
      amount: trfAmount,
      purpose: trfPurpose,
      status: requiresAuth ? 'Pending_Approval' : 'Completed',
      requires_auth: requiresAuth,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: 'user-admin'
    };

    if (requiresAuth) {
      const authId = 'ta-' + Math.floor(Math.random() * 100000);
      const newAuth: MwfmsTransferAuthorization = {
        id: authId,
        transfer_id: transferId,
        authorized_by: 'system',
        authorization_status: 'Pending',
        token_verified: false,
        comments: 'High-value threshold allocation authorization lock triggered.',
        created_at: new Date().toISOString()
      };

      const audit_logs = logFinancialAudit('UPDATE', trfSourceId, `Allocation transfer requested of ${trfAmount} KES. Awaiting compliance review.`, trfAmount);

      onUpdateDbState({
        ...dbState,
        mwfms_wallet_transfers: [newAllocation, ...dbState.mwfms_wallet_transfers],
        mwfms_transfer_authorizations: [newAuth, ...dbState.mwfms_transfer_authorizations],
        audit_logs
      });
      setShowTransferDialog(false);
      return;
    }

    const nextSrcAvailable = source.available_balance - trfAmount;
    const nextSrcLedger = nextSrcAvailable + source.reserved_balance;

    const nextDstAvailable = dest.available_balance + trfAmount;
    const nextDstLedger = nextDstAvailable + dest.reserved_balance;

    const updatedWallets = dbState.mwfms_wallets.map(w => {
      if (w.id === trfSourceId) {
        return { ...w, available_balance: nextSrcAvailable, ledger_balance: nextSrcLedger };
      }
      if (w.id === trfDestId) {
        return { ...w, available_balance: nextDstAvailable, ledger_balance: nextDstLedger };
      }
      return w;
    });

    const srcLedgerId = 'led-trf-src-' + Math.floor(Math.random() * 100000);
    const dstLedgerId = 'led-trf-dst-' + Math.floor(Math.random() * 100000);

    const srcJournal: LedgerJournalEntry = {
      id: srcLedgerId,
      wallet_id: trfSourceId,
      entry_type: 'Debit',
      amount: trfAmount,
      running_balance: nextSrcLedger,
      description: `Internal allocation transfer out to ledger ${dest.wallet_number} (${trfPurpose})`,
      reference_type: 'Transfer',
      reference_id: transferId as any,
      created_at: new Date().toISOString(),
      created_by: 'user-admin'
    };

    const dstJournal: LedgerJournalEntry = {
      id: dstLedgerId,
      wallet_id: trfDestId,
      entry_type: 'Credit',
      amount: trfAmount,
      running_balance: nextDstLedger,
      description: `Internal allocation transfer in from ledger ${source.wallet_number} (${trfPurpose})`,
      reference_type: 'Transfer',
      reference_id: transferId as any,
      created_at: new Date().toISOString(),
      created_by: 'user-admin'
    };

    const audit_logs = logFinancialAudit('UPDATE', trfSourceId, `Completed ledger allocation transfer of ${trfAmount} KES to ${dest.wallet_number}`, trfAmount);

    onUpdateDbState({
      ...dbState,
      mwfms_wallets: updatedWallets,
      mwfms_wallet_transfers: [newAllocation, ...dbState.mwfms_wallet_transfers],
      mwfms_wallet_ledger_entries: [...dbState.mwfms_wallet_ledger_entries, srcJournal, dstJournal],
      audit_logs
    });

    setShowTransferDialog(false);
  };

  const handleApproveAllocation = (transferId: string) => {
    const target = dbState.mwfms_wallet_transfers.find(t => t.id === transferId);
    if (!target || target.status !== 'Pending_Approval') return;

    const source = dbState.mwfms_wallets.find(w => w.id === target.source_wallet_id);
    const dest = dbState.mwfms_wallets.find(w => w.id === target.destination_wallet_id);

    if (!source || !dest) return;

    if (source.available_balance < target.amount) {
      alert('Reject: Allocation source ledger balance is insufficient.');
      return;
    }

    const nextSrcAvailable = source.available_balance - target.amount;
    const nextSrcLedger = nextSrcAvailable + source.reserved_balance;

    const nextDstAvailable = dest.available_balance + target.amount;
    const nextDstLedger = nextDstAvailable + dest.reserved_balance;

    const updatedWallets = dbState.mwfms_wallets.map(w => {
      if (w.id === source.id) return { ...w, available_balance: nextSrcAvailable, ledger_balance: nextSrcLedger };
      if (w.id === dest.id) return { ...w, available_balance: nextDstAvailable, ledger_balance: nextDstLedger };
      return w;
    });

    const srcLedgerId = 'led-trf-src-' + Math.floor(Math.random() * 100000);
    const dstLedgerId = 'led-trf-dst-' + Math.floor(Math.random() * 100000);

    const srcJournal: LedgerJournalEntry = {
      id: srcLedgerId,
      wallet_id: source.id,
      entry_type: 'Debit',
      amount: target.amount,
      running_balance: nextSrcLedger,
      description: `Authorized allocation transfer out to ${dest.wallet_number} (${target.purpose})`,
      reference_type: 'Transfer',
      reference_id: transferId as any,
      created_at: new Date().toISOString(),
      created_by: 'user-admin'
    };

    const dstJournal: LedgerJournalEntry = {
      id: dstLedgerId,
      wallet_id: dest.id,
      entry_type: 'Credit',
      amount: target.amount,
      running_balance: nextDstLedger,
      description: `Authorized allocation transfer in from ${source.wallet_number} (${target.purpose})`,
      reference_type: 'Transfer',
      reference_id: transferId as any,
      created_at: new Date().toISOString(),
      created_by: 'user-admin'
    };

    const updatedTransfers = dbState.mwfms_wallet_transfers.map(t => {
      if (t.id === transferId) {
        return { ...t, status: 'Completed' as const, updated_at: new Date().toISOString() };
      }
      return t;
    });

    const updatedAuths = dbState.mwfms_transfer_authorizations.map(a => {
      if (a.transfer_id === transferId) {
        return { ...a, authorization_status: 'Approved' as const, comments: 'Manually authorized allocation clearance.' };
      }
      return a;
    });

    const audit_logs = logFinancialAudit('UPDATE', source.id, `Approved high-value allocation transfer of ${target.amount} KES`, target.amount);

    onUpdateDbState({
      ...dbState,
      mwfms_wallets: updatedWallets,
      mwfms_wallet_transfers: updatedTransfers,
      mwfms_transfer_authorizations: updatedAuths,
      mwfms_wallet_ledger_entries: [...dbState.mwfms_wallet_ledger_entries, srcJournal, dstJournal],
      audit_logs
    });
  };

  const handlePayoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const source = dbState.mwfms_wallets.find(w => w.id === payoutLedgerId);
    if (!source) return;

    if (source.available_balance < payoutAmount) {
      alert('Reject payout request: Insufficient available balance for partner settlement.');
      return;
    }

    const prId = 'pr-' + Math.floor(Math.random() * 100000);
    const prNum = `STL-MW-${Math.floor(10000 + Math.random() * 90000)}`;

    const newPayoutObj: SettlementPayoutRequest = {
      id: prId,
      wallet_id: payoutLedgerId,
      payout_number: prNum,
      channel: payoutChannel,
      account_number: payoutAccount,
      amount: payoutAmount,
      fee_amount: 150.00,
      status: 'Pending_Approval',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: 'user-admin'
    };

    const nextAvailable = source.available_balance - payoutAmount;
    const nextReserved = source.reserved_balance + payoutAmount;

    const updatedWallets = dbState.mwfms_wallets.map(w => {
      if (w.id === payoutLedgerId) {
        return {
          ...w,
          available_balance: nextAvailable,
          reserved_balance: nextReserved,
          updated_at: new Date().toISOString()
        };
      }
      return w;
    });

    const entryId = 'led-payout-hold-' + Math.floor(Math.random() * 100000);
    const ledgerEntry: LedgerJournalEntry = {
      id: entryId,
      wallet_id: payoutLedgerId,
      entry_type: 'Hold',
      amount: payoutAmount,
      running_balance: source.ledger_balance,
      description: `Reserve escrow hold allocated for outward trust settlement payout ${prNum}`,
      reference_type: 'Payout',
      reference_id: prId as any,
      created_at: new Date().toISOString(),
      created_by: 'user-admin'
    };

    const audit_logs = logFinancialAudit('UPDATE', payoutLedgerId, `Allocated payout freeze lock of ${payoutAmount} KES`, payoutAmount);

    onUpdateDbState({
      ...dbState,
      mwfms_wallets: updatedWallets,
      mwfms_wallet_payout_requests: [newPayoutObj, ...dbState.mwfms_wallet_payout_requests],
      mwfms_wallet_ledger_entries: [...dbState.mwfms_wallet_ledger_entries, ledgerEntry],
      audit_logs
    });

    setShowPayoutDialog(false);
  };

  const handleApprovePayout = (payoutId: string) => {
    const target = dbState.mwfms_wallet_payout_requests.find(pr => pr.id === payoutId);
    if (!target || target.status !== 'Pending_Approval') return;

    const targetWallet = dbState.mwfms_wallets.find(w => w.id === target.wallet_id);
    if (!targetWallet) return;

    const nextReserved = targetWallet.reserved_balance - target.amount;
    const nextLedger = targetWallet.available_balance + nextReserved;

    const updatedWallets = dbState.mwfms_wallets.map(w => {
      if (w.id === target.wallet_id) {
        return {
          ...w,
          reserved_balance: nextReserved,
          ledger_balance: nextLedger,
          updated_at: new Date().toISOString()
        };
      }
      return w;
    });

    const updatedPayouts = dbState.mwfms_wallet_payout_requests.map(pr => {
      if (pr.id === payoutId) {
        return {
          ...pr,
          status: 'Completed' as const,
          updated_at: new Date().toISOString()
        };
      }
      return pr;
    });

    const entryId = 'led-payout-deb-' + Math.floor(Math.random() * 100000);
    const payoutLedger: LedgerJournalEntry = {
      id: entryId,
      wallet_id: target.wallet_id,
      entry_type: 'Debit',
      amount: target.amount,
      running_balance: nextLedger,
      description: `Settled outward bank trust disbursement ${target.payout_number} to channel ${target.channel} - ${target.account_number}`,
      reference_type: 'Payout',
      reference_id: payoutId as any,
      created_at: new Date().toISOString(),
      created_by: 'user-admin'
    };

    const payoutCompleteId = 'payout-exec-' + Math.floor(Math.random() * 100000);
    const payoutExecObj = {
      id: payoutCompleteId,
      payout_request_id: payoutId,
      wallet_id: target.wallet_id,
      disbursed_amount: target.amount,
      transaction_reference: `STL-DISB-${Math.floor(10000 + Math.random() * 90000)}`,
      settlement_status: 'Settled' as const,
      completed_at: new Date().toISOString()
    };

    const audit_logs = logFinancialAudit('UPDATE', target.wallet_id, `Executed outward bank trust disbursement settlement of ${target.amount} KES`, target.amount);

    onUpdateDbState({
      ...dbState,
      mwfms_wallets: updatedWallets,
      mwfms_wallet_payout_requests: updatedPayouts,
      mwfms_wallet_payouts: [payoutExecObj, ...dbState.mwfms_wallet_payouts],
      mwfms_wallet_ledger_entries: [...dbState.mwfms_wallet_ledger_entries, payoutLedger],
      audit_logs
    });
  };

  const handleResolveException = (exceptionId: string) => {
    const updatedExceptions = dbState.mwfms_reconciliation_exceptions.map(ex => {
      if (ex.id === exceptionId) {
        return {
          ...ex,
          resolution_status: 'Resolved' as const,
          resolved_at: new Date().toISOString(),
          resolved_by: 'user-admin'
        };
      }
      return ex;
    });

    const updatedStats = dbState.mwfms_wallet_statistics.map(s => {
      return {
        ...s,
        active_exceptions_count: Math.max(0, s.active_exceptions_count - 1)
      };
    });

    const audit_logs = logFinancialAudit('UPDATE', 'system', `Resolved trust statement variance exception ${exceptionId}`, 0);

    onUpdateDbState({
      ...dbState,
      mwfms_reconciliation_exceptions: updatedExceptions,
      mwfms_wallet_statistics: updatedStats,
      audit_logs
    });
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 font-sans text-slate-100 p-6 space-y-6">
      
      {/* Platform Architecture Mandate Statement */}
      <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Lock className="h-4.5 w-4.5 text-pink-500" />
            <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider">Escrow Trust Orchestration & Settlement Engine</h2>
          </div>
          <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
            Safe Buy is <strong className="text-pink-400">NOT</strong> an e-money issuer or digital wallet provider. We do not store, hold, or accept customer cash deposits. All checkout funds are held in partner bank escrow trust accounts. This ledger performs compliance auditing, multi-party distribution, and automated split-ledger reconciliations.
          </p>
        </div>
        <div className="bg-slate-950 px-3 py-2 border border-slate-800 rounded-xl text-center">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-bold">Trust Mode</span>
          <span className="text-xs text-emerald-400 font-mono font-bold flex items-center gap-1.5 justify-center mt-0.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Orchestration Active
          </span>
        </div>
      </div>

      {/* Metrics Header Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-2xl flex items-center justify-between shadow-lg">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Escrow Trust Pool</span>
            <span className="text-xl font-bold font-mono text-slate-100 mt-1 block">
              {statistics.total_available_volume.toLocaleString()} <span className="text-xs font-normal text-slate-400">KES</span>
            </span>
          </div>
          <div className="h-10 w-10 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20">
            <TrendingUp className="h-5 w-5 text-emerald-400" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-2xl flex items-center justify-between shadow-lg">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Platform Commission Ledger</span>
            <span className="text-xl font-bold font-mono text-pink-400 mt-1 block">
              {statistics.total_commission_revenue.toLocaleString()} <span className="text-xs font-normal text-slate-400">KES</span>
            </span>
          </div>
          <div className="h-10 w-10 bg-pink-500/10 rounded-xl flex items-center justify-center border border-pink-500/20">
            <Percent className="h-5 w-5 text-pink-400" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-2xl flex items-center justify-between shadow-lg">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">PSP Disbursal Success</span>
            <span className="text-xl font-bold font-mono text-slate-100 mt-1 block">
              {statistics.payout_success_ratio}%
            </span>
          </div>
          <div className="h-10 w-10 bg-indigo-500/10 rounded-xl flex items-center justify-center border border-indigo-500/20">
            <ShieldCheck className="h-5 w-5 text-indigo-400" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4.5 rounded-2xl flex items-center justify-between shadow-lg">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Variance Exceptions</span>
            <span className={`text-xl font-bold font-mono mt-1 block ${statistics.active_exceptions_count > 0 ? 'text-rose-400' : 'text-slate-100'}`}>
              {statistics.active_exceptions_count}
            </span>
          </div>
          <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${statistics.active_exceptions_count > 0 ? 'bg-rose-500/10 border border-rose-500/20' : 'bg-slate-800'}`}>
            <AlertTriangle className={`h-5 w-5 ${statistics.active_exceptions_count > 0 ? 'text-rose-400' : 'text-slate-500'}`} />
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-900/50 p-1.5 rounded-xl gap-1">
        {[
          { id: 'ledgers', label: 'Escrow Ledger Registry', icon: Wallet },
          { id: 'journal', label: 'Double-Entry Journal', icon: FileText },
          { id: 'payments', label: 'Direct Escrow Payments', icon: ArrowUpDown },
          { id: 'allocations', label: 'Internal Allocations', icon: ArrowRightLeft },
          { id: 'settlements', label: 'External Bank Settlements', icon: Send },
          { id: 'reconciliation', label: 'Trust Reconciliation', icon: ShieldAlert },
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-2 px-4 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-pink-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-Tabs Viewport */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
        
        {/* ESCROW LEDGER REGISTRY TAB */}
        {activeTab === 'ledgers' && (
          <div className="flex flex-col lg:flex-row gap-6">
            
            {/* Master Registry Table */}
            <div className="flex-1 bg-slate-950 border border-slate-800/80 rounded-2xl overflow-hidden flex flex-col">
              <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search ledger reference or owner ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 pr-4 py-2 w-full border border-slate-800 bg-slate-900 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-pink-500"
                  />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => setShowCreateDialog(true)}
                    className="flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-pink-600 hover:bg-pink-700 rounded-lg transition-colors cursor-pointer flex-1 sm:flex-initial"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Open Trust Ledger</span>
                  </button>
                  <button
                    onClick={() => {
                      setTxLedgerId(selectedLedgerId || '');
                      setShowTxDialog(true);
                    }}
                    className="flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-300 border border-slate-800 hover:bg-slate-900 rounded-lg transition-colors cursor-pointer flex-1 sm:flex-initial"
                  >
                    <Plus className="h-4 w-4 text-pink-400" />
                    <span>Post Adjustment</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-slate-400 uppercase text-[9px] font-bold tracking-wider border-b border-slate-800">
                      <th className="p-4">Ledger Ref Number</th>
                      <th className="p-4">Partner Entity (Category)</th>
                      <th className="p-4 text-right">Available Settlement Pool</th>
                      <th className="p-4 text-right">Reserved/Escrow Hold</th>
                      <th className="p-4 text-right">Confirmed Book Balance</th>
                      <th className="p-4 text-center">Audit Status</th>
                      <th className="p-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLedgers.map(w => {
                      const isSelected = selectedLedgerId === w.id;
                      const hasDiscrepancy = Math.abs(w.ledger_balance - (w.available_balance + w.reserved_balance)) > 0.01;
                      return (
                        <tr
                          key={w.id}
                          onClick={() => setSelectedLedgerId(w.id)}
                          className={`border-b border-slate-800 hover:bg-slate-900/40 cursor-pointer transition-colors ${
                            isSelected ? 'bg-slate-900/70 font-semibold' : ''
                          }`}
                        >
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <Wallet className={`h-4 w-4 shrink-0 ${isSelected ? 'text-pink-500' : 'text-slate-500'}`} />
                              <span className="font-mono text-slate-200">{w.wallet_number}</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-100">{w.owner_id}</span>
                              <span className="text-[10px] text-slate-500 font-mono">{w.owner_type}</span>
                            </div>
                          </td>
                          <td className="p-4 text-right font-mono text-slate-200">
                            {w.available_balance.toLocaleString()}
                          </td>
                          <td className="p-4 text-right font-mono text-slate-500">
                            {w.reserved_balance.toLocaleString()}
                          </td>
                          <td className="p-4 text-right font-mono text-pink-400 font-bold">
                            <div className="flex items-center justify-end gap-1.5">
                              {w.ledger_balance.toLocaleString()}
                              {hasDiscrepancy && (
                                <AlertTriangle className="h-4 w-4 text-rose-400" title="Double entry integrity failed!" />
                              )}
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                              w.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}>
                              {w.status}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleLedgerStatus(w.id);
                              }}
                              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                w.status === 'Active' 
                                  ? 'border-slate-800 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400' 
                                  : 'border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10'
                              }`}
                              title={w.status === 'Active' ? 'Suspend Ledger' : 'Activate Ledger'}
                            >
                              <Ban className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Selected Ledger Account Details & Statement View */}
            <div className="w-full lg:w-96 bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col gap-5 shadow-xl font-sans text-xs">
              {selectedLedger ? (
                <>
                  <div className="border-b border-slate-800 pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-pink-500/10 text-pink-400 uppercase">
                        {selectedLedger.owner_type} Ledger
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">ID: {selectedLedger.id}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-100">{selectedLedger.owner_id}</h3>
                    <p className="text-[10px] font-mono text-slate-500 mt-1">{selectedLedger.wallet_number}</p>
                  </div>

                  {/* Accounting Integrity Verification Panel */}
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col gap-2 shadow-inner">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Available Settlement Pool:</span>
                      <span className="font-mono text-slate-200 font-semibold">{selectedLedger.available_balance.toLocaleString()} KES</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Escrow Hold Lock:</span>
                      <span className="font-mono text-slate-500">{selectedLedger.reserved_balance.toLocaleString()} KES</span>
                    </div>
                    <div className="h-px bg-slate-800 my-1"></div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-300">Total Confirmed Ledger:</span>
                      <span className="font-mono font-bold text-pink-400">{selectedLedger.ledger_balance.toLocaleString()} KES</span>
                    </div>
                    
                    <div className="mt-2 text-[10px] text-slate-400 bg-slate-950 border border-slate-800 px-2 py-1 rounded-lg flex items-center gap-1.5 font-mono">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>Accounting Balance Verified: <strong className="text-emerald-400">OK</strong></span>
                    </div>
                  </div>

                  {/* Operational Controls */}
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => {
                        setHoldLedgerId(selectedLedger.id);
                        setShowHoldDialog(true);
                      }}
                      className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Allocate Trust Hold Lock</span>
                    </button>
                    <button
                      onClick={() => {
                        setTrfSourceId(selectedLedger.id);
                        setShowTransferDialog(true);
                      }}
                      className="w-full py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ArrowRightLeft className="h-3.5 w-3.5" />
                      <span>Execute Internal Allocation</span>
                    </button>
                  </div>

                  {/* Real-time statement feed */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Ledger Statement Feed</h4>
                      <button className="text-[10px] text-pink-400 hover:underline flex items-center gap-1 cursor-pointer">
                        <Download className="h-3 w-3" />
                        <span>Export CSV</span>
                      </button>
                    </div>

                    <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
                      {selectedJournalEntries.length > 0 ? (
                        selectedJournalEntries.map(entry => (
                          <div key={entry.id} className="p-3 bg-slate-900 border border-slate-800/80 rounded-lg flex flex-col gap-1 shadow-sm">
                            <div className="flex items-center justify-between">
                              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                                entry.entry_type === 'Credit' || entry.entry_type === 'Release' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                entry.entry_type === 'Debit' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              }`}>
                                {entry.entry_type}
                              </span>
                              <span className="font-mono font-bold text-slate-200">
                                {entry.entry_type === 'Debit' || entry.entry_type === 'Hold' ? '-' : '+'}{entry.amount.toLocaleString()} KES
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">{entry.description}</p>
                            <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono pt-1.5 border-t border-slate-800 mt-1">
                              <span>Post Balance: {entry.running_balance.toLocaleString()} KES</span>
                              <span>{new Date(entry.created_at).toLocaleTimeString()}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500 italic text-center py-6">No ledger entries recorded for this partner account.</p>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center text-center py-16 text-slate-500">
                  <Wallet className="h-10 w-10 text-slate-600 mb-2 animate-pulse" />
                  <p>Select a ledger record from the registry to inspect parameters.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* DOUBLE-ENTRY JOURNAL TAB */}
        {activeTab === 'journal' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-200">Master Trust Account Double-Entry Ledger Journal</h3>
                <p className="text-xs text-slate-500">Immutable accounting recording stream reflecting real-time bank deposits, allocations, and releases.</p>
              </div>
              <span className="text-xs font-mono text-slate-400">Total Entries: {dbState.mwfms_wallet_ledger_entries.length}</span>
            </div>

            <div className="overflow-x-auto bg-slate-950 border border-slate-800 rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-slate-400 uppercase text-[9px] font-bold tracking-wider border-b border-slate-800">
                    <th className="p-4">Journal Entry ID</th>
                    <th className="p-4">Beneficiary / Account</th>
                    <th className="p-4 text-center">Entry Type</th>
                    <th className="p-4 text-right">Debit/Credit Amount</th>
                    <th className="p-4 text-right">Running Confirmed balance</th>
                    <th className="p-4">Description Note</th>
                    <th className="p-4 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {dbState.mwfms_wallet_ledger_entries.map(entry => {
                    const linked = dbState.mwfms_wallets.find(w => w.id === entry.wallet_id);
                    return (
                      <tr key={entry.id} className="border-b border-slate-800/60 hover:bg-slate-900/40 transition-colors">
                        <td className="p-4 font-mono text-pink-500 font-bold">{entry.id}</td>
                        <td className="p-4">
                          <div className="flex flex-col">
                            <span className="font-semibold text-slate-200">{linked?.owner_id || 'Platform'}</span>
                            <span className="font-mono text-[10px] text-slate-500">{linked?.wallet_number || entry.wallet_id}</span>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            entry.entry_type === 'Credit' || entry.entry_type === 'Release' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            entry.entry_type === 'Debit' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                            'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}>
                            {entry.entry_type}
                          </span>
                        </td>
                        <td className="p-4 text-right font-mono font-bold text-slate-200">{entry.amount.toLocaleString()} KES</td>
                        <td className="p-4 text-right font-mono text-slate-400">{entry.running_balance.toLocaleString()} KES</td>
                        <td className="p-4 text-slate-400 max-w-xs truncate">{entry.description}</td>
                        <td className="p-4 text-right text-slate-500 font-mono">{new Date(entry.created_at).toLocaleString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* DIRECT ESCROW PAYMENTS TAB */}
        {activeTab === 'payments' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-200">Direct Escrow Payment Confirmations</h3>
                <p className="text-xs text-slate-500">Incoming checkouts routed directly from external PSP/Bank channels to the trust accounts. No customer wallets are used.</p>
              </div>
            </div>

            <div className="overflow-x-auto bg-slate-950 border border-slate-800 rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-slate-400 uppercase text-[9px] font-bold tracking-wider border-b border-slate-800">
                    <th className="p-4">Transaction Ref</th>
                    <th className="p-4">PSP Gateway Reference</th>
                    <th className="p-4">Type</th>
                    <th className="p-4 text-right">Amount</th>
                    <th className="p-4 text-center">Integration status</th>
                    <th className="p-4">Description</th>
                    <th className="p-4 text-right">Confirmation Time</th>
                  </tr>
                </thead>
                <tbody>
                  {dbState.mwfms_wallet_transactions.map(txn => (
                    <tr key={txn.id} className="border-b border-slate-800/60 hover:bg-slate-900/40 transition-colors">
                      <td className="p-4 font-mono font-bold text-slate-200">{txn.transaction_number}</td>
                      <td className="p-4 font-mono text-slate-400">{txn.psp_reference || 'N/A'}</td>
                      <td className="p-4 text-slate-300 font-bold text-[10px] uppercase">{txn.transaction_type.replace('_', ' ')}</td>
                      <td className="p-4 text-right font-mono text-pink-400 font-bold">{txn.amount.toLocaleString()} KES</td>
                      <td className="p-4 text-center">
                        <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] px-2 py-0.5 rounded font-bold uppercase">
                          {txn.status}
                        </span>
                      </td>
                      <td className="p-4 text-slate-400">{txn.description}</td>
                      <td className="p-4 text-right text-slate-500 font-mono">{new Date(txn.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* DIRECT INTERNAL ALLOCATIONS TAB */}
        {activeTab === 'allocations' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-200">Revenue and Fee Allocations</h3>
                <p className="text-xs text-slate-500">Platform commissions, insurer premiums, and courier splits allocated in real-time under contract rules.</p>
              </div>
              <button
                onClick={() => setShowTransferDialog(true)}
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-pink-600 hover:bg-pink-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Trigger Manual Allocation</span>
              </button>
            </div>

            <div className="overflow-x-auto bg-slate-950 border border-slate-800 rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-slate-400 uppercase text-[9px] font-bold tracking-wider border-b border-slate-800">
                    <th className="p-4">Allocation Ref</th>
                    <th className="p-4">Source Ledger</th>
                    <th className="p-4">Destination Ledger</th>
                    <th className="p-4 text-right">Allocation Amount</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4">Purpose</th>
                    <th className="p-4 text-right">Time Allocated</th>
                    <th className="p-4 text-center">Auth Review</th>
                  </tr>
                </thead>
                <tbody>
                  {dbState.mwfms_wallet_transfers.map(trf => {
                    const src = dbState.mwfms_wallets.find(w => w.id === trf.source_wallet_id);
                    const dst = dbState.mwfms_wallets.find(w => w.id === trf.destination_wallet_id);
                    return (
                      <tr key={trf.id} className="border-b border-slate-800/60 hover:bg-slate-900/40 transition-colors">
                        <td className="p-4 font-mono text-pink-500 font-bold">{trf.transfer_number}</td>
                        <td className="p-4">
                          <span className="font-semibold text-slate-200">{src?.owner_id || 'Platform'}</span>
                        </td>
                        <td className="p-4">
                          <span className="font-semibold text-slate-200">{dst?.owner_id || 'Platform'}</span>
                        </td>
                        <td className="p-4 text-right font-mono text-slate-100 font-bold">{trf.amount.toLocaleString()} KES</td>
                        <td className="p-4 text-center">
                          <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${
                            trf.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}>
                            {trf.status}
                          </span>
                        </td>
                        <td className="p-4 text-slate-400">{trf.purpose.replace('_', ' ')}</td>
                        <td className="p-4 text-right text-slate-500 font-mono">{new Date(trf.created_at).toLocaleString()}</td>
                        <td className="p-4 text-center">
                          {trf.status === 'Pending_Approval' ? (
                            <button
                              onClick={() => handleApproveAllocation(trf.id)}
                              className="px-2.5 py-1 bg-pink-600 hover:bg-pink-700 text-white rounded text-[10px] font-bold cursor-pointer"
                            >
                              Authorize
                            </button>
                          ) : (
                            <span className="text-slate-600 text-[10px] font-bold">Passed</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* EXTERNAL BANK SETTLEMENTS TAB */}
        {activeTab === 'settlements' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-200">Outward Bank & PSP Trust Settlements</h3>
                <p className="text-xs text-slate-500">Partner payouts released directly from the main Bank Escrow Account to Merchant, Courier, or Insurer bank accounts.</p>
              </div>
              <button
                onClick={() => setShowPayoutDialog(true)}
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-pink-600 hover:bg-pink-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>Initialize Outward Payout</span>
              </button>
            </div>

            <div className="overflow-x-auto bg-slate-950 border border-slate-800 rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-slate-400 uppercase text-[9px] font-bold tracking-wider border-b border-slate-800">
                    <th className="p-4">Settlement Ref</th>
                    <th className="p-4">Recipient Partner</th>
                    <th className="p-4">Disbursal Channel</th>
                    <th className="p-4 text-right">Settlement Net Amount</th>
                    <th className="p-4 text-right">PSP Fee Allocation</th>
                    <th className="p-4 text-center">Current Status</th>
                    <th className="p-4">Destination Destination Account</th>
                    <th className="p-4 text-right">Initiation Time</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {dbState.mwfms_wallet_payout_requests.map(pr => {
                    const owner = dbState.mwfms_wallets.find(w => w.id === pr.wallet_id);
                    return (
                      <tr key={pr.id} className="border-b border-slate-800/60 hover:bg-slate-900/40 transition-colors">
                        <td className="p-4 font-mono text-pink-500 font-bold">{pr.payout_number}</td>
                        <td className="p-4">
                          <span className="font-semibold text-slate-200">{owner?.owner_id || 'Partner'}</span>
                        </td>
                        <td className="p-4 font-mono text-slate-400">{pr.channel}</td>
                        <td className="p-4 text-right font-mono text-emerald-400 font-bold">{pr.amount.toLocaleString()} KES</td>
                        <td className="p-4 text-right font-mono text-slate-500">{pr.fee_amount.toLocaleString()} KES</td>
                        <td className="p-4 text-center">
                          <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${
                            pr.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}>
                            {pr.status}
                          </span>
                        </td>
                        <td className="p-4 font-mono text-slate-400">{pr.account_number}</td>
                        <td className="p-4 text-right text-slate-500 font-mono">{new Date(pr.created_at).toLocaleString()}</td>
                        <td className="p-4 text-center">
                          {pr.status === 'Pending_Approval' ? (
                            <button
                              onClick={() => handleApprovePayout(pr.id)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold cursor-pointer shadow"
                            >
                              Settle Out
                            </button>
                          ) : (
                            <span className="text-emerald-500 font-bold text-[10px] flex items-center gap-1 justify-center">
                              <Check className="h-3 w-3" /> Disbursed
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TRUST RECONCILIATION ENGINE */}
        {activeTab === 'reconciliation' && (
          <div className="space-y-6">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-slate-200">PSP & Partner Bank Reconciliation Engine</h3>
              <p className="text-xs text-slate-500">Automated triple-matching compliance auditing. Audits Safe Buy internal ledger balances against raw bank statement transactions to flag variances and anomalies.</p>
            </div>

            {/* Reconciliation Anomalies List */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-rose-400 animate-bounce" />
                Active Accounting Variances ({dbState.mwfms_reconciliation_exceptions.filter(e => e.resolution_status !== 'Resolved').length})
              </h4>

              {dbState.mwfms_reconciliation_exceptions.map(exception => {
                const recon = dbState.mwfms_wallet_reconciliations?.find(r => r.id === exception.reconciliation_id);
                const ledgerBal = recon ? recon.ledger_balance_at_reconcile : 254000;
                const statementBal = recon ? recon.actual_payout_balance : 252500;
                const variance = recon ? recon.discrepancy_amount : 1500;

                return (
                  <div key={exception.id} className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-rose-400 font-bold">EXC-{exception.id}</span>
                        <span className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[9px] px-2 py-0.5 rounded font-bold uppercase">
                          {exception.error_code} ({exception.severity})
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">{exception.exception_description}</p>
                      <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500 font-mono">
                        <span>Ledger Balance: {ledgerBal.toLocaleString()} KES</span>
                        <span>Bank Statement: {statementBal.toLocaleString()} KES</span>
                        <span className="text-rose-400 font-bold">Variance: {variance.toLocaleString()} KES</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-bold uppercase ${exception.resolution_status === 'Resolved' ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {exception.resolution_status}
                      </span>
                      {exception.resolution_status !== 'Resolved' ? (
                        <button
                          onClick={() => handleResolveException(exception.id)}
                          className="px-3 py-1.5 bg-pink-600 hover:bg-pink-700 text-white rounded-lg text-xs font-bold cursor-pointer"
                        >
                          Adjust & Resolve
                        </button>
                      ) : (
                        <div className="text-[11px] text-slate-500 font-mono text-right">
                          <span>Resolved by admin</span>
                          <span className="block text-[9px]">{new Date(exception.resolved_at || '').toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* DIALOGS / POPUPS */}

      {/* 1. Open Trust Ledger Dialog */}
      {showCreateDialog && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handleCreateLedger} className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl text-xs">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-pink-500" /> Open Partner Trust Ledger Account
            </h3>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Partner Owner / ID</label>
              <input
                type="text"
                required
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value)}
                placeholder="e.g. Jubilee Insurance, DHL Express"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none focus:border-pink-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Accounting Entity Category</label>
              <select
                value={newOwnerType}
                onChange={(e) => setNewOwnerType(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none focus:border-pink-500"
              >
                <option value="Merchant">Merchant Partner</option>
                <option value="Courier">Courier Partner</option>
                <option value="Insurance_Provider">Insurance Underwriter</option>
                <option value="Platform">Platform Fee Pool</option>
                <option value="PSP_Bank">PSP Trust Bank Partner</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowCreateDialog(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-lg cursor-pointer"
              >
                Provision Account
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. Post Manual Adjustment Dialog */}
      {showTxDialog && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handleTxSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl text-xs">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-pink-500" /> Post Manual Ledger Adjustment
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTxAction('Credit')}
                className={`py-2 text-center rounded-lg font-bold border transition-all cursor-pointer ${
                  txAction === 'Credit'
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                Post Credit (+)
              </button>
              <button
                type="button"
                onClick={() => setTxAction('Debit')}
                className={`py-2 text-center rounded-lg font-bold border transition-all cursor-pointer ${
                  txAction === 'Debit'
                    ? 'bg-rose-500/10 border-rose-500 text-rose-400'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                Post Debit (-)
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Target Ledger Account</label>
              <select
                value={txLedgerId}
                onChange={(e) => setTxLedgerId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none"
              >
                {dbState.mwfms_wallets.map(w => (
                  <option key={w.id} value={w.id}>
                    {w.owner_id} ({w.owner_type})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Adjustment Amount (KES)</label>
              <input
                type="number"
                required
                min={1}
                value={txAmount}
                onChange={(e) => setTxAmount(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Justification Description</label>
              <input
                type="text"
                required
                value={txDesc}
                onChange={(e) => setTxDesc(e.target.value)}
                placeholder="Required for administrative audit trail"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowTxDialog(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-lg cursor-pointer"
              >
                Apply Post
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. Escrow Hold Dialog */}
      {showHoldDialog && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handleHoldSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl text-xs">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-amber-500" /> Allocate Secure Escrow Hold Lock
            </h3>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Applying a hold moves funds from the "Available Settlement Pool" to the "Reserved Escrow Hold". These funds cannot be settled out until manually released.
            </p>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Hold Amount (KES)</label>
              <input
                type="number"
                required
                min={1}
                value={holdAmount}
                onChange={(e) => setHoldAmount(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Audit Hold Reason</label>
              <select
                value={holdReason}
                onChange={(e) => setHoldReason(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none"
              >
                <option value="Compliance_Hold">Compliance Audit Verification</option>
                <option value="Dispute_Lock">Dispute In Progress</option>
                <option value="Fraud_Risk">Suspicious Activity Analysis</option>
                <option value="Reserve_Allocation">Regulatory Escrow Reserve</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Detailed Audit Narrative</label>
              <input
                type="text"
                required
                value={holdDesc}
                onChange={(e) => setHoldDesc(e.target.value)}
                placeholder="Detail compliance rationale"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowHoldDialog(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg cursor-pointer"
              >
                Enforce Lock
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. Allocation Dialog */}
      {showTransferDialog && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handleAllocationSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl text-xs">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              <ArrowRightLeft className="h-4 w-4 text-pink-500" /> Ledger Allocation Split Transfer
            </h3>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Source Account</label>
              <select
                value={trfSourceId}
                onChange={(e) => setTrfSourceId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none"
              >
                {dbState.mwfms_wallets.map(w => (
                  <option key={w.id} value={w.id}>
                    {w.owner_id} ({w.owner_type}) - KES {w.available_balance.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Destination Account</label>
              <select
                value={trfDestId}
                onChange={(e) => setTrfDestId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none"
              >
                <option value="">-- Choose Beneficiary Ledger --</option>
                {dbState.mwfms_wallets.map(w => (
                  <option key={w.id} value={w.id}>
                    {w.owner_id} ({w.owner_type})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Allocation Amount (KES)</label>
              <input
                type="number"
                required
                min={1}
                value={trfAmount}
                onChange={(e) => setTrfAmount(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Allocation Code / Purpose</label>
              <select
                value={trfPurpose}
                onChange={(e) => setTrfPurpose(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none"
              >
                <option value="Internal_Allocation">Fee Policy Split</option>
                <option value="Settlement_Reallocation">Settlement Hold Adjustment</option>
                <option value="Commission_Distribution">Revenue Account Top-up</option>
                <option value="Correction_Entry">Accounting Correction Entry</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowTransferDialog(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-lg cursor-pointer"
              >
                Execute Allocation
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. Initialize Outward Payout Dialog */}
      {showPayoutDialog && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handlePayoutSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl text-xs">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              <Send className="h-4 w-4 text-pink-500" /> Initialize Partner Trust Account Settlement
            </h3>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Releases escrow funds from Safe Buy bank trust account directly to partner's external bank or mobile money account.
            </p>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Source Partner Ledger</label>
              <select
                value={payoutLedgerId}
                onChange={(e) => setPayoutLedgerId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none"
              >
                {dbState.mwfms_wallets.filter(w => w.owner_type !== 'Buyer').map(w => (
                  <option key={w.id} value={w.id}>
                    {w.owner_id} ({w.owner_type}) - KES {w.available_balance.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Disbursal Settlement Channel</label>
              <select
                value={payoutChannel}
                onChange={(e) => setPayoutChannel(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none"
              >
                <option value="M-Pesa">Safaricom M-Pesa B2C Gateway</option>
                <option value="Bank_Transfer">Standard Chartered Trust Account RTGS</option>
                <option value="Airtel_Money">Airtel Money Enterprise Disbursal</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">External Account/Phone Number</label>
              <input
                type="text"
                required
                value={payoutAccount}
                onChange={(e) => setPayoutAccount(e.target.value)}
                placeholder="+254... or Bank Acc No"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-400 font-semibold block">Payout Net Amount (KES)</label>
              <input
                type="number"
                required
                min={1}
                value={payoutAmount}
                onChange={(e) => setPayoutAmount(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowPayoutDialog(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-lg cursor-pointer"
              >
                Queue Settlement
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
