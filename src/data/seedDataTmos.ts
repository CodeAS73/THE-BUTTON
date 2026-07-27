import { 
  TmosTransaction, TmosTransactionStatusHistory, TmosPaymentTransaction,
  TmosSettlementTransaction, TmosRefundTransaction, TmosReconciliation,
  TmosRiskScore, TmosTransactionStatistics, DbState
} from '../types';

export const seedTmosTransactions: TmosTransaction[] = [
  {
    id: 'tx-tmos-1',
    transaction_number: 'TXN-2026-0001',
    order_reference: 'ord-101',
    escrow_reference: 'escrow-90812',
    wallet_reference_source: 'SB-BUY-10023-KES',
    wallet_reference_dest: 'SB-MER-30041-KES',
    payment_reference: 'MPESA-TX9928A',
    psp_reference: 'PSP-MPESA-882910',
    transaction_type: 'Escrow Funding',
    transaction_status: 'Settled',
    initiating_party_id: 'user-buyer',
    initiating_party_type: 'Buyer',
    counterparty_id: 'merchant-joe',
    counterparty_type: 'Merchant',
    currency: 'KES',
    gross_amount: 15000,
    net_amount: 14625,
    fee_amount: 375,
    created_at: '2026-07-12T10:00:00Z',
    updated_at: '2026-07-12T10:15:00Z',
    created_by: 'system',
    updated_by: 'system'
  },
  {
    id: 'tx-tmos-2',
    transaction_number: 'TXN-2026-0002',
    order_reference: 'ord-102',
    escrow_reference: 'escrow-90813',
    wallet_reference_source: 'SB-BUY-10023-KES',
    wallet_reference_dest: 'SB-MER-30041-KES',
    payment_reference: 'MPESA-TX9928B',
    psp_reference: 'PSP-MPESA-882911',
    transaction_type: 'Escrow Funding',
    transaction_status: 'Released',
    initiating_party_id: 'user-buyer',
    initiating_party_type: 'Buyer',
    counterparty_id: 'merchant-joe',
    counterparty_type: 'Merchant',
    currency: 'KES',
    gross_amount: 25000,
    net_amount: 24375,
    fee_amount: 625,
    created_at: '2026-07-13T09:00:00Z',
    updated_at: '2026-07-13T14:00:00Z',
    created_by: 'system',
    updated_by: 'system'
  },
  {
    id: 'tx-tmos-3',
    transaction_number: 'TXN-2026-0003',
    order_reference: 'ord-103',
    escrow_reference: 'escrow-90814',
    wallet_reference_source: 'SB-BUY-10023-KES',
    wallet_reference_dest: 'SB-MER-30041-KES',
    payment_reference: 'MPESA-TX9928C',
    psp_reference: 'PSP-MPESA-882912',
    transaction_type: 'Escrow Funding',
    transaction_status: 'Pending',
    initiating_party_id: 'user-buyer',
    initiating_party_type: 'Buyer',
    counterparty_id: 'merchant-joe',
    counterparty_type: 'Merchant',
    currency: 'KES',
    gross_amount: 180000,
    net_amount: 175500,
    fee_amount: 4500,
    created_at: '2026-07-13T11:00:00Z',
    updated_at: '2026-07-13T11:00:00Z',
    created_by: 'system',
    updated_by: 'system'
  },
  {
    id: 'tx-tmos-4',
    transaction_number: 'TXN-2026-0004',
    order_reference: 'ord-104',
    escrow_reference: 'escrow-90815',
    wallet_reference_source: 'SB-BUY-10023-KES',
    wallet_reference_dest: 'SB-MER-30041-KES',
    payment_reference: 'MPESA-TX9928D',
    psp_reference: 'PSP-MPESA-882913',
    transaction_type: 'Escrow Funding',
    transaction_status: 'Held',
    initiating_party_id: 'user-buyer',
    initiating_party_type: 'Buyer',
    counterparty_id: 'merchant-joe',
    counterparty_type: 'Merchant',
    currency: 'KES',
    gross_amount: 32000,
    net_amount: 31200,
    fee_amount: 800,
    created_at: '2026-07-13T11:30:00Z',
    updated_at: '2026-07-13T12:00:00Z',
    created_by: 'system',
    updated_by: 'system'
  }
];

export const seedTmosRiskScores: TmosRiskScore[] = [
  {
    id: 'rs-tmos-1',
    transaction_id: 'tx-tmos-1',
    risk_score: 12,
    fraud_flagged: false,
    aml_status: 'Pass',
    velocity_score: 15,
    duplicate_detected: false,
    high_value_flag: false,
    suspicious_activity_indicators: [],
    updated_at: '2026-07-12T10:05:00Z'
  },
  {
    id: 'rs-tmos-2',
    transaction_id: 'tx-tmos-2',
    risk_score: 18,
    fraud_flagged: false,
    aml_status: 'Pass',
    velocity_score: 15,
    duplicate_detected: false,
    high_value_flag: false,
    suspicious_activity_indicators: [],
    updated_at: '2026-07-13T09:05:00Z'
  },
  {
    id: 'rs-tmos-3',
    transaction_id: 'tx-tmos-3',
    risk_score: 65,
    fraud_flagged: true,
    aml_status: 'Under_Review',
    velocity_score: 45,
    duplicate_detected: false,
    high_value_flag: true,
    suspicious_activity_indicators: ['High-value transaction exceeds 150,000 KES standard limit'],
    updated_at: '2026-07-13T11:05:00Z'
  },
  {
    id: 'rs-tmos-4',
    transaction_id: 'tx-tmos-4',
    risk_score: 24,
    fraud_flagged: false,
    aml_status: 'Pass',
    velocity_score: 22,
    duplicate_detected: false,
    high_value_flag: false,
    suspicious_activity_indicators: [],
    updated_at: '2026-07-13T11:35:00Z'
  }
];

