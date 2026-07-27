/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DataDictionaryEntry } from '../types';

export const dataDictionaryTmos: DataDictionaryEntry[] = [
  // tmos_transaction_types
  {
    tableName: 'tmos_transaction_types',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Surrogate primary key.'
  },
  {
    tableName: 'tmos_transaction_types',
    columnName: 'code',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique operational code (e.g., ESC_FUND, ESC_REL).'
  },
  {
    tableName: 'tmos_transaction_types',
    columnName: 'name',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Human-readable name of the transaction type.'
  },
  {
    tableName: 'tmos_transaction_types',
    columnName: 'category',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Categorization grouping: Escrow, Wallet, Settlement, Refund_Chargeback, Logistics_Operations, Insurance, Marketing_Referrals, Fees_Adjustments.'
  },

  // tmos_transactions
  {
    tableName: 'tmos_transactions',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Global Transaction ID (UUIDv4).'
  },
  {
    tableName: 'tmos_transactions',
    columnName: 'transaction_number',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Immutable readable transaction business key (e.g. TXN-2026-0001).'
  },
  {
    tableName: 'tmos_transactions',
    columnName: 'order_reference',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Logical reference to the triggering Order ID.'
  },
  {
    tableName: 'tmos_transactions',
    columnName: 'escrow_reference',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Logical reference to the corresponding Escrow ID.'
  },
  {
    tableName: 'tmos_transactions',
    columnName: 'wallet_reference_source',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Debited source wallet number.'
  },
  {
    tableName: 'tmos_transactions',
    columnName: 'wallet_reference_dest',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Credited destination wallet number.'
  },
  {
    tableName: 'tmos_transactions',
    columnName: 'payment_reference',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Outbound payment service reference (e.g. M-Pesa transaction code).'
  },
  {
    tableName: 'tmos_transactions',
    columnName: 'transaction_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Created',
    description: 'Current lifecycle state. Options: Created, Pending, Authorized, Funded, Held, Released, Settled, Refunded, Reversed, Failed, Cancelled.'
  },
  {
    tableName: 'tmos_transactions',
    columnName: 'gross_amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Total transaction value before splits and service fees.'
  },
  {
    tableName: 'tmos_transactions',
    columnName: 'net_amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Net funds disbursed to final counterparty after fees.'
  },
  {
    tableName: 'tmos_transactions',
    columnName: 'fee_amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Platform service fee cut or merchant success fee.'
  },

  // tmos_payment_transactions
  {
    tableName: 'tmos_payment_transactions',
    columnName: 'provider',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Channel provider: M-Pesa, Airtel_Money, T-Cash, Bank_Transfer, Card.'
  },
  {
    tableName: 'tmos_payment_transactions',
    columnName: 'external_reference',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'The transaction reference returned by the external gateway provider.'
  },
  {
    tableName: 'tmos_payment_transactions',
    columnName: 'final_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Pending',
    description: 'Final execution status. Options: Pending, Success, Failed.'
  },

  // tmos_risk_scores
  {
    tableName: 'tmos_risk_scores',
    columnName: 'risk_score',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0',
    description: 'Risk assessment rating calculated via anti-fraud engines (scale 0-100).'
  },
  {
    tableName: 'tmos_risk_scores',
    columnName: 'fraud_flagged',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'FALSE',
    description: 'High priority flag highlighting potential security exception.'
  },
  {
    tableName: 'tmos_risk_scores',
    columnName: 'aml_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Pass',
    description: 'Anti-money laundering verification check state: Pass, Fail, Under_Review.'
  },
  {
    tableName: 'tmos_risk_scores',
    columnName: 'suspicious_activity_indicators',
    dataType: 'TEXT[]',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'List of warning trigger descriptions mapped during risk checks.'
  }
];
