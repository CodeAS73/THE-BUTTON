/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DataDictionaryEntry } from '../types';

const baseDataDictionary: DataDictionaryEntry[] = [
  // users
  {
    tableName: 'users',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique internal identifier for each system identity.'
  },
  {
    tableName: 'users',
    columnName: 'email',
    dataType: 'VARCHAR(255)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'User registered email address. Used for logging in and critical notifications.'
  },
  {
    tableName: 'users',
    columnName: 'mobile_number',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Mobile number in international standard format (E.164). Primary contact and SMS OTP destination.'
  },
  {
    tableName: 'users',
    columnName: 'username',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique readable user handle. Lowercased automatically during registration.'
  },
  {
    tableName: 'users',
    columnName: 'password_hash',
    dataType: 'VARCHAR(255)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Cryptographically hashed password (using bcrypt).'
  },
  {
    tableName: 'users',
    columnName: 'account_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Pending',
    description: 'Status state gate. Value restricted via CHECK constraint to: Pending, Active, Suspended, Locked, Disabled, Closed, Deleted.'
  },
  {
    tableName: 'users',
    columnName: 'verification_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Unverified',
    description: 'Overall KYC compliance status. Options: Unverified, Pending, Verified, Rejected.'
  },
  {
    tableName: 'users',
    columnName: 'user_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Strategic user class mapping. Restricts allowed roles. Options: Buyer, Merchant, Courier, Staff, Admin.'
  },
  {
    tableName: 'users',
    columnName: 'registration_method',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Email',
    description: 'Onboarding funnel origin. Used to select verification steps.'
  },
  {
    tableName: 'users',
    columnName: 'is_locked',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'FALSE',
    description: 'Flag showing if user account is temporarily locked due to failed login attempts.'
  },
  {
    tableName: 'users',
    columnName: 'failed_login_count',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0',
    description: 'Incremental counter for consecutive password failures. Resets to 0 upon successful login.'
  },
  {
    tableName: 'users',
    columnName: 'lockout_until',
    dataType: 'TIMESTAMPTZ',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Temporal timestamp after which account automatically unlocks. Created by brute force detectors.'
  },
  {
    tableName: 'users',
    columnName: 'created_at',
    dataType: 'TIMESTAMPTZ',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'CURRENT_TIMESTAMP',
    description: 'Audit timestamp. Set automatically during database record insert.'
  },
  {
    tableName: 'users',
    columnName: 'updated_at',
    dataType: 'TIMESTAMPTZ',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'CURRENT_TIMESTAMP',
    description: 'Audit timestamp. Kept current by triggers on row modification.'
  },

  // user_profiles
  {
    tableName: 'user_profiles',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Primary Key. Profile record unique identifier.'
  },
  {
    tableName: 'user_profiles',
    columnName: 'user_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'users',
    fkColumn: 'id',
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key to users table. Maintains strict 1-to-1 relationship between identity and profile.'
  },
  {
    tableName: 'user_profiles',
    columnName: 'first_name',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Legal first name. Length checked by database trim constraint.'
  },
  {
    tableName: 'user_profiles',
    columnName: 'last_name',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Legal last name/family name.'
  },
  {
    tableName: 'user_profiles',
    columnName: 'company_name',
    dataType: 'VARCHAR(255)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Registered business name. Required only if user type is Merchant.'
  },
  {
    tableName: 'user_profiles',
    columnName: 'tax_id',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Tax Identifer or PIN Certificate number. Crucial for financial auditing.'
  },

  // user_status_history
  {
    tableName: 'user_status_history',
    columnName: 'user_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'users',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key mapping back to users. Restricts row deletion to prevent erasing audit records.'
  },
  {
    tableName: 'user_status_history',
    columnName: 'previous_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Status of user before current transition.'
  },
  {
    tableName: 'user_status_history',
    columnName: 'new_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Target state status assigned to the user.'
  },
  {
    tableName: 'user_status_history',
    columnName: 'reason',
    dataType: 'TEXT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Explanatory description of why status was altered. Required for compliance auditing.'
  },

  // user_preferences
  {
    tableName: 'user_preferences',
    columnName: 'currency',
    dataType: 'VARCHAR(10)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'USD',
    description: 'Selected visual currency preference.'
  },
  {
    tableName: 'user_preferences',
    columnName: 'accessibility_settings',
    dataType: 'JSONB',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '{}',
    description: 'Flexible configuration object capturing screen reader, font scales, or color contrast presets.'
  },

  // roles
  {
    tableName: 'roles',
    columnName: 'code',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique uppercase computer-readable role code, such as SYS_ADMIN, BUYER.'
  },
  {
    tableName: 'roles',
    columnName: 'name',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Readable name for display.'
  },

  // permissions
  {
    tableName: 'permissions',
    columnName: 'code',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Actionable code token specifying resource boundaries. Pattern: module:action (e.g. escrow:disburse).'
  },

  // kyc_records
  {
    tableName: 'kyc_records',
    columnName: 'document_type',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Restricted options: NationalID, Passport, BusinessRegistration, PINCertificate, AddressVerification, SelfieVerification.'
  },
  {
    tableName: 'kyc_records',
    columnName: 'verification_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Pending',
    description: 'Restricted verification status. Controls platform operations permissions.'
  },

  // audit_logs
  {
    tableName: 'audit_logs',
    columnName: 'old_values',
    dataType: 'JSONB',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Store before snapshot of row for modifications. Implemented as standard DB Trigger event payload.'
  },
  {
    tableName: 'audit_logs',
    columnName: 'new_values',
    dataType: 'JSONB',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Store after snapshot of row for inserts or updates.'
  },
  {
    tableName: 'audit_logs',
    columnName: 'correlation_id',
    dataType: 'UUID',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Correlation code linking multi-table operations together (e.g. user signup initiates 4 sub-table inserts).'
  }
];