export const seedTmosTransactionStatusHistory: TmosTransactionStatusHistory[] = [
  {
    id: 'tsh-tmos-1',
    transaction_id: 'tx-tmos-1',
    previous_status: 'Created',
    new_status: 'Settled',
    reason: 'Successful payment and fast settlement execution.',
    changed_by: 'system',
    created_at: '2026-07-12T10:15:00Z'
  },
  {
    id: 'tsh-tmos-2',
    transaction_id: 'tx-tmos-2',
    previous_status: 'Created',
    new_status: 'Released',
    reason: 'Escrow released upon successful package delivery confirmation.',
    changed_by: 'system',
    created_at: '2026-07-13T14:00:00Z'
  }
];

export const seedTmosPaymentTransactions: TmosPaymentTransaction[] = [
  {
    id: 'pt-tmos-1',
    transaction_id: 'tx-tmos-1',
    provider: 'M-Pesa',
    external_reference: 'MPESA-TX9928A',
    final_status: 'Success'
  },
  {
    id: 'pt-tmos-2',
    transaction_id: 'tx-tmos-2',
    provider: 'M-Pesa',
    external_reference: 'MPESA-TX9928B',
    final_status: 'Success'
  }
];

export const seedTmosSettlementTransactions: TmosSettlementTransaction[] = [
  {
    id: 'st-tmos-1',
    settlement_batch_id: 'sb-batch-101',
    recipient_id: 'merchant-joe',
    recipient_type: 'Merchant',
    amount: 14625,
    status: 'Settled',
    bank_reference: 'BANK-SETTLE-0021A',
    created_at: '2026-07-12T15:00:00Z'
  }
];

export const seedTmosRefundTransactions: TmosRefundTransaction[] = [];

export const seedTmosReconciliations: TmosReconciliation[] = [
  {
    id: 'recon-tmos-1',
    transaction_id: 'tx-tmos-1',
    external_reference: 'MPESA-TX9928A',
    internal_amount: 15000,
    external_amount: 15000,
    discrepancy_amount: 0,
    status: 'Matched',
    variance_reason: null,
    reconciled_at: '2026-07-12T12:00:00Z',
    reconciled_by: 'System Reconciler'
  },
  {
    id: 'recon-tmos-2',
    transaction_id: 'tx-tmos-2',
    external_reference: 'MPESA-TX9928B',
    internal_amount: 25000,
    external_amount: 25000,
    discrepancy_amount: 0,
    status: 'Matched',
    variance_reason: null,
    reconciled_at: '2026-07-13T10:00:00Z',
    reconciled_by: 'System Reconciler'
  }
];

export const seedTmosStatistics: TmosTransactionStatistics[] = [
  {
    id: 'stat-global',
    total_volume_count: 4,
    total_value_kes: 252000,
    fee_revenue_kes: 6300,
    success_rate: 75.00,
    fraud_flag_rate: 25.00,
    recorded_at: '2026-07-13T12:00:00Z'
  }
];

export function enrichDbStateWithTmos(state: DbState): DbState {
  return {
    ...state,
    tmos_transactions: [...seedTmosTransactions],
    tmos_transaction_types: [
      { id: 'type-escrow', code: 'ESCROW_FUNDING', name: 'Escrow Funding', description: 'Buyer deposit held in platform trust pool.' },
      { id: 'type-payout', code: 'MERCHANT_DISBURSEMENT', name: 'Merchant Disbursement', description: 'Final payouts to seller bank details.' }
    ],
    tmos_transaction_status_history: [...seedTmosTransactionStatusHistory],
    tmos_payment_transactions: [...seedTmosPaymentTransactions],
    tmos_payment_confirmations: [],
    tmos_payment_failures: [],
    tmos_settlement_batches: [
      { id: 'sb-batch-101', batch_number: 'BATCH-2026-001', processed_at: '2026-07-12T15:00:00Z', total_amount: 14625, status: 'Completed' }
    ],
    tmos_settlement_transactions: [...seedTmosSettlementTransactions],
    tmos_settlement_exceptions: [],
    tmos_refund_transactions: [...seedTmosRefundTransactions],
    tmos_reversal_transactions: [],
    tmos_chargeback_transactions: [],
    tmos_reconciliations: [...seedTmosReconciliations],
    tmos_risk_scores: [...seedTmosRiskScores],
    tmos_statistics: [...seedTmosStatistics]
  };
}
