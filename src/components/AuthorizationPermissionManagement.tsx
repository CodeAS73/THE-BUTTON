import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Shield, 
  Key, 
  Users, 
  Sliders, 
  FileCheck, 
  Activity, 
  Plus, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Database, 
  FileCode, 
  Layers, 
  ArrowRight, 
  Search, 
  Briefcase, 
  FileText, 
  UserCheck, 
  Zap, 
  Brain,
  HelpCircle,
  TrendingUp,
  RefreshCw
} from 'lucide-react';
import { DbState, Permission, RolePermission, EappmPermissionRequest, EappmAuthorizationPolicy, EappmAccessAttribute } from '../types';
import { generateId } from '../data/seedData';
import { sqlSectionsEappm } from '../data/schemaSqlEappm';

interface AuthorizationPermissionManagementProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export default function AuthorizationPermissionManagement({ dbState, setDbState }: AuthorizationPermissionManagementProps) {
  // Navigation within EAPPM tabs
  const [activeSubTab, setActiveSubTab] = useState<'catalog' | 'mapping' | 'abac' | 'policies' | 'workflows' | 'decisions' | 'reviews' | 'sod' | 'schema'>('catalog');
  
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('All');
  
  // Modal / Form input states
  const [showAddPermModal, setShowAddPermModal] = useState(false);
  const [newPermCode, setNewPermCode] = useState('');
  const [newPermName, setNewPermName] = useState('');
  const [newPermDesc, setNewPermDesc] = useState('');
  const [newPermModule, setNewPermModule] = useState('Escrow');
  const [newPermResource, setNewPermResource] = useState('escrow_records');
  const [newPermAction, setNewPermAction] = useState('release');
  const [newPermRisk, setNewPermRisk] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Low');
  
