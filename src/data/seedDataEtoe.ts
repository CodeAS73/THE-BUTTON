/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { EtoeEscrow, EtoeEscrowStatusHistory, EtoeEscrowTimeline, EtoeEscrowFunding, EtoeEscrowPaymentAttempt, EtoeEscrowLedgerEntry, EtoeEscrowBalance, EtoeEscrowFeeRule, EtoeEscrowAllocation, EtoeEscrowRelease, EtoeReservationEscrow, EtoeEscrowHold, EtoeEscrowRefund, EtoeEscrowInsurance, EtoeTrustEvent, EtoeTrustScore, DbState } from '../types';

export const initialEscrows: EtoeEscrow[] = [
  {
    id: 'escrow-1-completed',
    escrow_number: 'SB-ESC-20260710-001',
    order_id: 'ord-1-iphone',
    buyer_id: 'buyer-alice',
    merchant_id: 'merchant-skyworld',
    psp_provider: 'M-Pesa Business Wallet',
    escrow_type: 'Standard',
    is_reservation: false,
    is_insured: true,
    overall_status: 'Released',
    funding_status: 'Fully_Funded',
    settlement_status: 'Settled',
    dispute_status: 'No_Dispute',
    closure_status: 'Closed',
    created_at: '2026-07-10T12:00:00Z',
    updated_at: '2026-07-13T10:00:00Z',
    created_by: 'system_checkout',
    updated_by: 'compliance_service'
  },
  {
    id: 'escrow-2-held',
    escrow_number: 'SB-ESC-20260712-002',
    order_id: 'ord-2-multi',
    buyer_id: 'buyer-alice',
    merchant_id: 'merchant-skyworld',
    psp_provider: 'Equity Bank Escrow',
    escrow_type: 'Standard',
    is_reservation: false,
    is_insured: false,
    overall_status: 'Funded',
    funding_status: 'Fully_Funded',
    settlement_status: 'Pending',
    dispute_status: 'No_Dispute',
    closure_status: 'Open',
    created_at: '2026-07-12T14:00:00Z',
    updated_at: '2026-07-13T11:00:00Z',
    created_by: 'system_checkout',
    updated_by: 'ledger_trigger_srv'
  },
  {
    id: 'escrow-3-reservation',
    escrow_number: 'SB-ESC-20260712-003',
    order_id: 'ord-3-res',
    buyer_id: 'buyer-alice',
    merchant_id: 'merchant-skyworld',
    psp_provider: 'Airtel Money Escrow',
    escrow_type: 'Reservation',
    is_reservation: true,
    is_insured: false,
    overall_status: 'Funded',
    funding_status: 'Partially_Funded',
    settlement_status: 'Pending',
    dispute_status: 'No_Dispute',
    closure_status: 'Open',
    created_at: '2026-07-12T09:00:00Z',
    updated_at: '2026-07-12T10:00:00Z',
    created_by: 'system_checkout',
    updated_by: 'ledger_trigger_srv'
  },
  {
    id: 'escrow-4-awaiting',
    escrow_number: 'SB-ESC-20260713-004',
    order_id: 'ord-4-flash',
    buyer_id: 'buyer-alice',
    merchant_id: 'merchant-skyworld',
    psp_provider: 'M-Pesa Business Wallet',
    escrow_type: 'Flash_Sale',
    is_reservation: false,
    is_insured: false,
    overall_status: 'Awaiting_Funding',
    funding_status: 'Unfunded',
    settlement_status: 'Pending',
    dispute_status: 'No_Dispute',
    closure_status: 'Open',
    created_at: '2026-07-13T11:30:00Z',
    updated_at: '2026-07-13T11:30:00Z',
    created_by: 'system_checkout',
    updated_by: 'system_checkout'
  },
  {
    id: 'escrow-5-refunded',
    escrow_number: 'SB-ESC-20260705-005',
    order_id: 'ord-5-returned',
    buyer_id: 'buyer-alice',
    merchant_id: 'merchant-autospares-ke',
    psp_provider: 'Standard Chartered Trust',
    escrow_type: 'Standard',
    is_reservation: false,
    is_insured: true,
    overall_status: 'Refunded',
    funding_status: 'Fully_Funded',
    settlement_status: 'Pending',
    dispute_status: 'Resolved_Refunded',
    closure_status: 'Closed',
    created_at: '2026-07-05T14:30:00Z',
    updated_at: '2026-07-08T16:00:00Z',
    created_by: 'system_checkout',
    updated_by: 'dispute_resolution_service'
  }
];

