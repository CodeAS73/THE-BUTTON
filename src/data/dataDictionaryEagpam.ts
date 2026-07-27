import { DataDictionaryEntry } from '../types';

export const dataDictionaryEagpam: DataDictionaryEntry[] = [
  // eagpam_admin_accounts
  {
    tableName: 'eagpam_admin_accounts',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary key identifier for the administrative account record.'
  },
  {
    tableName: 'eagpam_admin_accounts',
    columnName: 'admin_number',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique business-facing employee administrator serial/index number.'
  },
  {
    tableName: 'eagpam_admin_accounts',
    columnName: 'user_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'users',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Reference key connecting the administrative credential to a core system user identity.'
  },
  {
    tableName: 'eagpam_admin_accounts',
    columnName: 'role_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'roles',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'RBAC system role identifier containing the base operations permissions mapped.'
  },
  {
    tableName: 'eagpam_admin_accounts',
    columnName: 'department',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Governing corporate department representing organizational responsibility locus.'
  },
  {
    tableName: 'eagpam_admin_accounts',
    columnName: 'admin_level',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Governing security tier level classification for elevated PAM governance.'
  },
  {
    tableName: 'eagpam_admin_accounts',
    columnName: 'employment_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Full-Time',
    description: 'Strategic labor employment type classification. Values: Full-Time, Part-Time, Contractor, Consultant.'
  },
  {
    tableName: 'eagpam_admin_accounts',
    columnName: 'current_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Active',
    description: 'Current activation lifecycle gate. Options: Active, Suspended, Dormant, Pending_Verification, Deactivated.'
  },

  // eagpam_admin_privileges
  {
    tableName: 'eagpam_admin_privileges',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary key identifying the elevated permission privilege record.'
  },
  {
    tableName: 'eagpam_admin_privileges',
    columnName: 'privilege_code',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique standardized string system constant referencing the authority node.'
  },

  // eagpam_admin_sessions
  {
    tableName: 'eagpam_admin_sessions',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary key identifying the active or historical administrative session.'
  },
  {
    tableName: 'eagpam_admin_sessions',
    columnName: 'admin_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'eagpam_admin_accounts',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Reference key connecting the session to the designated administrator identity.'
  },
  {
    tableName: 'eagpam_admin_sessions',
    columnName: 'mfa_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Verified',
    description: 'Multi-factor authentication status confirmation indicator. Values: Verified, Skipped, Failed.'
  },
  {
    tableName: 'eagpam_admin_sessions',
    columnName: 'session_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Active',
    description: 'Lifecycle state of the connection session. Values: Active, Logged_Out, Forced_Terminated, Expired.'
  },

  // eagpam_approval_limits
  {
    tableName: 'eagpam_approval_limits',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary key identifier for the single administrator transaction authorization cap.'
  },
  {
    tableName: 'eagpam_approval_limits',
    columnName: 'activity_type',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Type classification of the high-risk transaction or operation governed.'
  },
  {
    tableName: 'eagpam_approval_limits',
    columnName: 'single_transaction_limit_kes',
    dataType: 'NUMERIC(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Maximum financial value (in KES) of a single transaction approval allowed without secondary approval.'
  },
  {
    tableName: 'eagpam_approval_limits',
    columnName: 'requires_dual_authorization',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'FALSE',
    description: 'Flag showing if two independent security credentials must sign off on the operation.'
  }
];