import { dataDictionaryMms } from './dataDictionaryMms';
import { dataDictionaryBms } from './dataDictionaryBms';
import { dataDictionaryPim } from './dataDictionaryPim';
import { dataDictionaryOms } from './dataDictionaryOms';
import { dataDictionaryEtoe } from './dataDictionaryEtoe';
import { dataDictionaryMwfms } from './dataDictionaryMwfms';
import { dataDictionaryRpfme } from './dataDictionaryRpfme';
import { dataDictionaryLpms } from './dataDictionaryLpms';
import { dataDictionaryDrms } from './dataDictionaryDrms';
import { dataDictionaryIipms } from './dataDictionaryIipms';
import { dataDictionaryIvotas } from './dataDictionaryIvotas';
import { dataDictionaryCmoe } from './dataDictionaryCmoe';
import { dataDictionaryEnms } from './dataDictionaryEnms';
import { dataDictionaryTrrie } from './dataDictionaryTrrie';
import { dataDictionaryAgaodip } from './dataDictionaryAgaodip';
import { dataDictionaryFdie } from './dataDictionaryFdie';
import { dataDictionaryEagpam } from './dataDictionaryEagpam';
import { dataDictionaryEappm } from './dataDictionaryEappm';
import { dataDictionaryEdcsfmp } from './dataDictionaryEdcsfmp';
import { dataDictionaryErbidsp } from './dataDictionaryErbidsp';
import { dataDictionaryEicc } from './dataDictionaryEicc';
import { dataDictionaryAiSentinel } from './dataDictionaryAiSentinel';

export const dataDictionary: DataDictionaryEntry[] = [
  ...baseDataDictionary,
  ...dataDictionaryMms,
  ...dataDictionaryBms,
  ...dataDictionaryPim,
  ...dataDictionaryOms,
  ...dataDictionaryEtoe,
  ...dataDictionaryMwfms,
  ...dataDictionaryRpfme,
  ...dataDictionaryLpms,
  ...dataDictionaryDrms,
  ...dataDictionaryIipms,
  ...dataDictionaryIvotas,
  ...dataDictionaryCmoe,
  ...dataDictionaryEnms,
  ...dataDictionaryTrrie,
  ...dataDictionaryAgaodip,
  ...dataDictionaryFdie,
  ...dataDictionaryEagpam,
  ...dataDictionaryEappm,
  ...dataDictionaryEdcsfmp,
  ...dataDictionaryErbidsp,
  ...dataDictionaryEicc,
  ...dataDictionaryAiSentinel
];

export const getTablesList = (): string[] => {
  const tableSet = new Set<string>();
  dataDictionary.forEach(entry => tableSet.add(entry.tableName));
  return Array.from(tableSet);
};