export const initialEscrowStatusHistory: EtoeEscrowStatusHistory[] = [
  {
    id: 'esh-1',
    escrow_id: 'escrow-1-completed',
    previous_status: 'Awaiting_Funding',
    new_status: 'Funded',
    changed_at: '2026-07-10T12:05:00Z',
    changed_by: 'mpesa_web_receiver',
    reason: 'IPN Instant Payment Notification confirmed 196,125.00 KES deposit.'
  },
  {
    id: 'esh-2',
    escrow_id: 'escrow-1-completed',
    previous_status: 'Funded',
    new_status: 'Released',
    changed_at: '2026-07-13T10:00:00Z',
    changed_by: 'compliance_service',
    reason: 'Successful buyer delivery handover OTP validation + courier geofence proof.'
  },
  {
    id: 'esh-3',
    escrow_id: 'escrow-2-held',
    previous_status: 'Awaiting_Funding',
    new_status: 'Funded',
    changed_at: '2026-07-12T14:15:00Z',
    changed_by: 'mpesa_web_receiver',
    reason: 'Total payable 219,300.00 KES fully captured.'
  }
];

export const initialEscrowTimelines: EtoeEscrowTimeline[] = [
  {
    id: 'etl-1',
    escrow_id: 'escrow-1-completed',
    event_type: 'Escrow_Initialized',
    title: 'Escrow Account Provisioned',
    description: 'Relational escrow record established. Virtual ledger accounts mapped.',
    created_at: '2026-07-10T12:00:00Z'
  },
  {
    id: 'etl-2',
    escrow_id: 'escrow-1-completed',
    event_type: 'Funds_Held_Securely',
    title: 'Escrow Funded Fully',
    description: 'Secure hold applied on KES 196,125.00 in Safe Buy Trust vault.',
    created_at: '2026-07-10T12:05:00Z'
  },
  {
    id: 'etl-3',
    escrow_id: 'escrow-1-completed',
    event_type: 'Release_Approved',
    title: 'Funds Released to Merchant',
    description: 'SLA parameters cleared. Merchant settlement dispatched after successful handovers.',
    created_at: '2026-07-13T10:00:00Z'
  },
  {
    id: 'etl-4',
    escrow_id: 'escrow-2-held',
    event_type: 'Escrow_Initialized',
    title: 'Escrow Accounts Formed',
    description: 'Multi-item basket protection parameters active.',
    created_at: '2026-07-12T14:00:00Z'
  },
  {
    id: 'etl-5',
    escrow_id: 'escrow-2-held',
    event_type: 'Funds_Captured',
    title: 'Vault Escrow Secured',
    description: 'KES 219,300.00 locked under trust guidelines.',
    created_at: '2026-07-12T14:15:00Z'
  }
];

export const initialEscrowFundings: EtoeEscrowFunding[] = [
  {
    id: 'ef-1',
    escrow_id: 'escrow-1-completed',
    funding_source: 'M-Pesa',
    payment_reference: 'TXN-MP-778899',
    psp_reference: 'REG-MP-998877',
    amount: 196125.00,
    fees: 3300.00,
    funding_time: '2026-07-10T12:05:00Z',
    confirmation_status: 'Confirmed'
  },
  {
    id: 'ef-2',
    escrow_id: 'escrow-2-held',
    funding_source: 'M-Pesa',
    payment_reference: 'TXN-MP-881122',
    psp_reference: 'REG-MP-223344',
    amount: 219300.00,
    fees: 3300.00,
    funding_time: '2026-07-12T14:15:00Z',
    confirmation_status: 'Confirmed'
  },
  {
    id: 'ef-3',
    escrow_id: 'escrow-3-reservation',
    funding_source: 'Airtel_Money',
    payment_reference: 'TXN-AM-334455',
    psp_reference: 'REG-AM-554433',
    amount: 50000.00,
    fees: 1500.00,
    funding_time: '2026-07-12T10:00:00Z',
    confirmation_status: 'Confirmed'
  }
];

