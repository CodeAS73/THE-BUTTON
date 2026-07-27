/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  MwfmsWalletType, MwfmsWallet, MwfmsWalletStatusHistory, MwfmsWalletLimit,
  MwfmsWalletLedgerEntry, MwfmsWalletBalanceHistory, MwfmsWalletTransaction,
  MwfmsWalletTransfer, MwfmsTransferAuthorization, MwfmsWalletHold,
  MwfmsWalletReserve, MwfmsWalletCommission, MwfmsWalletPayoutRequest,
  MwfmsWalletPayoutApproval, MwfmsWalletPayout, MwfmsWalletRefund,
  MwfmsWalletReversal, MwfmsWalletChargeback, MwfmsWalletReconciliation,
  MwfmsReconciliationException, MwfmsReconciliationBatch, MwfmsWalletStatistics,
  MwfmsWalletBalanceSnapshot
} from '../types';

export const seedWalletTypes: MwfmsWalletType[] = [
  { id: 'wt-buyer', type_name: 'Buyer', description: 'Personal wallet for purchasing and holding refundable secure funds' },
  { id: 'wt-merchant', type_name: 'Merchant', description: 'Business wallet for listing sales, settled escrows, and payout requests' },
  { id: 'wt-courier', type_name: 'Courier', description: 'Earnings and disbursement wallet for courier and field delivery logistics partners' },
  { id: 'wt-picker', type_name: 'Picker', description: 'In-store agent picking commissions and micro-earnings account' },
  { id: 'wt-insurance', type_name: 'Insurance_Provider', description: 'Allocated escrow coverage premiums and liability pools' },
  { id: 'wt-referral', type_name: 'Referral_Partner', description: 'Referral program payouts and growth partner tracking' },
  { id: 'wt-platform', type_name: 'Platform', description: 'Platform primary fee pool, operational revenues, and success splits' },
  { id: 'wt-psp', type_name: 'PSP_Bank', description: 'Clearing account for bank and payment gateway settlement reconciliations' },
  { id: 'wt-internal', type_name: 'Internal_Operations', description: 'Promotional credits and discretionary reserve allocations' }
];

