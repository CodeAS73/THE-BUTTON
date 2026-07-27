import { DataDictionaryEntry } from '../types';

export const dataDictionaryCmoe: DataDictionaryEntry[] = [
  // cmoe_message_priorities
  {
    tableName: 'cmoe_message_priorities',
    columnName: 'priority_code',
    dataType: 'VARCHAR(20)',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique priority code (e.g., HIGH, MEDIUM, LOW, TRANSACTIONAL, OTP).'
  },
  {
    tableName: 'cmoe_message_priorities',
    columnName: 'priority_name',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Descriptive name of the priority tier.'
  },
  {
    tableName: 'cmoe_message_priorities',
    columnName: 'dispatch_sla_seconds',
    dataType: 'INTEGER',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Service level agreement maximum dispatch latency in seconds.'
  },
  {
    tableName: 'cmoe_message_priorities',
    columnName: 'bypass_queue',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'false',
    description: 'Indicates if high priority bypasses normal queue processing delays.'
  },

  // cmoe_message_categories
  {
    tableName: 'cmoe_message_categories',
    columnName: 'category_code',
    dataType: 'VARCHAR(30)',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique catalog group code (e.g., OTP, Transactional, Marketing, Legal).'
  },
  {
    tableName: 'cmoe_message_categories',
    columnName: 'category_name',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Label of the category.'
  },

  // cmoe_messages
  {
    tableName: 'cmoe_messages',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Immutable primary key linking the message log.'
  },
  {
    tableName: 'cmoe_messages',
    columnName: 'message_number',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Business human-readable unique reference format: MSG-YYYYMMDD-XXXXXX.'
  },
  {
    tableName: 'cmoe_messages',
    columnName: 'recipient_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The targeted user recipient ID in users table.'
  },
  {
    tableName: 'cmoe_messages',
    columnName: 'recipient_type',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Recipient system profile category: Buyer, Merchant, Courier, Picker, Staff, System.'
  },
  {
    tableName: 'cmoe_messages',
    columnName: 'channel',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Delivery channel chosen: SMS, Platform_Notification, Email, Push_Notification, WhatsApp, Voice_Call.'
  },
  {
    tableName: 'cmoe_messages',
    columnName: 'status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Draft',
    description: 'State of delivery: Draft, Queued, In_Transit, Sent, Delivered, Read, Failed, Expired, Cancelled, Retrying, Dead_Letter.'
  },

  // cmoe_sms_gateway_providers
  {
    tableName: 'cmoe_sms_gateway_providers',
    columnName: 'provider_id',
    dataType: 'VARCHAR(30)',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Semantic key identifying the gateway provider (Onfon, AfricasTalking, Twilio, Infobip).'
  },

  // cmoe_sms_messages
  {
    tableName: 'cmoe_sms_messages',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Primary key linking the SMS details.'
  },
  {
    tableName: 'cmoe_sms_messages',
    columnName: 'message_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Links 1-to-1 with the master message registry record.'
  },
  {
    tableName: 'cmoe_sms_messages',
    columnName: 'cost_charged',
    dataType: 'NUMERIC(10,4)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.0',
    description: 'The real-world monetary amount billed by the gateway.'
  },

  // cmoe_platform_notifications
  {
    tableName: 'cmoe_platform_notifications',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Internal platform notification key.'
  },
  {
    tableName: 'cmoe_platform_notifications',
    columnName: 'is_read',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'false',
    description: 'Flag indicating whether user has read or acknowledged the notification.'
  },

  // cmoe_message_queue
  {
    tableName: 'cmoe_message_queue',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Primary key for active transient dispatching queue.'
  },
  {
    tableName: 'cmoe_message_queue',
    columnName: 'next_attempt_at',
    dataType: 'TIMESTAMPTZ',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Calculated timestamp where worker is authorized to attempt delivery.'
  }
];