  // Assign direct / temporary perm states
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignUserId, setAssignUserId] = useState('user-admin');
  const [assignPermId, setAssignPermId] = useState('');
  const [assignIsTemp, setAssignIsTemp] = useState(false);
  const [assignExpiry, setAssignExpiry] = useState('2026-07-20T12:00:00Z');
  const [assignJustification, setAssignJustification] = useState('');

  // Request new permission states
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [reqPermId, setReqPermId] = useState('');
  const [reqJustification, setReqJustification] = useState('');

  // SQL & ERD Visualizer States
  const [selectedSqlSection, setSelectedSqlSection] = useState(0);

  // System notification banner helper
  const [bannerMsg, setBannerMsg] = useState<{ type: 'success' | 'error' | 'info', text: string } | null>(null);
  
  const showNotification = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setBannerMsg({ type, text });
    setTimeout(() => {
      setBannerMsg(null);
    }, 4000);
  };

  // Helper selectors
  const corePermissions = dbState.permissions || [];
  const rolePermissions = dbState.role_permissions || [];
  const userPermissions = dbState.eappm_user_permissions || [];
  const temporaryPermissions = dbState.eappm_temporary_permissions || [];
  const attributes = dbState.eappm_access_attributes || [];
  const policies = dbState.eappm_authorization_policies || [];
  const requests = dbState.eappm_permission_requests || [];
  const decisions = dbState.eappm_authorization_decisions || [];
  const accessReviews = dbState.eappm_access_reviews || [];
  const sodViolations = dbState.eappm_segregation_of_duties_violations || [];
  const auditLogs = dbState.eappm_permission_audit_events || [];

  // Actions
  const handleAddPermission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPermCode || !newPermName) {
      showNotification('Permission code and name are required', 'error');
      return;
    }

    const newPerm: Permission = {
      id: generateId(),
      code: newPermCode,
      name: newPermName,
      description: newPermDesc,
      module: newPermModule,
      resource: newPermResource,
      action: newPermAction,
      risk_classification: newPermRisk,
      status: 'Active',
      effective_date: new Date().toISOString(),
      expiry_date: null,
      created_at: new Date().toISOString()
    };

    setDbState(prev => {
      // Also write an audit log
      const newAudit = {
        id: generateId(),
        event_type: 'Permission_Created' as const,
        performed_by: 'user-admin',
        details: `Created new catalog permission definition: ${newPermCode} (${newPermRisk})`,
        ip_address: '192.168.1.1',
        timestamp: new Date().toISOString()
      };
      return {
        ...prev,
        permissions: [...prev.permissions, newPerm],
        eappm_permission_audit_events: [newAudit, ...prev.eappm_permission_audit_events]
      };
    });

    setShowAddPermModal(false);
    setNewPermCode('');
    setNewPermName('');
    setNewPermDesc('');
    showNotification(`Successfully created permission: ${newPermCode}`);
  };

  const handleAssignDirectPermission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignPermId) {
      showNotification('Please select a permission to assign', 'error');
      return;
    }

    const perm = corePermissions.find(p => p.id === assignPermId);
    if (!perm) return;

    if (assignIsTemp) {
      // Temporary permission
      const newTemp = {
        id: generateId(),
        user_id: assignUserId,
        permission_id: assignPermId,
        granted_at: new Date().toISOString(),
        expires_at: assignExpiry,
        justification: assignJustification || 'Emergency administrative troubleshooting access.',
        granted_by: 'user-admin',
        status: 'Active' as const,
        revoked_at: null
      };

      setDbState(prev => {
        const newAudit = {
          id: generateId(),
          event_type: 'Temp_Grant' as const,
          performed_by: 'user-admin',
          details: `Granted temporary permission ${perm.code} to user ${assignUserId} expiring at ${assignExpiry}`,
          ip_address: '192.168.1.1',
          timestamp: new Date().toISOString()
        };
        return {
          ...prev,
          eappm_temporary_permissions: [newTemp, ...prev.eappm_temporary_permissions],
          eappm_permission_audit_events: [newAudit, ...prev.eappm_permission_audit_events]
        };
      });
      showNotification(`Temporary permission ${perm.code} granted successfully.`);
    } else {
      // Direct User permission override/grant
      const newUserPerm = {
        id: generateId(),
        user_id: assignUserId,
        permission_id: assignPermId,
        access_type: 'Allow' as const,
        is_temporary: false,
        expires_at: null,
        justification: assignJustification || 'Permanent role exception mapping.',
        assigned_by: 'user-admin',
        created_at: new Date().toISOString()
      };

      setDbState(prev => {
        const newAudit = {
          id: generateId(),
          event_type: 'Permission_Assigned' as const,
          performed_by: 'user-admin',
          details: `Directly assigned permission override ${perm.code} to user ${assignUserId}`,
          ip_address: '192.168.1.1',
          timestamp: new Date().toISOString()
        };
        return {
          ...prev,
          eappm_user_permissions: [newUserPerm, ...prev.eappm_user_permissions],
          eappm_permission_audit_events: [newAudit, ...prev.eappm_permission_audit_events]
        };
      });
      showNotification(`Direct permission ${perm.code} assigned successfully.`);
    }

    setShowAssignModal(false);
    setAssignJustification('');
  };

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqPermId || !reqJustification) {
      showNotification('Permission and justification are required', 'error');
      return;
    }

    const perm = corePermissions.find(p => p.id === reqPermId);
    if (!perm) return;

    const newReq: EappmPermissionRequest = {
      id: generateId(),
      user_id: 'user-admin',
      permission_id: reqPermId,
      status: 'Requested',
      justification: reqJustification,
      requested_by: 'user-admin',
      requested_at: new Date().toISOString(),
      approved_by: null,
      approved_at: null,
      expires_at: new Date(Date.now() + 86400000 * 7).toISOString() // 7 days standard
    };

    setDbState(prev => {
      const newAudit = {
        id: generateId(),
        event_type: 'Permission_Updated' as const, // Log request created
        performed_by: 'user-admin',
        details: `Created workflow request for high-risk permission: ${perm.code}`,
        ip_address: '192.168.1.1',
        timestamp: new Date().toISOString()
      };
      return {
        ...prev,
        eappm_permission_requests: [newReq, ...prev.eappm_permission_requests],
        eappm_permission_audit_events: [newAudit, ...prev.eappm_permission_audit_events]
      };
    });

    setShowRequestModal(false);
    setReqJustification('');
    showNotification(`Workflow request created for: ${perm.code}`);
  };

  const handleApproveRequest = (reqId: string, isApproved: boolean) => {
    const req = requests.find(r => r.id === reqId);
    if (!req) return;
    const perm = corePermissions.find(p => p.id === req.permission_id);
    if (!perm) return;

    setDbState(prev => {
      const updatedRequests = prev.eappm_permission_requests.map(r => {
        if (r.id === reqId) {
          return {
            ...r,
            status: isApproved ? ('Approved' as const) : ('Rejected' as const),
            approved_by: 'user-compliance',
            approved_at: new Date().toISOString()
          };
        }
        return r;
      });

      const newApproval = {
        id: generateId(),
        request_id: reqId,
        approver_id: 'user-compliance',
        decision: isApproved ? ('Approved' as const) : ('Rejected' as const),
        comments: isApproved ? 'Approved by compliance officer. Meets justification criteria.' : 'Rejected. Insufficient business justification.',
        decided_at: new Date().toISOString()
      };

      // If approved, also grant temporary permission as part of consensus fulfillment
      const updatedTemps = [...prev.eappm_temporary_permissions];
      if (isApproved) {
        updatedTemps.unshift({
          id: generateId(),
          user_id: req.user_id,
          permission_id: req.permission_id,
          granted_at: new Date().toISOString(),
          expires_at: req.expires_at || new Date(Date.now() + 86400000).toISOString(),
          justification: req.justification,
          granted_by: 'user-compliance',
          status: 'Active',
          revoked_at: null
        });
      }

      const newAudit = {
        id: generateId(),
        event_type: 'Permission_Assigned' as const,
        performed_by: 'user-compliance',
        details: `Consensus approval processed for request ${reqId}. Outcome: ${isApproved ? 'Approved' : 'Rejected'}`,
        ip_address: '192.168.1.2',
        timestamp: new Date().toISOString()
      };

      return {
        ...prev,
        eappm_permission_requests: updatedRequests,
        eappm_permission_approvals: [newApproval, ...prev.eappm_permission_approvals],
        eappm_temporary_permissions: updatedTemps,
        eappm_permission_audit_events: [newAudit, ...prev.eappm_permission_audit_events]
      };
    });

    showNotification(`Request successfully ${isApproved ? 'Approved' : 'Rejected'}.`);
  };

  const handleRevokeTemporaryPermission = (tempId: string) => {
    setDbState(prev => {
      const updatedTemps = prev.eappm_temporary_permissions.map(tp => {
        if (tp.id === tempId) {
          return {
            ...tp,
            status: 'Revoked' as const,
            revoked_at: new Date().toISOString()
          };
        }
        return tp;
      });

      const target = prev.eappm_temporary_permissions.find(tp => tp.id === tempId);
      const perm = target ? prev.permissions.find(p => p.id === target.permission_id) : null;

      const newAudit = {
        id: generateId(),
        event_type: 'Permission_Revoked' as const,
        performed_by: 'user-admin',
        details: `Revoked active temporary access grant for permission: ${perm?.code || 'Unknown'}`,
        ip_address: '192.168.1.1',
        timestamp: new Date().toISOString()
      };

      return {
        ...prev,
        eappm_temporary_permissions: updatedTemps,
        eappm_permission_audit_events: [newAudit, ...prev.eappm_permission_audit_events]
      };
    });

    showNotification('Temporary permission revoked.');
  };

  const handleSimulateDecision = (permId: string, allowed: boolean) => {
    const perm = corePermissions.find(p => p.id === permId);
    if (!perm) return;

    const newDecision = {
      id: generateId(),
      decision_type: allowed ? ('Granted' as const) : ('Denied' as const),
      evaluated_policy_id: policies[0]?.id || null,
      user_id: 'user-admin',
      resource: perm.resource || 'general_resource',
      action: perm.action || 'view',
      decision_context: JSON.stringify({
        evaluated_at: new Date().toISOString(),
        request_ip: '192.168.1.102',
        risk_level: perm.risk_classification,
        escalation_triggered: perm.risk_classification === 'Critical'
      }),
      ai_recommendation: allowed ? ('Allow' as const) : ('Deny' as const),
      decision_explanation: `AI-assisted policy evaluation determined that authorization should be ${allowed ? 'Granted' : 'Denied'} based on existing RBAC mappings and active PBAC rules.`,
      timestamp: new Date().toISOString()
    };

    const newLog = {
      id: generateId(),
      user_id: 'user-admin',
      resource: perm.resource || 'general_resource',
      action: perm.action || 'view',
      decision: allowed ? ('Allowed' as const) : ('Denied' as const),
      policy_id: policies[0]?.id || null,
      ip_address: '192.168.1.102',
      timestamp: new Date().toISOString()
    };

    setDbState(prev => {
      return {
        ...prev,
        eappm_authorization_decisions: [newDecision, ...prev.eappm_authorization_decisions],
        eappm_authorization_logs: [newLog, ...prev.eappm_authorization_logs]
      };
    });

    showNotification(`Simulated security evaluation logic logged for: ${perm.code}`);
  };

  const filteredPermissions = corePermissions.filter(p => {
    const matchesSearch = p.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.module.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRisk = riskFilter === 'All' || p.risk_classification === riskFilter;
    return matchesSearch && matchesRisk;
  });

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 font-sans" id="eappm_workspace">
      
      {/* Banner Notifications */}
      {bannerMsg && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 border ${
          bannerMsg.type === 'success' ? 'bg-emerald-950/90 border-emerald-500 text-emerald-200' :
          bannerMsg.type === 'error' ? 'bg-rose-950/90 border-rose-500 text-rose-200' :
          'bg-slate-800 border-slate-500 text-slate-200'
        }`} id="eappm_banner_msg">
          {bannerMsg.type === 'success' && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
          {bannerMsg.type === 'error' && <XCircle className="h-5 w-5 text-rose-400" />}
          {bannerMsg.type === 'info' && <Activity className="h-5 w-5 text-sky-400" />}
          <span className="text-sm font-medium">{bannerMsg.text}</span>
        </div>
      )}

      {/* EAGPAM & EAPPM Central Header metrics */}
      <div className="bg-slate-950/80 border-b border-slate-800 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-rose-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <Shield className="h-4 w-4" />
            <span>Central Security Governance</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white font-mono">Module 21: EAPPM</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
             central directory permissions, attribute-based mappings, policy orchestration, temporary emergency bypass escalation mechanisms, and dual consensus logs.
          </p>
        </div>

        {/* Dynamic Metric Blocks */}
        <div className="flex gap-4 self-stretch md:self-auto overflow-x-auto">
          <div className="bg-slate-900/90 border border-slate-800 px-4 py-3 rounded-lg flex items-center gap-3">
            <div className="bg-rose-500/10 p-2 rounded-lg text-rose-400">
              <Key className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Catalog Defined</div>
              <div className="text-lg font-bold font-mono text-white">{corePermissions.length}</div>
            </div>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 px-4 py-3 rounded-lg flex items-center gap-3">
            <div className="bg-amber-500/10 p-2 rounded-lg text-amber-400">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Temp Grants</div>
              <div className="text-lg font-bold font-mono text-white">
                {temporaryPermissions.filter(t => t.status === 'Active').length}
              </div>
            </div>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 px-4 py-3 rounded-lg flex items-center gap-3">
            <div className="bg-sky-500/10 p-2 rounded-lg text-sky-400">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Active Violations</div>
              <div className="text-lg font-bold font-mono text-white">
                {sodViolations.filter(v => v.status === 'Active').length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Control Tabs Header */}
      <div className="bg-slate-950 border-b border-slate-800 px-6 flex items-center gap-1 overflow-x-auto shrink-0 scrollbar-none">
        <button
          onClick={() => setActiveSubTab('catalog')}
          className={`px-4 py-3 border-b-2 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-2 ${
            activeSubTab === 'catalog' ? 'border-rose-500 text-rose-400 bg-slate-900/50' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Catalog</span>
        </button>
        <button
          onClick={() => setActiveSubTab('mapping')}
          className={`px-4 py-3 border-b-2 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-2 ${
            activeSubTab === 'mapping' ? 'border-rose-500 text-rose-400 bg-slate-900/50' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Users className="h-3.5 w-3.5" />
          <span>User & Role Mapping</span>
        </button>
        <button
          onClick={() => setActiveSubTab('abac')}
          className={`px-4 py-3 border-b-2 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-2 ${
            activeSubTab === 'abac' ? 'border-rose-500 text-rose-400 bg-slate-900/50' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>ABAC Catalog</span>
        </button>
        <button
          onClick={() => setActiveSubTab('policies')}
          className={`px-4 py-3 border-b-2 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-2 ${
            activeSubTab === 'policies' ? 'border-rose-500 text-rose-400 bg-slate-900/50' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Brain className="h-3.5 w-3.5" />
          <span>PBAC Policies</span>
        </button>
        <button
          onClick={() => setActiveSubTab('workflows')}
          className={`px-4 py-3 border-b-2 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-2 ${
            activeSubTab === 'workflows' ? 'border-rose-500 text-rose-400 bg-slate-900/50' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <FileCheck className="h-3.5 w-3.5" />
          <span>Requests & Approvals</span>
        </button>
        <button
          onClick={() => setActiveSubTab('decisions')}
          className={`px-4 py-3 border-b-2 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-2 ${
            activeSubTab === 'decisions' ? 'border-rose-500 text-rose-400 bg-slate-900/50' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          <span>Authorization Decisions</span>
        </button>
        <button
          onClick={() => setActiveSubTab('reviews')}
          className={`px-4 py-3 border-b-2 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-2 ${
            activeSubTab === 'reviews' ? 'border-rose-500 text-rose-400 bg-slate-900/50' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <UserCheck className="h-3.5 w-3.5" />
          <span>Access Reviews</span>
        </button>
        <button
          onClick={() => setActiveSubTab('sod')}
          className={`px-4 py-3 border-b-2 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-2 ${
            activeSubTab === 'sod' ? 'border-rose-500 text-rose-400 bg-slate-900/50' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          <span>SoD Governance</span>
        </button>
        <button
          onClick={() => setActiveSubTab('schema')}
          className={`px-4 py-3 border-b-2 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-2 ${
            activeSubTab === 'schema' ? 'border-rose-500 text-rose-400 bg-slate-900/50' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Database className="h-3.5 w-3.5" />
          <span>SQL Schema & ERD</span>
        </button>
      </div>

      {/* Main Workspace Frame */}
      <div className="flex-1 overflow-y-auto p-6" id="eappm_view_container">
        
        {/* SUBTAB 1: PERMISSION CATALOG */}
        {activeSubTab === 'catalog' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-950/40 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center gap-3 flex-1 w-full md:max-w-md">
                <Search className="h-4 w-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Filter permission catalog (code, name, module)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-transparent border-none text-sm outline-none text-white placeholder-slate-500 w-full"
                />
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto self-stretch justify-between md:justify-end">
                <select
                  value={riskFilter}
                  onChange={(e) => setRiskFilter(e.target.value)}
                  className="bg-slate-900 text-xs border border-slate-700 px-3 py-1.5 rounded-lg text-slate-300"
                >
                  <option value="All">All Risks</option>
                  <option value="Low">Low Risk</option>
                  <option value="Medium">Medium Risk</option>
                  <option value="High">High Risk</option>
                  <option value="Critical">Critical Risk</option>
                </select>

                <button
                  onClick={() => setShowAddPermModal(true)}
                  className="bg-rose-600 hover:bg-rose-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Register Permission</span>
                </button>
              </div>
            </div>

            {/* Catalog Grid */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 border-b border-slate-800 text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">
                    <th className="px-6 py-3">Permission Code</th>
                    <th className="px-6 py-3">Module</th>
                    <th className="px-6 py-3">Resource Target</th>
                    <th className="px-6 py-3">Action</th>
                    <th className="px-6 py-3">Risk Classification</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions Log</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm font-mono">
                  {filteredPermissions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                        No matching catalog permission definitions found.
                      </td>
                    </tr>
                  ) : (
                    filteredPermissions.map(p => (
                      <tr key={p.id} className="hover:bg-slate-900/40 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-rose-400">{p.code}</div>
                          <div className="text-[11px] text-slate-400 font-sans mt-0.5">{p.name}</div>
                        </td>
                        <td className="px-6 py-4 text-slate-300">{p.module}</td>
                        <td className="px-6 py-4 text-slate-400 text-xs">{p.resource || 'Escrow'}</td>
                        <td className="px-6 py-4">
                          <span className="bg-slate-800 px-2 py-0.5 rounded-md text-xs text-slate-200">
                            {p.action || 'release'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                            p.risk_classification === 'Critical' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/25' :
                            p.risk_classification === 'High' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25' :
                            p.risk_classification === 'Medium' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/25' :
                            'bg-slate-800 text-slate-400'
                          }`}>
                            {p.risk_classification || 'Low'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="flex items-center gap-1 text-emerald-400 text-xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                            <span>{p.status || 'Active'}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleSimulateDecision(p.id, true)}
                            className="text-[10px] font-semibold text-sky-400 hover:text-sky-300 bg-sky-900/20 px-2 py-1 rounded transition-colors"
                          >
                            Simulate Evaluation
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Registered Permission Groups Reference */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-950/40 p-5 rounded-xl border border-slate-800">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Layers className="h-4 w-4 text-rose-400" />
                  <span>Central Permission Groups</span>
                </h3>
                <div className="space-y-3">
                  {dbState.eappm_permission_groups?.map(g => (
                    <div key={g.id} className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 font-mono text-xs">
                      <div className="font-semibold text-white mb-1">{g.name}</div>
                      <div className="text-slate-400 font-sans text-[11px]">{g.description}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-950/40 p-5 rounded-xl border border-slate-800">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Shield className="h-4 w-4 text-rose-400" />
                  <span>Permission Status History</span>
                </h3>
                <div className="space-y-2">
                  {dbState.eappm_permission_status_history?.map(h => (
                    <div key={h.id} className="bg-slate-900/40 p-3 rounded-lg border border-slate-800 text-[11px]">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-mono text-rose-400 font-bold">Catalog Update</span>
                        <span className="text-slate-500">{new Date(h.changed_at).toLocaleString()}</span>
                      </div>
                      <p className="text-slate-300 mb-1">
                        Status transitioned from <span className="text-slate-400 font-semibold">{h.previous_status}</span> to{' '}
                        <span className="text-emerald-400 font-semibold">{h.new_status}</span>
                      </p>
                      <p className="text-slate-500 font-mono italic">Reason: {h.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* REGISTER PERMISSION MODAL */}
            {showAddPermModal && (
              <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full overflow-hidden shadow-2xl">
                  <div className="bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Register New Catalog Permission</h3>
                    <button onClick={() => setShowAddPermModal(false)} className="text-slate-400 hover:text-white text-lg">×</button>
                  </div>
                  <form onSubmit={handleAddPermission} className="p-5 space-y-4 text-xs font-sans">
                    <div>
                      <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">Permission Code</label>
                      <input
                        type="text"
                        placeholder="e.g., wallet.adjust"
                        value={newPermCode}
                        onChange={(e) => setNewPermCode(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-rose-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">Permission Name</label>
                      <input
                        type="text"
                        placeholder="e.g., Adjust Ledger Wallets Balance"
                        value={newPermName}
                        onChange={(e) => setNewPermName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">Description</label>
                      <textarea
                        placeholder="Define operational boundaries of this key..."
                        value={newPermDesc}
                        onChange={(e) => setNewPermDesc(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-rose-500 h-20 resize-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">Business Module</label>
                        <select
                          value={newPermModule}
                          onChange={(e) => setNewPermModule(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                        >
                          <option value="Escrow">Escrow</option>
                          <option value="Wallet">Wallet</option>
                          <option value="Fees">Fees</option>
                          <option value="Fraud">Fraud</option>
                          <option value="AI">AI</option>
                          <option value="Directory">Directory</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">Risk Classification</label>
                        <select
                          value={newPermRisk}
                          onChange={(e) => setNewPermRisk(e.target.value as any)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none font-semibold text-rose-400"
                        >
                          <option value="Low">Low Risk</option>
                          <option value="Medium">Medium Risk</option>
                          <option value="High">High Risk</option>
                          <option value="Critical">Critical Risk</option>
                        </select>
                      </div>
                    </div>
                    <div className="pt-2 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setShowAddPermModal(false)}
                        className="bg-slate-800 text-slate-300 hover:text-white px-4 py-2 rounded-lg font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-lg font-semibold cursor-pointer"
                      >
                        Create Definition
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SUBTAB 2: USER & ROLE MAPPING */}
        {activeSubTab === 'mapping' && (
          <div className="space-y-6 text-xs font-sans">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-white">Central Authorization Mappings</h3>
                <p className="text-slate-400 text-xs">Direct assignments, role-based configuration, and temporary emergency access states.</p>
              </div>
              <button
                onClick={() => setShowAssignModal(true)}
                className="bg-rose-600 hover:bg-rose-500 text-white px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Assign Access Grant</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column: Direct Direct assignments */}
              <div className="bg-slate-950/50 p-5 rounded-xl border border-slate-800">
                <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-emerald-400" />
                  <span>Direct User Permissions (Overrides & Overlords)</span>
                </h4>
                <div className="space-y-3 font-mono">
                  {userPermissions.length === 0 ? (
                    <div className="text-slate-500 p-4 text-center">No direct custom permissions assigned.</div>
                  ) : (
                    userPermissions.map(up => {
                      const p = corePermissions.find(x => x.id === up.permission_id);
                      return (
                        <div key={up.id} className="bg-slate-900 border border-slate-800 p-3 rounded-lg flex justify-between items-start">
                          <div>
                            <div className="font-bold text-emerald-400">{p?.code || 'Custom Permission'}</div>
                            <div className="text-[11px] text-slate-400 font-sans mt-1">Assignee UUID: {up.user_id}</div>
                            <p className="text-[10px] text-slate-500 font-sans mt-1 italic">Justification: {up.justification}</p>
                          </div>
                          <span className="bg-emerald-950 border border-emerald-500/30 px-2 py-0.5 rounded text-[10px] text-emerald-400 font-semibold uppercase">
                            {up.access_type}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Column: Temporary emergency access assignments */}
              <div className="bg-slate-950/50 p-5 rounded-xl border border-slate-800">
                <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-400" />
                  <span>Temporary & Emergency Access Slots (Automated Expirations)</span>
                </h4>
                <div className="space-y-3 font-mono">
                  {temporaryPermissions.length === 0 ? (
                    <div className="text-slate-500 p-4 text-center">No active temporary access mappings found.</div>
                  ) : (
                    temporaryPermissions.map(tp => {
                      const p = corePermissions.find(x => x.id === tp.permission_id);
                      const isExpired = new Date(tp.expires_at).getTime() < Date.now() || tp.status === 'Expired';
                      return (
                        <div key={tp.id} className="bg-slate-900 border border-slate-800 p-3 rounded-lg flex justify-between items-start">
                          <div>
                            <div className="font-bold text-amber-400">{p?.code || 'Custom Perm'}</div>
                            <div className="text-[11px] text-slate-300 font-sans mt-1">User: {tp.user_id}</div>
                            <p className="text-[10px] text-slate-500 font-sans mt-0.5 italic">Purpose: {tp.justification}</p>
                            
                            <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-400">
                              <span className="font-semibold">Expires:</span>
                              <span>{new Date(tp.expires_at).toLocaleString()}</span>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              isExpired ? 'bg-slate-800 text-slate-400' :
                              tp.status === 'Revoked' ? 'bg-rose-950/50 text-rose-400 border border-rose-900/30' :
                              'bg-amber-950/50 text-amber-400 border border-amber-900/30'
                            }`}>
                              {isExpired ? 'Expired' : tp.status}
                            </span>

                            {!isExpired && tp.status === 'Active' && (
                              <button
                                onClick={() => handleRevokeTemporaryPermission(tp.id)}
                                className="text-[10px] text-rose-400 hover:text-rose-300 bg-rose-900/20 px-2 py-0.5 rounded transition-colors cursor-pointer"
                              >
                                Revoke Early
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* ASSIGN ACCESS MODAL */}
            {showAssignModal && (
              <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full overflow-hidden shadow-2xl">
                  <div className="bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Assign Authorization Grant</h3>
                    <button onClick={() => setShowAssignModal(false)} className="text-slate-400 hover:text-white text-lg">×</button>
                  </div>
                  <form onSubmit={handleAssignDirectPermission} className="p-5 space-y-4">
                    <div>
                      <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">Target Account UUID</label>
                      <select
                        value={assignUserId}
                        onChange={(e) => setAssignUserId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                      >
                        <option value="user-admin">user-admin (System Administrator)</option>
                        <option value="user-compliance">user-compliance (Compliance Officer)</option>
                        <option value="user-finance">user-finance (Finance Specialist)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">Catalog Permission</label>
                      <select
                        value={assignPermId}
                        onChange={(e) => setAssignPermId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none font-mono text-xs text-rose-400"
                      >
                        <option value="">-- Choose Permission --</option>
                        {corePermissions.map(p => (
                          <option key={p.id} value={p.id}>{p.code} ({p.risk_classification} Risk)</option>
                        ))}
                      </select>
                    </div>

                    <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800/80">
                      <div className="flex items-center justify-between">
                        <label className="text-slate-400 font-bold uppercase tracking-wider">Temporary Time-Bound Grant?</label>
                        <input
                          type="checkbox"
                          checked={assignIsTemp}
                          onChange={(e) => setAssignIsTemp(e.target.checked)}
                          className="rounded text-rose-600 focus:ring-rose-500 bg-slate-900 border-slate-700 h-4 w-4"
                        />
                      </div>
                      
                      {assignIsTemp && (
                        <div className="mt-3">
                          <label className="block text-slate-500 uppercase tracking-wider font-bold mb-1">Expiration ISO</label>
                          <input
                            type="text"
                            value={assignExpiry}
                            onChange={(e) => setAssignExpiry(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white outline-none font-mono"
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">Justification / Payout Audit Binder</label>
                      <textarea
                        placeholder="State legal justification or specific transaction authorization ticket reference..."
                        value={assignJustification}
                        onChange={(e) => setAssignJustification(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none h-16 resize-none"
                      />
                    </div>

                    <div className="pt-2 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setShowAssignModal(false)}
                        className="bg-slate-800 text-slate-300 hover:text-white px-4 py-2 rounded-lg font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-lg font-semibold cursor-pointer"
                      >
                        Execute Grant
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SUBTAB 3: ABAC CATALOG */}
        {activeSubTab === 'abac' && (
          <div className="space-y-6 font-sans">
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Attribute-Based Access Control (ABAC)</h3>
                <p className="text-xs text-slate-400 mt-1"> सेंट्रल parameters (user, environment, dynamic risk) evaluating real-time criteria.</p>
              </div>
              <span className="bg-rose-500/10 text-rose-400 px-3 py-1 rounded-full text-xs font-mono font-bold">ABAC Catalog</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
              {/* Access Attributes catalog */}
              <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-800 lg:col-span-2">
                <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-rose-400" />
                  <span>Access Attributes Catalog</span>
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono">
                    <thead>
                      <tr className="border-b border-slate-800 text-[10px] text-slate-400 font-bold uppercase">
                        <th className="pb-2">Attribute Key</th>
                        <th className="pb-2">Category</th>
                        <th className="pb-2">Value Type</th>
                        <th className="pb-2">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {attributes.map(attr => (
                        <tr key={attr.id} className="hover:bg-slate-900/30">
                          <td className="py-3 font-semibold text-rose-400">{attr.name}</td>
                          <td className="py-3">
                            <span className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">
                              {attr.category}
                            </span>
                          </td>
                          <td className="py-3 text-slate-400">{attr.value_type}</td>
                          <td className="py-3 text-slate-500 font-sans">{attr.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Assignments catalog */}
              <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-800">
                <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Users className="h-4 w-4 text-rose-400" />
                  <span>Dynamic Attribute Assignments</span>
                </h4>
                <div className="space-y-3 font-mono">
                  {dbState.eappm_attribute_assignments?.map(asg => {
                    const attr = attributes.find(a => a.id === asg.attribute_id);
                    return (
                      <div key={asg.id} className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                        <div className="flex justify-between font-bold mb-1">
                          <span className="text-rose-400">{attr?.name || 'Attribute'}</span>
                          <span className="text-emerald-400">"{asg.value}"</span>
                        </div>
                        <div className="text-[10px] text-slate-500">Assignee UUID: {asg.user_id}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 4: PBAC POLICIES */}
        {activeSubTab === 'policies' && (
          <div className="space-y-6 font-sans">
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800">
              <h3 className="text-base font-bold text-white">Policy-Based Access Control (PBAC) Engine</h3>
              <p className="text-xs text-slate-400 mt-1">Configurable authorization policies, execution parameters, and safety threshold rules.</p>
            </div>

            <div className="space-y-4">
              {policies.map(p => (
                <div key={p.id} className="bg-slate-950/80 border border-slate-800 p-5 rounded-xl space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="bg-rose-500/10 text-rose-400 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono">
                        {p.mode} Policy Mode
                      </span>
                      <h4 className="text-base font-bold text-white mt-2">{p.name}</h4>
                      <p className="text-slate-400 text-xs mt-1">{p.description}</p>
                    </div>

                    <span className="bg-emerald-950 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-xs font-mono">
                      {p.status}
                    </span>
                  </div>

                  {/* Policy rules list */}
                  <div className="bg-slate-900/80 rounded-lg p-4 border border-slate-800 space-y-3 font-mono text-xs">
                    <div className="text-slate-400 uppercase font-bold tracking-wider text-[10px] border-b border-slate-800 pb-2">
                      Active Policy Rules
                    </div>

                    {dbState.eappm_policy_rules?.filter(r => r.policy_id === p.id).map(rule => (
                      <div key={rule.id} className="space-y-2">
                        <div className="flex justify-between items-center text-rose-300">
                          <span className="font-semibold">{rule.rule_name}</span>
                          <span className="bg-emerald-900/40 px-2 py-0.5 rounded text-emerald-400">{rule.effect}</span>
                        </div>
                        
                        <div className="text-[11px] text-slate-400 pl-4 border-l border-rose-500/35 space-y-1">
                          {dbState.eappm_policy_conditions?.filter(c => c.rule_id === rule.id).map(cond => (
                            <div key={cond.id}>
                              IF <span className="text-slate-200">{cond.attribute_name}</span> {cond.operator} <span className="text-rose-400">"{cond.value}"</span>
                            </div>
                          ))}
                          
                          {dbState.eappm_policy_actions?.filter(a => a.rule_id === rule.id).map(act => (
                            <div key={act.id} className="text-amber-400 font-semibold mt-1">
                              THEN: [{act.action_type}] {act.details}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUBTAB 5: REQUESTS & APPROVALS WORKFLOW */}
        {activeSubTab === 'workflows' && (
          <div className="space-y-6 font-sans">
            <div className="bg-slate-950/40 p-5 rounded-xl border border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-white">Dual Authorization Consensus Queue</h3>
                <p className="text-xs text-slate-400 mt-1">High-risk administrative permissions requiring multi-stage manager signoffs.</p>
              </div>

              <button
                onClick={() => setShowRequestModal(true)}
                className="bg-rose-600 hover:bg-rose-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Submit Request</span>
              </button>
            </div>

            {/* Request cards list */}
            <div className="space-y-4">
              {requests.length === 0 ? (
                <div className="bg-slate-950/50 p-8 rounded-xl border border-slate-800 text-center text-slate-500">
                  No active permission requests in queue.
                </div>
              ) : (
                requests.map(req => {
                  const perm = corePermissions.find(p => p.id === req.permission_id);
                  const isPending = req.status === 'Requested';
                  return (
                    <div key={req.id} className="bg-slate-950/80 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
                      <div className="bg-slate-900/60 p-4 border-b border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono ${
                            req.status === 'Approved' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/30' :
                            req.status === 'Requested' ? 'bg-amber-950 text-amber-400 border border-amber-900/30' :
                            'bg-rose-950 text-rose-400 border border-rose-900/30'
                          }`}>
                            {req.status}
                          </span>
                          <span className="text-slate-400 font-mono">ID: {req.id}</span>
                        </div>
                        <span className="text-slate-500 font-mono">Requested At: {new Date(req.requested_at).toLocaleString()}</span>
                      </div>

                      <div className="p-5 flex flex-col md:flex-row justify-between gap-6">
                        <div className="space-y-3 flex-1">
                          <div className="font-mono">
                            <span className="text-slate-400 text-xs">Target Permission:</span>
                            <h4 className="text-sm font-bold text-rose-400 mt-1">{perm?.code || 'Custom.Perm'}</h4>
                            <p className="text-[11px] text-slate-300 font-sans mt-1">{perm?.description}</p>
                          </div>

                          <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800 font-mono text-xs">
                            <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Requester Justification</div>
                            <p className="text-slate-300 font-sans italic">"{req.justification}"</p>
                          </div>
                        </div>

                        {/* Approvals Consensus controller */}
                        <div className="md:w-64 bg-slate-900/60 p-4 rounded-xl border border-slate-800 shrink-0 space-y-3">
                          <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider font-mono">Consensus Status</div>
                          
                          {isPending ? (
                            <div className="space-y-2">
                              <p className="text-[11px] text-slate-400">Waiting for secondary administrator consensus review.</p>
                              <div className="grid grid-cols-2 gap-2 pt-2">
                                <button
                                  onClick={() => handleApproveRequest(req.id, false)}
                                  className="bg-rose-950 hover:bg-rose-900 text-rose-400 border border-rose-900/40 py-1.5 rounded-lg text-xs font-semibold cursor-pointer text-center"
                                >
                                  Reject
                                </button>
                                <button
                                  onClick={() => handleApproveRequest(req.id, true)}
                                  className="bg-emerald-950 hover:bg-emerald-900 text-emerald-400 border border-emerald-900/40 py-1.5 rounded-lg text-xs font-semibold cursor-pointer text-center"
                                >
                                  Approve
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2 font-mono text-xs">
                              <div className="flex justify-between">
                                <span className="text-slate-500">Signoff by:</span>
                                <span className="text-slate-300">{req.approved_by || 'Auditor'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">Signoff Time:</span>
                                <span className="text-slate-400">{req.approved_at ? new Date(req.approved_at).toLocaleTimeString() : 'None'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">Status Expire:</span>
                                <span className="text-amber-500 font-bold">Automatic</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* SUBMIT REQUEST MODAL */}
            {showRequestModal && (
              <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full overflow-hidden shadow-2xl">
                  <div className="bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Request High-Risk Permission</h3>
                    <button onClick={() => setShowRequestModal(false)} className="text-slate-400 hover:text-white text-lg">×</button>
                  </div>
                  <form onSubmit={handleCreateRequest} className="p-5 space-y-4">
                    <div>
                      <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">Target Permission</label>
                      <select
                        value={reqPermId}
                        onChange={(e) => setReqPermId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none font-mono text-xs text-rose-400"
                      >
                        <option value="">-- Choose Permission to Request --</option>
                        {corePermissions.map(p => (
                          <option key={p.id} value={p.id}>{p.code} ({p.risk_classification} Risk)</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 uppercase tracking-wider font-bold mb-1">Business Justification</label>
                      <textarea
                        placeholder="State full business justification. Escrow override and Wallet adjustment requests generate immutable compliance reviews."
                        value={reqJustification}
                        onChange={(e) => setReqJustification(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none h-24 resize-none text-xs"
                      />
                    </div>

                    <div className="pt-2 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setShowRequestModal(false)}
                        className="bg-slate-800 text-slate-300 hover:text-white px-4 py-2 rounded-lg font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-lg font-semibold cursor-pointer"
                      >
                        Launch Request
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SUBTAB 6: EXPLANABLE DECISIONS LOG */}
        {activeSubTab === 'decisions' && (
          <div className="space-y-6 font-sans">
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-white">Authorization Decisions Log & AI Copilot</h3>
                <p className="text-xs text-slate-400 mt-1">Real-time immutable decisions cache. Dynamic AI safety recommendations are color flagged.</p>
              </div>

              <span className="bg-sky-500/10 text-sky-400 px-3 py-1 rounded-full text-xs font-mono font-bold">Explanations Enabled</span>
            </div>

            <div className="space-y-4">
              {decisions.length === 0 ? (
                <div className="bg-slate-950/40 p-8 rounded-xl text-center text-slate-500 font-mono">
                  No evaluations cached in current platform session.
                </div>
              ) : (
                decisions.map(d => (
                  <div key={d.id} className="bg-slate-950/80 border border-slate-800 p-5 rounded-xl space-y-4 text-xs font-mono">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800/80 pb-3 gap-2">
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          d.decision_type === 'Granted' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/30' : 'bg-rose-950 text-rose-400 border border-rose-900/30'
                        }`}>
                          {d.decision_type}
                        </span>
                        <span className="text-slate-300 font-bold">/{d.resource}.{d.action}</span>
                      </div>
                      <span className="text-slate-500">{new Date(d.timestamp).toLocaleString()}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* AI recommendations panel */}
                      <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                        <div className="text-[10px] text-rose-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                          <Brain className="h-3.5 w-3.5 text-rose-400" />
                          <span>Copilot Compliance Assessment</span>
                        </div>
                        <div className="font-bold text-slate-200 mt-1">
                          Security Verdict: <span className="text-emerald-400 font-bold">{d.ai_recommendation}</span>
                        </div>
                        <p className="text-slate-400 font-sans leading-relaxed text-[11px]">{d.decision_explanation}</p>
                      </div>

                      {/* Raw evaluation context block */}
                      <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/60">
                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Evaluated Context JSON</div>
                        <pre className="text-[11px] text-slate-300 overflow-x-auto whitespace-pre-wrap">{d.decision_context}</pre>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* SUBTAB 7: ACCESS REVIEWS & RE-CERTIFICATION */}
        {activeSubTab === 'reviews' && (
          <div className="space-y-6 font-sans">
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800">
              <h3 className="text-base font-bold text-white">Periodic Access Recertification Dashboard</h3>
              <p className="text-xs text-slate-400 mt-1">Scheduled manager certification schedules to track excessive privileges and eliminate user role drift.</p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {accessReviews.length === 0 ? (
                <div className="text-slate-500 text-center py-6">No active reviews scheduled.</div>
              ) : (
                accessReviews.map(r => (
                  <div key={r.id} className="bg-slate-950/80 border border-slate-800 p-5 rounded-xl space-y-4">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-slate-400">Scheduled Date: {r.scheduled_date}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        r.review_status === 'Certified' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/30' : 'bg-amber-950 text-amber-400 border border-amber-900/30'
                      }`}>
                        {r.review_status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="md:col-span-2 space-y-2">
                        <h4 className="text-sm font-bold text-white font-mono">Review Target: user-admin</h4>
                        <p className="text-xs text-slate-400">Review findings details: {r.findings}</p>
                      </div>

                      <div className="bg-slate-900/50 p-3.5 rounded-xl border border-slate-800 text-xs font-mono space-y-2">
                        <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Assigned Auditor</div>
                        <div className="text-white font-bold">{r.reviewer_id}</div>
                        <div className="text-slate-500 text-[10px] mt-1">Completed: {r.completed_date ? new Date(r.completed_date).toLocaleString() : 'Pending'}</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* SUBTAB 8: SOD & SECURITY GOVERNANCE */}
        {activeSubTab === 'sod' && (
          <div className="space-y-6 font-sans">
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800">
              <h3 className="text-base font-bold text-white">Segregation of Duties (SoD) & Security Alerts</h3>
              <p className="text-xs text-slate-400 mt-1">Continuous static validation checking for toxic permission combinations and unauthorized privilege elevations.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              {/* SoD violations catalog */}
              <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h4 className="text-sm font-semibold text-rose-400 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                  <span>Toxic SoD Conflicts Detected</span>
                </h4>

                <div className="space-y-3 font-mono">
                  {sodViolations.length === 0 ? (
                    <div className="text-slate-500 text-center py-4">No active SoD violations detected in core mappings.</div>
                  ) : (
                    sodViolations.map(v => (
                      <div key={v.id} className="bg-slate-900/60 p-3.5 rounded-lg border border-slate-800 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-rose-400">SoD Toxic Lock Conflict</span>
                          <span className="bg-rose-950 border border-rose-500/25 text-rose-400 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">
                            {v.status}
                          </span>
                        </div>
                        <p className="text-slate-300 font-sans text-[11px] leading-relaxed">{v.description}</p>
                        <div className="text-[10px] text-slate-500">Violator: {v.user_id}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Privilege Escalations Alerts */}
              <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-800 space-y-4">
                <h4 className="text-sm font-semibold text-amber-400 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-amber-400" />
                  <span>Real-time Privilege Escalation Feed</span>
                </h4>

                <div className="space-y-3 font-mono">
                  {dbState.eappm_privilege_escalations?.length === 0 ? (
                    <div className="text-slate-500 text-center py-4">No privilege escalation alarms recorded.</div>
                  ) : (
                    dbState.eappm_privilege_escalations?.map(e => (
                      <div key={e.id} className="bg-slate-900/60 p-3.5 rounded-lg border border-slate-800 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-amber-400">Escalation Alarm Triggered</span>
                          <span className="bg-amber-950 border border-amber-500/25 text-amber-400 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">
                            {e.status}
                          </span>
                        </div>
                        <p className="text-slate-300 font-sans text-[11px]">{e.justification}</p>
                        <div className="flex justify-between text-[10px] text-slate-500">
                          <span>Mechanism: {e.detection_type}</span>
                          <span>{new Date(e.detected_at).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Permission Audit Event logs */}
            <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-800 space-y-3">
              <h4 className="text-sm font-semibold text-white">Immutable EAPPM Change Logs Feed</h4>
              <div className="space-y-2 font-mono text-[11px]">
                {auditLogs.slice(0, 8).map(log => (
                  <div key={log.id} className="bg-slate-900/40 p-2.5 rounded border border-slate-800/80 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <span className="bg-slate-800 px-1.5 py-0.5 rounded text-rose-400 font-bold uppercase text-[9px]">
                        {log.event_type}
                      </span>
                      <p className="text-slate-300 mt-1">{log.details}</p>
                    </div>
                    <div className="text-right text-slate-500 shrink-0">
                      <div>IP: {log.ip_address}</div>
                      <div className="text-[10px] mt-0.5">{new Date(log.timestamp).toLocaleTimeString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 9: SQL SCHEMA & ERD VISUALIZER */}
        {activeSubTab === 'schema' && (
          <div className="space-y-6 font-sans">
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800">
              <h3 className="text-base font-bold text-white">PostgreSQL / Supabase Schema & Real-Time ERD Node Map</h3>
              <p className="text-xs text-slate-400 mt-1">View the relational database objects, keys, check parameters, stored procedures, and triggers.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* SQL Sections selection navigation (left 4cols) */}
              <div className="lg:col-span-4 bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2 shrink-0 self-start">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-3 font-mono">
                  Schema SQL Categories
                </div>
                {sqlSectionsEappm.map((sec, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedSqlSection(idx)}
                    className={`w-full text-left p-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-between border ${
                      selectedSqlSection === idx 
                        ? 'bg-rose-950/40 border-rose-500/50 text-rose-300 shadow-sm' 
                        : 'bg-transparent border-transparent hover:bg-slate-900/60 text-slate-400'
                    }`}
                  >
                    <span>{sec.title}</span>
                    <ArrowRight className="h-3 w-3 shrink-0" />
                  </button>
                ))}
              </div>

              {/* SQL Code Block display (right 8cols) */}
              <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-[480px]">
                <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex justify-between items-center text-xs font-mono">
                  <span className="text-rose-400 font-bold">{sqlSectionsEappm[selectedSqlSection].title}</span>
                  <span className="text-slate-500 text-[10px]">PostgreSQL 15 / Supabase</span>
                </div>
                
                <div className="flex-1 overflow-auto p-4 bg-slate-950 font-mono text-xs text-emerald-300 leading-relaxed scrollbar-thin">
                  <pre>{sqlSectionsEappm[selectedSqlSection].sql}</pre>
                </div>
              </div>
            </div>

            {/* Interactive Visual ERD schema Node Map */}
            <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-800 space-y-4">
              <h4 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
                <Database className="h-4 w-4 text-rose-400" />
                <span>EAPPM Logical Relationship Node Map</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
                
                {/* Node 1 */}
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-2">
                  <div className="bg-rose-950/60 p-1.5 rounded text-rose-400 font-bold uppercase tracking-wider text-[10px] text-center">
                    Table: permissions
                  </div>
                  <div className="space-y-1 text-slate-300 text-[11px]">
                    <div className="flex justify-between"><span>id</span> <span className="text-rose-400">UUID (PK)</span></div>
                    <div className="flex justify-between"><span>code</span> <span className="text-slate-400">VARCHAR</span></div>
                    <div className="flex justify-between"><span>name</span> <span className="text-slate-400">VARCHAR</span></div>
                    <div className="flex justify-between"><span>risk_classification</span> <span className="text-amber-500">CHECK</span></div>
                    <div className="flex justify-between"><span>status</span> <span className="text-emerald-400">CHECK</span></div>
                  </div>
                </div>

                {/* Node 2 */}
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-2">
                  <div className="bg-rose-950/60 p-1.5 rounded text-rose-400 font-bold uppercase tracking-wider text-[10px] text-center">
                    Table: role_permissions
                  </div>
                  <div className="space-y-1 text-slate-300 text-[11px]">
                    <div className="flex justify-between"><span>id</span> <span className="text-rose-400">UUID (PK)</span></div>
                    <div className="flex justify-between"><span>role_id</span> <span className="text-slate-400">UUID (FK)</span></div>
                    <div className="flex justify-between"><span>permission_id</span> <span className="text-slate-400">UUID (FK)</span></div>
                    <div className="flex justify-between"><span>access_type</span> <span className="text-emerald-400">CHECK</span></div>
                  </div>
                </div>

                {/* Node 3 */}
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-2">
                  <div className="bg-rose-950/60 p-1.5 rounded text-rose-400 font-bold uppercase tracking-wider text-[10px] text-center">
                    Table: user_permissions
                  </div>
                  <div className="space-y-1 text-slate-300 text-[11px]">
                    <div className="flex justify-between"><span>id</span> <span className="text-rose-400">UUID (PK)</span></div>
                    <div className="flex justify-between"><span>user_id</span> <span className="text-slate-400">UUID (FK)</span></div>
                    <div className="flex justify-between"><span>permission_id</span> <span className="text-slate-400">UUID (FK)</span></div>
                    <div className="flex justify-between"><span>is_temporary</span> <span className="text-sky-400">BOOLEAN</span></div>
                  </div>
                </div>

                {/* Node 4 */}
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-2">
                  <div className="bg-rose-950/60 p-1.5 rounded text-rose-400 font-bold uppercase tracking-wider text-[10px] text-center">
                    Table: requests
                  </div>
                  <div className="space-y-1 text-slate-300 text-[11px]">
                    <div className="flex justify-between"><span>id</span> <span className="text-rose-400">UUID (PK)</span></div>
                    <div className="flex justify-between"><span>permission_id</span> <span className="text-slate-400">UUID (FK)</span></div>
                    <div className="flex justify-between"><span>status</span> <span className="text-emerald-400">CHECK</span></div>
                    <div className="flex justify-between"><span>approved_by</span> <span className="text-slate-500">UUID</span></div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
