import { DataDictionaryEntry } from '../types';

export const dataDictionaryEappm: DataDictionaryEntry[] = [
  // permissions
  {
    tableName: 'permissions',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Central identifier of the security permission record.'
  },
  {
    tableName: 'permissions',
    columnName: 'code',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique text code identifying the permission, e.g., escrow.release.'
  },
  {
    tableName: 'permissions',
    columnName: 'name',
    dataType: 'VARCHAR(150)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Human-readable name of the specific operational permission.'
  },
  {
    tableName: 'permissions',
    columnName: 'module',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Ecosystem business module that encapsulates this resource, e.g., Wallet, AI.'
  },
  {
    tableName: 'permissions',
    columnName: 'resource',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Ecosystem resource target, e.g., wallets, escrow_records.'
  },
  {
    tableName: 'permissions',
    columnName: 'action',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'CRUD or business operation, e.g., view, release, override.'
  },
  {
    tableName: 'permissions',
    columnName: 'risk_classification',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Low',
    description: 'Risk categorisation rating: Low, Medium, High, or Critical.'
  },
  {
    tableName: 'permissions',
    columnName: 'status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Active',
    description: 'State of the permission definition: Active, Inactive, Deprecated.'
  },

  // role_permissions
  {
    tableName: 'role_permissions',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary key connecting roles with specific authorization items.'
  },
  {
    tableName: 'role_permissions',
    columnName: 'role_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'roles',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key mapping the standard RBAC system roles.'
  },
  {
    tableName: 'role_permissions',
    columnName: 'permission_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'permissions',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key identifying the central catalog permission.'
  },
  {
    tableName: 'role_permissions',
    columnName: 'access_type',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Allow',
    description: 'Type of permission policy access: Allow, Deny, Conditional, Temporary.'
  },

  // eappm_user_permissions
  {
    tableName: 'eappm_user_permissions',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Unique identifier for direct user-to-permission mapping.'
  },
  {
    tableName: 'eappm_user_permissions',
    columnName: 'user_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'users',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'System user receiving the direct permission assignment.'
  },

  // eappm_temporary_permissions
  {
    tableName: 'eappm_temporary_permissions',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary identifier for time-bound emergency permission allocations.'
  },
  {
    tableName: 'eappm_temporary_permissions',
    columnName: 'expires_at',
    dataType: 'TIMESTAMP WITH TIME ZONE',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Expiration deadline when this permission is automatically revoked.'
  },

  // eappm_access_attributes
  {
    tableName: 'eappm_access_attributes',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary identifier of the ABAC attribute parameter.'
  },
  {
    tableName: 'eappm_access_attributes',
    columnName: 'name',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'The parameter string key, e.g., geographic_region, risk_limit.'
  },

  // eappm_authorization_policies
  {
    tableName: 'eappm_authorization_policies',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary identifier of PBAC core policy definitions.'
  },
  {
    tableName: 'eappm_authorization_policies',
    columnName: 'mode',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'RBAC',
    description: 'Policy evaluation mode: RBAC, ABAC, PBAC, or Context-Aware.'
  },

  // eappm_permission_requests
  {
    tableName: 'eappm_permission_requests',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Central request log identifier for administrative access workflows.'
  },
  {
    tableName: 'eappm_permission_requests',
    columnName: 'status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Requested',
    description: 'Status state: Requested, Approved, Rejected, Expired, Revoked.'
  },

  // eappm_authorization_decisions
  {
    tableName: 'eappm_authorization_decisions',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary identifier for caching real-time evaluation outputs.'
  },
  {
    tableName: 'eappm_authorization_decisions',
    columnName: 'ai_recommendation',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'None',
    description: 'Automated Copilot assessment recommendation: Allow, Deny, RequireDualAuth, Flag.'
  }
];