export const seedWallets: MwfmsWallet[] = [
  {
    id: 'w-platform-rev',
    wallet_number: 'SB-REV-99812-KES',
    wallet_type_id: 'wt-platform',
    owner_id: 'platform-safebuy',
    owner_type: 'Platform',
    currency: 'KES',
    status: 'Active',
    available_balance: 850300.00,
    reserved_balance: 50000.00,
    ledger_balance: 900300.00,
    credit_limit: 0.00,
    created_at: '2026-07-01T08:00:00Z',
    updated_at: '2026-07-13T10:00:00Z',
    created_by: 'system',
    updated_by: 'system'
  },
  {
    id: 'w-merchant-joe',
    wallet_number: 'SB-MER-30041-KES',
    wallet_type_id: 'wt-merchant',
    owner_id: 'merchant-joe',
    owner_type: 'Merchant',
    currency: 'KES',
    status: 'Active',
    available_balance: 145000.00,
    reserved_balance: 80000.00,
    ledger_balance: 225000.00,
    credit_limit: 0.00,
    created_at: '2026-07-03T11:00:00Z',
    updated_at: '2026-07-13T12:00:00Z',
    created_by: 'system',
    updated_by: 'system'
  },
  {
    id: 'w-buyer-alice',
    wallet_number: 'SB-BUY-10023-KES',
    wallet_type_id: 'wt-buyer',
    owner_id: 'user-buyer',
    owner_type: 'Buyer',
    currency: 'KES',
    status: 'Active',
    available_balance: 12500.00,
    reserved_balance: 32000.00,
    ledger_balance: 44500.00,
    credit_limit: 0.00,
    created_at: '2026-07-10T15:45:00Z',
    updated_at: '2026-07-13T11:30:00Z',
    created_by: 'system',
    updated_by: 'system'
  },
  {
    id: 'w-courier-partner',
    wallet_number: 'SB-COU-55092-KES',
    wallet_type_id: 'wt-courier',
    owner_id: 'courier-standard',
    owner_type: 'Courier',
    currency: 'KES',
    status: 'Active',
    available_balance: 24300.00,
    reserved_balance: 0.00,
    ledger_balance: 24300.00,
    credit_limit: 0.00,
    created_at: '2026-07-05T09:00:00Z',
    updated_at: '2026-07-13T12:00:00Z',
    created_by: 'system',
    updated_by: 'system'
  },
  {
    id: 'w-picker-agent',
    wallet_number: 'SB-PIC-41002-KES',
    wallet_type_id: 'wt-picker',
    owner_id: 'picker-standard',
    owner_type: 'Picker',
    currency: 'KES',
    status: 'Active',
    available_balance: 8900.00,
    reserved_balance: 0.00,
    ledger_balance: 8900.00,
    created_at: '2026-07-06T10:00:00Z',
    updated_at: '2026-07-13T11:00:00Z',
    credit_limit: 0.00,
    created_by: 'system',
    updated_by: 'system'
  },
  {
    id: 'w-insurance-provider',
    wallet_number: 'SB-INS-11003-KES',
    wallet_type_id: 'wt-insurance',
    owner_id: 'insurance-lead',
    owner_type: 'Insurance_Provider',
    currency: 'KES',
    status: 'Active',
    available_balance: 55000.00,
    reserved_balance: 0.00,
    ledger_balance: 55000.00,
    credit_limit: 0.00,
    created_at: '2026-07-02T10:00:00Z',
    updated_at: '2026-07-13T10:00:00Z',
    created_by: 'system',
    updated_by: 'system'
  },
  {
    id: 'w-referral-partner',
    wallet_number: 'SB-REF-22014-KES',
    wallet_type_id: 'wt-referral',
    owner_id: 'referral-lead',
    owner_type: 'Referral_Partner',
    currency: 'KES',
    status: 'Active',
    available_balance: 14500.00,
    reserved_balance: 0.00,
    ledger_balance: 14500.00,
    credit_limit: 0.00,
    created_at: '2026-07-02T10:00:00Z',
    updated_at: '2026-07-13T10:00:00Z',
    created_by: 'system',
    updated_by: 'system'
  },
  {
    id: 'w-psp-settlement',
    wallet_number: 'SB-PSP-77002-KES',
    wallet_type_id: 'wt-psp',
    owner_id: 'bank-mpesa-settlement',
    owner_type: 'PSP_Bank',
    currency: 'KES',
    status: 'Active',
    available_balance: 4500000.00,
    reserved_balance: 500000.00,
    ledger_balance: 5000000.00,
    credit_limit: 1000000.00,
    created_at: '2026-07-01T08:00:00Z',
    updated_at: '2026-07-13T12:00:00Z',
    created_by: 'system',
    updated_by: 'system'
  }
];

export const seedWalletStatusHistory: MwfmsWalletStatusHistory[] = [
  {
    id: 'wsh-1',
    wallet_id: 'w-merchant-joe',
    previous_status: 'None',
    new_status: 'Active',
    reason: 'Initial compliance review approved and wallet provisioned',
    changed_by: 'user-compliance',
    created_at: '2026-07-03T11:00:00Z'
  },
  {
    id: 'wsh-2',
    wallet_id: 'w-buyer-alice',
    previous_status: 'None',
    new_status: 'Active',
    reason: 'Customer verification pass, mobile phone link complete',
    changed_by: 'user-admin',
    created_at: '2026-07-10T15:45:00Z'
  }
];

export const seedWalletLimits: MwfmsWalletLimit[] = [
  {
    id: 'lim-platform',
    wallet_id: 'w-platform-rev',
    daily_withdrawal_limit: 1000000.00,
    daily_deposit_limit: 10000000.00,
    single_transaction_limit: 500000.00,
    is_active: true,
    created_at: '2026-07-01T08:00:00Z',
    updated_at: '2026-07-01T08:00:00Z'
  },
  {
    id: 'lim-merchant',
    wallet_id: 'w-merchant-joe',
    daily_withdrawal_limit: 300000.00,
    daily_deposit_limit: 800000.00,
    single_transaction_limit: 150000.00,
    is_active: true,
    created_at: '2026-07-03T11:00:00Z',
    updated_at: '2026-07-03T11:00:00Z'
  },
  {
    id: 'lim-buyer',
    wallet_id: 'w-buyer-alice',
    daily_withdrawal_limit: 150000.00,
    daily_deposit_limit: 300000.00,
    single_transaction_limit: 70000.00,
    is_active: true,
    created_at: '2026-07-10T15:45:00Z',
    updated_at: '2026-07-10T15:45:00Z'
  }
];

