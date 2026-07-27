/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DbState, User, UserProfile, Role, Permission, AuditLog, UserActivityLog, KycRecord } from '../types';
import { generateId } from '../data/seedData';
import { 
  UserPlus, ShieldAlert, KeyRound, CheckCircle, Ban, History, Trash2, ShieldCheck, 
  ToggleLeft, LogIn, AlertOctagon, Terminal as TermIcon, FileSignature, RefreshCw, Eye, EyeOff 
} from 'lucide-react';

interface IamSimulatorProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export default function IamSimulator({ dbState, setDbState }: IamSimulatorProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'auth' | 'compliance' | 'audit'>('users');
  
  // Registration Form State
  const [regEmail, setRegEmail] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regUserType, setRegUserType] = useState<User['user_type']>('Buyer');
  const [regCompany, setRegCompany] = useState('');
  const [regTaxId, setRegTaxId] = useState('');
  const [isRegModalOpen, setIsRegModalOpen] = useState(false);

  // Auth Lab state
  const [authUsername, setAuthUsername] = useState('');
  const [authPasswordAttempt, setAuthPasswordAttempt] = useState('');
  const [authStatusMessage, setAuthStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Audit selected entry state
  const [selectedAuditLog, setSelectedAuditLog] = useState<string | null>(null);

  // Trigger helper to simulate audit event logger (like pl/pgsql log_audit_event)
  const logSimulatedAuditEvent = (
    state: DbState,
    userId: string | null,
    eventType: string,
    tableName: string,
    recordId: string,
    actionType: AuditLog['action_type'],
    oldValues: any,
    newValues: any,
    ip = '197.248.3.112',
    ua = 'Chrome 122 / Web Simulator'
  ): AuditLog => {
    return {
      id: generateId(),
      user_id: userId,
      event_type: eventType,
      table_name: tableName,
      record_id: recordId,
      action_type: actionType,
      old_values: oldValues,
      new_values: newValues,
      ip_address: ip,
      user_agent: ua,
      correlation_id: generateId(),
      created_at: new Date().toISOString()
    };
  };

  // Trigger helper to simulate activity log
  const logSimulatedActivity = (
    state: DbState,
    userId: string | null,
    sessionId: string | null,
    actionCode: string,
    description: string,
    ip = '197.248.3.112'
  ): UserActivityLog => {
    return {
      id: generateId(),
      user_id: userId,
      session_id: sessionId,
      action_code: actionCode,
      description,
      ip_address: ip,
      user_agent: 'Chrome 122 / Web Simulator',
      correlation_id: generateId(),
      created_at: new Date().toISOString()
    };
  };

  // --- SIMULATED STORED PROCEDURES / PLPGSQL FUNCTIONS ---

  // 1. CREATE USER FUNCTION (Simulates create_new_user)
  const handleSimulateOnboardUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEmail || !regUsername || !regPhone || !regFirstName || !regLastName) {
      alert("All fields are required.");
      return;
    }

    const newUserId = 'user-' + generateId().substring(0, 8);
    const newProfileId = 'profile-' + generateId().substring(0, 8);
    const correlationId = generateId();
    const nowStr = new Date().toISOString();

    const newUser: User = {
      id: newUserId,
      email: regEmail.toLowerCase().trim(),
      mobile_number: regPhone.trim(),
      username: regUsername.toLowerCase().trim(),
      password_hash: '$2b$12$MockHash' + generateId().substring(0, 12),
      account_status: 'Pending',
      verification_status: 'Unverified',
      user_type: regUserType,
      registration_method: 'Email',
      last_login_at: null,
      preferred_language: 'en',
      timezone: 'Africa/Nairobi',
      is_locked: false,
      failed_login_count: 0,
      lockout_until: null,
      created_at: nowStr,
      updated_at: nowStr,
      created_by: 'user-admin',
      updated_by: 'user-admin'
    };

    const newProfile: UserProfile = {
      id: newProfileId,
      user_id: newUserId,
      first_name: regFirstName,
      last_name: regLastName,
      company_name: regUserType === 'Merchant' ? regCompany || "Unregistered Shop" : null,
      tax_id: regUserType === 'Merchant' ? regTaxId || "TAX-MOCK-PENDING" : null,
      avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
      birth_date: '1990-01-01',
      business_address: regUserType === 'Merchant' ? 'Suite 100, Commercial Block, Nairobi' : null,
      billing_address: 'Home block, Nairobi',
      contact_email: regEmail,
      is_active: true,
      created_at: nowStr,
      updated_at: nowStr
    };

    const newPref = {
      user_id: newUserId,
      language: 'en',
      currency: regUserType === 'Merchant' ? 'USD' : 'KES',
      theme: 'light' as const,
      timezone: 'Africa/Nairobi',
      notification_email: true,
      notification_sms: true,
      notification_push: true,
      accessibility_settings: {},
      updated_at: nowStr
    };

    // If user is Buyer, assign standard BUYER role. If Merchant, assign MERCHANT. If courier, COURIER.
    const defaultRoleCode = regUserType.toUpperCase() === 'ADMIN' ? 'SYS_ADMIN' : regUserType.toUpperCase();
    const mappedRole = dbState.roles.find(r => r.code === defaultRoleCode);
    const assignedRoleRecord = mappedRole ? {
      user_id: newUserId,
      role_id: mappedRole.id,
      assigned_by: 'user-admin',
      created_at: nowStr
    } : null;

    // Simulate triggers appending logs
    const auditInsertUser = logSimulatedAuditEvent(dbState, newUserId, 'users_INSERT', 'users', newUserId, 'INSERT', null, { email: regEmail, username: regUsername, user_type: regUserType });
    const auditInsertProfile = logSimulatedAuditEvent(dbState, newUserId, 'user_profiles_INSERT', 'user_profiles', newProfileId, 'INSERT', null, { first_name: regFirstName, last_name: regLastName });
    const userActivity = logSimulatedActivity(dbState, newUserId, null, 'USER_REGISTERED', `Onboarded user master ID: ${newUserId}, type: ${regUserType} via pl/pgsql create_new_user`);

    setDbState(prev => {
      const updatedState = {
        ...prev,
        users: [...prev.users, newUser],
        user_profiles: [...prev.user_profiles, newProfile],
        user_preferences: [...prev.user_preferences, newPref],
        user_roles: assignedRoleRecord ? [...prev.user_roles, assignedRoleRecord] : prev.user_roles,
        audit_logs: [auditInsertUser, auditInsertProfile, ...prev.audit_logs],
        user_activity_logs: [userActivity, ...prev.user_activity_logs]
      };
      return updatedState;
    });

    // Reset Form & state
    setRegEmail('');
    setRegUsername('');
    setRegPhone('');
    setRegFirstName('');
    setRegLastName('');
    setRegCompany('');
    setRegTaxId('');
    setIsRegModalOpen(false);
  };

  // 2. ASSIGN ROLE FUNCTION (Simulates assign_user_role)
  const handleAssignRole = (userId: string, roleCode: string) => {
    const roleObj = dbState.roles.find(r => r.code === roleCode);
    if (!roleObj) return;

    // Check if already has
    if (dbState.user_roles.some(ur => ur.user_id === userId && ur.role_id === roleObj.id)) {
      alert("Role already assigned to user.");
      return;
    }

    const nowStr = new Date().toISOString();
    const newAssignment = {
      user_id: userId,
      role_id: roleObj.id,
      assigned_by: 'user-admin',
      created_at: nowStr
    };

    const auditAssignment = logSimulatedAuditEvent(dbState, 'user-admin', 'user_roles_INSERT', 'user_roles', userId, 'INSERT', null, { role_code: roleCode, user_id: userId });
    const userActivity = logSimulatedActivity(dbState, 'user-admin', null, 'ROLE_ASSIGNED', `Assigned security clearance role: ${roleCode} to user ID: ${userId}`);

    setDbState(prev => ({
      ...prev,
      user_roles: [...prev.user_roles, newAssignment],
      audit_logs: [auditAssignment, ...prev.audit_logs],
      user_activity_logs: [userActivity, ...prev.user_activity_logs]
    }));
  };

  // Remove Role
  const handleRevokeRole = (userId: string, roleId: string) => {
    const roleObj = dbState.roles.find(r => r.id === roleId);
    if (!roleObj) return;

    const auditRevocation = logSimulatedAuditEvent(dbState, 'user-admin', 'user_roles_DELETE', 'user_roles', userId, 'DELETE', { role_code: roleObj.code }, null);
    const userActivity = logSimulatedActivity(dbState, 'user-admin', null, 'ROLE_REVOKED', `Revoked security clearance role: ${roleObj.code} from user ID: ${userId}`);

    setDbState(prev => ({
      ...prev,
      user_roles: prev.user_roles.filter(ur => !(ur.user_id === userId && ur.role_id === roleId)),
      audit_logs: [auditRevocation, ...prev.audit_logs],
      user_activity_logs: [userActivity, ...prev.user_activity_logs]
    }));
  };

  // 3. FAILED LOGIN LOCKOUT ENGINE (Simulates record_failed_login)
  const handleSimulateLoginFailure = () => {
    if (!authUsername) {
      setAuthStatusMessage({ type: 'error', text: 'Provide a target username or email' });
      return;
    }

    // Find user
    const userIndex = dbState.users.findIndex(u => u.username === authUsername.toLowerCase() || u.email === authUsername.toLowerCase());
    const correlationId = generateId();
    const nowStr = new Date().toISOString();

    if (userIndex === -1) {
      // Record failed log against fake user
      const fakeAttemptLog = {
        id: generateId(),
        user_id: null,
        username_attempted: authUsername,
        ip_address: '41.80.200.4',
        user_agent: 'Firefox / Threat Agent',
        is_successful: false,
        failure_reason: 'User not found',
        correlation_id: correlationId,
        created_at: nowStr
      };

      setAuthStatusMessage({ type: 'error', text: 'Authentication failed. Invalid username or password.' });
      setDbState(prev => ({
        ...prev,
        login_attempts: [fakeAttemptLog, ...prev.login_attempts],
        user_activity_logs: [
          logSimulatedActivity(prev, null, null, 'LOGIN_FAILED', `Attempted unauthorized login with non-existent handle: ${authUsername}`, '41.80.200.4'),
          ...prev.user_activity_logs
        ]
      }));
      return;
    }

    const targetUser = dbState.users[userIndex];

    if (targetUser.account_status === 'Locked' || targetUser.is_locked) {
      setAuthStatusMessage({ type: 'error', text: `Authentication Rejected. Account is locked. Lockout expires shortly.` });
      return;
    }

    const updatedFailCount = targetUser.failed_login_count + 1;
    let accountsStatus: User['account_status'] = targetUser.account_status;
    let isLocked = targetUser.is_locked;
    let lockoutUntil = targetUser.lockout_until;

    const updatedUsersList = [...dbState.users];
    const updatedStatusHistory = [...dbState.user_status_history];
    const updatedAuditList = [...dbState.audit_logs];
    const updatedActivityList = [...dbState.user_activity_logs];

    const failedAttempt = {
      id: generateId(),
      user_id: targetUser.id,
      username_attempted: authUsername,
      ip_address: '41.80.200.4',
      user_agent: 'Firefox / Threat Agent',
      is_successful: false,
      failure_reason: 'Invalid credentials',
      correlation_id: correlationId,
      created_at: nowStr
    };

    if (updatedFailCount >= 5) {
      // TRIGGER LOCKOUT
      isLocked = true;
      accountsStatus = 'Locked';
      lockoutUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 mins lock

      updatedUsersList[userIndex] = {
        ...targetUser,
        failed_login_count: updatedFailCount,
        is_locked: isLocked,
        account_status: accountsStatus,
        lockout_until: lockoutUntil,
        updated_at: nowStr
      };

      updatedStatusHistory.unshift({
        id: generateId(),
        user_id: targetUser.id,
        previous_status: targetUser.account_status,
        new_status: 'Locked',
        reason: 'Brute force prevention - 5 consecutive failed logins',
        changed_by: targetUser.id,
        created_at: nowStr
      });

      // CDC trigger audit
      updatedAuditList.unshift(
        logSimulatedAuditEvent(
          dbState, targetUser.id, 'users_LOCKOUT', 'users', targetUser.id, 'UPDATE',
          { is_locked: targetUser.is_locked, status: targetUser.account_status },
          { is_locked: true, status: 'Locked', lockout_until: lockoutUntil },
          '41.80.200.4'
        )
      );

      updatedActivityList.unshift(
        logSimulatedActivity(dbState, targetUser.id, null, 'USER_LOCKOUT', `Brute force threshold breached. Lock triggered on ${targetUser.username}`, '41.80.200.4')
      );

      setAuthStatusMessage({ type: 'error', text: `Brute-Force lock triggered! 5 failed attempts. Account ${targetUser.username} is now LOCKED.` });
    } else {
      updatedUsersList[userIndex] = {
        ...targetUser,
        failed_login_count: updatedFailCount,
        updated_at: nowStr
      };

      updatedActivityList.unshift(
        logSimulatedActivity(dbState, targetUser.id, null, 'LOGIN_FAILED', `Failed credentials login attempt on user ${targetUser.username} (count: ${updatedFailCount})`, '41.80.200.4')
      );

      setAuthStatusMessage({ type: 'error', text: `Invalid password. Attempt ${updatedFailCount} of 5. lock triggers on 5.` });
    }

    setDbState(prev => ({
      ...prev,
      users: updatedUsersList,
      user_status_history: updatedStatusHistory,
      login_attempts: [failedAttempt, ...prev.login_attempts],
      audit_logs: [...updatedAuditList, ...prev.audit_logs],
      user_activity_logs: [...updatedActivityList, ...prev.user_activity_logs]
    }));
  };

  // 4. SUCCESSFUL LOGIN ENGINE (Simulates start_user_session)
  const handleSimulateLoginSuccess = () => {
    if (!authUsername) {
      setAuthStatusMessage({ type: 'error', text: 'Provide a target username or email' });
      return;
    }

    const userIndex = dbState.users.findIndex(u => u.username === authUsername.toLowerCase() || u.email === authUsername.toLowerCase());
    const nowStr = new Date().toISOString();

    if (userIndex === -1) {
      setAuthStatusMessage({ type: 'error', text: 'User not found.' });
      return;
    }

    const targetUser = dbState.users[userIndex];

    if (targetUser.account_status === 'Locked' || targetUser.is_locked) {
      setAuthStatusMessage({ type: 'error', text: `Cannot log in. Account is locked. Unlock it in the Users tab first.` });
      return;
    }

    const deviceId = 'device-' + generateId().substring(0, 8);
    const sessionId = 'session-' + generateId().substring(0, 8);
    const correlationId = generateId();

    const newDevice = {
      id: deviceId,
      user_id: targetUser.id,
      device_type: 'Desktop',
      operating_system: 'macOS',
      browser: 'Chrome 122',
      ip_address: '197.248.3.112',
      device_fingerprint: 'fp-simulated-' + generateId().substring(0, 8),
      push_token: 'push-tok-mock',
      last_seen_at: nowStr,
      is_trusted: true,
      created_at: nowStr
    };

    const newSession = {
      id: sessionId,
      user_id: targetUser.id,
      device_id: deviceId,
      ip_address: '197.248.3.112',
      user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/122.0.0.0 Safari/537.36',
      access_token_hash: 'tok-sim-' + generateId().substring(0, 16),
      expires_at: new Date(Date.now() + 10 * 3600 * 1000).toISOString(), // 10 hrs
      revoked_at: null,
      last_activity_at: nowStr,
      created_at: nowStr
    };

    const updatedUsersList = [...dbState.users];
    updatedUsersList[userIndex] = {
      ...targetUser,
      failed_login_count: 0,
      is_locked: false,
      account_status: targetUser.account_status === 'Pending' ? 'Active' : targetUser.account_status,
      lockout_until: null,
      last_login_at: nowStr,
      updated_at: nowStr
    };

    const auditSession = logSimulatedAuditEvent(dbState, targetUser.id, 'user_sessions_INSERT', 'user_sessions', sessionId, 'INSERT', null, { session_id: sessionId, user_id: targetUser.id });
    const activityLog = logSimulatedActivity(dbState, targetUser.id, sessionId, 'USER_LOGIN', `User ${targetUser.username} successfully completed password challenge and created active session token`);

    setDbState(prev => ({
      ...prev,
      users: updatedUsersList,
      user_devices: [...prev.user_devices, newDevice],
      user_sessions: [...prev.user_sessions, newSession],
      audit_logs: [auditSession, ...prev.audit_logs],
      user_activity_logs: [activityLog, ...prev.user_activity_logs]
    }));

    setAuthStatusMessage({ type: 'success', text: `Success! Session established. Logged in as ${targetUser.username} (${targetUser.user_type}).` });
  };

  // 5. UNLOCK USER FUNCTION
  const handleUnlockUser = (userId: string) => {
    const userIndex = dbState.users.findIndex(u => u.id === userId);
    if (userIndex === -1) return;

    const targetUser = dbState.users[userIndex];
    const nowStr = new Date().toISOString();

    const updatedUsersList = [...dbState.users];
    updatedUsersList[userIndex] = {
      ...targetUser,
      is_locked: false,
      failed_login_count: 0,
      account_status: 'Active',
      lockout_until: null,
      updated_at: nowStr
    };

    const updatedHistory = [
      {
        id: generateId(),
        user_id: targetUser.id,
        previous_status: 'Locked',
        new_status: 'Active',
        reason: 'Administrative unlock request processed',
        changed_by: 'user-admin',
        created_at: nowStr
      },
      ...dbState.user_status_history
    ];

    const auditUnlock = logSimulatedAuditEvent(dbState, 'user-admin', 'users_UNLOCK', 'users', targetUser.id, 'UPDATE', { status: 'Locked', is_locked: true }, { status: 'Active', is_locked: false });
    const userActivity = logSimulatedActivity(dbState, 'user-admin', null, 'USER_UNLOCKED', `Administrative security clearance manually unlocked user: ${targetUser.username}`);

    setDbState(prev => ({
      ...prev,
      users: updatedUsersList,
      user_status_history: updatedHistory,
      audit_logs: [auditUnlock, ...prev.audit_logs],
      user_activity_logs: [userActivity, ...prev.user_activity_logs]
    }));
  };

  // Deactivate or toggle suspension
  const handleToggleDeactivate = (userId: string) => {
    const userIndex = dbState.users.findIndex(u => u.id === userId);
    if (userIndex === -1) return;

    const targetUser = dbState.users[userIndex];
    const nowStr = new Date().toISOString();
    const isCurrentlyActive = targetUser.account_status === 'Active';
    const nextStatus: User['account_status'] = isCurrentlyActive ? 'Disabled' : 'Active';

    const updatedUsersList = [...dbState.users];
    updatedUsersList[userIndex] = {
      ...targetUser,
      account_status: nextStatus,
      updated_at: nowStr
    };

    const updatedHistory = [
      {
        id: generateId(),
        user_id: targetUser.id,
        previous_status: targetUser.account_status,
        new_status: nextStatus,
        reason: isCurrentlyActive ? 'Administrative temporary deactivation' : 'Administrative account reactivation',
        changed_by: 'user-admin',
        created_at: nowStr
      },
      ...dbState.user_status_history
    ];

    const auditToggle = logSimulatedAuditEvent(dbState, 'user-admin', 'users_STATUS_UPDATE', 'users', targetUser.id, 'UPDATE', { status: targetUser.account_status }, { status: nextStatus });
    const userActivity = logSimulatedActivity(dbState, 'user-admin', null, isCurrentlyActive ? 'USER_DEACTIVATED' : 'USER_REACTIVATED', `Administrative state toggle for ${targetUser.username} set to ${nextStatus}`);

    setDbState(prev => ({
      ...prev,
      users: updatedUsersList,
      user_status_history: updatedHistory,
      audit_logs: [auditToggle, ...prev.audit_logs],
      user_activity_logs: [userActivity, ...prev.user_activity_logs]
    }));
  };

  // 6. COMPLIANCE KYC VERIFIER (Simulates verify_kyc_record)
  const handleSimulateKycAction = (recordId: string, status: 'Verified' | 'Rejected', commentText: string) => {
    const kycIndex = dbState.kyc_records.findIndex(k => k.id === recordId);
    if (kycIndex === -1) return;

    const targetKyc = dbState.kyc_records[kycIndex];
    const userIndex = dbState.users.findIndex(u => u.id === targetKyc.user_id);
    if (userIndex === -1) return;

    const targetUser = dbState.users[userIndex];
    const nowStr = new Date().toISOString();

    const updatedKycList = [...dbState.kyc_records];
    updatedKycList[kycIndex] = {
      ...targetKyc,
      verification_status: status,
      comments: commentText,
      verified_by: 'user-compliance',
      verified_at: nowStr,
      updated_at: nowStr
    };

    const updatedUsersList = [...dbState.users];
    updatedUsersList[userIndex] = {
      ...targetUser,
      verification_status: status,
      account_status: status === 'Verified' ? 'Active' : targetUser.account_status,
      updated_at: nowStr
    };

    const auditKycReview = logSimulatedAuditEvent(dbState, 'user-compliance', 'kyc_records_UPDATE', 'kyc_records', targetKyc.id, 'UPDATE', { status: targetKyc.verification_status }, { status });
    const activityLog = logSimulatedActivity(dbState, 'user-compliance', null, status === 'Verified' ? 'KYC_APPROVED' : 'KYC_REJECTED', `Compliance review finalized on document ${targetKyc.document_type} for user ${targetUser.username}. Status: ${status}`);

    setDbState(prev => ({
      ...prev,
      kyc_records: updatedKycList,
      users: updatedUsersList,
      audit_logs: [auditKycReview, ...prev.audit_logs],
      user_activity_logs: [activityLog, ...prev.user_activity_logs]
    }));
  };

  return (
    <div className="flex flex-col lg:flex-row h-full gap-6 shrink-0" id="iam_simulator_container">
      {/* Simulation sidebar controller */}
      <div className="w-full lg:w-80 flex flex-col gap-4 shrink-0">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-4 shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <RefreshCw className="h-5 w-5 text-indigo-600 shrink-0" />
            <h4 className="font-bold text-slate-800 text-sm font-sans">Simulated DB Triggers</h4>
          </div>

          <div className="flex flex-col gap-1">
            <button
              onClick={() => setActiveTab('users')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer border ${
                activeTab === 'users'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold'
                  : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              <span>Identity & RBAC Manager</span>
            </button>

            <button
              onClick={() => setActiveTab('auth')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer border ${
                activeTab === 'auth'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold'
                  : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <KeyRound className="h-4 w-4" />
              <span>Authentication & Lockout Lab</span>
            </button>

            <button
              onClick={() => setActiveTab('compliance')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer border ${
                activeTab === 'compliance'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold'
                  : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Compliance & KYC Desk</span>
            </button>

            <button
              onClick={() => setActiveTab('audit')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer border ${
                activeTab === 'audit'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold'
                  : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <TermIcon className="h-4 w-4" />
              <span>CDC Audit Logs Console</span>
            </button>
          </div>
        </div>

        {/* Short info card explaining DB simulation behavior */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-slate-500 leading-relaxed font-sans">
          <p className="font-semibold text-slate-700 mb-1">Interactive Sandbox Environment</p>
          Running in-memory triggers matching the pl/pgsql procedures exactly. Modifying profiles, KYC verification limits, or login states will create instant Audit Log rows.
        </div>
      </div>

      {/* Main active workshop workspace */}
      <div className="flex-1 min-w-0 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs overflow-hidden flex flex-col h-full">
        {/* Tab 1: Users Identity Manager */}
        {activeTab === 'users' && (
          <div className="flex flex-col gap-6 h-full overflow-hidden">
            <div className="flex justify-between items-center shrink-0 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base font-sans">Corporate Identity Registry</h3>
                <p className="text-xs text-slate-400 font-sans">Simulated users list containing multi-roles assignments, profile parameters, and account lockout actions.</p>
              </div>

              <button
                onClick={() => setIsRegModalOpen(true)}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 px-3.5 rounded-lg shadow-sm cursor-pointer transition-all"
              >
                <UserPlus className="h-4 w-4" />
                <span>Onboard New User</span>
              </button>
            </div>

            {/* Users grid list */}
            <div className="flex-1 overflow-y-auto pr-1">
              <div className="flex flex-col gap-4">
                {dbState.users.map((user) => {
                  const profile = dbState.user_profiles.find(p => p.user_id === user.id);
                  const userRolesMapping = dbState.user_roles.filter(ur => ur.user_id === user.id);
                  const assignedRoles = userRolesMapping.map(ur => {
                    const r = dbState.roles.find(role => role.id === ur.role_id);
                    return r ? { id: r.id, code: r.code, name: r.name } : null;
                  }).filter(Boolean);

                  return (
                    <div key={user.id} className="border border-slate-100 bg-slate-50/50 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all hover:bg-slate-50">
                      <div className="flex items-center gap-3.5">
                        <img 
                          src={profile?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'} 
                          alt="avatar" 
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 rounded-full border object-cover bg-white"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-slate-900 font-sans">
                              {profile ? `${profile.first_name} ${profile.last_name}` : user.username}
                            </span>
                            <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded uppercase font-mono">
                              {user.user_type}
                            </span>
                          </div>
                          
                          <div className="text-xs text-slate-400 font-mono flex flex-wrap gap-x-3 gap-y-1 mt-0.5">
                            <span>Email: <strong className="text-slate-600">{user.email}</strong></span>
                            <span>Phone: <strong className="text-slate-600">{user.mobile_number}</strong></span>
                          </div>

                          {/* Roles tokens */}
                          <div className="flex flex-wrap gap-1 mt-2">
                            {assignedRoles.map((r: any) => (
                              <span 
                                key={r.id} 
                                onClick={() => handleRevokeRole(user.id, r.id)}
                                title="Click to Revoke Role Assignment"
                                className="inline-flex items-center gap-1 bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-bold px-1.5 py-0.5 rounded-sm font-mono cursor-pointer hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 transition-colors"
                              >
                                {r.code}
                                <span className="text-slate-300 group-hover:text-rose-500">×</span>
                              </span>
                            ))}

                            {assignedRoles.length === 0 && (
                              <span className="text-[10px] text-slate-400 italic">No Security Roles Assigned</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Action buttons on user card */}
                      <div className="flex items-center gap-2 shrink-0 sm:self-auto self-end font-sans">
                        {/* If locked, unlock */}
                        {user.is_locked ? (
                          <button
                            onClick={() => handleUnlockUser(user.id)}
                            className="flex items-center gap-1 py-1.5 px-3 border border-yellow-200 bg-yellow-50 hover:bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-lg cursor-pointer transition-all"
                          >
                            <ShieldAlert className="h-3.5 w-3.5 text-yellow-600" />
                            <span>Locked Out (Unlock)</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleToggleDeactivate(user.id)}
                            className={`flex items-center gap-1 py-1.5 px-3 border text-xs font-semibold rounded-lg cursor-pointer transition-all ${
                              user.account_status === 'Active'
                                ? 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                                : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {user.account_status === 'Active' ? <Ban className="h-3.5 w-3.5 text-slate-400" /> : <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />}
                            <span>{user.account_status === 'Active' ? 'Deactivate' : 'Reactivate'}</span>
                          </button>
                        )}

                        {/* Quick Role Assigner dropdown */}
                        <select
                          onChange={(e) => {
                            if (e.target.value) {
                              handleAssignRole(user.id, e.target.value);
                              e.target.value = '';
                            }
                          }}
                          className="border border-slate-200 rounded-lg text-xs py-1.5 px-2.5 text-slate-600 bg-white"
                          defaultValue=""
                        >
                          <option value="" disabled>+ Grant Role</option>
                          {dbState.roles.map(r => (
                            <option key={r.id} value={r.code}>{r.code}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* REGISTER NEW USER MODAL OVERLAY */}
            {isRegModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
                <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 shadow-2xl flex flex-col gap-4 font-sans animate-in fade-in zoom-in duration-200">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-slate-800 text-base">Onboard Corporate Identity</h3>
                    <button onClick={() => setIsRegModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer font-bold">×</button>
                  </div>

                  <form onSubmit={handleSimulateOnboardUser} className="flex flex-col gap-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-semibold text-slate-600">First Name</label>
                        <input type="text" required value={regFirstName} onChange={e => setRegFirstName(e.target.value)} className="border border-slate-200 rounded-lg py-1.5 px-3 text-sm focus:outline-indigo-500 bg-slate-50/50" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-semibold text-slate-600">Last Name</label>
                        <input type="text" required value={regLastName} onChange={e => setRegLastName(e.target.value)} className="border border-slate-200 rounded-lg py-1.5 px-3 text-sm focus:outline-indigo-500 bg-slate-50/50" />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-semibold text-slate-600">Username</label>
                      <input type="text" required value={regUsername} onChange={e => setRegUsername(e.target.value)} className="border border-slate-200 rounded-lg py-1.5 px-3 text-sm focus:outline-indigo-500 bg-slate-50/50 font-mono" />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-semibold text-slate-600">Email Address</label>
                      <input type="email" required value={regEmail} onChange={e => setRegEmail(e.target.value)} className="border border-slate-200 rounded-lg py-1.5 px-3 text-sm focus:outline-indigo-500 bg-slate-50/50" />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-semibold text-slate-600">Mobile Phone Number (E.164)</label>
                      <input type="text" required placeholder="+254..." value={regPhone} onChange={e => setRegPhone(e.target.value)} className="border border-slate-200 rounded-lg py-1.5 px-3 text-sm focus:outline-indigo-500 bg-slate-50/50 font-mono" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-semibold text-slate-600">Identity Class Type</label>
                        <select value={regUserType} onChange={e => setRegUserType(e.target.value as User['user_type'])} className="border border-slate-200 rounded-lg py-1.5 px-3 text-sm focus:outline-indigo-500 bg-white">
                          <option value="Buyer">Buyer (Retailer)</option>
                          <option value="Merchant">Merchant (Wholesaler)</option>
                          <option value="Courier">Courier Partner</option>
                          <option value="Staff">Compliance/Ops Staff</option>
                          <option value="Admin">System Admin</option>
                        </select>
                      </div>
                    </div>

                    {regUserType === 'Merchant' && (
                      <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3 animate-in slide-in-from-top-2 duration-150">
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-semibold text-slate-600">Company Name</label>
                          <input type="text" value={regCompany} onChange={e => setRegCompany(e.target.value)} className="border border-slate-200 rounded-lg py-1.5 px-3 text-sm focus:outline-indigo-500 bg-slate-50/50" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-semibold text-slate-600">Company Tax ID (PIN)</label>
                          <input type="text" value={regTaxId} onChange={e => setRegTaxId(e.target.value)} className="border border-slate-200 rounded-lg py-1.5 px-3 text-sm focus:outline-indigo-500 bg-slate-50/50 font-mono" />
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                      <button type="button" onClick={() => setIsRegModalOpen(false)} className="py-2 px-4 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer">Cancel</button>
                      <button type="submit" className="py-2 px-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-md cursor-pointer transition-all">Submit Registration</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Authentication lockout & Brute-force simulation */}
        {activeTab === 'auth' && (
          <div className="flex flex-col gap-5 h-full overflow-hidden font-sans">
            <div>
              <h3 className="font-bold text-slate-800 text-base font-sans">Brute-Force & Lockout Simulator</h3>
              <p className="text-xs text-slate-400">Trigger simulated login failures to test security logic lock gates. Enter a username to begin brute forcing.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* Form trigger box */}
              <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 flex flex-col gap-4">
                <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider">Authentication Lab Controls</h4>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600">Onboarded Handles (Quick Select)</label>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {dbState.users.map(u => (
                      <button
                        key={u.id}
                        onClick={() => setAuthUsername(u.username)}
                        className={`text-[10px] px-2 py-1 rounded border font-mono font-medium transition-all cursor-pointer ${
                          authUsername === u.username
                            ? 'bg-indigo-600 border-indigo-600 text-white font-bold'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {u.username}
                        {u.is_locked && ' 🔒'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600">Username or Email</label>
                  <input
                    type="text"
                    value={authUsername}
                    onChange={e => setAuthUsername(e.target.value)}
                    placeholder="sysadmin, locked_bob, or custom..."
                    className="border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-indigo-500 bg-white font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 mt-2">
                  <button
                    onClick={handleSimulateLoginFailure}
                    className="flex items-center justify-center gap-1.5 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-800 text-xs font-bold py-2.5 px-4 rounded-lg cursor-pointer transition-all shadow-xs"
                  >
                    <AlertOctagon className="h-4 w-4 text-rose-600 shrink-0" />
                    <span>Failed Attempt</span>
                  </button>

                  <button
                    onClick={handleSimulateLoginSuccess}
                    className="flex items-center justify-center gap-1.5 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-800 text-xs font-bold py-2.5 px-4 rounded-lg cursor-pointer transition-all shadow-xs"
                  >
                    <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Success Session</span>
                  </button>
                </div>

                {authStatusMessage && (
                  <div className={`p-3.5 rounded-lg border text-xs font-medium leading-relaxed animate-in fade-in slide-in-from-top-1 duration-150 ${
                    authStatusMessage.type === 'success'
                      ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                      : 'bg-rose-50 border-rose-100 text-rose-800'
                  }`}>
                    {authStatusMessage.text}
                  </div>
                )}
              </div>

              {/* Status explanation log */}
              <div className="border border-slate-200 rounded-xl p-5 bg-slate-950 text-slate-300 font-mono text-xs overflow-y-auto flex flex-col gap-3">
                <h4 className="font-sans font-bold text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800 pb-2">Lockout Security State</h4>
                
                {authUsername ? (
                  (() => {
                    const user = dbState.users.find(u => u.username === authUsername.toLowerCase() || u.email === authUsername.toLowerCase());
                    if (!user) {
                      return <span className="text-rose-400 italic">User not found in master database registry. Login attempts will trigger non-existent user audits.</span>;
                    }
                    return (
                      <div className="flex flex-col gap-2.5">
                        <div className="flex justify-between items-center bg-slate-900 p-2.5 rounded border border-slate-800">
                          <span>User ID:</span>
                          <span className="text-slate-400">{user.id}</span>
                        </div>
                        <div className="flex justify-between items-center bg-slate-900 p-2.5 rounded border border-slate-800">
                          <span>Failed Attempts Count:</span>
                          <span className={user.failed_login_count > 0 ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                            {user.failed_login_count} / 5
                          </span>
                        </div>
                        <div className="flex justify-between items-center bg-slate-900 p-2.5 rounded border border-slate-800">
                          <span>Security Lock Status:</span>
                          <span className={user.is_locked ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                            {user.is_locked ? '🔒 LOCKED' : '🔓 UNLOCKED'}
                          </span>
                        </div>
                        {user.lockout_until && (
                          <div className="flex justify-between items-center bg-slate-900 p-2.5 rounded border border-slate-800">
                            <span>Lockout Releases:</span>
                            <span className="text-amber-400 font-semibold">{new Date(user.lockout_until).toLocaleTimeString()}</span>
                          </div>
                        )}
                        <div className="text-[10px] text-slate-500 italic mt-1 font-sans leading-relaxed">
                          * Pl/pgsql procedure trigger: Once count matches 5, users.account_status automatically updates to 'Locked' and users.lockout_until is populated with (CURRENT_TIMESTAMP + INTERVAL '15 minutes').
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="flex flex-col items-center justify-center text-center py-10 text-slate-500 h-full font-sans">
                    <KeyRound className="h-8 w-8 text-slate-600 mb-2" />
                    <p className="text-xs">Select or type an active username handle to trace security logs in real-time.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Compliance/KYC Verification portal */}
        {activeTab === 'compliance' && (
          <div className="flex flex-col gap-5 h-full overflow-hidden font-sans">
            <div>
              <h3 className="font-bold text-slate-800 text-base font-sans">Regulatory Compliance Desk (KYC)</h3>
              <p className="text-xs text-slate-400">Perform AML/CFT auditing reviews on newly uploaded identity vectors. Mirror review logs back to central authentication tables.</p>
            </div>

            {/* Submissions list */}
            <div className="flex-1 overflow-y-auto pr-1">
              <div className="flex flex-col gap-4">
                {dbState.kyc_records.map((kyc) => {
                  const user = dbState.users.find(u => u.id === kyc.user_id);
                  const doc = dbState.user_documents.find(d => d.kyc_record_id === kyc.id);
                  const machineVerifications = dbState.document_verifications.filter(v => v.document_id === doc?.id);

                  return (
                    <div key={kyc.id} className="border border-slate-100 bg-slate-50/50 p-5 rounded-xl flex flex-col gap-4 hover:bg-slate-50 transition-colors">
                      <div className="flex justify-between items-start flex-wrap gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900">{user?.username} ({user?.email})</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              kyc.verification_status === 'Verified'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : kyc.verification_status === 'Rejected'
                                ? 'bg-rose-50 border-rose-200 text-rose-800'
                                : 'bg-amber-50 border-amber-200 text-amber-800'
                            }`}>
                              {kyc.verification_status}
                            </span>
                          </div>
                          
                          <div className="text-xs text-slate-500 font-mono mt-1">
                            Submission Vector: <strong className="text-slate-700">{kyc.document_type}</strong> (No: <span className="font-bold">{kyc.document_number}</span>)
                          </div>
                        </div>

                        {/* Verification controls */}
                        {kyc.verification_status === 'Pending' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleSimulateKycAction(kyc.id, 'Rejected', 'Rejected due to OCR alignment discrepancies.')}
                              className="px-3 py-1.5 border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 font-semibold text-xs rounded-lg cursor-pointer transition-all"
                            >
                              Reject KYC
                            </button>
                            <button
                              onClick={() => handleSimulateKycAction(kyc.id, 'Verified', 'Verification matches government databases perfectly.')}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg shadow-xs cursor-pointer transition-all"
                            >
                              Verify / Approve
                            </button>
                          </div>
                        )}
                      </div>

                      {/* File container summary */}
                      {doc && (
                        <div className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between text-xs font-mono">
                          <div className="flex items-center gap-2">
                            <FileSignature className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
                            <div>
                              <span className="font-bold text-slate-700">{doc.document_name}</span>
                              <span className="text-slate-400 text-[10px] ml-2">({(doc.file_size_bytes / 1024).toFixed(0)} KB)</span>
                            </div>
                          </div>
                          <div className="text-slate-400 text-[10px] hidden md:block">
                            SHA256: {doc.file_hash.substring(0, 20)}...
                          </div>
                        </div>
                      )}

                      {/* Machine checks checklist */}
                      <div className="flex flex-col gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Automated Machine Checks Gate</span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {machineVerifications.map((ver) => (
                            <div key={ver.id} className="p-2.5 rounded-lg border border-slate-100 bg-white flex items-start gap-2.5 text-xs">
                              <span className={`h-2 w-2 rounded-full mt-1 shrink-0 ${ver.status === 'Passed' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <strong className="text-slate-700">{ver.step_name}</strong>
                                  <span className="text-[10px] bg-slate-100 text-slate-500 px-1 rounded font-bold font-mono">{ver.score.toFixed(0)}% Match</span>
                                </div>
                                <p className="text-slate-400 mt-0.5 font-sans leading-relaxed text-[11px]">{ver.notes}</p>
                              </div>
                            </div>
                          ))}

                          {machineVerifications.length === 0 && (
                            <p className="text-xs text-slate-400 italic font-sans col-span-2">No machine checks logged. Manual review required.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: CDC Live Audit Logs console */}
        {activeTab === 'audit' && (
          <div className="flex flex-col gap-4 h-full overflow-hidden">
            <div className="shrink-0 flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-800 text-base font-sans">CDC Trigger Ledger Terminal</h3>
                <p className="text-xs text-slate-400 font-sans">Chronological list of data alterations captured at database-level by PL/pgSQL triggers.</p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold font-sans text-slate-500 uppercase">Live streaming status:</span>
                <span className="flex items-center gap-1 text-xs text-emerald-600 font-bold font-sans">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
                  Active
                </span>
              </div>
            </div>

            {/* Split layout: Log lines vs JSON payload expansion */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden gap-4">
              {/* Left Log Panel */}
              <div className="flex-1 overflow-y-auto border border-slate-800 bg-slate-950 rounded-xl p-4 font-mono text-[11px] leading-relaxed flex flex-col gap-2 shadow-inner">
                {dbState.audit_logs.map((log) => {
                  const isSelected = selectedAuditLog === log.id;
                  let badgeColor = 'text-pink-400 bg-pink-950/40 border border-pink-900/40';
                  if (log.action_type === 'INSERT') badgeColor = 'text-emerald-400 bg-emerald-950/40 border border-emerald-900/40';
                  if (log.action_type === 'DELETE') badgeColor = 'text-rose-400 bg-rose-950/40 border border-rose-900/40';

                  return (
                    <div 
                      key={log.id} 
                      onClick={() => setSelectedAuditLog(isSelected ? null : log.id)}
                      className={`p-2.5 rounded-lg border transition-all cursor-pointer flex flex-col gap-1.5 select-none ${
                        isSelected 
                          ? 'border-indigo-500 bg-indigo-950/20 shadow-md' 
                          : 'border-slate-900 bg-slate-900/30 hover:bg-slate-900/60 hover:border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500">{new Date(log.created_at).toLocaleTimeString()}</span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase font-mono ${badgeColor}`}>
                            {log.action_type}
                          </span>
                          <span className="text-slate-200 font-bold">{log.table_name}</span>
                        </div>
                        <span className="text-slate-500 text-[10px]">ID: {log.id.substring(0,8)}</span>
                      </div>

                      <div className="text-slate-400 leading-normal pl-1 border-l border-slate-800 text-[10px]">
                        Event: <span className="text-indigo-300 font-semibold">{log.event_type}</span> | IP: <span className="text-slate-300 font-semibold">{log.ip_address}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right JSON Expander */}
              <div className="w-full md:w-80 border border-slate-800 bg-slate-950 rounded-xl p-4 font-mono text-xs overflow-y-auto shrink-0 shadow-inner text-slate-300">
                <h4 className="font-sans font-bold text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800 pb-2 mb-3">Serialized Row payload</h4>

                {selectedAuditLog ? (
                  (() => {
                    const log = dbState.audit_logs.find(l => l.id === selectedAuditLog);
                    if (!log) return null;
                    return (
                      <div className="flex flex-col gap-4">
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-sans font-bold block mb-1">Audit Details</span>
                          <div className="bg-slate-900 p-2.5 rounded text-[11px] border border-slate-800 flex flex-col gap-1">
                            <div>Correlation: <span className="text-teal-400 font-bold">{log.correlation_id.substring(0,8)}...</span></div>
                            <div>Client: <span className="text-indigo-300 font-bold">{log.user_agent}</span></div>
                          </div>
                        </div>

                        {log.old_values && (
                          <div>
                            <span className="text-[10px] text-rose-400 uppercase font-sans font-bold block mb-1">Old Values (Before State)</span>
                            <pre className="bg-slate-900/80 p-2.5 rounded text-[11px] border border-slate-800 text-slate-400 overflow-x-auto whitespace-pre-wrap">
                              {JSON.stringify(log.old_values, null, 2)}
                            </pre>
                          </div>
                        )}

                        <div>
                          <span className="text-[10px] text-emerald-400 uppercase font-sans font-bold block mb-1">New Values (After State)</span>
                          <pre className="bg-slate-900/80 p-2.5 rounded text-[11px] border border-slate-800 text-slate-200 overflow-x-auto whitespace-pre-wrap">
                            {JSON.stringify(log.new_values, null, 2)}
                          </pre>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="flex flex-col items-center justify-center text-center py-12 text-slate-500 h-full font-sans">
                    <TermIcon className="h-8 w-8 text-slate-700 mb-2" />
                    <p className="text-xs">Select any change ledger entry to inspect row JSON before/after payloads.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