export const initialEscrowPaymentAttempts: EtoeEscrowPaymentAttempt[] = [
  {
    id: 'epa-1',
    escrow_id: 'escrow-1-completed',
    payment_method: 'M-Pesa STK Push',
    amount: 196125.00,
    status: 'Success',
    error_message: null,
    created_at: '2026-07-10T12:01:00Z'
  },
  {
    id: 'epa-2',
    escrow_id: 'escrow-4-awaiting',
    payment_method: 'Credit Card (Stripe)',
    amount: 156125.00,
    status: 'Failed',
    error_message: 'Insufficient Funds / Card Declined by issuer bank.',
    created_at: '2026-07-13T11:35:00Z'
  }
];

export const initialEscrowLedgerEntries: EtoeEscrowLedgerEntry[] = [
  // Escrow 1: Completed Lifecycle (196,125.00 KES fully posted)
  {
    id: 'ele-1',
    escrow_id: 'escrow-1-completed',
    entry_type: 'Buyer_Payment',
    debit_amount: 0.00,
    credit_amount: 196125.00,
    description: 'Secured buyer deposit via M-Pesa. Reference TXN-MP-778899.',
    created_at: '2026-07-10T12:05:00Z',
    created_by: 'mpesa_web_receiver'
  },
  {
    id: 'ele-2',
    escrow_id: 'escrow-1-completed',
    entry_type: 'Escrow_Trust_Fee',
    debit_amount: 2475.00,
    credit_amount: 0.00,
    description: '1.5% Escrow trust framework fee deducted.',
    created_at: '2026-07-13T10:00:00Z',
    created_by: 'ledger_trigger_srv'
  },
  {
    id: 'ele-3',
    escrow_id: 'escrow-1-completed',
    entry_type: 'Platform_Service_Fee',
    debit_amount: 1650.00,
    credit_amount: 0.00,
    description: '1.0% System coverage guarantee premium fee.',
    created_at: '2026-07-13T10:00:00Z',
    created_by: 'ledger_trigger_srv'
  },
  {
    id: 'ele-4',
    escrow_id: 'escrow-1-completed',
    entry_type: 'Merchant_Success_Fee',
    debit_amount: 5775.00,
    credit_amount: 0.00,
    description: '3.5% Merchant platform commission charged.',
    created_at: '2026-07-13T10:00:00Z',
    created_by: 'ledger_trigger_srv'
  },
  {
    id: 'ele-5',
    escrow_id: 'escrow-1-completed',
    entry_type: 'Insurance_Premium',
    debit_amount: 150.00,
    credit_amount: 0.00,
    description: 'Transit cargo protection coverage premium.',
    created_at: '2026-07-13T10:00:00Z',
    created_by: 'ledger_trigger_srv'
  },
  {
    id: 'ele-6',
    escrow_id: 'escrow-1-completed',
    entry_type: 'Courier_Allocation',
    debit_amount: 450.00,
    credit_amount: 0.00,
    description: 'Logistics fulfillment courier delivery dispatch payout.',
    created_at: '2026-07-13T10:00:00Z',
    created_by: 'ledger_trigger_srv'
  },
  {
    id: 'ele-7',
    escrow_id: 'escrow-1-completed',
    entry_type: 'Merchant_Receivable',
    debit_amount: 185625.00,
    credit_amount: 0.00,
    description: 'Net merchant payout released to Skyworld Holdings.',
    created_at: '2026-07-13T10:00:00Z',
    created_by: 'ledger_trigger_srv'
  },

  // Escrow 2: Currently Held (219,300.00 KES)
  {
    id: 'ele-8',
    escrow_id: 'escrow-2-held',
    entry_type: 'Buyer_Payment',
    debit_amount: 0.00,
    credit_amount: 219300.00,
    description: 'Secured buyer deposit via M-Pesa. Multi-item basket.',
    created_at: '2026-07-12T14:15:00Z',
    created_by: 'mpesa_web_receiver'
  }
];

