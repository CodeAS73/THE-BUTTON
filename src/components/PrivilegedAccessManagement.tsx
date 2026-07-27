import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  Key,
  Users,
  Activity,
  CheckCircle,
  XCircle,
  Plus,
  RefreshCw,
  AlertTriangle,
  Clock,
  Lock,
  Unlock,
  Settings,
  FileText,
  Search,
  Database,
  Globe,
  Sliders,
  Award,
  Zap,
  Terminal,
  RotateCcw
} from 'lucide-react';
import {
  DbState,
  EagpamAdminAccount,
  EagpamAdminSession,
  EagpamAdminActionRequest,
  EagpamAdminSecurityEvent,
  EagpamApprovalLimit,
  EagpamAdminDelegation,
  EagpamAdminPrivilege,
  EagpamConfigurationChange,
  EagpamAuditLog
} from '../types';
import { generateId } from '../data/seedData';

interface PamProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export const PrivilegedAccessManagement: React.FC<PamProps> = ({ dbState, setDbState }) => {
  // Navigation Tabs inside PAM
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'admins' | 'privileges' | 'approvals' | 'sessions' | 'changes' | 'security' | 'audit'>('overview');

  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Feedback Notifications
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Forms states
  const [showAddAdminModal, setShowAddAdminModal] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    user_id: '',
    role_id: 'role-compliance',
    department: '',
    admin_level: 'Compliance' as EagpamAdminAccount['admin_level'],
    employment_status: 'Full-Time' as EagpamAdminAccount['employment_status'],
    admin_number: ''
  });

  const [showAddPrivilegeModal, setShowAddPrivilegeModal] = useState(false);
  const [newPrivilege, setNewPrivilege] = useState({
    privilege_code: '',
    privilege_name: '',
    category: 'Finance',
    description: ''
  });

  const [showAssignPrivilegeModal, setShowAssignPrivilegeModal] = useState(false);
  const [assignment, setAssignment] = useState({
    admin_id: '',
    privilege_id: '',
    is_temporary: false,
    expires_in_days: 7,
    reason: ''
  });

  const [showLimitModal, setShowLimitModal] = useState(false);
  const [newLimit, setNewLimit] = useState({
    admin_id: '',
    activity_type: 'Escrow_Release_Override' as EagpamApprovalLimit['activity_type'],
    single_transaction_limit_kes: 100000,
    daily_cumulative_limit_kes: 500000,
    requires_dual_authorization: true
  });

  const [showDelegationModal, setShowDelegationModal] = useState(false);
  const [newDelegation, setNewDelegation] = useState({
    delegator_id: '',
    delegatee_id: '',
    privilege_id: '',
    duration_days: 5
  });

  // 1. Calculations & Metrics
  const metrics = useMemo(() => {
    const admins = dbState.eagpam_admin_accounts || [];
    const activeSessions = dbState.eagpam_admin_sessions?.filter(s => s.session_status === 'Active') || [];
    const pendingApprovals = dbState.eagpam_admin_action_requests?.filter(r => r.status === 'Pending') || [];
    const openIncidents = dbState.eagpam_admin_security_events?.filter(e => !e.is_resolved) || [];
    const breakGlassActive = dbState.eagpam_emergency_access_events?.some(e => !e.deactivated_at) || false;

    return {
      totalAdmins: admins.length,
      activeAdmins: admins.filter(a => a.current_status === 'Active').length,
      suspendedAdmins: admins.filter(a => a.current_status === 'Suspended').length,
      activeSessions: activeSessions.length,
      pendingApprovals: pendingApprovals.length,
      openIncidents: openIncidents.length,
      breakGlassActive
    };
  }, [dbState]);

  // 2. Interactive Admin Management Functions
  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdmin.user_id || !newAdmin.department || !newAdmin.admin_number) {
      showNotification('error', 'Please fill in all required administrative fields.');
      return;
    }

    const createdAdmin: EagpamAdminAccount = {
      id: generateId(),
      admin_number: newAdmin.admin_number,
      user_id: newAdmin.user_id,
      role_id: newAdmin.role_id,
      department: newAdmin.department,
      admin_level: newAdmin.admin_level,
      employment_status: newAdmin.employment_status,
      effective_date: new Date().toISOString(),
      expiry_date: null,
      current_status: 'Active',
      created_at: new Date().toISOString()
    };

    const newAuditLog: EagpamAuditLog = {
      id: generateId(),
      action_type: 'ADMIN_ACCOUNT_CREATED',
      performed_by_admin_id: dbState.eagpam_admin_accounts[0]?.id || 'system-initiator',
      target_object: `eagpam_admin_accounts(${createdAdmin.admin_number})`,
      before_value: null,
      after_value: `Created ${createdAdmin.employment_status} administrative account under ${createdAdmin.department} department.`,
      ip_address: '197.248.33.151',
      timestamp: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      eagpam_admin_accounts: [...(prev.eagpam_admin_accounts || []), createdAdmin],
      eagpam_audit_logs: [newAuditLog, ...(prev.eagpam_audit_logs || [])]
    }));

    setShowAddAdminModal(false);
    setNewAdmin({
      user_id: '',
      role_id: 'role-compliance',
      department: '',
      admin_level: 'Compliance',
      employment_status: 'Full-Time',
      admin_number: ''
    });
    showNotification('success', `Administrative Account ${createdAdmin.admin_number} successfully registered.`);
  };

  const handleUpdateAdminStatus = (id: string, newStatus: EagpamAdminAccount['current_status'], reason: string) => {
    const prevStatus = dbState.eagpam_admin_accounts.find(a => a.id === id)?.current_status || 'Unknown';
    
    const statusHistoryItem = {
      id: generateId(),
      admin_id: id,
      previous_status: prevStatus,
      new_status: newStatus,
      changed_by: dbState.eagpam_admin_accounts[0]?.id || 'system',
      reason,
      timestamp: new Date().toISOString()
    };

    const newAuditLog: EagpamAuditLog = {
      id: generateId(),
      action_type: 'ADMIN_STATUS_CHANGED',
      performed_by_admin_id: dbState.eagpam_admin_accounts[0]?.id || 'system',
      target_object: `eagpam_admin_accounts(${id})`,
      before_value: `status: ${prevStatus}`,
      after_value: `status: ${newStatus}. Reason: ${reason}`,
      ip_address: '197.248.33.151',
      timestamp: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      eagpam_admin_accounts: prev.eagpam_admin_accounts.map(a => a.id === id ? { ...a, current_status: newStatus } : a),
      eagpam_admin_status_history: [statusHistoryItem, ...(prev.eagpam_admin_status_history || [])],
      eagpam_audit_logs: [newAuditLog, ...(prev.eagpam_audit_logs || [])]
    }));

    showNotification('success', `Admin status transitioned to ${newStatus}.`);
  };

  // 3. Interactive Privilege Functions
  const handleCreatePrivilege = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrivilege.privilege_code || !newPrivilege.privilege_name) {
      showNotification('error', 'All privilege fields are required.');
      return;
    }

    const createdPriv: EagpamAdminPrivilege = {
      id: generateId(),
      privilege_code: newPrivilege.privilege_code.toUpperCase(),
      privilege_name: newPrivilege.privilege_name,
      category: newPrivilege.category,
      description: newPrivilege.description
    };

    setDbState(prev => ({
      ...prev,
      eagpam_admin_privileges: [...(prev.eagpam_admin_privileges || []), createdPriv]
    }));

    setShowAddPrivilegeModal(false);
    setNewPrivilege({ privilege_code: '', privilege_name: '', category: 'Finance', description: '' });
    showNotification('success', `New Privilege standard ${createdPriv.privilege_code} declared.`);
  };

  const handleAssignPrivilege = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignment.admin_id || !assignment.privilege_id || !assignment.reason) {
      showNotification('error', 'Please fill out all assignment parameters.');
      return;
    }

    const isExist = dbState.eagpam_admin_privilege_assignments?.some(
      a => a.admin_id === assignment.admin_id && a.privilege_id === assignment.privilege_id
    );

    if (isExist) {
      showNotification('error', 'This administrator already possesses this distinct privilege.');
      return;
    }

    const expiryDate = assignment.is_temporary 
      ? new Date(Date.now() + assignment.expires_in_days * 24 * 60 * 60 * 1000).toISOString()
      : null;

    const newAssignment = {
      id: generateId(),
      admin_id: assignment.admin_id,
      privilege_id: assignment.privilege_id,
      assigned_by: dbState.eagpam_admin_accounts[0]?.id || 'system',
      assigned_at: new Date().toISOString(),
      is_temporary: assignment.is_temporary,
      expires_at: expiryDate,
      reason: assignment.reason
    };

    const targetAdminCode = dbState.eagpam_admin_accounts.find(a => a.id === assignment.admin_id)?.admin_number || 'ADM';
    const targetPrivCode = dbState.eagpam_admin_privileges.find(p => p.id === assignment.privilege_id)?.privilege_code || 'PRIV';

    const newAudit = {
      id: generateId(),
      action_type: 'PRIVILEGE_ASSIGNED',
      performed_by_admin_id: dbState.eagpam_admin_accounts[0]?.id || 'system',
      target_object: `eagpam_admin_privilege_assignments`,
      before_value: null,
      after_value: `Assigned ${targetPrivCode} to ${targetAdminCode}. Temporary: ${assignment.is_temporary}. Expiry: ${expiryDate}`,
      ip_address: '197.248.33.151',
      timestamp: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      eagpam_admin_privilege_assignments: [...(prev.eagpam_admin_privilege_assignments || []), newAssignment],
      eagpam_audit_logs: [newAudit, ...(prev.eagpam_audit_logs || [])]
    }));

    setShowAssignPrivilegeModal(false);
    setAssignment({ admin_id: '', privilege_id: '', is_temporary: false, expires_in_days: 7, reason: '' });
    showNotification('success', `Privilege successfully bound to Administrator.`);
  };

  const handleCreateDelegation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDelegation.delegator_id || !newDelegation.delegatee_id || !newDelegation.privilege_id) {
      showNotification('error', 'All delegation fields are required.');
      return;
    }
    if (newDelegation.delegator_id === newDelegation.delegatee_id) {
      showNotification('error', 'Administrative boundaries rule: self-delegation is strictly prohibited.');
      return;
    }

    const createdDel: EagpamAdminDelegation = {
      id: generateId(),
      delegator_id: newDelegation.delegator_id,
      delegatee_id: newDelegation.delegatee_id,
      privilege_id: newDelegation.privilege_id,
      start_date: new Date().toISOString(),
      end_date: new Date(Date.now() + newDelegation.duration_days * 24 * 60 * 60 * 1000).toISOString(),
      status: 'Active',
      approved_by: dbState.eagpam_admin_accounts[0]?.id || 'system',
      revocation_reason: null,
      created_at: new Date().toISOString()
    };

    const newAudit = {
      id: generateId(),
      action_type: 'PRIVILEGE_DELEGATED',
      performed_by_admin_id: dbState.eagpam_admin_accounts[0]?.id || 'system',
      target_object: `eagpam_admin_delegations`,
      before_value: null,
      after_value: `Delegated privilege from ${newDelegation.delegator_id} to ${newDelegation.delegatee_id}`,
      ip_address: '197.248.33.151',
      timestamp: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      eagpam_admin_delegations: [...(prev.eagpam_admin_delegations || []), createdDel],
      eagpam_audit_logs: [newAudit, ...(prev.eagpam_audit_logs || [])]
    }));

    setShowDelegationModal(false);
    setNewDelegation({ delegator_id: '', delegatee_id: '', privilege_id: '', duration_days: 5 });
    showNotification('success', 'Delegated administrative authority committed.');
  };

  // 4. Interactive Approvals (Dual Authorization Queue)
  const handleEvaluateRequest = (requestId: string, status: 'Approved' | 'Rejected', comments: string) => {
    const request = dbState.eagpam_admin_action_requests?.find(r => r.id === requestId);
    if (!request) return;

    const newAudit: EagpamAuditLog = {
      id: generateId(),
      action_type: status === 'Approved' ? 'ACTION_DUAL_APPROVED' : 'ACTION_DUAL_REJECTED',
      performed_by_admin_id: dbState.eagpam_admin_accounts[0]?.id || 'system',
      target_object: `eagpam_admin_action_requests(${requestId})`,
      before_value: `status: Pending`,
      after_value: `status: ${status}. Comments: ${comments}`,
      ip_address: '197.248.33.151',
      timestamp: new Date().toISOString()
    };

    // If approved, trigger simulated system changes
    let additionalStates: Partial<DbState> = {};
    if (status === 'Approved' && request.action_type === 'Wallet_Adjustment') {
      // Simulate real-time wallet change
      showNotification('info', 'Executing approved wallet adjustment in secondary ledger...');
    } else if (status === 'Approved' && request.action_type === 'Escrow_Release_Override') {
      showNotification('info', 'Bypassing locks to trigger escrow disbursement pipeline...');
    }

    setDbState(prev => ({
      ...prev,
      eagpam_admin_action_requests: prev.eagpam_admin_action_requests.map(
        r => r.id === requestId 
          ? { ...r, status, approver_admin_id: prev.eagpam_admin_accounts[0]?.id || 'system', comments, evaluated_at: new Date().toISOString() } 
          : r
      ),
      eagpam_audit_logs: [newAudit, ...(prev.eagpam_audit_logs || [])],
      ...additionalStates
    }));

    showNotification('success', `Action request successfully marked as ${status}.`);
  };

  // 5. Interactive Session Forced Termination
  const handleTerminateSession = (sessionId: string) => {
    const session = dbState.eagpam_admin_sessions?.find(s => s.id === sessionId);
    if (!session) return;

    const newAudit: EagpamAuditLog = {
      id: generateId(),
      action_type: 'ADMIN_SESSION_TERMINATED',
      performed_by_admin_id: dbState.eagpam_admin_accounts[0]?.id || 'system-security-officer',
      target_object: `eagpam_admin_sessions(${sessionId})`,
      before_value: 'status: Active',
      after_value: 'status: Forced_Terminated',
      ip_address: '197.248.33.151',
      timestamp: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      eagpam_admin_sessions: prev.eagpam_admin_sessions.map(
        s => s.id === sessionId ? { ...s, session_status: 'Forced_Terminated' as const, logout_time: new Date().toISOString() } : s
      ),
      eagpam_audit_logs: [newAudit, ...(prev.eagpam_audit_logs || [])]
    }));

    showNotification('success', `Privileged session for ${session.ip_address} has been forcefully terminated.`);
  };

  // 6. Interactive Emergency Access ("Break-Glass")
  const handleToggleBreakGlass = () => {
    const activeBg = dbState.eagpam_emergency_access_events?.find(e => !e.deactivated_at);

    if (activeBg) {
      // Deactivate
      const newAudit: EagpamAuditLog = {
        id: generateId(),
        action_type: 'EMERGENCY_BREAK_GLASS_DEACTIVATED',
        performed_by_admin_id: dbState.eagpam_admin_accounts[0]?.id || 'system-admin',
        target_object: `eagpam_emergency_access_events(${activeBg.id})`,
        before_value: 'Active break-glass session',
        after_value: 'Deactivated. Session returned to normal logging bounds.',
        ip_address: '197.248.33.151',
        timestamp: new Date().toISOString()
      };

      setDbState(prev => ({
        ...prev,
        eagpam_emergency_access_events: prev.eagpam_emergency_access_events.map(
          e => e.id === activeBg.id ? { ...e, deactivated_at: new Date().toISOString(), audit_status: 'Passed' as const } : e
        ),
        eagpam_audit_logs: [newAudit, ...(prev.eagpam_audit_logs || [])]
      }));

      showNotification('info', 'Break-Glass Emergency access successfully revoked. Integrity restored.');
    } else {
      // Activate
      const newEvent = {
        id: generateId(),
        admin_id: dbState.eagpam_admin_accounts[0]?.id || 'system-admin',
        purpose: 'Manual bypass of locked trade escrow pipeline during system cloud storage degradation.',
        activated_at: new Date().toISOString(),
        deactivated_at: null,
        justification_document_url: 'https://safebuy.com/internal/incidents/emergency_audit_glass_88921.pdf',
        audited_by: null,
        audit_status: 'Pending' as const
      };

      const newAudit = {
        id: generateId(),
        action_type: 'EMERGENCY_BREAK_GLASS_ACTIVATED',
        performed_by_admin_id: dbState.eagpam_admin_accounts[0]?.id || 'system-admin',
        target_object: `eagpam_emergency_access_events`,
        before_value: 'Standard authorization policies active',
        after_value: 'EMERGENCY BREAK-GLASS PROTOCOL ACTIVE. All transaction limits bypassed.',
        ip_address: '197.248.33.151',
        timestamp: new Date().toISOString()
      };

      const securityAlert: EagpamAdminSecurityEvent = {
        id: generateId(),
        event_category: 'Manual_Intervention' as const,
        admin_id: dbState.eagpam_admin_accounts[0]?.id || 'system-admin',
        severity: 'Critical' as const,
        description: 'Global system security breach notice: emergency break-glass authority has been activated.',
        is_resolved: false,
        resolved_by: null,
        resolution_notes: null,
        created_at: new Date().toISOString()
      };

      setDbState(prev => ({
        ...prev,
        eagpam_emergency_access_events: [...(prev.eagpam_emergency_access_events || []), newEvent],
        eagpam_admin_security_events: [securityAlert, ...(prev.eagpam_admin_security_events || [])],
        eagpam_audit_logs: [newAudit, ...(prev.eagpam_audit_logs || [])]
      }));

      showNotification('error', 'CRITICAL NOTICE: Break-Glass system activated. All activities recorded under emergency schema.');
    }
  };

  // 7. Interactive Security Incident Resolver
  const handleResolveIncident = (incidentId: string, notes: string) => {
    const newAudit = {
      id: generateId(),
      action_type: 'SECURITY_INCIDENT_RESOLVED',
      performed_by_admin_id: dbState.eagpam_admin_accounts[0]?.id || 'system',
      target_object: `eagpam_admin_security_events(${incidentId})`,
      before_value: 'status: Open/Unresolved',
      after_value: `status: Resolved. Notes: ${notes}`,
      ip_address: '197.248.33.151',
      timestamp: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      eagpam_admin_security_events: prev.eagpam_admin_security_events.map(
        e => e.id === incidentId ? { ...e, is_resolved: true, resolved_by: prev.eagpam_admin_accounts[0]?.id, resolution_notes: notes } : e
      ),
      eagpam_audit_logs: [newAudit, ...(prev.eagpam_audit_logs || [])]
    }));

    showNotification('success', 'Security incident resolved and archived.');
  };

  // 8. Filters application
  const filteredAdmins = useMemo(() => {
    let list = dbState.eagpam_admin_accounts || [];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        a => a.admin_number.toLowerCase().includes(q) || a.department.toLowerCase().includes(q) || a.admin_level.toLowerCase().includes(q)
      );
    }

    if (levelFilter !== 'All') {
      list = list.filter(a => a.admin_level === levelFilter);
    }

    if (statusFilter !== 'All') {
      list = list.filter(a => a.current_status === statusFilter);
    }

    return list;
  }, [dbState, searchQuery, levelFilter, statusFilter]);

  return (
    <div className="bg-slate-50 min-h-screen pb-12 font-sans text-slate-800" id="eagpam-root-node">
      {/* Module Header Bar */}
      <header className="bg-slate-900 text-white shadow-md py-6 px-8 border-b border-slate-700" id="eagpam-header">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="p-2 bg-rose-600 rounded-lg text-white">
                <ShieldAlert className="w-6 h-6 animate-pulse" />
              </span>
              <h1 className="text-2xl font-semibold tracking-tight">EAGPAM</h1>
            </div>
            <p className="text-slate-400 text-sm mt-1">
              Enterprise Administrative Governance & Privileged Access Management Platform (Module 20)
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Break Glass Active Indicator */}
            <button
              onClick={handleToggleBreakGlass}
              className={`px-4 py-2.5 rounded-lg font-mono text-sm font-semibold flex items-center gap-2 shadow-sm transition-all duration-300 border ${
                metrics.breakGlassActive 
                  ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-500 animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 text-rose-500 border-slate-700 hover:border-slate-600'
              }`}
              title="Initiate Break-Glass Protocol"
            >
              <Zap className="w-4 h-4" />
              {metrics.breakGlassActive ? 'BREAK-GLASS ACTIVE' : 'TRIGGER BREAK-GLASS'}
            </button>
            <span className="text-xs text-slate-400 font-mono hidden lg:inline">SEC-LEVEL: L3_ENFORCED</span>
          </div>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-8">
        {/* Real-time Toast Notifications */}
        {notification && (
          <div className={`mb-6 p-4 rounded-lg flex items-center justify-between border transition-all duration-300 shadow-md ${
            notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
            notification.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' :
            'bg-blue-50 border-blue-200 text-blue-800'
          }`} id="eagpam-toast">
            <div className="flex items-center gap-2">
              {notification.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
              <span className="text-sm font-medium">{notification.message}</span>
            </div>
          </div>
        )}

        {/* Executive Governance KPI Summary Grid */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8" id="eagpam-kpis">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono tracking-wider text-slate-500 uppercase">ACTIVE ADMINS</span>
              <Users className="w-5 h-5 text-indigo-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-semibold text-slate-900">{metrics.activeAdmins}</span>
              <span className="text-xs text-slate-400">/ {metrics.totalAdmins} total</span>
            </div>
            <div className="mt-2 text-xs text-slate-500 font-mono flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
              Least-privilege checked
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono tracking-wider text-slate-500 uppercase">ACTIVE SESSIONS</span>
              <Activity className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-semibold text-slate-900">{metrics.activeSessions}</span>
              <span className="text-xs text-slate-400">monitored</span>
            </div>
            <div className="mt-2 text-xs text-slate-500 font-mono flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-indigo-500"></span>
              Real-time geolocated
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono tracking-wider text-slate-500 uppercase">PENDING APPROVALS</span>
              <Clock className="w-5 h-5 text-amber-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-semibold text-slate-900">{metrics.pendingApprovals}</span>
              <span className="text-xs text-slate-400">dual-auth</span>
            </div>
            <div className="mt-2 text-xs text-slate-500 font-mono flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              SLA thresholds active
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono tracking-wider text-slate-500 uppercase">SECURITY INCIDENTS</span>
              <Lock className="w-5 h-5 text-rose-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-semibold text-slate-900">{metrics.openIncidents}</span>
              <span className="text-xs text-slate-400">active alerts</span>
            </div>
            <div className="mt-2 text-xs text-slate-500 font-mono flex items-center gap-1">
              <span className={`inline-block w-2 h-2 rounded-full ${metrics.openIncidents > 0 ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'}`}></span>
              {metrics.openIncidents > 0 ? 'Urgent attention required' : 'All parameters clear'}
            </div>
          </div>
        </section>

        {/* Module Subtabs Navigation */}
        <div className="border-b border-slate-200 mb-8" id="eagpam-subtabs">
          <nav className="flex flex-wrap -mb-px gap-1">
            {[
              { id: 'overview', name: 'Overview Dashboard', icon: Sliders },
              { id: 'admins', name: 'Administrative Master', icon: Users },
              { id: 'privileges', name: 'Privileges & Delegations', icon: Award },
              { id: 'approvals', name: 'Approval Authorities & Queue', icon: Key },
              { id: 'sessions', name: 'Admin Sessions', icon: Globe },
              { id: 'changes', name: 'Change Management', icon: Settings },
              { id: 'security', name: 'Security Controls', icon: ShieldAlert },
              { id: 'audit', name: 'Immutable Audit Logs', icon: Database }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSubTab(tab.id as any)}
                  className={`flex items-center gap-2 py-3 px-4 text-sm font-medium transition-colors border-b-2 ${
                    activeSubTab === tab.id
                      ? 'border-indigo-600 text-indigo-600 bg-white rounded-t-lg'
                      : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* ----------------- SUBTAB: OVERVIEW ----------------- */}
        {activeSubTab === 'overview' && (
          <div className="space-y-8 animate-fadeIn" id="eagpam-subtab-overview">
            {/* Visual ERD & Security Architecture Status Banner */}
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-xl p-6 border border-slate-800 shadow-lg relative overflow-hidden">
              <div className="relative z-10 max-w-2xl">
                <span className="px-2.5 py-1 bg-indigo-500 text-xs font-mono font-bold rounded-full">SYSTEM INTEGRITY SYSTEM (PAM)</span>
                <h2 className="text-xl font-semibold text-white mt-3">Governance Architecture Enforced</h2>
                <p className="text-slate-300 text-sm mt-2 leading-relaxed">
                  Every transaction override, wallet adjustment, and fee fluctuation is subject to real-time Dual-Authorization (M-of-N consensus). Absolute immutability is maintained via database trigger protocols protecting the audit journals.
                </p>
                <div className="mt-4 flex flex-wrap gap-4 font-mono text-xs text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    Least-Privilege Validated
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    Separation of Duties (SoD) Active
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    Continuous Access Reviews Scheduled
                  </div>
                </div>
              </div>
              <div className="absolute right-6 top-6 opacity-15 hidden lg:block">
                <Database className="w-40 h-40" />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Quick Approvals Pending */}
              <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-amber-500" />
                    Active Dual-Authorization Request Queue
                  </h3>
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded font-mono">
                    {metrics.pendingApprovals} Pending
                  </span>
                </div>

                {dbState.eagpam_admin_action_requests?.filter(r => r.status === 'Pending').length === 0 ? (
                  <div className="text-center py-8 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                    <CheckCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-slate-500 text-sm">Dual-authorization approval queue is clear.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {dbState.eagpam_admin_action_requests?.filter(r => r.status === 'Pending').map(req => {
                      const reqAdmin = dbState.eagpam_admin_accounts.find(a => a.id === req.requesting_admin_id);
                      return (
                        <div key={req.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded font-mono text-xs">
                                {req.action_type}
                              </span>
                              <span className="text-xs text-slate-400 font-mono">Target: {req.target_object_type}</span>
                            </div>
                            <p className="text-sm text-slate-700 mt-2 font-mono bg-slate-100 p-2 rounded max-h-20 overflow-y-auto">
                              {req.proposed_changes}
                            </p>
                            <div className="text-xs text-slate-500 mt-2 flex items-center gap-1 font-mono">
                              Requested by {reqAdmin?.admin_number || 'ADM'} ({reqAdmin?.department})
                            </div>
                          </div>

                          <div className="flex gap-2 shrink-0">
                            <button
                              onClick={() => handleEvaluateRequest(req.id, 'Approved', 'Consensus approved via operator dashboard.')}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold shadow-sm flex items-center gap-1 transition"
                            >
                              <CheckCircle className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => handleEvaluateRequest(req.id, 'Rejected', 'Consensus denied by operator.')}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded text-xs font-semibold border border-rose-200 flex items-center gap-1 transition"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Deny
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Column: Workload Distribution overview */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-500" />
                  Active Administrator Workloads
                </h3>

                <div className="space-y-4">
                  {(dbState.eagpam_admin_workloads || []).map(wl => {
                    const admin = dbState.eagpam_admin_accounts.find(a => a.id === wl.admin_id);
                    return (
                      <div key={wl.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                        <div className="flex justify-between items-center">
                          <span className="font-mono text-xs font-semibold text-slate-800">{admin?.admin_number} ({admin?.admin_level})</span>
                          <span className="text-xs px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full font-mono">
                            {admin?.current_status}
                          </span>
                        </div>
                        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                          <div>
                            <span className="block text-xs text-slate-400 font-mono">ACTIVE</span>
                            <span className="text-sm font-semibold text-slate-800">{wl.active_tasks_count}</span>
                          </div>
                          <div>
                            <span className="block text-xs text-slate-400 font-mono">COMPLETED</span>
                            <span className="text-sm font-semibold text-slate-800">{wl.completed_tasks_today}</span>
                          </div>
                          <div>
                            <span className="block text-xs text-slate-400 font-mono">PENDING</span>
                            <span className="text-sm font-semibold text-slate-800">{wl.pending_approvals_assigned}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ----------------- SUBTAB: ADMINISTRATIVE MASTER ----------------- */}
        {activeSubTab === 'admins' && (
          <div className="space-y-6 animate-fadeIn" id="eagpam-subtab-admins">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div>
                  <h3 className="font-semibold text-slate-900 text-lg">Administrative Master Accounts</h3>
                  <p className="text-slate-500 text-xs">Governed administrators list, department designations, levels, and statuses.</p>
                </div>
                <button
                  onClick={() => setShowAddAdminModal(true)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-medium flex items-center gap-2 shadow transition"
                >
                  <Plus className="w-4 h-4" /> Declare New Admin
                </button>
              </div>

              {/* Filters Toolbar */}
              <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 mb-6">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search Admin No, Department, Level..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-mono">Level:</span>
                  <select
                    value={levelFilter}
                    onChange={e => setLevelFilter(e.target.value)}
                    className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none"
                  >
                    <option value="All">All Levels</option>
                    <option value="Platform">Platform</option>
                    <option value="Compliance">Compliance</option>
                    <option value="Finance">Finance</option>
                    <option value="Security">Security</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-mono">Status:</span>
                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                    <option value="Dormant">Dormant</option>
                  </select>
                </div>
              </div>

              {/* Admins Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 font-mono text-xs text-slate-500">
                      <th className="p-3">Admin Number</th>
                      <th className="p-3">Department</th>
                      <th className="p-3">Level / Employment</th>
                      <th className="p-3">Effective Date</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredAdmins.map(admin => (
                      <tr key={admin.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-mono font-semibold text-slate-900">{admin.admin_number}</td>
                        <td className="p-3 text-slate-600">{admin.department}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 rounded text-xs font-medium mr-1.5">
                            {admin.admin_level}
                          </span>
                          <span className="text-xs text-slate-400">{admin.employment_status}</span>
                        </td>
                        <td className="p-3 text-xs text-slate-500 font-mono">{new Date(admin.effective_date).toLocaleDateString()}</td>
                        <td className="p-3">
                          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                            admin.current_status === 'Active' ? 'bg-emerald-50 text-emerald-700' :
                            admin.current_status === 'Suspended' ? 'bg-rose-50 text-rose-700' :
                            'bg-amber-50 text-amber-700'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              admin.current_status === 'Active' ? 'bg-emerald-500' :
                              admin.current_status === 'Suspended' ? 'bg-rose-500' :
                              'bg-amber-500'
                            }`}></span>
                            {admin.current_status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex gap-2 justify-end">
                            {admin.current_status === 'Active' ? (
                              <button
                                onClick={() => handleUpdateAdminStatus(admin.id, 'Suspended', 'Manual operator override lock.')}
                                className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold rounded border border-rose-200 transition"
                              >
                                Suspend
                              </button>
                            ) : (
                              <button
                                onClick={() => handleUpdateAdminStatus(admin.id, 'Active', 'Re-instated after security recertification.')}
                                className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 text-xs font-semibold rounded border border-emerald-200 transition"
                              >
                                Activate
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Add Admin Account Declaration Modal */}
            {showAddAdminModal && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-md w-full p-6 animate-scaleIn">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <h3 className="font-semibold text-slate-950 flex items-center gap-2">
                      <Users className="w-5 h-5 text-indigo-500" />
                      Declare Administrative Account
                    </h3>
                    <button onClick={() => setShowAddAdminModal(false)} className="text-slate-400 hover:text-slate-600">×</button>
                  </div>

                  <form onSubmit={handleCreateAdmin} className="mt-4 space-y-4">
                    <div>
                      <label className="block text-xs font-mono font-semibold text-slate-500 uppercase mb-1">Admin Serial Number *</label>
                      <input
                        type="text"
                        placeholder="e.g. ADM-009-NBI"
                        value={newAdmin.admin_number}
                        onChange={e => setNewAdmin(prev => ({ ...prev, admin_number: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono font-semibold text-slate-500 uppercase mb-1">User ID Match *</label>
                      <input
                        type="text"
                        placeholder="Enter active User UUID"
                        value={newAdmin.user_id}
                        onChange={e => setNewAdmin(prev => ({ ...prev, user_id: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono font-semibold text-slate-500 uppercase mb-1">Department designation *</label>
                      <input
                        type="text"
                        placeholder="e.g. Compliance, Finance, Retail"
                        value={newAdmin.department}
                        onChange={e => setNewAdmin(prev => ({ ...prev, department: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-mono font-semibold text-slate-500 uppercase mb-1">Admin Level</label>
                        <select
                          value={newAdmin.admin_level}
                          onChange={e => setNewAdmin(prev => ({ ...prev, admin_level: e.target.value as any }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-2 text-sm focus:outline-none"
                        >
                          <option value="Platform">Platform</option>
                          <option value="Compliance">Compliance</option>
                          <option value="Finance">Finance</option>
                          <option value="Security">Security</option>
                          <option value="Executive">Executive</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-mono font-semibold text-slate-500 uppercase mb-1">Employment Status</label>
                        <select
                          value={newAdmin.employment_status}
                          onChange={e => setNewAdmin(prev => ({ ...prev, employment_status: e.target.value as any }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-2 text-sm focus:outline-none"
                        >
                          <option value="Full-Time">Full-Time</option>
                          <option value="Part-Time">Part-Time</option>
                          <option value="Contractor">Contractor</option>
                          <option value="Consultant">Consultant</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-4 border-t border-slate-100">
                      <button
                        type="submit"
                        className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow"
                      >
                        Create Account
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddAdminModal(false)}
                        className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg text-sm font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ----------------- SUBTAB: PRIVILEGES & DELEGATIONS ----------------- */}
        {activeSubTab === 'privileges' && (
          <div className="space-y-8 animate-fadeIn" id="eagpam-subtab-privileges">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Side: Privileges Registry list */}
              <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-slate-900 text-base">Elevated Privileges Directory</h3>
                    <p className="text-xs text-slate-500">Security-critical standard permissions governed under separation rules.</p>
                  </div>
                  <button
                    onClick={() => setShowAddPrivilegeModal(true)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200"
                  >
                    + Declare Privilege
                  </button>
                </div>

                <div className="space-y-4">
                  {dbState.eagpam_admin_privileges?.map(priv => (
                    <div key={priv.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="flex justify-between items-center">
                        <span className="font-mono text-xs font-bold text-slate-800 bg-slate-200 px-2 py-0.5 rounded border border-slate-300">
                          {priv.privilege_code}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">{priv.category}</span>
                      </div>
                      <h4 className="text-sm font-semibold text-slate-900 mt-2">{priv.privilege_name}</h4>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{priv.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Side: Assignments & Delegation Buttons */}
              <div className="space-y-8">
                {/* Bind Authority Box */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="font-semibold text-slate-900 mb-2 flex items-center gap-1.5">
                    <Award className="w-5 h-5 text-indigo-500" />
                    Assign Authority Node
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-4">
                    Directly allocate time-bound or permanent administrative privileges to whitelisted administrative entities.
                  </p>
                  <button
                    onClick={() => setShowAssignPrivilegeModal(true)}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow transition"
                  >
                    Configure Authority Assignment
                  </button>
                </div>

                {/* Delegate Authority Box */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="font-semibold text-slate-900 mb-2 flex items-center gap-1.5">
                    <Key className="w-5 h-5 text-emerald-500" />
                    Operational Delegations
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-4">
                    Enable high-level administrators to delegate specific elevated tasks temporarily during absence or spikes.
                  </p>
                  <button
                    onClick={() => setShowDelegationModal(true)}
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-semibold shadow transition"
                  >
                    Initiate Delegation Pipeline
                  </button>
                </div>
              </div>
            </div>

            {/* Modal: Declare Privilege */}
            {showAddPrivilegeModal && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-md w-full p-6 animate-scaleIn">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-950 flex items-center gap-2">
                      <Award className="w-5 h-5 text-indigo-500" />
                      Declare Privilege standard
                    </h3>
                    <button onClick={() => setShowAddPrivilegeModal(false)} className="text-slate-400 hover:text-slate-600">×</button>
                  </div>
                  <form onSubmit={handleCreatePrivilege} className="mt-4 space-y-4">
                    <div>
                      <label className="block text-xs font-mono font-semibold text-slate-500 uppercase mb-1">Privilege Code *</label>
                      <input
                        type="text"
                        placeholder="e.g. WALLET_LIMIT_OVERRIDE"
                        value={newPrivilege.privilege_code}
                        onChange={e => setNewPrivilege(prev => ({ ...prev, privilege_code: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-semibold text-slate-500 uppercase mb-1">Friendly Name *</label>
                      <input
                        type="text"
                        placeholder="e.g. Wallet Balance Modification Limit Override"
                        value={newPrivilege.privilege_name}
                        onChange={e => setNewPrivilege(prev => ({ ...prev, privilege_name: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-semibold text-slate-500 uppercase mb-1">Category</label>
                      <select
                        value={newPrivilege.category}
                        onChange={e => setNewPrivilege(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm"
                      >
                        <option value="Finance">Finance</option>
                        <option value="Compliance">Compliance</option>
                        <option value="Fraud">Fraud</option>
                        <option value="Security">Security</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-semibold text-slate-500 uppercase mb-1">Description</label>
                      <textarea
                        value={newPrivilege.description}
                        onChange={e => setNewPrivilege(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm h-20"
                      />
                    </div>
                    <div className="flex gap-2 pt-4 border-t border-slate-100">
                      <button type="submit" className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold">Declare</button>
                      <button type="button" onClick={() => setShowAddPrivilegeModal(false)} className="px-4 py-2 border rounded-lg text-sm">Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Modal: Assign Privilege */}
            {showAssignPrivilegeModal && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-md w-full p-6 animate-scaleIn">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-950 flex items-center gap-2">
                      <Award className="w-5 h-5 text-indigo-500" />
                      Configure Privilege Assignment
                    </h3>
                    <button onClick={() => setShowAssignPrivilegeModal(false)} className="text-slate-400 hover:text-slate-600">×</button>
                  </div>
                  <form onSubmit={handleAssignPrivilege} className="mt-4 space-y-4">
                    <div>
                      <label className="block text-xs font-mono font-semibold text-slate-500 uppercase mb-1">Target Administrator *</label>
                      <select
                        value={assignment.admin_id}
                        onChange={e => setAssignment(prev => ({ ...prev, admin_id: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none"
                        required
                      >
                        <option value="">-- Choose Administrator --</option>
                        {dbState.eagpam_admin_accounts?.map(a => (
                          <option key={a.id} value={a.id}>{a.admin_number} ({a.admin_level})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-mono font-semibold text-slate-500 uppercase mb-1">Privilege Node *</label>
                      <select
                        value={assignment.privilege_id}
                        onChange={e => setAssignment(prev => ({ ...prev, privilege_id: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm focus:outline-none"
                        required
                      >
                        <option value="">-- Choose Privilege --</option>
                        {dbState.eagpam_admin_privileges?.map(p => (
                          <option key={p.id} value={p.id}>{p.privilege_code} - {p.privilege_name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2 py-2">
                      <input
                        type="checkbox"
                        id="is_temporary_check"
                        checked={assignment.is_temporary}
                        onChange={e => setAssignment(prev => ({ ...prev, is_temporary: e.target.checked }))}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded"
                      />
                      <label htmlFor="is_temporary_check" className="text-sm font-semibold text-slate-700">Time-Bound Temporary elevation</label>
                    </div>

                    {assignment.is_temporary && (
                      <div>
                        <label className="block text-xs font-mono font-semibold text-slate-500 uppercase mb-1">Auto-Expiration Window (days)</label>
                        <input
                          type="number"
                          value={assignment.expires_in_days}
                          onChange={e => setAssignment(prev => ({ ...prev, expires_in_days: Number(e.target.value) }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm"
                          min="1"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-mono font-semibold text-slate-500 uppercase mb-1">Justification Reason *</label>
                      <textarea
                        value={assignment.reason}
                        onChange={e => setAssignment(prev => ({ ...prev, reason: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm h-16"
                        required
                        placeholder="Explain operational necessity"
                      />
                    </div>

                    <div className="flex gap-2 pt-4 border-t border-slate-100">
                      <button type="submit" className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold">Assign Authority</button>
                      <button type="button" onClick={() => setShowAssignPrivilegeModal(false)} className="px-4 py-2 border rounded-lg text-sm">Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ----------------- SUBTAB: APPROVAL QUEUE & LIMITS ----------------- */}
        {activeSubTab === 'approvals' && (
          <div className="space-y-8 animate-fadeIn" id="eagpam-subtab-approvals">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Side: Approval Limits Config list */}
              <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h3 className="font-semibold text-slate-900 text-lg mb-4 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-indigo-500" />
                  Configurable Approval Thresholds & Limits
                </h3>

                <div className="space-y-4">
                  {(dbState.eagpam_approval_limits || []).map(lim => {
                    const admin = dbState.eagpam_admin_accounts.find(a => a.id === lim.admin_id);
                    return (
                      <div key={lim.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                        <div>
                          <span className="text-xs bg-slate-200 text-slate-800 px-2 py-0.5 rounded font-mono font-semibold">
                            {lim.activity_type}
                          </span>
                          <div className="mt-2 text-sm font-semibold text-slate-950">
                            Single Limit: KES {lim.single_transaction_limit_kes.toLocaleString()}
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            Daily Cumulative Cap: KES {lim.daily_cumulative_limit_kes.toLocaleString()}
                          </div>
                          <div className="text-xs text-slate-400 font-mono mt-2">
                            Assigned to: {admin?.admin_number} ({admin?.admin_level})
                          </div>
                        </div>

                        <div className="text-right">
                          {lim.requires_dual_authorization ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded">
                              <Lock className="w-3 h-3" /> M-of-N Required
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded">
                              <Unlock className="w-3 h-3" /> Single Authority
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Side: Pending approvals stats or quick operations */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h3 className="font-semibold text-slate-900 mb-2">Simulate Dual-Auth Request</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  As an elevated administrator, you can generate a simulated request that demands approval from another compliance or platform admin.
                </p>

                <div className="space-y-4">
                  <button
                    onClick={() => {
                      const newReq: EagpamAdminActionRequest = {
                        id: generateId(),
                        action_type: 'Escrow_Release_Override',
                        requesting_admin_id: dbState.eagpam_admin_accounts[2]?.id || 'finance-officer',
                        target_object_type: 'escrow_transactions',
                        target_object_id: generateId(),
                        proposed_changes: JSON.stringify({ force_status: "Released", override_value_kes: 1500000.00 }),
                        status: 'Pending',
                        approver_admin_id: null,
                        comments: null,
                        created_at: new Date().toISOString(),
                        evaluated_at: null
                      };
                      setDbState(prev => ({
                        ...prev,
                        eagpam_admin_action_requests: [newReq, ...(prev.eagpam_admin_action_requests || [])]
                      }));
                      showNotification('success', 'Simulated Escrow Override request queued.');
                    }}
                    className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded text-xs font-semibold border border-indigo-200 transition"
                  >
                    + Queue Escrow Release Override Request
                  </button>

                  <button
                    onClick={() => {
                      const newReq: EagpamAdminActionRequest = {
                        id: generateId(),
                        action_type: 'Wallet_Adjustment',
                        requesting_admin_id: dbState.eagpam_admin_accounts[2]?.id || 'finance-officer',
                        target_object_type: 'user_wallets',
                        target_object_id: generateId(),
                        proposed_changes: JSON.stringify({ adjust_amount_kes: 450000.00, reason: "Ad-hoc compliance compensation override" }),
                        status: 'Pending',
                        approver_admin_id: null,
                        comments: null,
                        created_at: new Date().toISOString(),
                        evaluated_at: null
                      };
                      setDbState(prev => ({
                        ...prev,
                        eagpam_admin_action_requests: [newReq, ...(prev.eagpam_admin_action_requests || [])]
                      }));
                      showNotification('success', 'Simulated Wallet Adjustment request queued.');
                    }}
                    className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded text-xs font-semibold border border-emerald-200 transition"
                  >
                    + Queue Wallet Adjustment Override Request
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ----------------- SUBTAB: SESSIONS MONITORING ----------------- */}
        {activeSubTab === 'sessions' && (
          <div className="space-y-6 animate-fadeIn" id="eagpam-subtab-sessions">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <h3 className="font-semibold text-slate-900 text-lg mb-4">Continuous Session Monitoring</h3>
              <p className="text-xs text-slate-500 mb-6">Real-time geolocated administrative access terminals with kill-switch controls.</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(dbState.eagpam_admin_sessions || []).map(sess => {
                  const admin = dbState.eagpam_admin_accounts.find(a => a.id === sess.admin_id);
                  return (
                    <div key={sess.id} className="p-5 bg-slate-50 rounded-xl border border-slate-200 relative overflow-hidden">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className="font-mono text-xs font-bold text-slate-800">{admin?.admin_number} ({admin?.admin_level})</span>
                          <div className="text-xs text-slate-400 font-mono mt-1">IP: {sess.ip_address}</div>
                        </div>

                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold font-mono ${
                          sess.session_status === 'Active' ? 'bg-emerald-100 text-emerald-800 animate-pulse' :
                          sess.session_status === 'Logged_Out' ? 'bg-slate-200 text-slate-600' :
                          'bg-rose-100 text-rose-800'
                        }`}>
                          {sess.session_status}
                        </span>
                      </div>

                      <div className="space-y-2 text-xs font-mono text-slate-600">
                        <div className="flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 text-slate-400" />
                          <span>Location: {sess.geographic_location}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Settings className="w-3.5 h-3.5 text-slate-400" />
                          <span>Device/Browser: {sess.device} / {sess.browser}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-slate-400" />
                          <span>MFA Authorization: {sess.mfa_status}</span>
                        </div>
                      </div>

                      {sess.session_status === 'Active' && (
                        <div className="mt-4 pt-4 border-t border-slate-200 flex justify-end">
                          <button
                            onClick={() => handleTerminateSession(sess.id)}
                            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded shadow transition flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" /> FORCED TERMINATE
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ----------------- SUBTAB: CHANGE MANAGEMENT ----------------- */}
        {activeSubTab === 'changes' && (
          <div className="space-y-8 animate-fadeIn" id="eagpam-subtab-changes">
            {/* Split layout: Configs & Toggles */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Configuration Changes and rollback */}
              <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h3 className="font-semibold text-slate-900 text-base mb-4 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-indigo-500" />
                  Configuration Rollback Ledgers
                </h3>

                <div className="space-y-4">
                  {(dbState.eagpam_configuration_changes || []).map(cc => {
                    const admin = dbState.eagpam_admin_accounts.find(a => a.id === cc.admin_id);
                    return (
                      <div key={cc.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-mono text-xs font-bold text-indigo-600">{cc.setting_key}</span>
                          <span className="text-xs text-slate-400 font-mono">By: {admin?.admin_number}</span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs font-mono my-2 p-2 bg-slate-100 rounded">
                          <div>
                            <span className="block text-slate-400 uppercase">PREVIOUS VALUE</span>
                            <span className="text-slate-800 font-semibold">{cc.previous_value}</span>
                          </div>
                          <div>
                            <span className="block text-slate-400 uppercase">NEW VALUE</span>
                            <span className="text-slate-800 font-semibold">{cc.new_value}</span>
                          </div>
                        </div>

                        <div className="mt-3 flex justify-between items-center text-xs">
                          <span className="text-slate-400 font-mono">Timestamp: {new Date(cc.created_at).toLocaleString()}</span>
                          <button
                            onClick={() => {
                              showNotification('info', `Initiating config state rollback sequence for ${cc.setting_key}...`);
                            }}
                            className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded text-xs flex items-center gap-1 font-mono transition"
                          >
                            <RotateCcw className="w-3 h-3" /> Rollback Value
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Strategic Feature Flags */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h3 className="font-semibold text-slate-900 text-base mb-4 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-emerald-500" />
                  Feature Flags State
                </h3>

                <div className="space-y-4">
                  {(dbState.eagpam_feature_flag_changes || []).map(ff => {
                    return (
                      <div key={ff.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <div className="flex justify-between items-center">
                          <span className="font-mono text-xs font-semibold text-slate-800">{ff.flag_name}</span>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${ff.is_enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                            {ff.is_enabled ? 'ENABLED' : 'DISABLED'}
                          </span>
                        </div>
                        <pre className="text-[10px] bg-slate-100 p-2 rounded mt-2 font-mono overflow-x-auto max-h-24">
                          {ff.scope_rules}
                        </pre>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ----------------- SUBTAB: SECURITY CONTROLS ----------------- */}
        {activeSubTab === 'security' && (
          <div className="space-y-6 animate-fadeIn" id="eagpam-subtab-security">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <h3 className="font-semibold text-slate-900 text-lg mb-2 flex items-center gap-1.5">
                <ShieldAlert className="w-6 h-6 text-rose-500" />
                Security Incident Center
              </h3>
              <p className="text-xs text-slate-500 mb-6">Auto-intercepted access anomalies, bypass reports, and dormant account actions.</p>

              <div className="space-y-4">
                {(dbState.eagpam_admin_security_events || []).map(evt => {
                  const admin = dbState.eagpam_admin_accounts.find(a => a.id === evt.admin_id);
                  return (
                    <div key={evt.id} className="p-5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded font-mono text-xs">
                            {evt.event_category}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                            evt.severity === 'Critical' ? 'bg-rose-600 text-white' :
                            evt.severity === 'High' ? 'bg-rose-100 text-rose-800 font-semibold' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {evt.severity}
                          </span>
                        </div>

                        <p className="text-sm font-semibold text-slate-900 mt-3">{evt.description}</p>
                        <div className="text-xs text-slate-400 font-mono mt-1.5 flex items-center gap-4">
                          <span>Target Admin: {admin?.admin_number}</span>
                          <span>Timestamp: {new Date(evt.created_at).toLocaleString()}</span>
                        </div>

                        {evt.is_resolved && (
                          <div className="mt-2.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 p-2 rounded leading-relaxed">
                            <span className="font-bold">RESOLUTION:</span> {evt.resolution_notes}
                          </div>
                        )}
                      </div>

                      <div className="shrink-0">
                        {evt.is_resolved ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full">
                            <CheckCircle className="w-3.5 h-3.5" /> Resolved
                          </span>
                        ) : (
                          <button
                            onClick={() => handleResolveIncident(evt.id, 'Identity verified and manual incident closed by platform security administrator.')}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold shadow transition"
                          >
                            Resolve Alert
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ----------------- SUBTAB: AUDIT LOGS ----------------- */}
        {activeSubTab === 'audit' && (
          <div className="space-y-6 animate-fadeIn" id="eagpam-subtab-audit">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="font-semibold text-slate-900 text-lg flex items-center gap-2">
                    <Database className="w-5 h-5 text-indigo-500" />
                    Immutable Privileged Audit Ledger
                  </h3>
                  <p className="text-xs text-slate-500">Continuous append-only logs for administrative compliance reporting.</p>
                </div>
                <span className="px-2.5 py-1 bg-slate-900 text-slate-400 border border-slate-700 rounded font-mono text-xs">
                  APPEND-ONLY ENFORCED
                </span>
              </div>

              <div className="space-y-3">
                {(dbState.eagpam_audit_logs || []).map(log => {
                  const admin = dbState.eagpam_admin_accounts.find(a => a.id === log.performed_by_admin_id);
                  return (
                    <div key={log.id} className="p-3.5 bg-slate-950 text-slate-300 rounded-lg border border-slate-800 font-mono text-[11px] leading-relaxed relative hover:border-slate-700 transition">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 text-slate-500 mb-1 border-b border-slate-900 pb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-rose-400 font-bold">{log.action_type}</span>
                          <span>|</span>
                          <span className="text-slate-400">By: {admin?.admin_number || log.performed_by_admin_id}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span>IP: {log.ip_address}</span>
                          <span>|</span>
                          <span>{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                      </div>

                      <div className="mt-1 text-slate-300">
                        <span className="text-slate-500 font-bold mr-1">TARGET:</span> {log.target_object}
                      </div>

                      {log.before_value && (
                        <div className="text-rose-300 mt-0.5">
                          <span className="text-slate-500 font-bold mr-1">BEFORE:</span> {log.before_value}
                        </div>
                      )}

                      {log.after_value && (
                        <div className="text-emerald-300 mt-0.5">
                          <span className="text-slate-500 font-bold mr-1">AFTER:</span> {log.after_value}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
