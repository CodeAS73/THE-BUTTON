/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DataDictionaryEntry } from '../types';

export const dataDictionaryEtoe: DataDictionaryEntry[] = [
  // etoe_escrows
  {
    tableName: 'etoe_escrows',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Globally unique identifier for the escrow protection contract.'
  },
  {
    tableName: 'etoe_escrows',
    columnName: 'escrow_number',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Compliance-auditable sequence number (e.g., SB-ESC-2026-X).'
  },
  {
    tableName: 'etoe_escrows',
    columnName: 'order_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'oms_orders',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key to the source shopping basket checkout order.'
  },
  {
    tableName: 'etoe_escrows',
    columnName: 'buyer_id',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique identifier of the buyer whose funds are under protection.'
  },
  {
    tableName: 'etoe_escrows',
    columnName: 'merchant_id',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique identifier of the seller receiving the payout after delivery.'
  },
  {
    tableName: 'etoe_escrows',
    columnName: 'psp_provider',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Payment Service Provider handling intermediate trust accounts.'
  },
  {
    tableName: 'etoe_escrows',
    columnName: 'escrow_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Standard',
    description: 'Protection model category. Options: Standard, Reservation, Flash_Sale.'
  },
  {
    tableName: 'etoe_escrows',
    columnName: 'overall_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Awaiting_Funding',
    description: 'Central lifecycle coordinate. Options: Awaiting_Funding, Funded, Released, Disputed_Hold, Refunded, Cancelled, Closed.'
  },
  {
    tableName: 'etoe_escrows',
    columnName: 'funding_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Unfunded',
    description: 'Status of the buyer payment deposit. Options: Unfunded, Partially_Funded, Fully_Funded.'
  },
  {
    tableName: 'etoe_escrows',
    columnName: 'settlement_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Pending',
    description: 'Financial settlement state. Options: Pending, Settled, Partially_Settled.'
  },

  // etoe_escrow_fundings
  {
    tableName: 'etoe_escrow_fundings',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary key of the escrow deposit settlement slip.'
  },
  {
    tableName: 'etoe_escrow_fundings',
    columnName: 'escrow_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'etoe_escrows',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Escrow reference of the deposit transaction.'
  },
  {
    tableName: 'etoe_escrow_fundings',
    columnName: 'funding_source',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Gateway medium channel. Options: M-Pesa, Airtel_Money, T-Cash, Card, Bank_Transfer, Wallet.'
  },
  {
    tableName: 'etoe_escrow_fundings',
    columnName: 'payment_reference',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'E2E transactional identifier from the source provider (e.g. M-Pesa Receipt).'
  },
  {
    tableName: 'etoe_escrow_fundings',
    columnName: 'amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Deposited amount credited to escrow trust pool.'
  },

  // etoe_escrow_ledger_entries
  {
    tableName: 'etoe_escrow_ledger_entries',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary key of double-entry ledger record.'
  },
  {
    tableName: 'etoe_escrow_ledger_entries',
    columnName: 'escrow_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'etoe_escrows',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Affiliated escrow transaction code.'
  },
  {
    tableName: 'etoe_escrow_ledger_entries',
    columnName: 'entry_type',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Sub-ledger division code for allocations and splits (e.g. Escrow_Trust_Fee, Courier_Allocation).'
  },
  {
    tableName: 'etoe_escrow_ledger_entries',
    columnName: 'debit_amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Amount debited out of escrow trust pool (released or refunded).'
  },
  {
    tableName: 'etoe_escrow_ledger_entries',
    columnName: 'credit_amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Amount credited into escrow trust pool (funds deposited).'
  },

  // etoe_escrow_fee_rules
  {
    tableName: 'etoe_escrow_fee_rules',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Fee rule schema code.'
  },
  {
    tableName: 'etoe_escrow_fee_rules',
    columnName: 'rule_name',
    dataType: 'VARCHAR(150)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Literal name of the fee agreement configuration.'
  },
  {
    tableName: 'etoe_escrow_fee_rules',
    columnName: 'fee_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Percentage',
    description: 'Pricing model calculation style. Options: Fixed, Percentage, Tiered.'
  },
  {
    tableName: 'etoe_escrow_fee_rules',
    columnName: 'fee_percentage',
    dataType: 'DECIMAL(5,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Percentage coefficient used for SLA surcharge computations.'
  },

  // etoe_escrow_allocations
  {
    tableName: 'etoe_escrow_allocations',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary key of allocation ledger mapping.'
  },
  {
    tableName: 'etoe_escrow_allocations',
    columnName: 'target_entity',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Receiving entity mapping. Options: Merchant, Courier, Picker, Insurance_Provider, PSP, Safe_Buy_Revenue, Refund_Reserve.'
  },
  {
    tableName: 'etoe_escrow_allocations',
    columnName: 'allocated_amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Sealed monetary share designated to entity.'
  },

  // etoe_escrow_releases
  {
    tableName: 'etoe_escrow_releases',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary key of release authorization document.'
  },
  {
    tableName: 'etoe_escrow_releases',
    columnName: 'request_type',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Release security condition trigger type. Options: Auto_Release_On_Delivery, Buyer_Confirmation, OTP_Confirmation, Inspection_Approval, Manual_Finance_Approval.'
  },
  {
    tableName: 'etoe_escrow_releases',
    columnName: 'amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Monetary sum approved for release.'
  },

  // etoe_reservation_escrows
  {
    tableName: 'etoe_reservation_escrows',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary key of reservation stock lock tracking card.'
  },
  {
    tableName: 'etoe_reservation_escrows',
    columnName: 'deposit_amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Active installment lock collateral requirement.'
  },
  {
    tableName: 'etoe_reservation_escrows',
    columnName: 'balance_amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Outstanding payout balance required to trigger merchant fulfillment.'
  },

  // etoe_escrow_holds
  {
    tableName: 'etoe_escrow_holds',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary key of hold order.'
  },
  {
    tableName: 'etoe_escrow_holds',
    columnName: 'hold_reason',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Security or dispute category. Options: Fraud_Risk, AML_Alert, Buyer_Dispute, Compliance_Audit, Court_Order, Chargeback_Hold.'
  },
  {
    tableName: 'etoe_escrow_holds',
    columnName: 'hold_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Active',
    description: 'Compliance freeze lifecycle state. Options: Active, Released, Partially_Released.'
  },

  // etoe_escrow_refunds
  {
    tableName: 'etoe_escrow_refunds',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary key of refund requisition slip.'
  },
  {
    tableName: 'etoe_escrow_refunds',
    columnName: 'amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Sum disbursed back to buyer wallet or source account.'
  },

  // etoe_escrow_insurances
  {
    tableName: 'etoe_escrow_insurances',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary key of escrow insurance tracking ledger.'
  },
  {
    tableName: 'etoe_escrow_insurances',
    columnName: 'policy_number',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Underwriter issued protection contract sequence.'
  },

  // etoe_trust_events
  {
    tableName: 'etoe_trust_events',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary key of behavioral score audit record.'
  },
  {
    tableName: 'etoe_trust_events',
    columnName: 'score_impact',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Score delta coordinate (negative for SLA violations/fraud, positive for successful handovers).'
  }
];