export const initialEscrowBalances: EtoeEscrowBalance[] = [
  {
    escrow_id: 'escrow-1-completed',
    holding_balance: 0.00,
    released_balance: 185625.00,
    refunded_balance: 0.00,
    disputed_balance: 0.00,
    updated_at: '2026-07-13T10:00:00Z'
  },
  {
    escrow_id: 'escrow-2-held',
    holding_balance: 219300.00,
    released_balance: 0.00,
    refunded_balance: 0.00,
    disputed_balance: 0.00,
    updated_at: '2026-07-12T14:15:00Z'
  },
  {
    escrow_id: 'escrow-3-reservation',
    holding_balance: 50000.00,
    released_balance: 0.00,
    refunded_balance: 0.00,
    disputed_balance: 0.00,
    updated_at: '2026-07-12T10:00:00Z'
  },
  {
    escrow_id: 'escrow-4-awaiting',
    holding_balance: 0.00,
    released_balance: 0.00,
    refunded_balance: 0.00,
    disputed_balance: 0.00,
    updated_at: '2026-07-13T11:30:00Z'
  },
  {
    escrow_id: 'escrow-5-refunded',
    holding_balance: 0.00,
    released_balance: 0.00,
    refunded_balance: 24500.00,
    disputed_balance: 0.00,
    updated_at: '2026-07-08T16:00:00Z'
  }
];

export const initialEscrowFeeRules: EtoeEscrowFeeRule[] = [
  {
    id: 'fr-1',
    rule_name: 'Safe Buy Escrow SLA Framework Cover',
    fee_type: 'Percentage',
    fee_percentage: 1.50,
    fixed_fee_amount: 0.00,
    min_fee: 50.00,
    max_fee: 5000.00,
    target_role: 'Buyer',
    is_active: true,
    effective_date: '2026-01-01T00:00:00Z'
  },
  {
    id: 'fr-2',
    rule_name: 'Platform Service Success Premium',
    fee_type: 'Percentage',
    fee_percentage: 1.00,
    fixed_fee_amount: 0.00,
    min_fee: 20.00,
    max_fee: 2500.00,
    target_role: 'Merchant',
    is_active: true,
    effective_date: '2026-01-01T00:00:00Z'
  },
  {
    id: 'fr-3',
    rule_name: 'Corporate Partner Checkout discount Override',
    fee_type: 'Percentage',
    fee_percentage: 0.50,
    fixed_fee_amount: 0.00,
    min_fee: 10.00,
    max_fee: 1000.00,
    target_role: 'Merchant',
    is_active: true,
    effective_date: '2026-06-01T00:00:00Z'
  }
];

export const initialEscrowAllocations: EtoeEscrowAllocation[] = [
  {
    id: 'alloc-1',
    escrow_id: 'escrow-1-completed',
    target_entity: 'Merchant',
    allocated_amount: 185625.00,
    settlement_status: 'Settled',
    created_at: '2026-07-10T12:05:00Z',
    settled_at: '2026-07-13T10:00:00Z'
  },
  {
    id: 'alloc-2',
    escrow_id: 'escrow-1-completed',
    target_entity: 'Courier',
    allocated_amount: 450.00,
    settlement_status: 'Settled',
    created_at: '2026-07-10T12:05:00Z',
    settled_at: '2026-07-13T10:00:00Z'
  },
  {
    id: 'alloc-3',
    escrow_id: 'escrow-1-completed',
    target_entity: 'Safe_Buy_Revenue',
    allocated_amount: 9900.00,
    settlement_status: 'Settled',
    created_at: '2026-07-10T12:05:00Z',
    settled_at: '2026-07-13T10:00:00Z'
  },
  {
    id: 'alloc-4',
    escrow_id: 'escrow-2-held',
    target_entity: 'Merchant',
    allocated_amount: 205000.00,
    settlement_status: 'Pending',
    created_at: '2026-07-12T14:15:00Z',
    settled_at: null
  }
];

export const initialEscrowReleases: EtoeEscrowRelease[] = [
  {
    id: 'er-1',
    escrow_id: 'escrow-1-completed',
    request_type: 'Buyer_Confirmation',
    amount: 196125.00,
    status: 'Approved',
    authorized_by: 'system_auto_compliance',
    created_at: '2026-07-13T09:55:00Z',
    completed_at: '2026-07-13T10:00:00Z'
  }
];

export const initialReservationEscrows: EtoeReservationEscrow[] = [
  {
    id: 're-1',
    escrow_id: 'escrow-3-reservation',
    deposit_amount: 50000.00,
    balance_amount: 146125.00,
    reservation_status: 'Deposit_Held_Escrow',
    expires_at: '2026-07-19T09:00:00Z',
    extended_until: null,
    merchant_approved_at: '2026-07-12T10:30:00Z',
    auto_cancelled_at: null
  }
];

