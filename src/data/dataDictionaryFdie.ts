import { DataDictionaryEntry } from '../types';

export const dataDictionaryFdie: DataDictionaryEntry[] = [
  // fdie_fraud_events
  {
    tableName: 'fdie_fraud_events',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary Key. Universally unique identifier for each monitored security event.'
  },
  {
    tableName: 'fdie_fraud_events',
    columnName: 'event_type',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Type of event monitored (e.g. Login, Product Creation, Escrow Funding, Wallet Transfer).'
  },
  {
    tableName: 'fdie_fraud_events',
    columnName: 'source_system',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Service or origin microservice that broadcast the event.'
  },
  {
    tableName: 'fdie_fraud_events',
    columnName: 'actor_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The type of ecosystem entity performing the action (Buyer, Merchant, Driver, Picker, System).'
  },
  {
    tableName: 'fdie_fraud_events',
    columnName: 'actor_id',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The primary identifier reference of the actor performing the action.'
  },
  {
    tableName: 'fdie_fraud_events',
    columnName: 'ip_address',
    dataType: 'VARCHAR(45)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The IPv4 or IPv6 address from which the connection originated.'
  },
  {
    tableName: 'fdie_fraud_events',
    columnName: 'device_fingerprint',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique digital client signature/fingerprint generated at session inception.'
  },
  {
    tableName: 'fdie_fraud_events',
    columnName: 'payload',
    dataType: 'JSONB',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '{}',
    description: 'Complete dynamic event context payload stored as structured JSON.'
  },

  // fdie_fraud_rules
  {
    tableName: 'fdie_fraud_rules',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary Key. Universally unique identifier for each fraud rule definition.'
  },
  {
    tableName: 'fdie_fraud_rules',
    columnName: 'rule_code',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Human-readable unique code identifying the specific logical detection policy.'
  },
  {
    tableName: 'fdie_fraud_rules',
    columnName: 'priority',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Evaluation priority ranking of the rule (smaller numbers evaluate first).'
  },
  {
    tableName: 'fdie_fraud_rules',
    columnName: 'weight',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Assigned risk weight modifier (0 to 100) applied during score aggregation.'
  },

  // fdie_fraud_risk_scores
  {
    tableName: 'fdie_fraud_risk_scores',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary Key. Unique scoring record identifier.'
  },
  {
    tableName: 'fdie_fraud_risk_scores',
    columnName: 'overall_score',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0',
    description: 'Aggregated real-time risk index (0 = zero trust risk, 100 = absolute threat block).'
  },

  // fdie_behaviour_profiles
  {
    tableName: 'fdie_behaviour_profiles',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary Key. Identifies standard behavior profiling records.'
  },

  // fdie_device_intelligence
  {
    tableName: 'fdie_device_intelligence',
    columnName: 'device_fingerprint',
    dataType: 'VARCHAR(100)',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Primary Key. The collected unique browser/hardware hardware fingerprint.'
  },
  {
    tableName: 'fdie_device_intelligence',
    columnName: 'emulator_detected',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'false',
    description: 'Flag indicating whether client behaves as an Android/iOS emulator.'
  },

  // fdie_linked_entities
  {
    tableName: 'fdie_linked_entities',
    columnName: 'link_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Nature of association defining the node link (e.g., Shared IP, Shared Phone, Same Wallet).'
  },

  // fdie_ai_fraud_predictions
  {
    tableName: 'fdie_ai_fraud_predictions',
    columnName: 'prediction_label',
    dataType: 'VARCHAR(20)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Review',
    description: 'AI model recommendations (Allow, Review, Block).'
  },
  {
    tableName: 'fdie_ai_fraud_predictions',
    columnName: 'confidence_score',
    dataType: 'DECIMAL(3,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Calculated statistical confidence (0.00 to 1.00) of the neural model prediction.'
  }
];