export const seedWalletLedgerEntries: MwfmsWalletLedgerEntry[] = [
  // Platform Ledger
  {
    id: 'led-plat-1',
    wallet_id: 'w-platform-rev',
    entry_type: 'Credit',
    amount: 800300.00,
    running_balance: 800300.00,
    description: 'Accumulated escrow commission revenues for merchant success fees',
    reference_type: 'Transaction',
    reference_id: 'tx-fin-101',
    created_at: '2026-07-12T10:00:00Z',
    created_by: 'system'
  },
  {
    id: 'led-plat-2',
    wallet_id: 'w-platform-rev',
    entry_type: 'Credit',
    amount: 50000.00,
    running_balance: 850300.00,
    description: 'Platform service commission allocated from dispute resolution payout #112',
    reference_type: 'Adjustment',
    reference_id: 'tx-fin-102',
    created_at: '2026-07-13T09:00:00Z',
    created_by: 'user-admin'
  },
  {
    id: 'led-plat-3',
    wallet_id: 'w-platform-rev',
    entry_type: 'Hold',
    amount: 50000.00,
    running_balance: 900300.00,
    description: 'Mandatory operational float reserve freeze',
    reference_type: 'Hold',
    reference_id: 'hold-plat-909',
    created_at: '2026-07-13T10:00:00Z',
    created_by: 'system'
  },

  // Merchant Joe Ledger
  {
    id: 'led-mer-1',
    wallet_id: 'w-merchant-joe',
    entry_type: 'Credit',
    amount: 145000.00,
    running_balance: 145000.00,
    description: 'Settled funds disbursed from Escrow #SB-ESC-88902',
    reference_type: 'Transaction',
    reference_id: 'tx-fin-101',
    created_at: '2026-07-12T11:00:00Z',
    created_by: 'system'
  },
  {
    id: 'led-mer-2',
    wallet_id: 'w-merchant-joe',
    entry_type: 'Hold',
    amount: 80000.00,
    running_balance: 225000.00,
    description: 'Funds frozen due to active buyer product compliance dispute dispute-buyer-alice',
    reference_type: 'Hold',
    reference_id: 'hold-mer-701',
    created_at: '2026-07-13T12:00:00Z',
    created_by: 'system'
  },

  // Buyer Alice Ledger
  {
    id: 'led-buy-1',
    wallet_id: 'w-buyer-alice',
    entry_type: 'Credit',
    amount: 12500.00,
    running_balance: 12500.00,
    description: 'Direct Mobile Money deposit via M-Pesa API checkout',
    reference_type: 'Transaction',
    reference_id: 'tx-fin-103',
    created_at: '2026-07-12T15:30:00Z',
    created_by: 'system'
  },
  {
    id: 'led-buy-2',
    wallet_id: 'w-buyer-alice',
    entry_type: 'Hold',
    amount: 32000.00,
    running_balance: 44500.00,
    description: 'Escrow funding reservation for order SB-ORD-90231',
    reference_type: 'Hold',
    reference_id: 'hold-buy-702',
    created_at: '2026-07-13T11:30:00Z',
    created_by: 'system'
  }
];

export const seedWalletBalanceHistory: MwfmsWalletBalanceHistory[] = [
  {
    id: 'bh-1',
    wallet_id: 'w-merchant-joe',
    available_balance: 145000.00,
    reserved_balance: 0.00,
    ledger_balance: 145000.00,
    recorded_at: '2026-07-12T23:59:59Z'
  },
  {
    id: 'bh-2',
    wallet_id: 'w-merchant-joe',
    available_balance: 145000.00,
    reserved_balance: 80000.00,
    ledger_balance: 225000.00,
    recorded_at: '2026-07-13T12:00:00Z'
  }
];

