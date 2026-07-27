/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DataDictionaryEntry } from '../types';

export const dataDictionaryMwfms: DataDictionaryEntry[] = [
  // mwfms_wallets
  {
    tableName: 'mwfms_wallets',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Globally unique surrogate primary key for the financial account.'
  },
  {
    tableName: 'mwfms_wallets',
    columnName: 'wallet_number',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Compliance-auditable public account number identifier (e.g. SB-MER-30041-KES).'
  },
  {
    tableName: 'mwfms_wallets',
    columnName: 'owner_id',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Identifies the owning entity, e.g. User.id, Merchant.id, or internal department code.'
  },
  {
    tableName: 'mwfms_wallets',
    columnName: 'owner_type',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The polymorphic discriminator category (Buyer, Merchant, Courier, Picker, Insurance_Provider, Referral_Partner, Platform, PSP_Bank, Internal_Operations).'
  },
  {
    tableName: 'mwfms_wallets',
    columnName: 'status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Active',
    description: 'Current ledger operational lock state (Active, Suspended, Frozen, Closed).'
  },
  {
    tableName: 'mwfms_wallets',
    columnName: 'available_balance',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Instantly withdrawable or spendable balance of the participant in active currencies.'
  },
  {
    tableName: 'mwfms_wallets',
    columnName: 'reserved_balance',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Balances locked on holds, escrows, compliance freezes, or pending payouts.'
  },
  {
    tableName: 'mwfms_wallets',
    columnName: 'ledger_balance',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Sum of available and reserved balances. Represents the absolute book-keeping balance.'
  },

  // mwfms_wallet_ledger_entries
  {
    tableName: 'mwfms_wallet_ledger_entries',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Surrogate primary key of the immutable ledger entry record.'
  },
  {
    tableName: 'mwfms_wallet_ledger_entries',
    columnName: 'wallet_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'mwfms_wallets',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The parent account wallet linked to this ledger entry.'
  },
  {
    tableName: 'mwfms_wallet_ledger_entries',
    columnName: 'entry_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The accounting direction type (Credit, Debit, Hold, Release, Reversal, Adjustment, Fee, Settlement).'
  },
  {
    tableName: 'mwfms_wallet_ledger_entries',
    columnName: 'amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The absolute positive monetary value of the adjustment transaction.'
  },
  {
    tableName: 'mwfms_wallet_ledger_entries',
    columnName: 'running_balance',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Audit tracking coordinate storing the ledger balance instantly after this transaction.'
  },

  // mwfms_wallet_transactions
  {
    tableName: 'mwfms_wallet_transactions',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Surrogate primary key of the multi-wallet billing transactional transfer.'
  },
  {
    tableName: 'mwfms_wallet_transactions',
    columnName: 'transaction_number',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Auditable alphanumeric serial coordinate (e.g. TXN-MW-88201).'
  },
  {
    tableName: 'mwfms_wallet_transactions',
    columnName: 'transaction_type',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Core financial flow category (Escrow_Funding, Merchant_Settlement, Buyer_Refund, Courier_Payment, Picker_Payment, Referral_Commission, Insurance_Payout, Promotional_Credit, Manual_Adjustment).'
  },
  {
    tableName: 'mwfms_wallet_transactions',
    columnName: 'amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Absolute value of the transfer amount before any transaction fees.'
  },
  {
    tableName: 'mwfms_wallet_transactions',
    columnName: 'status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Pending',
    description: 'Lifecycle state (Pending, Approved, Completed, Failed, Reversing, Reversed).'
  }
];
