/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DbState, User, UserProfile, Role, Permission, RolePermission, UserRole, UserPreferences, AuditLog, UserActivityLog } from '../types';
import { enrichDbStateWithMms } from './seedDataMms';
import { enrichDbStateWithBms } from './seedDataBms';
import { enrichDbStateWithPim } from './seedDataPim';
import { enrichDbStateWithOms } from './seedDataOms';
import { enrichDbStateWithEtoe } from './seedDataEtoe';
import { enrichDbStateWithMwfms } from './seedDataMwfms';
import { enrichDbStateWithTmos } from './seedDataTmos';
import { enrichDbStateWithRpfme } from './seedDataRpfme';
import { enrichDbStateWithLpms } from './seedDataLpms';
import { enrichDbStateWithDrms } from './seedDataDrms';
import { enrichDbStateWithIipms } from './seedDataIipms';
import { enrichDbStateWithIvotas } from './seedDataIvotas';
import { enrichDbStateWithCmoe } from './seedDataCmoe';
import { enrichDbStateWithEnms } from './seedDataEnms';
import { enrichDbStateWithTrrie } from './seedDataTrrie';
import { enrichDbStateWithEccrms } from './seedDataEccrms';
import { enrichDbStateWithAgaodip } from './seedDataAgaodip';
import { enrichDbStateWithFdie } from './seedDataFdie';
import { enrichDbStateWithEagpam } from './seedDataEagpam';
import { enrichDbStateWithEappm } from './seedDataEappm';
import { enrichDbStateWithEdcsfmp } from './seedDataEdcsfmp';
import { enrichDbStateWithErbidsp } from './seedDataErbidsp';
import { enrichDbStateWithEicc } from './seedDataEicc';

