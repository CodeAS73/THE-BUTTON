import { DataDictionaryEntry } from '../types';

export const dataDictionaryEdcsfmp: DataDictionaryEntry[] = [
  // edcsfmp_system_settings
  {
    tableName: 'edcsfmp_system_settings',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Unique internal identifier for the configuration record.'
  },
  {
    tableName: 'edcsfmp_system_settings',
    columnName: 'setting_code',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Central string identifier used in code references (e.g. payout.delay_days).'
  },
  {
    tableName: 'edcsfmp_system_settings',
    columnName: 'setting_name',
    dataType: 'VARCHAR(200)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'A readable display name for administrative consoles.'
  },
  {
    tableName: 'edcsfmp_system_settings',
    columnName: 'current_value',
    dataType: 'TEXT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The current active setting state payload.'
  },
  {
    tableName: 'edcsfmp_system_settings',
    columnName: 'data_type',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'String',
    description: 'Data typing format (String, Integer, Decimal, Boolean, JSON, Array, Date, Time, Enum) to enforce during validator validations.'
  },

  // edcsfmp_feature_flags
  {
    tableName: 'edcsfmp_feature_flags',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Unique key identifying the feature flag.'
  },
  {
    tableName: 'edcsfmp_feature_flags',
    columnName: 'flag_code',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Reference key for toggle execution in source code.'
  },
  {
    tableName: 'edcsfmp_feature_flags',
    columnName: 'is_globally_enabled',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'false',
    description: 'Absolute toggle bypass override to toggle features globally.'
  },

  // edcsfmp_fee_settings
  {
    tableName: 'edcsfmp_fee_settings',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Key identification for administrative ecosystem fee settings.'
  },
  {
    tableName: 'edcsfmp_fee_settings',
    columnName: 'fee_code',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Shorthand classification key e.g., escrow_trust_fee.'
  },
  {
    tableName: 'edcsfmp_fee_settings',
    columnName: 'default_value',
    dataType: 'NUMERIC(12,4)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.0000',
    description: 'Standard flat rate or base percentage assigned when override limits do not trigger.'
  },

  // edcsfmp_business_rules
  {
    tableName: 'edcsfmp_business_rules',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Unique ID identifying dynamic validation scripts.'
  },
  {
    tableName: 'edcsfmp_business_rules',
    columnName: 'rule_code',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'System identifier for rules engine orchestration triggers.'
  },

  // edcsfmp_configuration_requests
  {
    tableName: 'edcsfmp_configuration_requests',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Identifier mapping draft proposals before consensus triggers actual environment rollout.'
  },
  {
    tableName: 'edcsfmp_configuration_requests',
    columnName: 'status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Draft',
    description: 'State machine lifecycle representation (Draft, Submitted, Approved, Rejected, Scheduled, Activated, RolledBack).'
  }
];
