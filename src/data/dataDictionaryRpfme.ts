import { DataDictionaryEntry } from '../types';

export const dataDictionaryRpfme: DataDictionaryEntry[] = [
  // rpfme_fee_categories
  {
    tableName: 'rpfme_fee_categories',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Authoritative surrogate primary key for the fee classification category.'
  },
  {
    tableName: 'rpfme_fee_categories',
    columnName: 'code',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique mnemonic classification code (e.g., ESCROW, DISBURSEMENT, REFERRAL, COMPLIANCE).'
  },
  {
    tableName: 'rpfme_fee_categories',
    columnName: 'name',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Human-readable descriptor label of the category.'
  },

  // rpfme_fee_types
  {
    tableName: 'rpfme_fee_types',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Surrogate primary key for the authoritative fee type specification.'
  },
  {
    tableName: 'rpfme_fee_types',
    columnName: 'code',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Mnemonic code representing the specific pricing category (e.g. ESCROW_TRUST, PLATFORM_SVC, COURIER_COMM).'
  },
  {
    tableName: 'rpfme_fee_types',
    columnName: 'payer',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The party debited for this fee charge (Buyer, Merchant, Courier, Picker, Insurance_Provider, Platform, Referral_Partner).'
  },
  {
    tableName: 'rpfme_fee_types',
    columnName: 'payee',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The recipient entity credited for the financial allocation (Platform, PSP_Bank, Courier, Picker, Insurance_Provider, Referral_Partner, Merchant).'
  },

  // rpfme_fee_rules
  {
    tableName: 'rpfme_fee_rules',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Authoritative primary key for active calculation rules.'
  },
  {
    tableName: 'rpfme_fee_rules',
    columnName: 'fee_type_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key lookup to the parent rpfme_fee_types record.'
  },
  {
    tableName: 'rpfme_fee_rules',
    columnName: 'precedence',
    dataType: 'INTEGER',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '100',
    description: 'Lower values denote higher execution preference for conflict resolution order.'
  },
  {
    tableName: 'rpfme_fee_rules',
    columnName: 'effective_from',
    dataType: 'TIMESTAMPTZ',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Authoritative starting timeline date for rule validation.'
  },

  // rpfme_fee_calculation_rules
  {
    tableName: 'rpfme_fee_calculation_rules',
    columnName: 'calculation_method',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Algorithmic formula mode (Fixed, Percentage, Tiered, Min_Max_Cap).'
  },
  {
    tableName: 'rpfme_fee_calculation_rules',
    columnName: 'percentage_rate',
    dataType: 'DECIMAL(6,4)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'The evaluation rate coefficient for percentage-based fee formulas (e.g. 1.7500 represents 1.75%).'
  },

  // rpfme_merchant_fee_agreements
  {
    tableName: 'rpfme_merchant_fee_agreements',
    columnName: 'merchant_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The targeted enterprise merchant entity reference ID.'
  },
  {
    tableName: 'rpfme_merchant_fee_agreements',
    columnName: 'negotiated_merchant_success_rate',
    dataType: 'DECIMAL(6,4)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Custom negotiated platform rate for this specific merchant bypasses standard global rules.'
  },

  // rpfme_fee_calculations
  {
    tableName: 'rpfme_fee_calculations',
    columnName: 'transaction_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Reference link directly coupling the pricing breakdown trace back to the authoritative transaction ledger.'
  },
  {
    tableName: 'rpfme_fee_calculations',
    columnName: 'total_fees_calculated',
    dataType: 'DECIMAL(15,4)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Sum total aggregated overhead fees debited across all rules and waivers.'
  },

  // rpfme_revenue_allocations
  {
    tableName: 'rpfme_revenue_allocations',
    columnName: 'allocation_target',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Polymorphic ledger targets (Platform, PSP_Bank, Merchant, Courier, Picker, Insurance_Provider, Referral_Partner) receiving allocation splits.'
  },
  {
    tableName: 'rpfme_revenue_allocations',
    columnName: 'amount_allocated',
    dataType: 'DECIMAL(15,4)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Numeric value allocated for downstream dispatcher payouts.'
  }
];