export const seedWalletTransactions: MwfmsWalletTransaction[] = [
  {
    id: 'tx-fin-101',
    source_wallet_id: 'w-psp-settlement',
    destination_wallet_id: 'w-merchant-joe',
    transaction_number: 'TXN-MW-88201',
    transaction_type: 'Merchant_Settlement',
    amount: 145000.00,
    fee_amount: 500.00,
    currency: 'KES',
    status: 'Completed',
    description: 'Successful settlement disbursement of finalized escrow #SB-ESC-88902',
    payment_reference: 'MPESA-SE-88029A',
    psp_reference: 'MP-DISB-99827',
    created_at: '2026-07-12T11:00:00Z',
    updated_at: '2026-07-12T11:00:00Z',
    created_by: 'system',
    updated_by: 'system'
  },
  {
    id: 'tx-fin-102',
    source_wallet_id: 'w-buyer-alice',
    destination_wallet_id: 'w-platform-rev',
    transaction_number: 'TXN-MW-88202',
    transaction_type: 'Escrow_Funding',
    amount: 50000.00,
    fee_amount: 1000.00,
    currency: 'KES',
    status: 'Completed',
    description: 'Platform escrow management service fee share',
    payment_reference: 'MPESA-FE-228911',
    psp_reference: 'MP-SETT-33411',
    created_at: '2026-07-13T09:00:00Z',
    updated_at: '2026-07-13T09:00:00Z',
    created_by: 'user-admin',
    updated_by: 'user-admin'
  },
  {
    id: 'tx-fin-103',
    source_wallet_id: null,
    destination_wallet_id: 'w-buyer-alice',
    transaction_number: 'TXN-MW-88203',
    transaction_type: 'Promotional_Credit',
    amount: 12500.00,
    fee_amount: 0.00,
    currency: 'KES',
    status: 'Completed',
    description: 'System onboarding promotional credit allocation for Alice Wanjiku',
    payment_reference: null,
    psp_reference: null,
    created_at: '2026-07-12T15:30:00Z',
    updated_at: '2026-07-12T15:30:00Z',
    created_by: 'system',
    updated_by: 'system'
  }
];

export const seedWalletTransfers: MwfmsWalletTransfer[] = [
  {
    id: 'trf-101',
    source_wallet_id: 'w-platform-rev',
    destination_wallet_id: 'w-referral-partner',
    transfer_number: 'TRF-MW-99101',
    amount: 4500.00,
    purpose: 'Commission_Distribution',
    status: 'Completed',
    requires_auth: false,
    created_at: '2026-07-12T14:00:00Z',
    updated_at: '2026-07-12T14:00:00Z',
    created_by: 'system'
  },
  {
    id: 'trf-102',
    source_wallet_id: 'w-platform-rev',
    destination_wallet_id: 'w-courier-partner',
    transfer_number: 'TRF-MW-99102',
    amount: 12000.00,
    purpose: 'Internal_Allocation',
    status: 'Pending_Approval',
    requires_auth: true,
    created_at: '2026-07-13T12:30:00Z',
    updated_at: '2026-07-13T12:30:00Z',
    created_by: 'user-admin'
  }
];

export const seedTransferAuthorizations: MwfmsTransferAuthorization[] = [
  {
    id: 'ta-1',
    transfer_id: 'trf-102',
    authorized_by: 'user-admin',
    authorization_status: 'Pending',
    token_verified: false,
    comments: 'Awaiting secondary visual review of the courier delivery milestones log',
    created_at: '2026-07-13T12:35:00Z'
  }
];

export const seedWalletHolds: MwfmsWalletHold[] = [
  {
    id: 'hold-mer-701',
    wallet_id: 'w-merchant-joe',
    hold_reason: 'Dispute_Hold',
    status: 'Active',
    amount: 80000.00,
    description: 'Client dispute filed for incorrect item delivery specs on order #SB-ORD-90231',
    created_at: '2026-07-13T12:00:00Z',
    released_at: null,
    created_by: 'system',
    released_by: null
  },
  {
    id: 'hold-buy-702',
    wallet_id: 'w-buyer-alice',
    hold_reason: 'Escrow_Hold',
    status: 'Active',
    amount: 32000.00,
    description: 'Active escrow protection hold for pending product verification',
    created_at: '2026-07-13T11:30:00Z',
    released_at: null,
    created_by: 'system',
    released_by: null
  }
];

