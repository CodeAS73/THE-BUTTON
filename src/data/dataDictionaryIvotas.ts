import { DataDictionaryEntry } from '../types';

export const dataDictionaryIvotas: DataDictionaryEntry[] = [
  // ivotas_authentication_methods
  {
    tableName: 'ivotas_authentication_methods',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique identifier for each authentication method.'
  },
  {
    tableName: 'ivotas_authentication_methods',
    columnName: 'code',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique semantic code for the authentication method (e.g., SMS_OTP, EMAIL_OTP, TOTP_AUTH, PASSKEY).'
  },
  {
    tableName: 'ivotas_authentication_methods',
    columnName: 'name',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Friendly name of the authentication method.'
  },
  {
    tableName: 'ivotas_authentication_methods',
    columnName: 'description',
    dataType: 'TEXT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Detailed description explaining when and how this authentication factor is deployed.'
  },
  {
    tableName: 'ivotas_authentication_methods',
    columnName: 'is_active',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'true',
    description: 'Flag indicating whether this authentication method is globally enabled for users.'
  },
  {
    tableName: 'ivotas_authentication_methods',
    columnName: 'created_at',
    dataType: 'TIMESTAMPTZ',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'CURRENT_TIMESTAMP',
    description: 'Timestamp when this authentication method was added to the catalog.'
  },

  // ivotas_user_authentication_methods
  {
    tableName: 'ivotas_user_authentication_methods',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique identifier for user enrolled authentication factor.'
  },
  {
    tableName: 'ivotas_user_authentication_methods',
    columnName: 'user_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Reference to the owner user ID in users table.'
  },
  {
    tableName: 'ivotas_user_authentication_methods',
    columnName: 'method_code',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The authentication method code of the enrolled factor.'
  },
  {
    tableName: 'ivotas_user_authentication_methods',
    columnName: 'priority_order',
    dataType: 'INTEGER',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '1',
    description: 'Preference hierarchy for this method when listing verification options.'
  },
  {
    tableName: 'ivotas_user_authentication_methods',
    columnName: 'status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Active',
    description: 'State of this user enrolled method: Active, Inactive, Pending_Verification.'
  },
  {
    tableName: 'ivotas_user_authentication_methods',
    columnName: 'verification_status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Unverified',
    description: 'Indicates if the user has successfully validated this specific enrollment channel.'
  },
  {
    tableName: 'ivotas_user_authentication_methods',
    columnName: 'enrolled_at',
    dataType: 'TIMESTAMPTZ',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'CURRENT_TIMESTAMP',
    description: 'The timestamp when this factor was configured by the user.'
  },

  // ivotas_authentication_preferences
  {
    tableName: 'ivotas_authentication_preferences',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique identifier for user preference configurations.'
  },
  {
    tableName: 'ivotas_authentication_preferences',
    columnName: 'user_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'The user mapping ID.'
  },
  {
    tableName: 'ivotas_authentication_preferences',
    columnName: 'preferred_method_code',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The preferred default MFA factor code for quick logins.'
  },
  {
    tableName: 'ivotas_authentication_preferences',
    columnName: 'mfa_enforced',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'false',
    description: 'True if Multi-Factor Authentication is strictly enforced on login.'
  },
  {
    tableName: 'ivotas_authentication_preferences',
    columnName: 'default_delivery_channel',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'SMS',
    description: 'The preferred delivery medium for OTP codes (SMS, Email, Push, App).'
  },
  {
    tableName: 'ivotas_authentication_preferences',
    columnName: 'remember_device_days',
    dataType: 'INTEGER',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '30',
    description: 'Duration in days a trusted device is exempted from secondary MFA challenges.'
  },

  // ivotas_otp_requests
  {
    tableName: 'ivotas_otp_requests',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Primary identifier linking the individual OTP session request.'
  },
  {
    tableName: 'ivotas_otp_requests',
    columnName: 'user_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The user requesting the one-time authentication code.'
  },
  {
    tableName: 'ivotas_otp_requests',
    columnName: 'channel',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Delivery medium channel used (SMS, Email, Push).'
  },
  {
    tableName: 'ivotas_otp_requests',
    columnName: 'purpose',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The critical ecosystem action demanding this auth challenge (e.g., EscrowRelease, WalletPayout, Login).'
  },
  {
    tableName: 'ivotas_otp_requests',
    columnName: 'destination',
    dataType: 'VARCHAR(255)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Destination target of the message (e.g., +254700000000 or admin@safebuy.internal).'
  },
  {
    tableName: 'ivotas_otp_requests',
    columnName: 'expires_at',
    dataType: 'TIMESTAMPTZ',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Hard time ceiling where this token is deemed expired (usually 5 minutes).'
  },
  {
    tableName: 'ivotas_otp_requests',
    columnName: 'status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Pending',
    description: 'Evolving status of the validation loop: Pending, Verified, Expired, Failed_BruteForce.'
  },

  // ivotas_otp_tokens
  {
    tableName: 'ivotas_otp_tokens',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique token internal identifier.'
  },
  {
    tableName: 'ivotas_otp_tokens',
    columnName: 'otp_request_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique reference mapping 1-to-1 to the originating request.'
  },
  {
    tableName: 'ivotas_otp_tokens',
    columnName: 'code_hash',
    dataType: 'VARCHAR(255)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Cryptographic SHA-256 hash of the verification code concatenated with salt.'
  },
  {
    tableName: 'ivotas_otp_tokens',
    columnName: 'salt',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Salt used for hashing to block brute-force offline rainbow tables.'
  },
  {
    tableName: 'ivotas_otp_tokens',
    columnName: 'is_used',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'false',
    description: 'Flag showing if code was consumed to enforce one-time usage.'
  },

  // ivotas_authentication_events
  {
    tableName: 'ivotas_authentication_events',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Immutable verification logs primary identifier.'
  },
  {
    tableName: 'ivotas_authentication_events',
    columnName: 'event_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Core verification event types (e.g. Sensitive_Action_Approved, Lockout_Triggered).'
  },
  {
    tableName: 'ivotas_authentication_events',
    columnName: 'severity',
    dataType: 'VARCHAR(20)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Info',
    description: 'Event severity level mapping (Info, Warning, Critical).'
  },
  {
    tableName: 'ivotas_authentication_events',
    columnName: 'correlation_id',
    dataType: 'UUID',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Links multiple actions across tables into a single end-to-end operation.'
  }
];