// Helper to generate UUID-like strings
export const generateId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// Seed Roles
export const seedRoles: Role[] = [
  { id: 'role-sys-admin', code: 'SYS_ADMIN', name: 'System Administrator', description: 'Maintains system-wide infrastructure and database integrity.', department: 'Infrastructure', is_active: true, created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z' },
  { id: 'role-security-admin', code: 'SECURITY_ADMIN', name: 'Security Administrator', description: 'Monitors logs, audit trails, locks, and handles access control reviews.', department: 'Security', is_active: true, created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z' },
  { id: 'role-compliance', code: 'COMPLIANCE_OFFICER', name: 'Compliance Officer', description: 'Reviews KYC documents, performs legal validations and AML audits.', department: 'Compliance', is_active: true, created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z' },
  { id: 'role-finance', code: 'FINANCE_MANAGER', name: 'Finance Manager', description: 'Oversees payments, releases escrows, and handles refunds.', department: 'Finance', is_active: true, created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z' },
  { id: 'role-merchant', code: 'MERCHANT', name: 'Merchant', description: 'Core seller role. Lists items, updates logistics state, and initiates payouts.', department: 'Operations', is_active: true, created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z' },
  { id: 'role-buyer', code: 'BUYER', name: 'Standard Buyer', description: 'Retail purchaser. Binds payment vaults, requests delivery, and disputes orders.', department: 'Retail', is_active: true, created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z' },
  { id: 'role-courier', code: 'COURIER', name: 'Field Courier Partner', description: 'External third-party logistics agents moving packages.', department: 'Logistics', is_active: true, created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z' },
];

// Seed Permissions
export const seedPermissions: Permission[] = [
  { id: 'perm-user-create', code: 'user:create', name: 'Create Users', description: 'Enables registration of new users and staff members.', module: 'Users', created_at: '2026-07-01T00:00:00Z' },
  { id: 'perm-user-lock', code: 'user:lock', name: 'Lock User Accounts', description: 'Forces account suspension and terminates sessions.', module: 'Users', created_at: '2026-07-01T00:00:00Z' },
  { id: 'perm-kyc-verify', code: 'kyc:verify', name: 'Review KYC Documents', description: 'Approves or rejects legal national documents.', module: 'Compliance', created_at: '2026-07-01T00:00:00Z' },
  { id: 'perm-escrow-disburse', code: 'escrow:disburse', name: 'Disburse Escrow Funds', description: 'Releases secure escrow deposits directly to merchants.', module: 'Finance', created_at: '2026-07-01T00:00:00Z' },
  { id: 'perm-escrow-hold', code: 'escrow:hold', name: 'Hold Escrow Deposits', description: 'Freezes merchant payouts due to consumer claims/disputes.', module: 'Finance', created_at: '2026-07-01T00:00:00Z' },
  { id: 'perm-logistics-claim', code: 'logistics:claim_route', name: 'Claim Delivery Routes', description: 'Allows logistics partners to bind shipping routes to cargo.', module: 'Logistics', created_at: '2026-07-01T00:00:00Z' },
  { id: 'perm-audit-read', code: 'audit:read', name: 'Browse System Audit Trails', description: 'Enables full query access across the global DB audit tables.', module: 'Security', created_at: '2026-07-01T00:00:00Z' },
];

// Role Permissions mappings
export const seedRolePermissions: RolePermission[] = [
  // SYS_ADMIN has everything
  { role_id: 'role-sys-admin', permission_id: 'perm-user-create', created_at: '2026-07-01T00:00:00Z' },
  { role_id: 'role-sys-admin', permission_id: 'perm-user-lock', created_at: '2026-07-01T00:00:00Z' },
  { role_id: 'role-sys-admin', permission_id: 'perm-kyc-verify', created_at: '2026-07-01T00:00:00Z' },
  { role_id: 'role-sys-admin', permission_id: 'perm-escrow-disburse', created_at: '2026-07-01T00:00:00Z' },
  { role_id: 'role-sys-admin', permission_id: 'perm-escrow-hold', created_at: '2026-07-01T00:00:00Z' },
  { role_id: 'role-sys-admin', permission_id: 'perm-logistics-claim', created_at: '2026-07-01T00:00:00Z' },
  { role_id: 'role-sys-admin', permission_id: 'perm-audit-read', created_at: '2026-07-01T00:00:00Z' },

  // SECURITY_ADMIN
  { role_id: 'role-security-admin', permission_id: 'perm-user-lock', created_at: '2026-07-01T00:00:00Z' },
  { role_id: 'role-security-admin', permission_id: 'perm-audit-read', created_at: '2026-07-01T00:00:00Z' },

  // COMPLIANCE_OFFICER
  { role_id: 'role-compliance', permission_id: 'perm-kyc-verify', created_at: '2026-07-01T00:00:00Z' },
  { role_id: 'role-compliance', permission_id: 'perm-user-lock', created_at: '2026-07-01T00:00:00Z' },
  { role_id: 'role-compliance', permission_id: 'perm-audit-read', created_at: '2026-07-01T00:00:00Z' },

  // FINANCE_MANAGER
  { role_id: 'role-finance', permission_id: 'perm-escrow-disburse', created_at: '2026-07-01T00:00:00Z' },
  { role_id: 'role-finance', permission_id: 'perm-escrow-hold', created_at: '2026-07-01T00:00:00Z' },

  // COURIER
  { role_id: 'role-courier', permission_id: 'perm-logistics-claim', created_at: '2026-07-01T00:00:00Z' },
];

// Seed Users
export const seedUsers: User[] = [
  {
    id: 'user-admin',
    email: 'admin@safebuy.com',
    mobile_number: '+254711223344',
    username: 'sysadmin',
    password_hash: '$2b$12$SecureBcryptHashAdminPassedHereForIntegrity111',
    account_status: 'Active',
    verification_status: 'Verified',
    user_type: 'Admin',
    registration_method: 'Email',
    last_login_at: '2026-07-13T09:30:00Z',
    preferred_language: 'en',
    timezone: 'Africa/Nairobi',
    is_locked: false,
    failed_login_count: 0,
    lockout_until: null,
    created_at: '2026-07-01T08:00:00Z',
    updated_at: '2026-07-13T09:30:00Z',
    created_by: null,
    updated_by: null,
  },
  {
    id: 'user-compliance',
    email: 'compliance@safebuy.com',
    mobile_number: '+254722334455',
    username: 'compliance_lead',
    password_hash: '$2b$12$SecureBcryptHashComplianceOfficerPassedHere222',
    account_status: 'Active',
    verification_status: 'Verified',
    user_type: 'Staff',
    registration_method: 'Email',
    last_login_at: '2026-07-13T08:15:00Z',
    preferred_language: 'en',
    timezone: 'Africa/Nairobi',
    is_locked: false,
    failed_login_count: 0,
    lockout_until: null,
    created_at: '2026-07-02T10:00:00Z',
    updated_at: '2026-07-13T08:15:00Z',
    created_by: 'user-admin',
    updated_by: 'user-admin',
  },
  {
    id: 'user-merchant',
    email: 'merchant@safebuy.com',
    mobile_number: '+254733445566',
    username: 'merchant_joe',
    password_hash: '$2b$12$SecureBcryptHashMerchantAccountPassedHere333',
    account_status: 'Active',
    verification_status: 'Verified',
    user_type: 'Merchant',
    registration_method: 'OAuth',
    last_login_at: '2026-07-12T14:20:00Z',
    preferred_language: 'en',
    timezone: 'UTC',
    is_locked: false,
    failed_login_count: 0,
    lockout_until: null,
    created_at: '2026-07-03T11:00:00Z',
    updated_at: '2026-07-12T14:20:00Z',
    created_by: null,
    updated_by: null,
  },
  {
    id: 'user-buyer',
    email: 'buyer@safebuy.com',
    mobile_number: '+254744556677',
    username: 'buyer_alice',
    password_hash: '$2b$12$SecureBcryptHashBuyerAlicePassedHere444',
    account_status: 'Pending',
    verification_status: 'Unverified',
    user_type: 'Buyer',
    registration_method: 'Email',
    last_login_at: null,
    preferred_language: 'en',
    timezone: 'UTC',
    is_locked: false,
    failed_login_count: 0,
    lockout_until: null,
    created_at: '2026-07-10T15:45:00Z',
    updated_at: '2026-07-10T15:45:00Z',
    created_by: null,
    updated_by: null,
  },
  {
    id: 'user-locked',
    email: 'locked_user@safebuy.com',
    mobile_number: '+254755667788',
    username: 'locked_bob',
    password_hash: '$2b$12$SecureBcryptHashLockedBobPassedHere555',
    account_status: 'Locked',
    verification_status: 'Unverified',
    user_type: 'Buyer',
    registration_method: 'Phone',
    last_login_at: null,
    preferred_language: 'en',
    timezone: 'Africa/Nairobi',
    is_locked: true,
    failed_login_count: 5,
    lockout_until: '2026-07-13T12:00:00-07:00',
    created_at: '2026-07-12T09:00:00Z',
    updated_at: '2026-07-13T11:00:00Z',
    created_by: null,
    updated_by: null,
  }
];

// Seed Profiles
export const seedProfiles: UserProfile[] = [
  {
    id: 'profile-admin',
    user_id: 'user-admin',
    first_name: 'Andrew',
    last_name: 'Siyoi',
    company_name: 'Safe Buy Admin Corp',
    tax_id: 'PIN00000001X',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    birth_date: '1985-05-15',
    business_address: 'Safe Buy HQ Tower, Suite 400, Nairobi',
    billing_address: 'Safe Buy HQ Tower, Suite 400, Nairobi',
    contact_email: 'andrewsiyoi@gmail.com',
    is_active: true,
    created_at: '2026-07-01T08:00:00Z',
    updated_at: '2026-07-01T08:00:00Z',
  },
  {
    id: 'profile-compliance',
    user_id: 'user-compliance',
    first_name: 'Sarah',
    last_name: 'Kigen',
    company_name: 'Safe Buy Compliance LLC',
    tax_id: 'PIN00000022Y',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
    birth_date: '1988-11-20',
    business_address: 'Financial Center Tower, Wing B, Nairobi',
    billing_address: 'Financial Center Tower, Wing B, Nairobi',
    contact_email: 'sarah.kigen@safebuy.com',
    is_active: true,
    created_at: '2026-07-02T10:00:00Z',
    updated_at: '2026-07-02T10:00:00Z',
  },
  {
    id: 'profile-merchant',
    user_id: 'user-merchant',
    first_name: 'Joseph',
    last_name: 'Ndirangu',
    company_name: "Joe's Wholesale Ltd",
    tax_id: 'PIN99988812A',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    birth_date: '1979-02-10',
    business_address: 'Industrial Area, Block G, Nairobi',
    billing_address: 'Industrial Area, Block G, Nairobi',
    contact_email: 'sales@joeswholesale.co.ke',
    is_active: true,
    created_at: '2026-07-03T11:00:00Z',
    updated_at: '2026-07-03T11:00:00Z',
  },
  {
    id: 'profile-buyer',
    user_id: 'user-buyer',
    first_name: 'Alice',
    last_name: 'Wanjiku',
    company_name: null,
    tax_id: null,
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
    birth_date: '1995-07-25',
    business_address: null,
    billing_address: 'Kileleshwa Estate, Apt 14, Nairobi',
    contact_email: 'alice.wanjiku@gmail.com',
    is_active: true,
    created_at: '2026-07-10T15:45:00Z',
    updated_at: '2026-07-10T15:45:00Z',
  },
  {
    id: 'profile-locked',
    user_id: 'user-locked',
    first_name: 'Bob',
    last_name: 'Otieno',
    company_name: null,
    tax_id: null,
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    birth_date: '1992-09-05',
    business_address: null,
    billing_address: 'Westlands Crescent, Villa 3, Nairobi',
    contact_email: 'bob.otieno@outlook.com',
    is_active: true,
    created_at: '2026-07-12T09:00:00Z',
    updated_at: '2026-07-12T09:00:00Z',
  }
];

// Seed User Roles Relationships
export const seedUserRoles: UserRole[] = [
  { user_id: 'user-admin', role_id: 'role-sys-admin', assigned_by: 'user-admin', created_at: '2026-07-01T08:00:00Z' },
  { user_id: 'user-compliance', role_id: 'role-compliance', assigned_by: 'user-admin', created_at: '2026-07-02T10:05:00Z' },
  { user_id: 'user-merchant', role_id: 'role-merchant', assigned_by: 'user-admin', created_at: '2026-07-03T11:10:00Z' },
  { user_id: 'user-buyer', role_id: 'role-buyer', assigned_by: 'user-admin', created_at: '2026-07-10T15:45:00Z' },
  { user_id: 'user-locked', role_id: 'role-buyer', assigned_by: 'user-admin', created_at: '2026-07-12T09:00:00Z' },
];

// Seed Preferences
export const seedPreferences: UserPreferences[] = [
  { user_id: 'user-admin', language: 'en', currency: 'KES', theme: 'light', timezone: 'Africa/Nairobi', notification_email: true, notification_sms: true, notification_push: true, accessibility_settings: {}, updated_at: '2026-07-01T08:00:00Z' },
  { user_id: 'user-compliance', language: 'en', currency: 'KES', theme: 'light', timezone: 'Africa/Nairobi', notification_email: true, notification_sms: true, notification_push: true, accessibility_settings: {}, updated_at: '2026-07-02T10:00:00Z' },
  { user_id: 'user-merchant', language: 'en', currency: 'USD', theme: 'dark', timezone: 'UTC', notification_email: true, notification_sms: false, notification_push: true, accessibility_settings: {}, updated_at: '2026-07-03T11:00:00Z' },
  { user_id: 'user-buyer', language: 'en', currency: 'KES', theme: 'system', timezone: 'Africa/Nairobi', notification_email: true, notification_sms: true, notification_push: true, accessibility_settings: {}, updated_at: '2026-07-10T15:45:00Z' },
  { user_id: 'user-locked', language: 'en', currency: 'KES', theme: 'light', timezone: 'Africa/Nairobi', notification_email: false, notification_sms: true, notification_push: false, accessibility_settings: {}, updated_at: '2026-07-12T09:00:00Z' },
];

// Initial Audit Logs (Simulated change-data-capture logs)
export const seedAuditLogs: AuditLog[] = [
  {
    id: generateId(),
    user_id: 'user-admin',
    event_type: 'users_INSERT',
    table_name: 'users',
    record_id: 'user-admin',
    action_type: 'INSERT',
    old_values: null,
    new_values: { email: 'admin@safebuy.com', username: 'sysadmin', user_type: 'Admin', account_status: 'Active' },
    ip_address: '197.248.3.112',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    correlation_id: generateId(),
    created_at: '2026-07-01T08:00:00Z',
  },
  {
    id: generateId(),
    user_id: 'user-admin',
    event_type: 'user_profiles_INSERT',
    table_name: 'user_profiles',
    record_id: 'profile-admin',
    action_type: 'INSERT',
    old_values: null,
    new_values: { user_id: 'user-admin', first_name: 'Andrew', last_name: 'Siyoi', company_name: 'Safe Buy Admin Corp' },
    ip_address: '197.248.3.112',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    correlation_id: generateId(),
    created_at: '2026-07-01T08:01:00Z',
  },
  {
    id: generateId(),
    user_id: 'user-admin',
    event_type: 'user_roles_INSERT',
    table_name: 'user_roles',
    record_id: 'user-admin',
    action_type: 'INSERT',
    old_values: null,
    new_values: { user_id: 'user-admin', role_id: 'role-sys-admin', assigned_by: 'user-admin' },
    ip_address: '127.0.0.1',
    user_agent: 'DB_TRIGGER',
    correlation_id: generateId(),
    created_at: '2026-07-01T08:02:00Z',
  },
  {
    id: generateId(),
    user_id: 'user-admin',
    event_type: 'users_INSERT',
    table_name: 'users',
    record_id: 'user-compliance',
    action_type: 'INSERT',
    old_values: null,
    new_values: { email: 'compliance@safebuy.com', username: 'compliance_lead', user_type: 'Staff' },
    ip_address: '197.248.3.112',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    correlation_id: generateId(),
    created_at: '2026-07-02T10:00:00Z',
  },
  {
    id: generateId(),
    user_id: 'user-admin',
    event_type: 'user_roles_INSERT',
    table_name: 'user_roles',
    record_id: 'user-compliance',
    action_type: 'INSERT',
    old_values: null,
    new_values: { user_id: 'user-compliance', role_id: 'role-compliance', assigned_by: 'user-admin' },
    ip_address: '127.0.0.1',
    user_agent: 'DB_TRIGGER',
    correlation_id: generateId(),
    created_at: '2026-07-02T10:05:00Z',
  },
  {
    id: generateId(),
    user_id: 'user-locked',
    event_type: 'users_UPDATE',
    table_name: 'users',
    record_id: 'user-locked',
    action_type: 'UPDATE',
    old_values: { is_locked: false, failed_login_count: 4, account_status: 'Active' },
    new_values: { is_locked: true, failed_login_count: 5, account_status: 'Locked', lockout_until: '2026-07-13T12:00:00Z' },
    ip_address: '41.80.200.4',
    user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X)',
    correlation_id: generateId(),
    created_at: '2026-07-13T11:00:00Z',
  }
];

// Initial Business Activity Logs
export const seedActivityLogs: UserActivityLog[] = [
  {
    id: generateId(),
    user_id: 'user-admin',
    session_id: generateId(),
    action_code: 'USER_LOGIN',
    description: 'System Administrator logged in successfully using credentials and passed secondary TOTP challenge.',
    ip_address: '197.248.3.112',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    correlation_id: generateId(),
    created_at: '2026-07-13T09:30:00Z',
  },
  {
    id: generateId(),
    user_id: 'user-compliance',
    session_id: generateId(),
    action_code: 'USER_LOGIN',
    description: 'Compliance Lead logged in from Nairobi office IP.',
    ip_address: '197.248.3.220',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    correlation_id: generateId(),
    created_at: '2026-07-13T08:15:00Z',
  },
  {
    id: generateId(),
    user_id: 'user-locked',
    session_id: null,
    action_code: 'LOGIN_FAILED',
    description: 'Consecutive password failure on locked_bob. Count: 5. Account locked automatically.',
    ip_address: '41.80.200.4',
    user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X)',
    correlation_id: generateId(),
    created_at: '2026-07-13T11:00:00Z',
  }
];

// Returns fully initialized state
export const getInitialDbState = (): DbState => {
  const baseState = {
    users: [...seedUsers],
    user_profiles: [...seedProfiles],
    user_status_history: [
      {
        id: generateId(),
        user_id: 'user-admin',
        previous_status: 'None',
        new_status: 'Active',
        reason: 'Initial setup seeds',
        changed_by: 'user-admin',
        created_at: '2026-07-01T08:00:00Z'
      },
      {
        id: generateId(),
        user_id: 'user-compliance',
        previous_status: 'None',
        new_status: 'Active',
        reason: 'Authorized compliance staff onboarding',
        changed_by: 'user-admin',
        created_at: '2026-07-02T10:00:00Z'
      },
      {
        id: generateId(),
        user_id: 'user-locked',
        previous_status: 'Active',
        new_status: 'Locked',
        reason: 'Brute force prevention - 5 consecutive failed logins',
        changed_by: 'user-locked',
        created_at: '2026-07-13T11:00:00Z'
      }
    ],
    user_devices: [
      {
        id: 'device-admin',
        user_id: 'user-admin',
        device_type: 'Desktop',
        operating_system: 'macOS',
        browser: 'Safari',
        ip_address: '197.248.3.112',
        device_fingerprint: 'fp-macbook-pro-safari-1234',
        push_token: 'tok-push-admin-appleserver-9988',
        last_seen_at: '2026-07-13T09:30:00Z',
        is_trusted: true,
        created_at: '2026-07-01T08:05:00Z',
      },
      {
        id: 'device-locked',
        user_id: 'user-locked',
        device_type: 'Mobile',
        operating_system: 'iOS',
        browser: 'Mobile Safari',
        ip_address: '41.80.200.4',
        device_fingerprint: 'fp-iphone-locked-bob',
        push_token: null,
        last_seen_at: '2026-07-13T11:00:00Z',
        is_trusted: false,
        created_at: '2026-07-12T09:10:00Z',
      }
    ],
    user_sessions: [
      {
        id: 'session-admin',
        user_id: 'user-admin',
        device_id: 'device-admin',
        ip_address: '197.248.3.112',
        user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.1 Safari/605.1.15',
        access_token_hash: 'tok-hash-admin-active-session-hash-abc',
        expires_at: '2026-07-13T21:30:00Z',
        revoked_at: null,
        last_activity_at: '2026-07-13T11:15:00Z',
        created_at: '2026-07-13T09:30:00Z'
      }
    ],
    user_preferences: [...seedPreferences],
    password_history: [
      { id: generateId(), user_id: 'user-admin', password_hash: '$2b$12$SecureBcryptHashAdminPassedHereForIntegrity111', created_at: '2026-07-01T08:00:00Z' },
      { id: generateId(), user_id: 'user-compliance', password_hash: '$2b$12$SecureBcryptHashComplianceOfficerPassedHere222', created_at: '2026-07-02T10:00:00Z' },
      { id: generateId(), user_id: 'user-merchant', password_hash: '$2b$12$SecureBcryptHashMerchantAccountPassedHere333', created_at: '2026-07-03T11:00:00Z' },
      { id: generateId(), user_id: 'user-buyer', password_hash: '$2b$12$SecureBcryptHashBuyerAlicePassedHere444', created_at: '2026-07-10T15:45:00Z' },
      { id: generateId(), user_id: 'user-locked', password_hash: '$2b$12$SecureBcryptHashLockedBobPassedHere555', created_at: '2026-07-12T09:00:00Z' },
    ],
    user_mfa_methods: [
      { id: 'mfa-admin', user_id: 'user-admin', mfa_type: 'TOTP', secret: 'MFA_SECRET_ADMIN_TOTP_KEY_QR_32_CHARS', is_verified: true, created_at: '2026-07-01T08:10:00Z', updated_at: '2026-07-01T08:12:00Z' }
    ],
    otp_requests: [],
    login_attempts: [
      {
        id: generateId(),
        user_id: 'user-locked',
        username_attempted: 'locked_bob',
        ip_address: '41.80.200.4',
        user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X)',
        is_successful: false,
        failure_reason: 'Invalid credentials',
        correlation_id: generateId(),
        created_at: '2026-07-13T10:45:00Z'
      },
      {
        id: generateId(),
        user_id: 'user-locked',
        username_attempted: 'locked_bob',
        ip_address: '41.80.200.4',
        user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X)',
        is_successful: false,
        failure_reason: 'Invalid credentials',
        correlation_id: generateId(),
        created_at: '2026-07-13T10:50:00Z'
      },
      {
        id: generateId(),
        user_id: 'user-locked',
        username_attempted: 'locked_bob',
        ip_address: '41.80.200.4',
        user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X)',
        is_successful: false,
        failure_reason: 'Invalid credentials',
        correlation_id: generateId(),
        created_at: '2026-07-13T10:55:00Z'
      }
    ],
    refresh_tokens: [],
    roles: [...seedRoles],
    permissions: [...seedPermissions],
    role_permissions: [...seedRolePermissions],
    user_roles: [...seedUserRoles],
    department_roles: [
      { id: generateId(), department_name: 'Infrastructure', role_id: 'role-sys-admin', created_at: '2026-07-01T00:00:00Z' },
      { id: generateId(), department_name: 'Security', role_id: 'role-security-admin', created_at: '2026-07-01T00:00:00Z' },
      { id: generateId(), department_name: 'Compliance', role_id: 'role-compliance', created_at: '2026-07-01T00:00:00Z' }
    ],
    kyc_records: [
      {
        id: 'kyc-merchant',
        user_id: 'user-merchant',
        document_type: 'BusinessRegistration',
        document_number: 'CPR/2019/10293',
        verification_status: 'Verified',
        comments: 'Verified business licensing through government registry portals. PIN matches perfectly.',
        verified_by: 'user-compliance',
        verified_at: '2026-07-04T12:00:00Z',
        expires_at: '2030-07-04T12:00:00Z',
        created_at: '2026-07-03T11:15:00Z',
        updated_at: '2026-07-04T12:00:00Z',
      },
      {
        id: 'kyc-buyer-pending',
        user_id: 'user-buyer',
        document_type: 'NationalID',
        document_number: 'ID-32904812',
        verification_status: 'Pending',
        comments: 'Awaiting OCR validation and face match scores verification.',
        verified_by: null,
        verified_at: null,
        expires_at: null,
        created_at: '2026-07-10T16:00:00Z',
        updated_at: '2026-07-10T16:00:00Z',
      }
    ],
    user_documents: [
      {
        id: 'doc-merchant-cert',
        kyc_record_id: 'kyc-merchant',
        document_name: 'business_cert_joe.pdf',
        document_type: 'BusinessRegistration',
        storage_path: 'kyc/users/user-merchant/business_cert_joe.pdf',
        file_size_bytes: 1048576,
        mime_type: 'application/pdf',
        file_hash: 'f6b2169b1df010bf005d522501a4e2316e6f1f3a290a1f0a202bf02319c7a40b',
        created_at: '2026-07-03T11:15:00Z'
      },
      {
        id: 'doc-buyer-id',
        kyc_record_id: 'kyc-buyer-pending',
        document_name: 'alice_id_card.png',
        document_type: 'NationalID',
        storage_path: 'kyc/users/user-buyer/alice_id_card.png',
        file_size_bytes: 524288,
        mime_type: 'image/png',
        file_hash: 'c8a2b16df8d7e012fa28f01b12fa7b128fa1d2a1f29df201ba9087219fdf71d2',
        created_at: '2026-07-10T16:00:00Z'
      }
    ],
    document_verifications: [
      {
        id: generateId(),
        document_id: 'doc-merchant-cert',
        step_name: 'Government Registry Sync',
        status: 'Passed',
        score: 100.00,
        notes: 'Company registration CPR/2019/10293 is active and verified.',
        performed_by: 'System Auto Check',
        created_at: '2026-07-03T11:20:00Z'
      },
      {
        id: generateId(),
        document_id: 'doc-buyer-id',
        step_name: 'OCR Scan Extraction',
        status: 'Passed',
        score: 95.50,
        notes: "Extracted name 'Alice Wanjiku' and document number 'ID-32904812' with high confidence.",
        performed_by: 'AI OCR Engine',
        created_at: '2026-07-10T16:05:00Z'
      },
      {
        id: generateId(),
        document_id: 'doc-buyer-id',
        step_name: 'Sanction Watchlist Screening',
        status: 'Passed',
        score: 100.00,
        notes: 'No matches found in international PEP or sanction databases.',
        performed_by: 'DowJones Compliance Engine',
        created_at: '2026-07-10T16:05:00Z'
      }
    ],
    audit_logs: [...seedAuditLogs],
    user_activity_logs: [...seedActivityLogs],
    guest_buyers: [
      { id: 'guest-buyer-1', name: 'John Doe', phone: '+254 700 111 222', email: 'johndoe@gmail.com', address: 'Westlands, Nairobi', delivery_contact_preference: 'Call', created_at: '2026-07-18T10:00:00Z' }
    ],
    shared_links: [
      { id: 'link-1', product_id: 'prod-solar-panel', referrer_id: 'merchant-joe', referrer_type: 'Merchant', short_url: 'https://safebuy.link/s/sol-pnl', qr_code_data: 'safebuy_qr_prod-solar-panel', clicks: 245, shares: 48, purchases: 12, created_at: '2026-07-15T08:00:00Z' },
      { id: 'link-2', product_id: 'prod-solar-battery', referrer_id: 'user-buyer', referrer_type: 'Customer', short_url: 'https://safebuy.link/s/sol-bat', qr_code_data: 'safebuy_qr_prod-solar-battery', clicks: 120, shares: 32, purchases: 5, created_at: '2026-07-16T12:00:00Z' }
    ],
    widget_analytics: [
      {
        id: 'anal-1',
        product_id: 'prod-solar-panel',
        views: 450,
        shares: 88,
        button_clicks: 120,
        qr_scans: 34,
        checkout_starts: 95,
        reservation_requests: 12,
        completed_purchases: 22,
        conversion_rate: 4.8,
        traffic_sources: { 'WhatsApp': 180, 'Instagram': 120, 'Facebook': 90, 'Direct/Web': 60 },
        sharing_channels: { 'WhatsApp': 40, 'Telegram': 20, 'SMS': 15, 'Copy Link': 13 },
        device_types: { 'Mobile (iOS)': 210, 'Mobile (Android)': 190, 'Desktop': 50 },
        geographic_distribution: { 'Nairobi': 280, 'Mombasa': 90, 'Kisumu': 50, 'Nakuru': 30 }
      },
      {
        id: 'anal-2',
        product_id: 'prod-solar-battery',
        views: 280,
        shares: 42,
        button_clicks: 65,
        qr_scans: 15,
        checkout_starts: 48,
        reservation_requests: 8,
        completed_purchases: 10,
        conversion_rate: 3.5,
        traffic_sources: { 'X (Twitter)': 110, 'WhatsApp': 80, 'LinkedIn': 50, 'Direct/Web': 40 },
        sharing_channels: { 'X (Twitter)': 18, 'WhatsApp': 12, 'Copy Link': 8, 'Email': 4 },
        device_types: { 'Mobile (Android)': 150, 'Mobile (iOS)': 90, 'Desktop': 40 },
        geographic_distribution: { 'Nairobi': 160, 'Mombasa': 60, 'Eldoret': 40, 'Kisumu': 20 }
      }
    ],
    campaign_overrides: [
      { id: 'override-1', product_id: 'prod-solar-panel', campaign_name: 'Green Power Flash Sale', discount_percent: 15, override_price: 38250, start_time: '2026-07-19T00:00:00Z', end_time: '2026-07-25T00:00:00Z', is_active: true }
    ],
    product_price_history: [
      { id: 'pph-1', product_id: 'prod-solar-panel', old_price: 45000, new_price: 38250, price_type: 'Sale', changed_by: 'merchant-joe', changed_at: '2026-07-19T08:00:00Z', reason: 'Launch campaign override' }
    ],
    merchant_pricing_rules: [
      { id: 'mpr-1', merchant_id: 'merchant-joe', product_id: 'prod-solar-panel', rule_type: 'Campaign Override', discount_percent: 15, is_active: true, min_price_allowed: 35000, max_discount_allowed: 25 }
    ],
    pricing_campaigns: [
      { id: 'pc-1', campaign_name: 'Nairobi Clean Cooking Week', product_id: 'prod-solar-panel', sale_price: 38250, flash_sale_price: 35000, discount_percent: 15, starts_at: '2026-07-20T00:00:00Z', ends_at: '2026-07-27T00:00:00Z', is_active: true }
    ],
    pricing_versions: [
      { id: 'pv-1', product_id: 'prod-solar-panel', version_number: 1, price: 45000, original_price: 45000, reservation_price: 40000, created_at: '2026-07-15T00:00:00Z', created_by: 'merchant-joe', is_active: false },
      { id: 'pv-2', product_id: 'prod-solar-panel', version_number: 2, price: 38250, original_price: 45000, reservation_price: 38250, created_at: '2026-07-19T00:00:00Z', created_by: 'merchant-joe', is_active: true }
    ],
    fee_rules: [
      { id: 'fr-1', fee_type: 'ESCROW_TRUST_FEE', rule_name: 'Standard Buyer Escrow', rate_percent: 1.5, fixed_charge: 50, min_value: 50, max_value: 1500, payer: 'Buyer', is_active: true, effective_date: '2026-07-01T00:00:00Z', expiry_date: null },
      { id: 'fr-2', fee_type: 'PLATFORM_SERVICE_FEE', rule_name: 'Standard Buyer Service', rate_percent: 1.0, fixed_charge: 100, min_value: 10, max_value: 2000, payer: 'Buyer', is_active: true, effective_date: '2026-07-01T00:00:00Z', expiry_date: null },
      { id: 'fr-3', fee_type: 'MERCHANT_SUCCESS_FEE', rule_name: 'Merchant Success Flat Rate', rate_percent: 2.5, fixed_charge: 0, min_value: 10, max_value: 5000, payer: 'Merchant', is_active: true, effective_date: '2026-07-01T00:00:00Z', expiry_date: null }
    ],
    fee_visibility: [
      { id: 'fv-1', fee_rule_id: 'fr-1', visible_to_buyer: true, visible_to_merchant: false, visible_to_finance: true },
      { id: 'fv-2', fee_rule_id: 'fr-2', visible_to_buyer: true, visible_to_merchant: false, visible_to_finance: true },
      { id: 'fv-3', fee_rule_id: 'fr-3', visible_to_buyer: false, visible_to_merchant: true, visible_to_finance: true }
    ],
    fee_contracts: [
      { id: 'fc-1', partner_name: 'Safaricom M-Pesa', partner_type: 'PSP', contract_ref: 'SB-CON-MPESA-2026', negotiated_rate: 0.8, negotiated_fixed: 15, is_active: true, effective_from: '2026-07-01T00:00:00Z', effective_to: '2028-07-01T00:00:00Z' },
      { id: 'fc-2', partner_name: 'Lori Systems', partner_type: 'Courier', contract_ref: 'SB-CON-LORI-2026', negotiated_rate: 5.0, negotiated_fixed: 450, is_active: true, effective_from: '2026-07-01T00:00:00Z', effective_to: '2028-07-01T00:00:00Z' }
    ],
    fee_schedules: [
      { id: 'fs-1', fee_rule_id: 'fr-3', schedule_name: 'Nairobi Holiday Promo', starts_at: '2026-07-20T00:00:00Z', ends_at: '2026-07-25T00:00:00Z', override_rate: 1.5, is_active: true }
    ],
    fee_history: [
      { id: 'fh-1', fee_rule_id: 'fr-3', old_rate: 3.5, new_rate: 2.5, old_fixed: 0, new_fixed: 0, changed_by: 'finance_admin', changed_at: '2026-07-01T08:00:00Z', reason: 'Renegotiated platform-wide merchant rate reduction' }
    ],
    pricing_audit_logs: [
      { id: 'pal-1', entity_type: 'Price', entity_id: 'prod-solar-panel', action: 'UPDATE', old_value: '45000', new_value: '38250', performed_by: 'merchant-joe', timestamp: '2026-07-19T08:00:00Z' }
    ]
  };
  return enrichDbStateWithEicc(enrichDbStateWithErbidsp(enrichDbStateWithEdcsfmp(enrichDbStateWithEappm(enrichDbStateWithEagpam(enrichDbStateWithFdie(enrichDbStateWithAgaodip(enrichDbStateWithEccrms(enrichDbStateWithTrrie(enrichDbStateWithEnms(enrichDbStateWithCmoe(enrichDbStateWithIvotas(enrichDbStateWithIipms(enrichDbStateWithDrms(enrichDbStateWithLpms(enrichDbStateWithRpfme(enrichDbStateWithTmos(enrichDbStateWithMwfms(enrichDbStateWithEtoe(enrichDbStateWithOms(enrichDbStateWithPim(enrichDbStateWithBms(enrichDbStateWithMms(baseState)))))))))))))))))))))));
};