export const seedWalletReserves: MwfmsWalletReserve[] = [
  {
    id: 'res-1',
    wallet_id: 'w-platform-rev',
    reserve_reason: 'Statutory compliance tax withholding buffer',
    amount: 15000.00,
    is_active: true,
    created_at: '2026-07-01T08:00:00Z',
    released_at: null
  }
];

export const seedWalletCommissions: MwfmsWalletCommission[] = [
  {
    id: 'comm-101',
    transaction_id: 'tx-fin-101',
    allocation_type: 'Platform_Service_Fee',
    percentage_rate: 2.50,
    allocated_amount: 3625.00,
    recipient_wallet_id: 'w-platform-rev',
    status: 'Allocated',
    created_at: '2026-07-12T11:00:00Z'
  },
  {
    id: 'comm-102',
    transaction_id: 'tx-fin-101',
    allocation_type: 'Referral_Commission',
    percentage_rate: 1.00,
    allocated_amount: 1450.00,
    recipient_wallet_id: 'w-referral-partner',
    status: 'Allocated',
    created_at: '2026-07-12T11:00:00Z'
  }
];

export const seedWalletPayoutRequests: MwfmsWalletPayoutRequest[] = [
  {
    id: 'pr-101',
    wallet_id: 'w-merchant-joe',
    payout_number: 'PAY-MW-88902',
    channel: 'M-Pesa',
    account_number: '+254733445566',
    amount: 50000.00,
    fee_amount: 150.00,
    status: 'Approved',
    created_at: '2026-07-13T10:00:00Z',
    updated_at: '2026-07-13T10:30:00Z',
    created_by: 'merchant_joe'
  }
];

export const seedWalletPayoutApprovals: MwfmsWalletPayoutApproval[] = [
  {
    id: 'pa-1',
    payout_request_id: 'pr-101',
    approver_id: 'user-admin',
    approver_role: 'Finance_Manager',
    status: 'Approved',
    comments: 'Payout request amount is within threshold. Instant M-Pesa disbursement verified.',
    approved_at: '2026-07-13T10:30:00Z'
  }
];

export const seedWalletPayouts: MwfmsWalletPayout[] = [
  {
    id: 'pay-1',
    payout_request_id: 'pr-101',
    wallet_id: 'w-merchant-joe',
    disbursed_amount: 50000.00,
    transaction_reference: 'MP-POUT-30018',
    settlement_status: 'Settled',
    completed_at: '2026-07-13T10:31:00Z'
  }
];

export const seedWalletRefunds: MwfmsWalletRefund[] = [
  {
    id: 'ref-1',
    wallet_id: 'w-buyer-alice',
    reference_escrow_id: null,
    reference_order_id: null,
    refund_type: 'Full',
    amount: 15000.00,
    reason: 'Defective item returned by picker pre-shipment',
    status: 'Approved',
    created_at: '2026-07-12T18:00:00Z',
    updated_at: '2026-07-12T19:00:00Z'
  }
];

export const seedWalletReversals: MwfmsWalletReversal[] = [];

export const seedWalletChargebacks: MwfmsWalletChargeback[] = [
  {
    id: 'cb-1',
    wallet_id: 'w-merchant-joe',
    transaction_reference: 'VISA-CHB-99812',
    chargeback_amount: 22000.00,
    fee_amount: 1500.00,
    dispute_status: 'Under_Review',
    created_at: '2026-07-11T14:00:00Z',
    updated_at: '2026-07-11T14:00:00Z'
  }
];

export const seedReconciliationBatches: MwfmsReconciliationBatch[] = [
  {
    id: 'batch-reconcile-1',
    batch_number: 'REC-B-20260713-01',
    reconciliation_date: '2026-07-13T00:00:00Z',
    total_wallets_scanned: 8,
    total_exceptions_found: 1,
    status: 'Completed_With_Exceptions',
    created_at: '2026-07-13T00:05:00Z'
  }
];

