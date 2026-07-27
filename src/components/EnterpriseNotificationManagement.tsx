import React, { useState } from 'react';
import {
  DbState,
  EnmsNotification,
  EnmsEscalationRule,
  EnmsNotificationPreference,
  EnmsNotificationQuietHours,
  EnmsAuditLog,
  EnmsNotificationMetrics
} from '../types';
import {
  Bell,
  CheckCircle,
  AlertTriangle,
  Clock,
  Shield,
  FileText,
  Sliders,
  Play,
  Copy,
  Check,
  Send,
  Database,
  Search,
  CheckSquare,
  XCircle,
  TrendingUp,
  Share2,
  Moon,
  Volume2,
  VolumeX,
  Plus,
  BookOpen
} from 'lucide-react';
import { sqlSectionsEnms, getFullEnmsMigrationScript } from '../data/schemaSqlEnms';
import { dataDictionaryEnms } from '../data/dataDictionaryEnms';

interface EnterpriseNotificationManagementProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
  currentUser: { email: string; id: string };
}

export default function EnterpriseNotificationManagement({
  dbState,
  setDbState,
  currentUser
}: EnterpriseNotificationManagementProps) {
  // Tabs for the operations desk
  const [activeSubTab, setActiveSubTab] = useState<'feed' | 'escalations' | 'preferences' | 'simulators' | 'analytics' | 'schema'>('feed');

  // Search & filter states for Notification Feed
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Selection state for notification details
  const [selectedNotifId, setSelectedNotifId] = useState<string | null>(
    dbState.enms_notifications.length > 0 ? dbState.enms_notifications[0].id : null
  );

  // Interaction inputs
  const [dismissalReason, setDismissalReason] = useState('');
  const [signatureText, setSignatureText] = useState('');
  const [showDismissModal, setShowDismissModal] = useState(false);
  const [showAckModal, setShowAckModal] = useState(false);

  // New Escalation Rule Form
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleCategory, setNewRuleCategory] = useState('SECURITY');
  const [newRulePriority, setNewRulePriority] = useState('CRITICAL');
  const [newRuleThreshold, setNewRuleThreshold] = useState(15);

  // Copied alert for SQL script
  const [copiedSql, setCopiedSql] = useState(false);
  const [activeSqlSection, setActiveSqlSection] = useState<number>(0);

  // Active selected notification
  const selectedNotif = dbState.enms_notifications.find(n => n.id === selectedNotifId);

  // Live simulation event triggers
  const triggerSimulatedEvent = (type: 'velocity_fraud' | 'escrow_lock' | 'settlement_fail') => {
    const timestamp = new Date().toISOString();
    const uniqueNum = `N-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${Math.floor(10000 + Math.random() * 90000)}`;
    
    let newNotif: EnmsNotification;

    if (type === 'velocity_fraud') {
      newNotif = {
        id: `sim-n-${Date.now()}`,
        notification_number: uniqueNum,
        title: 'CRITICAL: Speed Velocity Violation Inbound',
        message: 'A geo-velocity mismatch has been detected for account owner. User withdrew KES 20,000 in Kisumu within 3 minutes of a transaction in Mombasa.',
        source_module: 'FRAUD_ENGINE',
        related_record_id: 'user-buyer',
        recipient_id: currentUser.id,
        priority_code: 'CRITICAL',
        category_code: 'SECURITY',
        status: 'New',
        due_date: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        expiry_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        created_at: timestamp,
        updated_at: timestamp
      };
    } else if (type === 'escrow_lock') {
      newNotif = {
        id: `sim-n-${Date.now()}`,
        notification_number: uniqueNum,
        title: 'System Alert: Escrow Deposit Secured',
        message: 'Mutual trust escrow deposit verified for Order #OMS-55419. Funds are securely isolated in ledger lock #ESC-9011. Merchant shipping window initialized.',
        source_module: 'ESCROW_ENGINE',
        related_record_id: 'OMS-55419',
        recipient_id: currentUser.id,
        priority_code: 'HIGH',
        category_code: 'ESCROW',
        status: 'New',
        due_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        expiry_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        created_at: timestamp,
        updated_at: timestamp
      };
    } else {
      newNotif = {
        id: `sim-n-${Date.now()}`,
        notification_number: uniqueNum,
        title: 'Settlement Failover Warning',
        message: 'Disbursement settlement ID #SET-9018 returned processing error from Tier-2 payment provider API gateway. Retrying automated routing fallback in 5 minutes.',
        source_module: 'FINANCE_ENGINE',
        related_record_id: 'SET-9018',
        recipient_id: currentUser.id,
        priority_code: 'MEDIUM',
        category_code: 'FINANCE',
        status: 'New',
        due_date: null,
        expiry_date: null,
        created_at: timestamp,
        updated_at: timestamp
      };
    }

    // Add recipient record and audit entry
    const newRecipient = {
      id: `sim-rec-${Date.now()}`,
      notification_id: newNotif.id,
      recipient_id: currentUser.id,
      recipient_type: 'System_Administrator' as const,
      delivery_channel: 'Platform' as const,
      dispatched_at: timestamp
    };

    const auditEntry: EnmsAuditLog = {
      id: `sim-aud-${Date.now()}`,
      notification_id: newNotif.id,
      action_type: 'CREATE',
      performed_by: 'live_simulator',
      details: `Generated incoming ${type} operational alert [${newNotif.notification_number}]. Direct platform routing initiated.`,
      created_at: timestamp
    };

    setDbState(prev => ({
      ...prev,
      enms_notifications: [newNotif, ...prev.enms_notifications],
      enms_notification_recipients: [newRecipient, ...prev.enms_notification_recipients],
      enms_audit_logs: [auditEntry, ...prev.enms_audit_logs]
    }));

    setSelectedNotifId(newNotif.id);
  };

  // Helper actions to update statuses
  const updateNotifStatus = (notifId: string, newStatus: EnmsNotification['status'], details: string) => {
    const timestamp = new Date().toISOString();
    
    setDbState(prev => {
      const updatedNotifs = prev.enms_notifications.map(n => {
        if (n.id === notifId) {
          return { ...n, status: newStatus, updated_at: timestamp };
        }
        return n;
      });

      const auditEntry: EnmsAuditLog = {
        id: `aud-${Date.now()}-${Math.random()}`,
        notification_id: notifId,
        action_type: newStatus.toUpperCase(),
        performed_by: currentUser.email,
        details,
        created_at: timestamp
      };

      const statusHistory = {
        id: `hist-${Date.now()}`,
        notification_id: notifId,
        status: newStatus,
        changed_at: timestamp,
        reason: details,
        performed_by: currentUser.email
      };

      return {
        ...prev,
        enms_notifications: updatedNotifs,
        enms_audit_logs: [auditEntry, ...prev.enms_audit_logs],
        enms_notification_status_history: [statusHistory, ...prev.enms_notification_status_history]
      };
    });
  };

  // Action helper implementations
  const handleMarkAsRead = (id: string) => {
    updateNotifStatus(id, 'Read', 'Notification marked as Read directly in the Operations Desk user panel.');
  };

  const handleArchive = (id: string) => {
    updateNotifStatus(id, 'Archived', 'Notification archived to clean historical database log buffers.');
  };

  const handleSnooze = (id: string) => {
    updateNotifStatus(id, 'Snoozed', 'Notification snoozed until quiet hours window expires.');
  };

  const handleDismiss = (id: string) => {
    if (!dismissalReason.trim()) return;
    updateNotifStatus(id, 'Dismissed', `Notification dismissed by human administrator. Context: ${dismissalReason}`);
    setDismissalReason('');
    setShowDismissModal(false);
  };

  const handleAcknowledge = (id: string) => {
    if (!signatureText.trim()) return;
    updateNotifStatus(id, 'Acknowledged', `Official operational acknowledgement signed. Signature: [${signatureText}]`);
    setSignatureText('');
    setShowAckModal(false);
  };

  const handleEscalate = (id: string) => {
    updateNotifStatus(id, 'Escalated', 'Manual override: Notification escalated to Department Supervisor for urgent inspection.');
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;

    const newRule: EnmsEscalationRule = {
      id: `rule-${Date.now()}`,
      rule_name: newRuleName,
      category_code: newRuleCategory,
      priority_code: newRulePriority,
      threshold_minutes: newRuleThreshold,
      max_escalation_level: 2,
      is_enabled: true
    };

    const auditEntry: EnmsAuditLog = {
      id: `aud-${Date.now()}`,
      notification_id: null,
      action_type: 'PREFERENCE_CHANGE',
      performed_by: currentUser.email,
      details: `Created new automated Escalation Policy Rule: "${newRuleName}" (SLA: ${newRuleThreshold} min)`,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      enms_escalation_rules: [...prev.enms_escalation_rules, newRule],
      enms_audit_logs: [auditEntry, ...prev.enms_audit_logs]
    }));

    setNewRuleName('');
  };

  const handleToggleRule = (ruleId: string) => {
    setDbState(prev => {
      const updatedRules = prev.enms_escalation_rules.map(r => {
        if (r.id === ruleId) {
          const toggledState = !r.is_enabled;
          // Log changes
          const auditEntry: EnmsAuditLog = {
            id: `aud-${Date.now()}`,
            notification_id: null,
            action_type: 'PREFERENCE_CHANGE',
            performed_by: currentUser.email,
            details: `Escalation policy ruleset [${r.rule_name}] status changed to ${toggledState ? 'ENABLED' : 'DISABLED'}.`,
            created_at: new Date().toISOString()
          };
          return { ...r, is_enabled: toggledState };
        }
        return r;
      });

      return {
        ...prev,
        enms_escalation_rules: updatedRules
      };
    });
  };

  const handleTogglePreference = (prefId: string, channel: 'allow_platform' | 'allow_email' | 'allow_sms' | 'allow_push') => {
    setDbState(prev => {
      const updatedPrefs = prev.enms_notification_preferences.map(p => {
        if (p.id === prefId) {
          if (p.is_critical_override) {
            // Cannot modify critical security / financial alert preferences
            return p;
          }
          return { ...p, [channel]: !p[channel], updated_at: new Date().toISOString() };
        }
        return p;
      });

      return {
        ...prev,
        enms_notification_preferences: updatedPrefs
      };
    });
  };

  // Filter logic
  const filteredNotifications = dbState.enms_notifications.filter(n => {
    const matchesSearch =
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.notification_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.source_module.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = selectedCategory === 'ALL' || n.category_code === selectedCategory;
    const matchesPriority = selectedPriority === 'ALL' || n.priority_code === selectedPriority;
    const matchesStatus = selectedStatus === 'ALL' || n.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
  });

  // Calculate high-fidelity dashboard metrics
  const totalUnread = dbState.enms_notifications.filter(n => n.status === 'New' || n.status === 'Unread').length;
  const totalEscalated = dbState.enms_notifications.filter(n => n.status === 'Escalated').length;
  const criticalCount = dbState.enms_notifications.filter(n => n.priority_code === 'CRITICAL' && n.status !== 'Completed').length;
  const awaitingActionCount = dbState.enms_notifications.filter(n => ['New', 'Unread', 'Escalated'].includes(n.status)).length;

  const handleCopySql = () => {
    navigator.clipboard.writeText(getFullEnmsMigrationScript());
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 font-sans" id="enms_ops_root">
      
      {/* Top Banner Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 border-b border-slate-800 bg-slate-950/60" id="enms_metrics_ribbon">
        <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-xs" id="widget_unread_notif">
          <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400">
            <Bell className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Unread Alerts</p>
            <h3 className="text-2xl font-bold font-mono text-blue-400">{totalUnread}</h3>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-xs" id="widget_escalated_notif">
          <div className="p-3 bg-amber-500/10 rounded-lg text-amber-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">SLA Escalations</p>
            <h3 className="text-2xl font-bold font-mono text-amber-400">{totalEscalated}</h3>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-xs" id="widget_critical_notif">
          <div className="p-3 bg-red-500/10 rounded-lg text-red-400">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Active Critical</p>
            <h3 className="text-2xl font-bold font-mono text-red-400">{criticalCount}</h3>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-xs" id="widget_action_notif">
          <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-400">
            <CheckSquare className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Awaiting Action</p>
            <h3 className="text-2xl font-bold font-mono text-emerald-400">{awaitingActionCount}</h3>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 px-4 bg-slate-950" id="enms_subnav">
        <div className="flex gap-1 overflow-x-auto py-2">
          {[
            { id: 'feed', label: 'Notification Center', icon: Bell },
            { id: 'escalations', label: 'Escalation Policy Rules', icon: AlertTriangle },
            { id: 'preferences', label: 'Quiet Hours & Subscriptions', icon: Sliders },
            { id: 'simulators', label: 'Incoming Event Generator', icon: Play },
            { id: 'analytics', label: 'Operations Analytics', icon: TrendingUp },
            { id: 'schema', label: 'PostgreSQL Migration & ERD', icon: Database }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveSubTab(t.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap ${
                activeSubTab === t.id
                  ? 'bg-slate-800 text-white shadow-inner border border-slate-700'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>
        <div className="text-[11px] text-slate-500 font-mono hidden md:block">
          SLA Live Status: <span className="text-emerald-400 font-bold">100% ONLINE</span>
        </div>
      </div>

      {/* Main Content Pane */}
      <div className="flex-1 overflow-hidden" id="enms_pane_wrapper">
        
        {/* TAB 1: NOTIFICATION CENTER */}
        {activeSubTab === 'feed' && (
          <div className="flex h-full divide-x divide-slate-800" id="enms_feed_split">
            
            {/* Left Hand: Filters & List */}
            <div className="w-full md:w-5/12 lg:w-4/12 flex flex-col h-full bg-slate-950" id="enms_left_column">
              
              {/* Filter controls */}
              <div className="p-3 border-b border-slate-800 space-y-2 bg-slate-900/40" id="enms_filter_controls">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search by ID, title, body..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-1.5 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-slate-700"
                  />
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-[10px]" id="filter_grid">
                  <div>
                    <label className="text-slate-500 block mb-1">Category</label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-slate-300"
                    >
                      <option value="ALL">All Categories</option>
                      <option value="SECURITY">Security</option>
                      <option value="FINANCE">Finance</option>
                      <option value="ESCROW">Escrow</option>
                      <option value="LOGISTICS">Logistics</option>
                      <option value="CRM">CRM</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-500 block mb-1">Priority</label>
                    <select
                      value={selectedPriority}
                      onChange={(e) => setSelectedPriority(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-slate-300"
                    >
                      <option value="ALL">All Priorities</option>
                      <option value="CRITICAL">Critical</option>
                      <option value="HIGH">High</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="LOW">Low</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-500 block mb-1">Status</label>
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-slate-300"
                    >
                      <option value="ALL">All Status</option>
                      <option value="New">New</option>
                      <option value="Unread">Unread</option>
                      <option value="Read">Read</option>
                      <option value="Escalated">Escalated</option>
                      <option value="Acknowledged">Acknowledged</option>
                      <option value="Dismissed">Dismissed</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* List of filtered notifications */}
              <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60" id="enms_feed_list">
                {filteredNotifications.length === 0 ? (
                  <div className="p-8 text-center text-slate-600 text-xs" id="empty_feed_notif">
                    <Bell className="h-8 w-8 mx-auto mb-2 text-slate-700" />
                    No notifications match your current selection filter.
                  </div>
                ) : (
                  filteredNotifications.map(n => {
                    const isSelected = n.id === selectedNotifId;
                    const isCrit = n.priority_code === 'CRITICAL';
                    const isHigh = n.priority_code === 'HIGH';

                    return (
                      <div
                        key={n.id}
                        onClick={() => setSelectedNotifId(n.id)}
                        className={`p-3.5 cursor-pointer text-left transition-colors relative ${
                          isSelected ? 'bg-slate-800/80 border-l-2 border-amber-500' : 'hover:bg-slate-900/50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">
                            {n.source_module} • {n.notification_number}
                          </span>
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full font-semibold ${
                            isCrit ? 'bg-red-950 text-red-400 border border-red-900' :
                            isHigh ? 'bg-amber-950 text-amber-400 border border-amber-900' :
                            'bg-slate-800 text-slate-400'
                          }`}>
                            {n.priority_code}
                          </span>
                        </div>
                        <h4 className="text-xs font-semibold text-slate-200 line-clamp-1 mb-1">{n.title}</h4>
                        <p className="text-[11px] text-slate-400 line-clamp-2">{n.message}</p>
                        
                        <div className="flex items-center justify-between mt-2.5 text-[9px] text-slate-500">
                          <span className="font-mono">{new Date(n.created_at).toLocaleTimeString()}</span>
                          <span className={`font-semibold capitalize ${
                            n.status === 'New' ? 'text-blue-400 font-bold' :
                            n.status === 'Escalated' ? 'text-amber-400 font-bold' :
                            n.status === 'Completed' || n.status === 'Acknowledged' ? 'text-emerald-400' :
                            'text-slate-400'
                          }`}>{n.status}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Hand: Deep Dive Workspace & Actions */}
            <div className="hidden md:flex flex-col flex-1 bg-slate-900" id="enms_details_panel">
              {selectedNotif ? (
                <div className="flex flex-col h-full divide-y divide-slate-800" id="notif_workspace">
                  
                  {/* Detailed Title Section */}
                  <div className="p-4 bg-slate-950/40" id="workspace_header">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="bg-slate-800 px-2 py-0.5 rounded text-[10px] font-mono text-slate-300">
                          {selectedNotif.notification_number}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Origin: <strong className="text-slate-200 font-mono">{selectedNotif.source_module}</strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-slate-400">Status:</span>
                        <span className="text-xs font-bold font-mono text-amber-400 uppercase bg-amber-950/40 px-2.5 py-0.5 rounded border border-amber-900">
                          {selectedNotif.status}
                        </span>
                      </div>
                    </div>
                    <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wide mb-1">{selectedNotif.title}</h2>
                    <p className="text-xs text-slate-400">
                      Dispatched on <span className="font-mono">{new Date(selectedNotif.created_at).toLocaleString()}</span>
                    </p>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex-1 overflow-y-auto space-y-4" id="workspace_body">
                    <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
                      <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Payload Message</div>
                      <p className="text-xs text-slate-200 leading-relaxed font-mono">{selectedNotif.message}</p>
                    </div>

                    {/* Meta Parameters Grid */}
                    <div className="grid grid-cols-2 gap-3" id="meta_params_grid">
                      <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/60">
                        <div className="text-[10px] text-slate-500 uppercase font-bold">Category Class</div>
                        <div className="text-xs font-semibold text-slate-300 mt-0.5">{selectedNotif.category_code}</div>
                      </div>
                      <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/60">
                        <div className="text-[10px] text-slate-500 uppercase font-bold">Priority Group</div>
                        <div className="text-xs font-semibold text-slate-300 mt-0.5">{selectedNotif.priority_code}</div>
                      </div>
                      <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/60">
                        <div className="text-[10px] text-slate-500 uppercase font-bold">Related Record Link ID</div>
                        <div className="text-xs font-mono text-blue-400 mt-0.5 truncate underline">
                          {selectedNotif.related_record_id || 'NULL_REFERENCE'}
                        </div>
                      </div>
                      <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/60">
                        <div className="text-[10px] text-slate-500 uppercase font-bold">Escalation Timer SLA</div>
                        <div className="text-xs font-semibold text-slate-300 mt-0.5">
                          {selectedNotif.due_date ? new Date(selectedNotif.due_date).toLocaleTimeString() : 'No SLA SLA Override'}
                        </div>
                      </div>
                    </div>

                    {/* Active Actionable Target Launchpad */}
                    <div className="bg-slate-950/30 border border-slate-800 p-4 rounded-xl" id="actionable_launchpad">
                      <div className="flex items-center gap-2 mb-2 text-amber-400">
                        <Share2 className="h-4 w-4" />
                        <h4 className="text-xs font-bold uppercase tracking-wider">Deep-Linked Action Workspace</h4>
                      </div>
                      <p className="text-xs text-slate-400 mb-3">
                        This alert was dispatched with a deep link token for the destination controller.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => alert(`Launching routing system back into origin: ${selectedNotif.source_module} workspace at Record ID: ${selectedNotif.related_record_id}`)}
                          className="bg-slate-800 hover:bg-slate-700 text-white text-xs px-3 py-1.5 rounded font-semibold transition"
                        >
                          View Source Record
                        </button>
                        <button
                          onClick={() => updateNotifStatus(selectedNotif.id, 'Completed', 'Admin verified and completed downstream mitigation.')}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3 py-1.5 rounded font-semibold transition"
                        >
                          Approve / Complete SLA
                        </button>
                      </div>
                    </div>

                    {/* Operational Status Log */}
                    <div className="space-y-2" id="historical_status_trail">
                      <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Historical System Auditing</h4>
                      <div className="space-y-1.5">
                        {dbState.enms_notification_status_history
                          .filter(h => h.notification_id === selectedNotif.id)
                          .map(h => (
                            <div key={h.id} className="text-xs bg-slate-950 p-2 rounded border border-slate-800/60 flex items-center justify-between">
                              <div>
                                <span className="text-amber-400 font-bold font-mono mr-2">[{h.status}]</span>
                                <span className="text-slate-300">{h.reason}</span>
                              </div>
                              <span className="text-[10px] text-slate-500 font-mono">
                                {new Date(h.changed_at).toLocaleTimeString()}
                              </span>
                            </div>
                          ))}
                        {dbState.enms_notification_status_history.filter(h => h.notification_id === selectedNotif.id).length === 0 && (
                          <div className="text-[11px] text-slate-600 italic">No previous lifecycle state transitions reported.</div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="p-4 bg-slate-950 flex flex-wrap gap-2 justify-between" id="workspace_actions">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleMarkAsRead(selectedNotif.id)}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 py-1.5 rounded font-semibold transition"
                      >
                        Mark as Read
                      </button>
                      <button
                        onClick={() => setShowAckModal(true)}
                        className="bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 border border-blue-800/50 text-xs px-3 py-1.5 rounded font-semibold transition"
                      >
                        Sign Acknowledgement
                      </button>
                      <button
                        onClick={() => setShowDismissModal(true)}
                        className="bg-red-600/20 text-red-400 hover:bg-red-600/30 border border-red-800/50 text-xs px-3 py-1.5 rounded font-semibold transition"
                      >
                        Dismiss Alert
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSnooze(selectedNotif.id)}
                        className="bg-slate-900 text-slate-400 hover:text-white border border-slate-800 text-xs px-3 py-1.5 rounded font-semibold transition flex items-center gap-1"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        Snooze
                      </button>
                      <button
                        onClick={() => handleEscalate(selectedNotif.id)}
                        className="bg-amber-600/20 text-amber-400 hover:bg-amber-600/30 border border-amber-800/50 text-xs px-3 py-1.5 rounded font-semibold transition flex items-center gap-1"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Force Escalation
                      </button>
                      <button
                        onClick={() => handleArchive(selectedNotif.id)}
                        className="bg-slate-800 text-slate-400 hover:text-white text-xs px-3 py-1.5 rounded font-semibold transition"
                      >
                        Archive
                      </button>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-600" id="no_active_selection_screen">
                  <Bell className="h-12 w-12 text-slate-800 mb-2" />
                  <p className="text-xs">Select a notification from the operations queue to initiate workflow mitigation.</p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 2: ESCALATION POLICY RULES */}
        {activeSubTab === 'escalations' && (
          <div className="p-6 overflow-y-auto h-full max-w-5xl mx-auto space-y-6" id="escalation_workspace">
            <div className="flex flex-col md:flex-row gap-6">
              
              {/* Form to add a new rule */}
              <div className="w-full md:w-5/12 bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4" id="new_rule_form_pane">
                <h3 className="text-xs uppercase tracking-wider font-bold text-slate-400 flex items-center gap-2">
                  <Plus className="h-4 w-4 text-emerald-400" />
                  Define SLA Escalation Path
                </h3>
                <form onSubmit={handleAddRule} className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1 font-medium">Policy Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Fraud Velocity Level 2 Supervisor escalation"
                      value={newRuleName}
                      onChange={(e) => setNewRuleName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1 font-medium">Category</label>
                      <select
                        value={newRuleCategory}
                        onChange={(e) => setNewRuleCategory(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-300"
                      >
                        <option value="SECURITY">Security</option>
                        <option value="FINANCE">Finance</option>
                        <option value="ESCROW">Escrow</option>
                        <option value="LOGISTICS">Logistics</option>
                        <option value="CRM">CRM</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1 font-medium">Priority Group</label>
                      <select
                        value={newRulePriority}
                        onChange={(e) => setNewRulePriority(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-300"
                      >
                        <option value="CRITICAL">Critical</option>
                        <option value="HIGH">High</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="LOW">Low</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1 font-medium">SLA Limit Threshold (Minutes)</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={newRuleThreshold}
                      onChange={(e) => setNewRuleThreshold(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-hidden font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs py-2 rounded transition"
                  >
                    Deploy Escalation Policy
                  </button>
                </form>
              </div>

              {/* Active Rules List */}
              <div className="flex-1 space-y-4" id="escalation_rules_list_pane">
                <h3 className="text-xs uppercase tracking-wider font-bold text-slate-400">
                  Active Escalation Policies
                </h3>
                <div className="space-y-3">
                  {dbState.enms_escalation_rules.map(rule => {
                    const matchedLevels = dbState.enms_escalation_levels.filter(l => l.rule_id === rule.id);

                    return (
                      <div key={rule.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="text-xs font-bold text-slate-200">{rule.rule_name}</h4>
                            <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-500 font-semibold font-mono">
                              <span>CATEGORY: {rule.category_code}</span>
                              <span>•</span>
                              <span>THRESHOLD: {rule.threshold_minutes} MIN</span>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => handleToggleRule(rule.id)}
                            className={`text-xs px-2.5 py-1 rounded font-bold uppercase ${
                              rule.is_enabled
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-900'
                                : 'bg-slate-900 text-slate-500 border border-slate-800'
                            }`}
                          >
                            {rule.is_enabled ? 'Active' : 'Muted'}
                          </button>
                        </div>

                        {/* Staggered Escalation levels */}
                        <div className="border-t border-slate-900/60 pt-2 space-y-2">
                          <div className="text-[10px] text-slate-500 font-bold uppercase">Automated Escalation Steps</div>
                          {matchedLevels.length === 0 ? (
                            <div className="text-[11px] text-slate-600 italic">No sub-department steps defined. Default routing to operational desk.</div>
                          ) : (
                            <div className="space-y-1.5">
                              {matchedLevels.map(level => (
                                <div key={level.id} className="text-xs flex items-center justify-between bg-slate-900 p-2 rounded border border-slate-800/40">
                                  <div>
                                    <span className="font-mono text-amber-400 font-bold mr-2">Step #{level.level_number}</span>
                                    <span className="text-slate-300">Target Dept: <strong className="text-slate-200">{level.target_department}</strong></span>
                                  </div>
                                  <span className="text-[10px] text-slate-500 italic">Required Action: {level.action_required}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 3: QUIET HOURS & PREFERENCES */}
        {activeSubTab === 'preferences' && (
          <div className="p-6 overflow-y-auto h-full max-w-5xl mx-auto space-y-6" id="preferences_workspace">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Quiet hours configuration */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4" id="quiet_hours_settings">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-blue-400">
                    <Moon className="h-5 w-5" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">Quiet Hours Settings</h3>
                  </div>
                  <span className="text-[10px] bg-blue-950 text-blue-400 px-2 py-0.5 rounded font-bold uppercase">
                    AUTO ACTIVE
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Configure the overnight period when standard notifications are cached and postponed.
                  <strong className="text-red-400 block mt-1">Note: Security and Financial Critical SLA events are IMMUNE and bypass quiet hours.</strong>
                </p>

                {dbState.enms_notification_quiet_hours.map(qh => (
                  <div key={qh.id} className="space-y-3 bg-slate-900/60 p-4 rounded-lg border border-slate-800/80">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-200">Enforce Night Blockouts</span>
                      <button
                        onClick={() => {
                          setDbState(prev => {
                            const updated = prev.enms_notification_quiet_hours.map(q => q.id === qh.id ? { ...q, is_enabled: !q.is_enabled } : q);
                            return { ...prev, enms_notification_quiet_hours: updated };
                          });
                        }}
                        className={`text-xs px-2.5 py-1 rounded font-bold uppercase ${
                          qh.is_enabled
                            ? 'bg-blue-500/10 text-blue-400 border border-blue-900'
                            : 'bg-slate-900 text-slate-500 border border-slate-800'
                        }`}
                      >
                        {qh.is_enabled ? 'ON' : 'OFF'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div>
                        <label className="text-[10px] text-slate-500 block mb-1 font-bold uppercase">Start Blockout</label>
                        <input
                          type="time"
                          value={qh.start_time}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDbState(prev => ({
                              ...prev,
                              enms_notification_quiet_hours: prev.enms_notification_quiet_hours.map(q => q.id === qh.id ? { ...q, start_time: val } : q)
                            }));
                          }}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 block mb-1 font-bold uppercase">Release Blockout</label>
                        <input
                          type="time"
                          value={qh.end_time}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDbState(prev => ({
                              ...prev,
                              enms_notification_quiet_hours: prev.enms_notification_quiet_hours.map(q => q.id === qh.id ? { ...q, end_time: val } : q)
                            }));
                          }}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 font-mono"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery preferences map */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4" id="delivery_channel_preferences">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Role & Channel Routing Map
                </h3>
                <p className="text-xs text-slate-400">
                  Configure target delivery pathways. System-critical items marked with override flag ignore opt-outs.
                </p>

                <div className="space-y-2.5">
                  {dbState.enms_notification_preferences.map(pref => (
                    <div key={pref.id} className="p-3 bg-slate-900/60 rounded-lg border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-200">{pref.category_code} Category</span>
                        {pref.is_critical_override && (
                          <span className="text-[9px] bg-red-950 text-red-400 border border-red-900 font-bold px-2 py-0.5 rounded">
                            MUTE LOCKED
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-center text-[10px]">
                        <button
                          onClick={() => handleTogglePreference(pref.id, 'allow_platform')}
                          className={`py-1 rounded border font-semibold ${
                            pref.allow_platform
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-900'
                              : 'bg-slate-950 text-slate-500 border-slate-800'
                          }`}
                        >
                          Platform
                        </button>
                        <button
                          onClick={() => handleTogglePreference(pref.id, 'allow_email')}
                          className={`py-1 rounded border font-semibold ${
                            pref.allow_email
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-900'
                              : 'bg-slate-950 text-slate-500 border-slate-800'
                          }`}
                        >
                          Email
                        </button>
                        <button
                          onClick={() => handleTogglePreference(pref.id, 'allow_sms')}
                          className={`py-1 rounded border font-semibold ${
                            pref.allow_sms
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-900'
                              : 'bg-slate-950 text-slate-500 border-slate-800'
                          }`}
                        >
                          SMS
                        </button>
                        <button
                          onClick={() => handleTogglePreference(pref.id, 'allow_push')}
                          className={`py-1 rounded border font-semibold ${
                            pref.allow_push
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-900'
                              : 'bg-slate-950 text-slate-500 border-slate-800'
                          }`}
                        >
                          Push
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 4: INCOMING EVENT GENERATOR (SIMULATORS) */}
        {activeSubTab === 'simulators' && (
          <div className="p-6 overflow-y-auto h-full max-w-4xl mx-auto space-y-6" id="simulators_workspace">
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 text-center space-y-4" id="sim_overview">
              <div className="p-3 bg-amber-500/15 rounded-full inline-block text-amber-400">
                <Play className="h-8 w-8" />
              </div>
              <h2 className="text-md font-bold uppercase text-slate-200">System Integration Simulator</h2>
              <p className="text-xs text-slate-400 max-w-xl mx-auto">
                Trigger events originating from dependent modules in the Safe Buy platform.
                Watch how ENMS catches these payloads, processes rules, generates unique notification sequence numbers, and populates immutable logs.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-left" id="trigger_options">
                
                {/* Option 1: Fraud Mismatch */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-3 hover:border-slate-700 transition">
                  <div className="flex items-center gap-2 text-red-400">
                    <Shield className="h-5 w-5" />
                    <h3 className="text-xs font-bold uppercase tracking-wider">Fraud & Security Module</h3>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Dispatches a speed velocity fraud warning. Triggers automated high-priority escalation workflows.
                  </p>
                  <button
                    onClick={() => triggerSimulatedEvent('velocity_fraud')}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-1.5 rounded transition"
                  >
                    Simulate Velocity Threat
                  </button>
                </div>

                {/* Option 2: Escrow Locked */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-3 hover:border-slate-700 transition">
                  <div className="flex items-center gap-2 text-blue-400">
                    <Clock className="h-5 w-5" />
                    <h3 className="text-xs font-bold uppercase tracking-wider">Escrow Ledger Module</h3>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Fires order security deposit notifications to the respective buyer & merchant profiles.
                  </p>
                  <button
                    onClick={() => triggerSimulatedEvent('escrow_lock')}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-1.5 rounded transition"
                  >
                    Simulate Escrow Lock
                  </button>
                </div>

                {/* Option 3: Settlement Failover */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-3 hover:border-slate-700 transition">
                  <div className="flex items-center gap-2 text-amber-400">
                    <AlertTriangle className="h-5 w-5" />
                    <h3 className="text-xs font-bold uppercase tracking-wider">Finance & Ledger</h3>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Generates a payout failover system warning indicating manual verification fallback routing.
                  </p>
                  <button
                    onClick={() => triggerSimulatedEvent('settlement_fail')}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-1.5 rounded transition"
                  >
                    Simulate Settlement Fail
                  </button>
                </div>

              </div>
            </div>

            {/* Simulated Event Logs */}
            <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3" id="audit_event_logs">
              <h3 className="text-xs uppercase font-bold text-slate-300 tracking-wider">
                Immutable Notification Audit Trail
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto divide-y divide-slate-900" id="audit_trail_scroller">
                {dbState.enms_audit_logs.map(log => (
                  <div key={log.id} className="pt-2.5 text-xs flex justify-between items-start">
                    <div>
                      <span className="text-[10px] bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded font-mono font-bold mr-2 text-slate-400">
                        {log.action_type}
                      </span>
                      <span className="text-slate-300">{log.details}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(log.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: OPERATIONS ANALYTICS */}
        {activeSubTab === 'analytics' && (
          <div className="p-6 overflow-y-auto h-full max-w-5xl mx-auto space-y-6" id="analytics_workspace">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="analytics_metrics_charts">
              
              {/* Department Response times */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4" id="dept_performance_panel">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-400" />
                  Department SLA Response Efficiency
                </h3>
                <div className="space-y-4">
                  {dbState.enms_notification_metrics.map(m => {
                    const readRate = Math.round((m.total_read / m.total_generated) * 100);
                    const ackRate = Math.round((m.total_acknowledged / m.total_generated) * 100);

                    return (
                      <div key={m.id} className="space-y-1 bg-slate-900/60 p-3 rounded-lg border border-slate-800/60">
                        <div className="flex justify-between items-center text-xs font-bold text-slate-200">
                          <span>{m.department_name} Department Desk</span>
                          <span className="font-mono text-blue-400">SLA: {m.avg_response_time_seconds}s avg</span>
                        </div>
                        
                        <div className="space-y-1.5 pt-2 text-[11px] text-slate-400">
                          <div>
                            <div className="flex justify-between mb-0.5">
                              <span>Read Confirmation Ratio</span>
                              <span>{readRate}%</span>
                            </div>
                            <div className="w-full bg-slate-950 rounded-full h-1.5">
                              <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${readRate}%` }}></div>
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between mb-0.5">
                              <span>Legal Acknowledgement Ratio</span>
                              <span>{ackRate}%</span>
                            </div>
                            <div className="w-full bg-slate-950 rounded-full h-1.5">
                              <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${ackRate}%` }}></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SLA volume ratios */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4 flex flex-col justify-between" id="sla_volume_ratios">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-2">
                    Volume Ratios by Priority Classification
                  </h3>
                  <p className="text-xs text-slate-400">
                    Visual telemetry breakdown of notifications dispatched in the past 30 days. Critical threats always require immediate dashboard response.
                  </p>
                </div>

                <div className="space-y-3 py-4" id="priority_bars">
                  {[
                    { priority: 'CRITICAL', color: 'bg-red-500', share: '12%' },
                    { priority: 'HIGH', color: 'bg-amber-500', share: '24%' },
                    { priority: 'MEDIUM', color: 'bg-blue-500', share: '48%' },
                    { priority: 'LOW', color: 'bg-slate-600', share: '16%' }
                  ].map(p => (
                    <div key={p.priority} className="space-y-1 text-xs">
                      <div className="flex justify-between font-mono text-slate-300">
                        <span>{p.priority}</span>
                        <span>{p.share}</span>
                      </div>
                      <div className="w-full bg-slate-900 rounded-full h-2">
                        <div className={`${p.color} h-2 rounded-full`} style={{ width: p.share }}></div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="text-[10px] text-slate-500 font-mono text-center">
                  Total Managed Notifications: <strong className="text-slate-300">18,441 dispatches</strong>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 6: POSTGRESQL MIGRATION & ERD */}
        {activeSubTab === 'schema' && (
          <div className="p-6 overflow-y-auto h-full space-y-6" id="schema_workspace">
            
            {/* Header with full download option */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800" id="schema_head">
              <div>
                <h3 className="text-xs font-bold uppercase text-slate-200 tracking-wider">
                  PostgreSQL Migration Scripts
                </h3>
                <p className="text-xs text-slate-400">
                  Execute these standard migration DDL statements in Supabase/PostgreSQL client to deploy Module 15.
                </p>
              </div>

              <button
                onClick={handleCopySql}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-4 py-2 rounded-lg font-bold transition"
              >
                {copiedSql ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                <span>{copiedSql ? 'Copied Migration SQL!' : 'Copy Full Script'}</span>
              </button>
            </div>

            {/* Split Viewer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="sql_split_view">
              
              {/* Left Selector: Sections List */}
              <div className="lg:col-span-4 space-y-2" id="sql_sections_list">
                <div className="text-[11px] font-bold uppercase text-slate-500 px-1 tracking-wider">DDL Chapters</div>
                {sqlSectionsEnms.map((sec, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveSqlSection(idx)}
                    className={`w-full text-left p-3 rounded-lg border text-xs transition ${
                      activeSqlSection === idx
                        ? 'bg-slate-800/80 border-amber-500 text-slate-100'
                        : 'bg-slate-950 border-slate-900 text-slate-400 hover:text-white hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="font-bold mb-0.5">{sec.title}</div>
                    <div className="text-[10px] line-clamp-1 opacity-80">{sec.description}</div>
                  </button>
                ))}
              </div>

              {/* Right Selector: Code Display */}
              <div className="lg:col-span-8 bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col h-120" id="sql_code_preview">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                  <div className="flex items-center gap-2 text-amber-400 font-mono text-[11px]">
                    <FileText className="h-4 w-4" />
                    <span>PREVIEWING CHAPTER #{activeSqlSection + 1}</span>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(sqlSectionsEnms[activeSqlSection].query);
                      alert('Chapter SQL Copied to clipboard!');
                    }}
                    className="text-slate-400 hover:text-white text-xs flex items-center gap-1.5"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Chapter</span>
                  </button>
                </div>

                <div className="flex-1 overflow-auto bg-slate-900 p-3 rounded border border-slate-850 font-mono text-xs text-amber-100" id="code_area">
                  <pre className="whitespace-pre">{sqlSectionsEnms[activeSqlSection].query}</pre>
                </div>
              </div>

            </div>

            {/* Data Dictionary Grid */}
            <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4" id="data_dict_table">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Module 15 Physical Column Map (Data Dictionary)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead>
                    <tr className="border-b border-slate-800 text-[10px] uppercase text-slate-500 font-bold tracking-wider">
                      <th className="pb-2">Table Physical Name</th>
                      <th className="pb-2">Column Name</th>
                      <th className="pb-2">Data Type</th>
                      <th className="pb-2">Primary Key</th>
                      <th className="pb-2">Foreign Key</th>
                      <th className="pb-2">Physical Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {dataDictionaryEnms.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/40">
                        <td className="py-2.5 font-mono text-slate-400 font-semibold">{row.tableName}</td>
                        <td className="py-2.5 font-mono font-bold text-amber-400">{row.columnName}</td>
                        <td className="py-2.5 font-mono text-slate-500 text-[11px]">{row.dataType}</td>
                        <td className="py-2.5">{row.isPk ? '✅ TRUE' : '—'}</td>
                        <td className="py-2.5">{row.isFk ? '🔗 TRUE' : '—'}</td>
                        <td className="py-2.5 text-slate-400 text-[11px]">{row.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* DISMISS REASON MODAL */}
      {showDismissModal && selectedNotif && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-sm w-full p-5 space-y-4 shadow-2xl">
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-200">Dismiss Operational Alert</h3>
              <p className="text-xs text-slate-500 mt-1">Specify human oversight reasons for clearing this record from the active queue.</p>
            </div>
            <textarea
              required
              rows={3}
              placeholder="e.g., False positive, checked activity on phone. Verified user credentials."
              value={dismissalReason}
              onChange={(e) => setDismissalReason(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-200 focus:outline-hidden focus:border-slate-700"
            />
            <div className="flex justify-end gap-2 text-xs font-bold">
              <button
                onClick={() => {
                  setShowDismissModal(false);
                  setDismissalReason('');
                }}
                className="bg-slate-800 hover:bg-slate-700 text-slate-400 px-3 py-1.5 rounded"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDismiss(selectedNotif.id)}
                disabled={!dismissalReason.trim()}
                className="bg-red-600 hover:bg-red-500 text-white px-4 py-1.5 rounded disabled:opacity-40"
              >
                Dismiss Alert
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACKNOWLEDGEMENT SIGNATURE MODAL */}
      {showAckModal && selectedNotif && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-sm w-full p-5 space-y-4 shadow-2xl">
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-200">Sign Operational Acknowledgement</h3>
              <p className="text-xs text-slate-500 mt-1">Legally bind your electronic signature to acknowledge receipt & responsibility of SLA.</p>
            </div>
            <div>
              <label className="text-[10px] text-slate-500 block mb-1 font-bold uppercase">Administrator Signature Code</label>
              <input
                type="text"
                required
                placeholder="e.g. ADM-ROOT-ANDREWS"
                value={signatureText}
                onChange={(e) => setSignatureText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 font-mono focus:outline-hidden"
              />
            </div>
            <div className="flex justify-end gap-2 text-xs font-bold">
              <button
                onClick={() => {
                  setShowAckModal(false);
                  setSignatureText('');
                }}
                className="bg-slate-800 hover:bg-slate-700 text-slate-400 px-3 py-1.5 rounded"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAcknowledge(selectedNotif.id)}
                disabled={!signatureText.trim()}
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded disabled:opacity-40"
              >
                Sign Acknowledgement
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