export const initialEscrowHolds: EtoeEscrowHold[] = [
  {
    id: 'eh-1',
    escrow_id: 'escrow-2-held',
    hold_reason: 'Compliance_Audit',
    hold_status: 'Released',
    description: 'Standard security evaluation check for multi-product titanium purchases over 200,000 KES.',
    created_by: 'compliance_audit_bot',
    created_at: '2026-07-12T14:15:00Z',
    released_at: '2026-07-12T15:00:00Z'
  }
];

export const initialEscrowRefunds: EtoeEscrowRefund[] = [
  {
    id: 'eref-1',
    escrow_id: 'escrow-5-refunded',
    refund_type: 'Full',
    amount: 24500.00,
    status: 'Disbursed',
    reason: 'Buyer return inspected and completed. Product undamaged smart microwave.',
    created_at: '2026-07-08T15:30:00Z'
  }
];

export const initialEscrowInsurances: EtoeEscrowInsurance[] = [
  {
    id: 'ins-1',
    escrow_id: 'escrow-1-completed',
    policy_number: 'POL-SB-20260710-99',
    premium_amount: 150.00,
    coverage_amount: 165000.00,
    insurer: 'CIC General Insurance Kenya',
    is_active: false,
    claim_status: 'No_Claim'
  },
  {
    id: 'ins-2',
    escrow_id: 'escrow-5-refunded',
    policy_number: 'POL-SB-20260705-11',
    premium_amount: 150.00,
    coverage_amount: 24500.00,
    insurer: 'CIC General Insurance Kenya',
    is_active: false,
    claim_status: 'No_Claim'
  }
];

export const initialTrustEvents: EtoeTrustEvent[] = [
  {
    id: 'te-1',
    user_id: 'buyer-alice',
    event_type: 'Successful_Escrow',
    score_impact: 2,
    description: 'Successfully completed high-value checkout SB-ORD-20260710-AB12.',
    created_at: '2026-07-13T10:00:00Z'
  },
  {
    id: 'te-2',
    user_id: 'merchant-skyworld',
    event_type: 'Successful_Escrow',
    score_impact: 3,
    description: 'Successful delivery matching of Natural Titanium iPhone 15 Pro Max without disputes.',
    created_at: '2026-07-13T10:00:00Z'
  }
];

export const initialTrustScores: EtoeTrustScore[] = [
  {
    id: 'ts-1',
    user_id: 'buyer-alice',
    user_role: 'Buyer',
    current_score: 96,
    trust_grade: 'Excellent',
    updated_at: '2026-07-13T10:00:00Z'
  },
  {
    id: 'ts-2',
    user_id: 'merchant-skyworld',
    user_role: 'Merchant',
    current_score: 98,
    trust_grade: 'Excellent',
    updated_at: '2026-07-13T10:00:00Z'
  },
  {
    id: 'ts-3',
    user_id: 'merchant-autospares-ke',
    user_role: 'Merchant',
    current_score: 84,
    trust_grade: 'Good',
    updated_at: '2026-07-08T16:00:00Z'
  }
];

export const enrichDbStateWithEtoe = (baseState: DbState): DbState => {
  return {
    ...baseState,
    etoe_escrows: initialEscrows,
    etoe_escrow_status_history: initialEscrowStatusHistory,
    etoe_escrow_timelines: initialEscrowTimelines,
    etoe_escrow_fundings: initialEscrowFundings,
    etoe_escrow_payment_attempts: initialEscrowPaymentAttempts,
    etoe_escrow_ledger_entries: initialEscrowLedgerEntries,
    etoe_escrow_balances: initialEscrowBalances,
    etoe_escrow_fee_rules: initialEscrowFeeRules,
    etoe_escrow_allocations: initialEscrowAllocations,
    etoe_escrow_releases: initialEscrowReleases,
    etoe_reservation_escrows: initialReservationEscrows,
    etoe_escrow_holds: initialEscrowHolds,
    etoe_escrow_refunds: initialEscrowRefunds,
    etoe_escrow_insurances: initialEscrowInsurances,
    etoe_trust_events: initialTrustEvents,
    etoe_trust_scores: initialTrustScores,
    etoe_statistics: {
      total_escrows_opened: 5,
      total_funds_escrowed: 465425.00,
      total_funds_released: 185625.00,
      total_funds_refunded: 24500.00,
      active_secure_holding_pool: 255300.00,
      total_disputes_filed: 1,
      successful_settlement_rate_pct: 100
    }
  };
};
