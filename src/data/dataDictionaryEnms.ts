import { DataDictionaryEntry } from '../types';

export const dataDictionaryEnms: DataDictionaryEntry[] = [
  {
    tableName: 'enms_notifications',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Surrogate primary key identifying the unique notification instance.'
  },
  {
    tableName: 'enms_notifications',
    columnName: 'notification_number',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique business sequence number (e.g., N-YYYYMMDD-XXXXX) for audit and correlation.'
  },
  {
    tableName: 'enms_notifications',
    columnName: 'title',
    dataType: 'VARCHAR(200)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Highly visible notification subject/header displayed directly in user centers.'
  },
  {
    tableName: 'enms_notifications',
    columnName: 'message',
    dataType: 'TEXT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Actionable payload message detailing the business exception or transaction milestone.'
  },
  {
    tableName: 'enms_notifications',
    columnName: 'source_module',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Specifies the creator module (e.g. OMS, ESCROW, WALLET, FRAUD, COMPLIANCE).'
  },
  {
    tableName: 'enms_notifications',
    columnName: 'related_record_id',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'ID referencing the entity triggering the notification, used for generating deep links.'
  },
  {
    tableName: 'enms_notifications',
    columnName: 'recipient_id',
    dataType: 'UUID',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Identifier of the user receiving the notification.'
  },
  {
    tableName: 'enms_notifications',
    columnName: 'priority_code',
    dataType: 'VARCHAR(20)',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key to priorities lookup table (e.g. CRITICAL, HIGH, MEDIUM, LOW).'
  },
  {
    tableName: 'enms_notifications',
    columnName: 'category_code',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key referencing the notification category (e.g. SECURITY, FINANCE, ESCROW).'
  },
  {
    tableName: 'enms_notifications',
    columnName: 'status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: "'New'",
    description: 'Current lifecycle state of the notification (e.g., New, Unread, Read, Escalated, Completed).'
  },
  {
    tableName: 'enms_notification_priorities',
    columnName: 'priority_code',
    dataType: 'VARCHAR(20)',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique primary identifier key for priority levels.'
  },
  {
    tableName: 'enms_notification_priorities',
    columnName: 'is_critical',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'FALSE',
    description: 'Flag indicating if the notification bypasses quiet hours and mute settings.'
  },
  {
    tableName: 'enms_notification_categories',
    columnName: 'category_code',
    dataType: 'VARCHAR(30)',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique lookup code identifying the business category (e.g., SECURITY).'
  },
  {
    tableName: 'enms_escalation_rules',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Unique identifier for the escalation ruleset.'
  },
  {
    tableName: 'enms_escalation_rules',
    columnName: 'threshold_minutes',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '30',
    description: 'SLA minutes allowed before triggering automated department escalation.'
  },
  {
    tableName: 'enms_notification_preferences',
    columnName: 'is_critical_override',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'FALSE',
    description: 'Determines if user attempt to opt-out should be ignored due to critical safety/finance mandates.'
  }
];