export const seedWalletReconciliations: MwfmsWalletReconciliation[] = [
  {
    id: 'rec-w-1',
    reconciliation_batch_id: 'batch-reconcile-1',
    wallet_id: 'w-merchant-joe',
    ledger_balance_at_reconcile: 225000.00,
    actual_payout_balance: 225000.00,
    discrepancy_amount: 0.00,
    reconciliation_status: 'Matched',
    resolution_notes: 'Balances perfectly aligned with double-entry ledgers',
    reconciled_at: '2026-07-13T01:00:00Z',
    reconciled_by: 'automated-job'
  },
  {
    id: 'rec-w-2',
    reconciliation_batch_id: 'batch-reconcile-1',
    wallet_id: 'w-courier-partner',
    ledger_balance_at_reconcile: 24300.00,
    actual_payout_balance: 23800.00,
    discrepancy_amount: -500.00,
    reconciliation_status: 'Exception',
    resolution_notes: 'Variance under investigation. Potential missing mobile money withdrawal ledger sync.',
    reconciled_at: '2026-07-13T01:05:00Z',
    reconciled_by: 'automated-job'
  }
];

export const seedReconciliationExceptions: MwfmsReconciliationException[] = [
  {
    id: 'ex-1',
    reconciliation_id: 'rec-w-2',
    severity: 'Medium',
    error_code: 'ERR-MW-VAL-DISCREPANCY',
    exception_description: 'Reconciliation task identified 500.00 KES negative discrepancy on wallet SB-COU-55092-KES',
    resolution_status: 'Open',
    resolved_at: null,
    resolved_by: null
  }
];

export const seedWalletStatistics: MwfmsWalletStatistics[] = [
  {
    id: 'stats-current',
    total_available_volume: 5690300.00,
    total_reserved_volume: 630000.00,
    total_commission_revenue: 853925.00,
    payout_success_ratio: 99.82,
    active_exceptions_count: 1,
    recorded_at: '2026-07-13T12:00:00Z'
  }
];

export const seedWalletBalanceSnapshots: MwfmsWalletBalanceSnapshot[] = [
  {
    id: 'snap-1',
    wallet_id: 'w-merchant-joe',
    ledger_balance: 225000.00,
    available_balance: 145000.00,
    reserved_balance: 80000.00,
    snapshot_date: '2026-07-13T00:00:00Z'
  }
];

import { DbState } from '../types';

export function enrichDbStateWithMwfms(state: DbState): DbState {
  return {
    ...state,
    mwfms_wallet_types: [...seedWalletTypes],
    mwfms_wallets: [...seedWallets],
    mwfms_wallet_status_history: [...seedWalletStatusHistory],
    mwfms_wallet_limits: [...seedWalletLimits],
    mwfms_wallet_ledger_entries: [...seedWalletLedgerEntries],
    mwfms_wallet_balance_history: [...seedWalletBalanceHistory],
    mwfms_wallet_transactions: [...seedWalletTransactions],
    mwfms_wallet_transfers: [...seedWalletTransfers],
    mwfms_transfer_authorizations: [...seedTransferAuthorizations],
    mwfms_wallet_holds: [...seedWalletHolds],
    mwfms_wallet_reserves: [...seedWalletReserves],
    mwfms_wallet_commissions: [...seedWalletCommissions],
    mwfms_wallet_payout_requests: [...seedWalletPayoutRequests],
    mwfms_wallet_payout_approvals: [...seedWalletPayoutApprovals],
    mwfms_wallet_payouts: [...seedWalletPayouts],
    mwfms_wallet_refunds: [...seedWalletRefunds],
    mwfms_wallet_reversals: [...seedWalletReversals],
    mwfms_wallet_chargebacks: [...seedWalletChargebacks],
    mwfms_wallet_reconciliations: [...seedWalletReconciliations],
    mwfms_reconciliation_exceptions: [...seedReconciliationExceptions],
    mwfms_reconciliation_batches: [...seedReconciliationBatches],
    mwfms_wallet_statistics: [...seedWalletStatistics],
    mwfms_wallet_balance_snapshots: [...seedWalletBalanceSnapshots]
  };
}

