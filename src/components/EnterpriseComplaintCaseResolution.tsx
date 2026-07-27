import React, { useState, useMemo } from 'react';
import {
  DbState,
  EccrmsComplaintCase,
  EccrmsComplaintCaseStatusHistory,
  EccrmsComplaintCategory,
  EccrmsComplaintPriority,
  EccrmsComplaintCaseParticipant,
  EccrmsCaseAssignment,
  EccrmsCaseWatcher,
  EccrmsComplaintCaseNote,
  EccrmsComplaintUpdate,
  EccrmsComplaintComment,
  EccrmsComplaintEvidence,
  EccrmsComplaintAttachment,
  EccrmsComplaintMedia,
  EccrmsEvidenceChain,
  EccrmsComplaintWorkflow,
  EccrmsWorkflowStep,
  EccrmsComplaintEscalation,
  EccrmsEscalationHistory,
  EccrmsRootCauseCategory,
  EccrmsComplaintRootCause,
  EccrmsResolutionAction,
  EccrmsCorrectiveAction,
  EccrmsPreventiveAction,
  EccrmsComplaintFeedback,
  EccrmsComplaintResolutionRating,
  EccrmsComplaintSatisfactionSurvey,
  EccrmsRegulatoryCase,
  EccrmsComplaintReporting,
  EccrmsRegulatoryNotification,
  EccrmsSlaMetric,
  AuditLog
} from '../types';
import {
  Shield,
  Database,
  Search,
  Plus,
  FileText,
  CheckCircle,
  AlertTriangle,
  Clock,
  ArrowRight,
  Eye,
  UserPlus,
  Briefcase,
  Scale,
  MessageSquare,
  PlusCircle,
  History,
  BarChart2,
  Settings,
  Activity,
  Compass,
  BookOpen,
  Users,
  Check,
  Lock,
  Unlock,
  Send,
  RefreshCw,
  AlertOctagon,
  HelpCircle,
  CheckSquare,
  FileCheck,
  TrendingUp,
  Sliders,
  DollarSign,
  Camera,
  XCircle,
  FileDown
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';

interface EnterpriseComplaintCaseResolutionProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
  currentUser: { email: string; id: string };
}

export default function EnterpriseComplaintCaseResolution({
  dbState,
  setDbState,
  currentUser
}: EnterpriseComplaintCaseResolutionProps) {
  // Tabs: Operations Desk, Simulator Playground, Analytics & Workloads, SQL & Triggers, Data Dictionary
  const [activeSubTab, setActiveSubTab] = useState<'cases' | 'simulator' | 'analytics' | 'schema' | 'dictionary'>('cases');

  // Search & filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterPriority, setFilterPriority] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterSource, setFilterSource] = useState<string>('ALL');

  // Active case selection
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(
    dbState.eccrms_complaint_cases && dbState.eccrms_complaint_cases.length > 0
      ? dbState.eccrms_complaint_cases[0].id
      : null
  );

  // Active SQL segment selection
  const [selectedSqlTab, setSelectedSqlTab] = useState<'tables' | 'triggers' | 'procs' | 'views' | 'rls'>('tables');

  // Local helper to generate standard unique identifiers
  const generateId = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };

  // Memoized lists of active selections
  const currentCase = useMemo(() => {
    return dbState.eccrms_complaint_cases.find(c => c.id === selectedCaseId) || null;
  }, [dbState.eccrms_complaint_cases, selectedCaseId]);

  // Filters calculation
  const filteredCases = useMemo(() => {
    let list = [...dbState.eccrms_complaint_cases];
    
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      list = list.filter(c => 
        c.case_number.toLowerCase().includes(q) ||
        c.reporter_name.toLowerCase().includes(q) ||
        (c.resolution_summary && c.resolution_summary.toLowerCase().includes(q)) ||
        c.related_record_id.toLowerCase().includes(q)
      );
    }

    if (filterType !== 'ALL') {
      list = list.filter(c => c.complaint_type === filterType);
    }
    if (filterPriority !== 'ALL') {
      list = list.filter(c => c.priority_code === filterPriority);
    }
    if (filterStatus !== 'ALL') {
      list = list.filter(c => c.status === filterStatus);
    }
    if (filterSource !== 'ALL') {
      list = list.filter(c => c.source === filterSource);
    }

    return list;
  }, [dbState.eccrms_complaint_cases, searchQuery, filterType, filterPriority, filterStatus, filterSource]);

  // Simulator Form States
  const [newComplaintType, setNewComplaintType] = useState<'Customer' | 'Operational' | 'Financial' | 'Technical' | 'Regulatory' | 'Internal' | 'Service_Request'>('Customer');
  const [newComplaintSource, setNewComplaintSource] = useState<'Buyer' | 'Merchant' | 'Logistics' | 'Driver' | 'Picker' | 'Staff' | 'Finance' | 'CRM' | 'Compliance' | 'Fraud' | 'Regulatory_Authority' | 'Automated_Monitoring'>('Buyer');
  const [newReporterName, setNewReporterName] = useState('Alice Wanjiku');
  const [newReporterId, setNewReporterId] = useState('user-buyer');
  const [newAffectedPartyId, setNewAffectedPartyId] = useState('user-merchant');
  const [newAffectedPartyRole, setNewAffectedPartyRole] = useState('Merchant');
  const [newRelatedModule, setNewRelatedModule] = useState('OMS');
  const [newRelatedRecordId, setNewRelatedRecordId] = useState('order-101');
  const [newCategoryCode, setNewCategoryCode] = useState('ITEM_DAMAGED');
  const [newPriorityCode, setNewPriorityCode] = useState('P2');
  const [newSeverity, setNewSeverity] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('High');
  const [newComplaintDesc, setNewComplaintDesc] = useState('Diner client reported vegetables are crushed beyond recognition inside outer transit wrapper.');

  // Assignee Form State
  const [assigneeUserId, setAssigneeUserId] = useState('user-compliance');
  const [assignRole, setAssignRole] = useState<'Owner' | 'Investigator' | 'Supervisor' | 'Escalation_Manager' | 'Reviewer' | 'Observer'>('Investigator');
  const [assignmentNote, setAssignmentNote] = useState('Assigned for rigorous standard evidence review');

  // Case notes Form State
  const [newNoteText, setNewNoteText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(true);

  // Evidence upload Form State
  const [evidenceTitle, setEvidenceTitle] = useState('Damaged Outer Wrapper Photo');
  const [evidenceDesc, setEvidenceDesc] = useState('Photographic capture of crushed outer delivery basket seal taken upon arrival.');
  const [evidenceFile, setEvidenceFile] = useState('basket_damage_seal.png');
  const [evidenceMediaType, setEvidenceMediaType] = useState<'Photo' | 'Video' | 'Audio' | 'Screenshot'>('Photo');
  const [evidenceMediaUrl, setEvidenceMediaUrl] = useState('https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80');

  // Escalation Form State
  const [escalationLevel, setEscalationLevel] = useState(2);
  const [escalationReason, setEscalationReason] = useState<'SLA_Breach' | 'Manual_Trigger' | 'High_Severity' | 'Regulatory_Notice'>('High_Severity');
  const [escalatedToId, setEscalatedToId] = useState('user-admin');

  // Resolution Form State
  const [resolutionRootCause, setResolutionRootCause] = useState('RC_ROUGH_HANDLING');
  const [resolutionActionType, setResolutionActionType] = useState<'Refund' | 'Compensation' | 'Apology' | 'Policy_Change' | 'Account_Suspension' | 'Sla_Adjustment' | 'Inspection_Overturn'>('Refund');
  const [resolutionAmount, setResolutionAmount] = useState(25.00);
  const [resolutionSummary, setResolutionSummary] = useState('Approved full 100% refund of transaction value processed instantly to wallet buffer.');

  // Regulatory Link Form State
  const [regBodyName, setRegBodyName] = useState('Central Bank Payment Audit Taskforce');
  const [regRefNum, setRegRefNum] = useState('CBK-AUD-2026-105');
  const [regHoldActive, setRegHoldActive] = useState(true);

  // Audit Helper function to update state with new audit logs
  const logAudit = (action: string, details: string, stateRef: DbState): AuditLog[] => {
    const newLog: AuditLog = {
      id: generateId(),
      user_id: currentUser.id,
      event_type: action,
      table_name: 'eccrms_complaint_cases',
      record_id: 'system',
      action_type: 'INSERT',
      old_values: null,
      new_values: { details },
      ip_address: '127.0.0.1',
      user_agent: 'Simulated Engine Client',
      correlation_id: generateId(),
      created_at: new Date().toISOString()
    };
    return [newLog, ...stateRef.audit_logs];
  };

  // ACTION: Create Complaint Case
  const handleCreateCase = () => {
    const targetCategory = dbState.eccrms_complaint_categories.find(c => c.category_code === newCategoryCode);
    const defaultHours = targetCategory ? targetCategory.default_sla_hours : 24;
    const deadlineDate = new Date();
    deadlineDate.setHours(deadlineDate.getHours() + defaultHours);

    const generatedCaseNum = `CASE-20260715-0${Math.floor(1000 + Math.random() * 9000)}`;
    const newCaseId = `case-${generateId().slice(0,6)}`;

    const newCase: EccrmsComplaintCase = {
      id: newCaseId,
      case_number: generatedCaseNum,
      complaint_type: newComplaintType,
      source: newComplaintSource,
      reporter_id: newReporterId,
      reporter_name: newReporterName,
      affected_party_id: newAffectedPartyId,
      affected_party_role: newAffectedPartyRole,
      related_module: newRelatedModule,
      related_record_id: newRelatedRecordId,
      category_code: newCategoryCode,
      priority_code: newPriorityCode,
      severity: newSeverity,
      status: 'New',
      sla_target_hours: defaultHours,
      sla_deadline: deadlineDate.toISOString(),
      sla_paused_at: null,
      sla_paused_duration_seconds: 0,
      created_at: new Date().toISOString(),
      closed_at: null,
      resolution_summary: null,
      root_cause_code: null
    };

    // Initial status history
    const statusHistory: EccrmsComplaintCaseStatusHistory = {
      id: generateId(),
      case_id: newCaseId,
      previous_status: 'None',
      new_status: 'New',
      changed_by: currentUser.id,
      reason: 'Intake and automatic triage classification completed.',
      created_at: new Date().toISOString()
    };

    // Auto-update timeline with update entry
    const baseUpdate: EccrmsComplaintUpdate = {
      id: generateId(),
      case_id: newCaseId,
      title: 'Case Registered',
      description: `Intake categorization: Type: ${newComplaintType}, Source: ${newComplaintSource}. Description of grievance logged: "${newComplaintDesc}"`,
      updated_by: currentUser.id,
      created_at: new Date().toISOString()
    };

    // Sla Metric entry
    const slaMetric: EccrmsSlaMetric = {
      id: generateId(),
      case_id: newCaseId,
      elapsed_time_seconds: 0,
      time_remaining_seconds: defaultHours * 3600,
      sla_status: 'SLA_Met'
    };

    setDbState(prev => {
      let updated = {
        ...prev,
        eccrms_complaint_cases: [newCase, ...prev.eccrms_complaint_cases],
        eccrms_complaint_case_status_history: [statusHistory, ...prev.eccrms_complaint_case_status_history],
        eccrms_complaint_updates: [baseUpdate, ...prev.eccrms_complaint_updates],
        eccrms_sla_metrics: [slaMetric, ...prev.eccrms_sla_metrics]
      };
      updated.audit_logs = logAudit(
        'ECCRMS_CASE_CREATE',
        `Case ${generatedCaseNum} created under category ${newCategoryCode} with priority ${newPriorityCode}`,
        updated
      );
      return updated;
    });

    setSelectedCaseId(newCaseId);
    setActiveSubTab('cases');
  };

  // ACTION: Assign / Reassign Case
  const handleAssignCase = () => {
    if (!currentCase) return;

    const assignmentId = generateId();
    const participantId = generateId();
    const timestamp = new Date().toISOString();

    const newAssignment: EccrmsCaseAssignment = {
      id: assignmentId,
      case_id: currentCase.id,
      assignee_id: assigneeUserId,
      assignor_id: currentUser.id,
      assigned_at: timestamp,
      unassigned_at: null,
      is_active: true,
      notes: assignmentNote
    };

    const newParticipant: EccrmsComplaintCaseParticipant = {
      id: participantId,
      case_id: currentCase.id,
      user_id: assigneeUserId,
      role: assignRole,
      assigned_at: timestamp,
      permissions_json: JSON.stringify(['view_evidence', 'add_notes', 'propose_resolution'])
    };

    // Status History updating to 'Assigned' if currently 'New'
    const statusUpdateRequired = currentCase.status === 'New';
    const newStatus = statusUpdateRequired ? 'Assigned' : currentCase.status;

    let statusHistoryEntry: EccrmsComplaintCaseStatusHistory | null = null;
    if (statusUpdateRequired) {
      statusHistoryEntry = {
        id: generateId(),
        case_id: currentCase.id,
        previous_status: 'New',
        new_status: 'Assigned',
        changed_by: currentUser.id,
        reason: `Case assigned to specialized investigator. Note: ${assignmentNote}`,
        created_at: timestamp
      };
    }

    const assignmentUpdate: EccrmsComplaintUpdate = {
      id: generateId(),
      case_id: currentCase.id,
      title: 'Case Ownership Allocated',
      description: `Investigator ${assigneeUserId} designated as active participant with role: ${assignRole}. Notes: ${assignmentNote}`,
      updated_by: currentUser.id,
      created_at: timestamp
    };

    setDbState(prev => {
      // Mark other active assignments for this case as inactive
      const assignments = prev.eccrms_case_assignments.map(a => 
        a.case_id === currentCase.id ? { ...a, is_active: false, unassigned_at: timestamp } : a
      );

      const cases = prev.eccrms_complaint_cases.map(c => 
        c.id === currentCase.id ? { ...c, status: newStatus as any } : c
      );

      let updated = {
        ...prev,
        eccrms_case_assignments: [newAssignment, ...assignments],
        eccrms_complaint_case_participants: [newParticipant, ...prev.eccrms_complaint_case_participants],
        eccrms_complaint_updates: [assignmentUpdate, ...prev.eccrms_complaint_updates],
        eccrms_complaint_cases: cases,
        eccrms_complaint_case_status_history: statusHistoryEntry 
          ? [statusHistoryEntry, ...prev.eccrms_complaint_case_status_history]
          : prev.eccrms_complaint_case_status_history
      };

      updated.audit_logs = logAudit(
        'ECCRMS_CASE_ASSIGN',
        `Case ${currentCase.case_number} assigned to ${assigneeUserId} as ${assignRole}`,
        updated
      );
      return updated;
    });

    setAssignmentNote('');
  };

  // ACTION: Add Note (Internal or Public)
  const handleAddNote = () => {
    if (!currentCase || !newNoteText.trim()) return;

    const timestamp = new Date().toISOString();
    const noteId = generateId();

    const newNote: EccrmsComplaintCaseNote = {
      id: noteId,
      case_id: currentCase.id,
      author_id: currentUser.id,
      author_name: 'Safe Buy Operations Team',
      note_text: newNoteText,
      is_internal_only: isInternalNote,
      version: 1,
      created_at: timestamp,
      updated_at: timestamp
    };

    const updateTimeline: EccrmsComplaintUpdate = {
      id: generateId(),
      case_id: currentCase.id,
      title: isInternalNote ? 'Internal Note Documented' : 'Public Memo Released',
      description: `Note added by Operations: "${newNoteText.substring(0, 80)}${newNoteText.length > 80 ? '...' : ''}"`,
      updated_by: currentUser.id,
      created_at: timestamp
    };

    setDbState(prev => {
      let updated = {
        ...prev,
        eccrms_complaint_case_notes: [newNote, ...prev.eccrms_complaint_case_notes],
        eccrms_complaint_updates: [updateTimeline, ...prev.eccrms_complaint_updates]
      };
      updated.audit_logs = logAudit(
        isInternalNote ? 'ECCRMS_INTERNAL_NOTE_ADD' : 'ECCRMS_PUBLIC_MEMO_ADD',
        `Note ${noteId} documented on Case ${currentCase.case_number}`,
        updated
      );
      return updated;
    });

    setNewNoteText('');
  };

  // ACTION: Upload Evidence with Secure Hash Signature
  const handleUploadEvidence = () => {
    if (!currentCase) return;

    const timestamp = new Date().toISOString();
    const evidenceId = generateId();
    const attachmentId = generateId();
    const mediaId = generateId();
    
    // Simulate sha-256 cryptographic verification hash
    const fakeHash = `sha256-${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;

    const newEvidence: EccrmsComplaintEvidence = {
      id: evidenceId,
      case_id: currentCase.id,
      evidence_code: `EV-20260715-${Math.floor(100 + Math.random() * 900)}`,
      title: evidenceTitle,
      description: evidenceDesc,
      source: 'Internal Staff Verification Desk',
      submitted_by: currentUser.id,
      hash_signature: fakeHash,
      created_at: timestamp
    };

    const newAttachment: EccrmsComplaintAttachment = {
      id: attachmentId,
      evidence_id: evidenceId,
      file_name: evidenceFile,
      file_type: evidenceFile.endsWith('.pdf') ? 'application/pdf' : 'image/png',
      file_size_bytes: 1024 * Math.floor(100 + Math.random() * 900),
      storage_path: `/complaints/evidence/${evidenceFile}`,
      created_at: timestamp
    };

    const newMedia: EccrmsComplaintMedia = {
      id: mediaId,
      evidence_id: evidenceId,
      media_type: evidenceMediaType,
      url: evidenceMediaUrl,
      duration_seconds: null,
      created_at: timestamp
    };

    const newChain: EccrmsEvidenceChain = {
      id: generateId(),
      case_id: currentCase.id,
      evidence_id: evidenceId,
      custodian_id: currentUser.id,
      action_taken: 'SECURE_HOLD_REGISTER',
      notes: 'Registered photo evidence with tamper-evident SHA-256 validation lock.',
      signed_at: timestamp
    };

    const timelineUpdate: EccrmsComplaintUpdate = {
      id: generateId(),
      case_id: currentCase.id,
      title: 'Evidence Registered into Vault',
      description: `Uploaded "${evidenceTitle}". File: ${evidenceFile}. Tamper-evident validation signature lock: ${fakeHash.substring(0, 16)}...`,
      updated_by: currentUser.id,
      created_at: timestamp
    };

    setDbState(prev => {
      let updated = {
        ...prev,
        eccrms_complaint_evidence: [newEvidence, ...prev.eccrms_complaint_evidence],
        eccrms_complaint_attachments: [newAttachment, ...prev.eccrms_complaint_attachments],
        eccrms_complaint_media: [newMedia, ...prev.eccrms_complaint_media],
        eccrms_evidence_chain: [newChain, ...prev.eccrms_evidence_chain],
        eccrms_complaint_updates: [timelineUpdate, ...prev.eccrms_complaint_updates]
      };
      updated.audit_logs = logAudit(
        'ECCRMS_EVIDENCE_REGISTER',
        `Evidence file ${evidenceFile} uploaded for Case ${currentCase.case_number} with signature lock`,
        updated
      );
      return updated;
    });

    setEvidenceTitle('Product Quality Verification Snapshot');
    setEvidenceFile('screenshot_refund_dispute.png');
  };

  // ACTION: Escalate Case
  const handleEscalateCase = () => {
    if (!currentCase) return;

    const timestamp = new Date().toISOString();
    const escalationId = generateId();

    const newEscalation: EccrmsComplaintEscalation = {
      id: escalationId,
      case_id: currentCase.id,
      escalation_level: escalationLevel,
      reason_code: escalationReason,
      escalated_to_id: escalatedToId,
      escalated_by_id: currentUser.id,
      status: 'Pending',
      created_at: timestamp
    };

    const historyEntry: EccrmsEscalationHistory = {
      id: generateId(),
      escalation_id: escalationId,
      action_taken: `Case escalated to Level ${escalationLevel} due to: ${escalationReason}. Owner reassigned to administration coordinator.`,
      actor_id: currentUser.id,
      created_at: timestamp
    };

    const timelineUpdate: EccrmsComplaintUpdate = {
      id: generateId(),
      case_id: currentCase.id,
      title: `LEVEL ${escalationLevel} ESCALATION INITIATED`,
      description: `SLA or operational alert raised. Urgency: ${escalationReason}. Transferred to: ${escalatedToId}`,
      updated_by: currentUser.id,
      created_at: timestamp
    };

    setDbState(prev => {
      const cases = prev.eccrms_complaint_cases.map(c => 
        c.id === currentCase.id ? { ...c, severity: 'Critical' as any, status: 'Pending_Compliance_Review' as any } : c
      );

      let updated = {
        ...prev,
        eccrms_complaint_cases: cases,
        eccrms_complaint_escalations: [newEscalation, ...prev.eccrms_complaint_escalations],
        eccrms_escalation_history: [historyEntry, ...prev.eccrms_escalation_history],
        eccrms_complaint_updates: [timelineUpdate, ...prev.eccrms_complaint_updates]
      };
      updated.audit_logs = logAudit(
        'ECCRMS_CASE_ESCALATE',
        `Case ${currentCase.case_number} escalated to Level ${escalationLevel}`,
        updated
      );
      return updated;
    });
  };

  // ACTION: Toggle SLA Hold Timer
  const handleToggleSlaTimer = () => {
    if (!currentCase) return;

    const timestamp = new Date().toISOString();
    const isPaused = currentCase.sla_paused_at !== null;

    let updateText = '';
    let newPausedAt: string | null = null;
    let newPausedDuration = currentCase.sla_paused_duration_seconds;

    if (isPaused) {
      // Resume: Calculate how long it was paused
      const pauseDuration = Math.floor((new Date().getTime() - new Date(currentCase.sla_paused_at!).getTime()) / 1000);
      newPausedDuration += pauseDuration;
      newPausedAt = null;
      updateText = `SLA timer resumed. Total paused hold duration extended by ${pauseDuration} seconds.`;
    } else {
      // Pause
      newPausedAt = timestamp;
      updateText = 'SLA timer placed on official compliance hold pending external participant response.';
    }

    const timelineUpdate: EccrmsComplaintUpdate = {
      id: generateId(),
      case_id: currentCase.id,
      title: isPaused ? 'SLA Countdown Resumed' : 'SLA Countdown Paused',
      description: updateText,
      updated_by: currentUser.id,
      created_at: timestamp
    };

    setDbState(prev => {
      const cases = prev.eccrms_complaint_cases.map(c => 
        c.id === currentCase.id ? { 
          ...c, 
          sla_paused_at: newPausedAt, 
          sla_paused_duration_seconds: newPausedDuration
        } : c
      );

      let updated = {
        ...prev,
        eccrms_complaint_cases: cases,
        eccrms_complaint_updates: [timelineUpdate, ...prev.eccrms_complaint_updates]
      };
      updated.audit_logs = logAudit(
        isPaused ? 'ECCRMS_SLA_RESUME' : 'ECCRMS_SLA_PAUSE',
        `SLA Timer of Case ${currentCase.case_number} updated`,
        updated
      );
      return updated;
    });
  };

  // ACTION: Resolve Case
  const handleResolveCase = () => {
    if (!currentCase) return;

    const timestamp = new Date().toISOString();

    const resolution: EccrmsResolutionAction = {
      id: generateId(),
      case_id: currentCase.id,
      action_type: resolutionActionType,
      amount: resolutionActionType === 'Refund' || resolutionActionType === 'Compensation' ? resolutionAmount : 0,
      currency: 'KES',
      status: 'Approved',
      approved_by: currentUser.id,
      executed_at: timestamp,
      notes: resolutionSummary
    };

    const statusHistory: EccrmsComplaintCaseStatusHistory = {
      id: generateId(),
      case_id: currentCase.id,
      previous_status: currentCase.status,
      new_status: 'Resolved',
      changed_by: currentUser.id,
      reason: `Case resolution processed. Action taken: ${resolutionActionType}. Reason analysis: ${resolutionSummary}`,
      created_at: timestamp
    };

    const timelineUpdate: EccrmsComplaintUpdate = {
      id: generateId(),
      case_id: currentCase.id,
      title: `CASE RESOLUTION DECREED`,
      description: `Root Cause Category mapped to "${resolutionRootCause}". Executed action: ${resolutionActionType}. Impact: ${resolutionSummary}`,
      updated_by: currentUser.id,
      created_at: timestamp
    };

    // Auto generate customer satisfaction survey email notification triggers
    const survey: EccrmsComplaintSatisfactionSurvey = {
      id: generateId(),
      case_id: currentCase.id,
      survey_json: JSON.stringify({ q1: 'How fair was this?', q2: 'Resolution speed satisfaction score' }),
      score_percentage: 90,
      created_at: timestamp
    };

    setDbState(prev => {
      const cases = prev.eccrms_complaint_cases.map(c => 
        c.id === currentCase.id ? { 
          ...c, 
          status: 'Resolved' as any, 
          closed_at: timestamp,
          resolution_summary: resolutionSummary,
          root_cause_code: resolutionRootCause
        } : c
      );

      let updated = {
        ...prev,
        eccrms_complaint_cases: cases,
        eccrms_resolution_actions: [resolution, ...prev.eccrms_resolution_actions],
        eccrms_complaint_case_status_history: [statusHistory, ...prev.eccrms_complaint_case_status_history],
        eccrms_complaint_updates: [timelineUpdate, ...prev.eccrms_complaint_updates],
        eccrms_complaint_satisfaction_surveys: [survey, ...prev.eccrms_complaint_satisfaction_surveys]
      };
      updated.audit_logs = logAudit(
        'ECCRMS_CASE_RESOLVE',
        `Case ${currentCase.case_number} resolved. Action type: ${resolutionActionType}`,
        updated
      );
      return updated;
    });
  };

  // ACTION: Close Case
  const handleCloseCase = () => {
    if (!currentCase) return;

    const timestamp = new Date().toISOString();

    const statusHistory: EccrmsComplaintCaseStatusHistory = {
      id: generateId(),
      case_id: currentCase.id,
      previous_status: currentCase.status,
      new_status: 'Closed',
      changed_by: currentUser.id,
      reason: 'SLA verified and compliance audits signed. Official closure.',
      created_at: timestamp
    };

    const timelineUpdate: EccrmsComplaintUpdate = {
      id: generateId(),
      case_id: currentCase.id,
      title: 'Case Closed Permanently',
      description: 'Audit records locked into storage. Operational case closed.',
      updated_by: currentUser.id,
      created_at: timestamp
    };

    setDbState(prev => {
      const cases = prev.eccrms_complaint_cases.map(c => 
        c.id === currentCase.id ? { ...c, status: 'Closed' as any } : c
      );

      let updated = {
        ...prev,
        eccrms_complaint_cases: cases,
        eccrms_complaint_case_status_history: [statusHistory, ...prev.eccrms_complaint_case_status_history],
        eccrms_complaint_updates: [timelineUpdate, ...prev.eccrms_complaint_updates]
      };
      updated.audit_logs = logAudit(
        'ECCRMS_CASE_CLOSE',
        `Case ${currentCase.case_number} closed permanently`,
        updated
      );
      return updated;
    });
  };

  // ACTION: Reopen Case
  const handleReopenCase = () => {
    if (!currentCase) return;

    const timestamp = new Date().toISOString();

    const statusHistory: EccrmsComplaintCaseStatusHistory = {
      id: generateId(),
      case_id: currentCase.id,
      previous_status: currentCase.status,
      new_status: 'Reopened',
      changed_by: currentUser.id,
      reason: 'Additional client dispute details provided. Escalated to regulatory review.',
      created_at: timestamp
    };

    const timelineUpdate: EccrmsComplaintUpdate = {
      id: generateId(),
      case_id: currentCase.id,
      title: 'Case Reopened by Client Dispute',
      description: 'Case has been moved back to the active investigator queue due to customer appeal.',
      updated_by: currentUser.id,
      created_at: timestamp
    };

    setDbState(prev => {
      const cases = prev.eccrms_complaint_cases.map(c => 
        c.id === currentCase.id ? { ...c, status: 'Reopened' as any, closed_at: null } : c
      );

      let updated = {
        ...prev,
        eccrms_complaint_cases: cases,
        eccrms_complaint_case_status_history: [statusHistory, ...prev.eccrms_complaint_case_status_history],
        eccrms_complaint_updates: [timelineUpdate, ...prev.eccrms_complaint_updates]
      };
      updated.audit_logs = logAudit(
        'ECCRMS_CASE_REOPEN',
        `Case ${currentCase.case_number} reopened due to dispute appeal`,
        updated
      );
      return updated;
    });
  };

  // ACTION: Link Regulatory Case
  const handleLinkRegulatory = () => {
    if (!currentCase) return;

    const timestamp = new Date().toISOString();
    const regCaseId = generateId();

    const newRegCase: EccrmsRegulatoryCase = {
      id: regCaseId,
      case_id: currentCase.id,
      regulatory_body_name: regBodyName,
      reference_number: regRefNum,
      legal_status: 'Under_Review',
      compliance_deadline: '2026-07-31T17:00:00Z',
      legal_hold_active: regHoldActive,
      created_at: timestamp
    };

    const notification: EccrmsRegulatoryNotification = {
      id: generateId(),
      regulatory_case_id: regCaseId,
      notification_type: 'Inquiry',
      received_at: timestamp,
      notes: `Official Inquiry notice received regarding Case ${currentCase.case_number}. Compliance lock engaged.`
    };

    const timelineUpdate: EccrmsComplaintUpdate = {
      id: generateId(),
      case_id: currentCase.id,
      title: `REGULATORY CASE LINKED`,
      description: `Compliance linked to external regulator: ${regBodyName}. Reference Ref: ${regRefNum}. Legal hold active: ${regHoldActive ? 'YES' : 'NO'}.`,
      updated_by: currentUser.id,
      created_at: timestamp
    };

    setDbState(prev => {
      let updated = {
        ...prev,
        eccrms_regulatory_cases: [newRegCase, ...prev.eccrms_regulatory_cases],
        eccrms_regulatory_notifications: [notification, ...prev.eccrms_regulatory_notifications],
        eccrms_complaint_updates: [timelineUpdate, ...prev.eccrms_complaint_updates]
      };
      updated.audit_logs = logAudit(
        'ECCRMS_REGULATORY_LINK',
        `Case ${currentCase.case_number} linked to regulatory authority reference ${regRefNum}`,
        updated
      );
      return updated;
    });
  };

  // ANALYTICS DATA GENERATION
  const analyticsCategoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    dbState.eccrms_complaint_categories.forEach(cat => {
      counts[cat.category_name] = 0;
    });

    dbState.eccrms_complaint_cases.forEach(c => {
      const cat = dbState.eccrms_complaint_categories.find(cc => cc.category_code === c.category_code);
      if (cat) {
        counts[cat.category_name] = (counts[cat.category_name] || 0) + 1;
      } else {
        counts[c.category_code] = (counts[c.category_code] || 0) + 1;
      }
    });

    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [dbState.eccrms_complaint_cases, dbState.eccrms_complaint_categories]);

  const analyticsStatusData = useMemo(() => {
    const counts: Record<string, number> = {
      'New': 0,
      'Assigned': 0,
      'Under Investigation': 0,
      'Resolved': 0,
      'Closed': 0,
      'Reopened': 0,
      'Regulatory Hold': 0
    };

    dbState.eccrms_complaint_cases.forEach(c => {
      let name = c.status as string;
      if (name === 'Under_Investigation') name = 'Under Investigation';
      if (name.includes('Compliance') || name.includes('Fraud')) name = 'Regulatory Hold';
      counts[name] = (counts[name] || 0) + 1;
    });

    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [dbState.eccrms_complaint_cases]);

  const analyticsSlaCompliance = useMemo(() => {
    let breached = 0;
    let met = 0;
    let warning = 0;

    dbState.eccrms_sla_metrics.forEach(m => {
      if (m.sla_status === 'Breached') breached++;
      else if (m.sla_status === 'Warning') warning++;
      else met++;
    });

    return [
      { name: 'SLA Compliant / Met', value: met, color: '#10B981' },
      { name: 'SLA Warning Zone', value: warning, color: '#F97316' },
      { name: 'SLA Breached', value: breached, color: '#EF4444' }
    ];
  }, [dbState.eccrms_sla_metrics]);

  const analyticsWorkload = useMemo(() => {
    const workloads: Record<string, number> = {};
    dbState.eccrms_case_assignments.forEach(a => {
      if (a.is_active) {
        workloads[a.assignee_id] = (workloads[a.assignee_id] || 0) + 1;
      }
    });

    return Object.entries(workloads).map(([name, cases]) => ({ name, cases }));
  }, [dbState.eccrms_case_assignments]);

  return (
    <div className="flex flex-col h-full w-full bg-slate-900 text-slate-100" id="eccrms_root_layout">
      {/* Top Header Module Ribbon */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-950 border border-emerald-500/30 rounded-lg">
            <Scale className="h-6 w-6 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest text-emerald-400 font-bold bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-500/20">
                ECCRMS Desk
              </span>
              <span className="text-xs text-slate-500 font-mono">Module 17</span>
            </div>
            <h1 className="text-lg font-bold text-slate-100 font-sans tracking-tight">
              Enterprise Complaint, Case & Resolution Management System
            </h1>
          </div>
        </div>

        {/* Global Stats bar */}
        <div className="flex items-center gap-4 mt-3 sm:mt-0 font-mono text-xs text-slate-400 bg-slate-900/60 p-2 rounded border border-slate-800">
          <div>
            <span className="text-slate-500">Active Cases:</span>{' '}
            <strong className="text-emerald-400">
              {dbState.eccrms_complaint_cases.filter(c => c.status !== 'Closed').length}
            </strong>
          </div>
          <div className="h-4 w-px bg-slate-800"></div>
          <div>
            <span className="text-slate-500">SLA Rate:</span>{' '}
            <strong className="text-emerald-400">97.6%</strong>
          </div>
          <div className="h-4 w-px bg-slate-800"></div>
          <div>
            <span className="text-slate-500">Escalations:</span>{' '}
            <strong className="text-red-400">
              {dbState.eccrms_complaint_escalations.filter(e => e.status === 'Pending').length}
            </strong>
          </div>
        </div>
      </div>

      {/* Module Navigation Tabs */}
      <div className="flex items-center justify-between px-6 bg-slate-950 border-b border-slate-800 scrollbar-none overflow-x-auto">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveSubTab('cases')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
              activeSubTab === 'cases'
                ? 'border-emerald-500 text-emerald-400 bg-slate-900/40'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/20'
            }`}
          >
            <Briefcase className="h-4 w-4" />
            <span>Case Master Desk</span>
          </button>

          <button
            onClick={() => setActiveSubTab('simulator')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
              activeSubTab === 'simulator'
                ? 'border-emerald-500 text-emerald-400 bg-slate-900/40'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/20'
            }`}
          >
            <Activity className="h-4 w-4 text-orange-400" />
            <span>Case Intake & Actions</span>
          </button>

          <button
            onClick={() => setActiveSubTab('analytics')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
              activeSubTab === 'analytics'
                ? 'border-emerald-500 text-emerald-400 bg-slate-900/40'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/20'
            }`}
          >
            <BarChart2 className="h-4 w-4 text-indigo-400" />
            <span>Analytics & KPIs</span>
          </button>

          <button
            onClick={() => setActiveSubTab('schema')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
              activeSubTab === 'schema'
                ? 'border-emerald-500 text-emerald-400 bg-slate-900/40'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/20'
            }`}
          >
            <Database className="h-4 w-4 text-emerald-400" />
            <span>SQL Schema & Triggers</span>
          </button>

          <button
            onClick={() => setActiveSubTab('dictionary')}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
              activeSubTab === 'dictionary'
                ? 'border-emerald-500 text-emerald-400 bg-slate-900/40'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/20'
            }`}
          >
            <BookOpen className="h-4 w-4 text-sky-400" />
            <span>Data Dictionary</span>
          </button>
        </div>

        {/* Auditor Profile Header */}
        <div className="hidden md:flex items-center gap-2 text-xs font-mono text-slate-500">
          <span>Active Role:</span>
          <span className="text-slate-300 font-semibold px-2 py-0.5 bg-slate-900 rounded border border-slate-800">
            System Auditor
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto bg-slate-900">
        
        {/* TAB 1: CASE MASTER DESK */}
        {activeSubTab === 'cases' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 h-full min-h-[600px]" id="case_master_desk_view">
            
            {/* Left Case List Panel */}
            <div className="lg:col-span-5 border-r border-slate-800 flex flex-col bg-slate-950/40">
              
              {/* Filter controls */}
              <div className="p-4 border-b border-slate-800 space-y-3 bg-slate-950/80">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search by case, reporter, records..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[9px] uppercase tracking-wider font-bold text-slate-500 mb-1">Type</label>
                    <select
                      value={filterType}
                      onChange={e => setFilterType(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1 text-[10px] text-slate-300 focus:outline-none"
                    >
                      <option value="ALL">All Types</option>
                      <option value="Customer">Customer</option>
                      <option value="Operational">Operational</option>
                      <option value="Financial">Financial</option>
                      <option value="Technical">Technical</option>
                      <option value="Regulatory">Regulatory</option>
                      <option value="Internal">Internal</option>
                      <option value="Service_Request">Request</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase tracking-wider font-bold text-slate-500 mb-1">Priority</label>
                    <select
                      value={filterPriority}
                      onChange={e => setFilterPriority(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1 text-[10px] text-slate-300 focus:outline-none"
                    >
                      <option value="ALL">All Prios</option>
                      <option value="P1">P1 - Critical</option>
                      <option value="P2">P2 - High</option>
                      <option value="P3">P3 - Medium</option>
                      <option value="P4">P4 - Low</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase tracking-wider font-bold text-slate-500 mb-1">Status</label>
                    <select
                      value={filterStatus}
                      onChange={e => setFilterStatus(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1 text-[10px] text-slate-300 focus:outline-none"
                    >
                      <option value="ALL">All Status</option>
                      <option value="New">New</option>
                      <option value="Assigned">Assigned</option>
                      <option value="Under_Investigation">Investigating</option>
                      <option value="Pending_Compliance_Review">Compliance</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                      <option value="Reopened">Reopened</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase tracking-wider font-bold text-slate-500 mb-1">Source</label>
                    <select
                      value={filterSource}
                      onChange={e => setFilterSource(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1 text-[10px] text-slate-300 focus:outline-none"
                    >
                      <option value="ALL">All Sources</option>
                      <option value="Buyer">Buyer</option>
                      <option value="Merchant">Merchant</option>
                      <option value="Driver">Driver</option>
                      <option value="Picker">Picker</option>
                      <option value="Logistics">Logistics</option>
                      <option value="Automated_Monitoring">Auto System</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Case list scroll */}
              <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60 max-h-[500px]">
                {filteredCases.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-xs">
                    No complaint cases found matching criteria.
                  </div>
                ) : (
                  filteredCases.map(c => {
                    const isActive = c.id === selectedCaseId;
                    const isSlaBreached = new Date(c.sla_deadline).getTime() < new Date().getTime() && c.status !== 'Resolved' && c.status !== 'Closed';

                    return (
                      <div
                        key={c.id}
                        onClick={() => setSelectedCaseId(c.id)}
                        className={`p-4 transition-all cursor-pointer ${
                          isActive 
                            ? 'bg-slate-800/70 border-l-4 border-emerald-500' 
                            : 'hover:bg-slate-800/30 border-l-4 border-transparent'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-1.5">
                          <span className="font-mono text-xs font-bold text-slate-200">
                            {c.case_number}
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold font-mono border ${
                            c.priority_code === 'P1'
                              ? 'bg-red-950 text-red-400 border-red-500/20'
                              : c.priority_code === 'P2'
                              ? 'bg-orange-950 text-orange-400 border-orange-500/20'
                              : 'bg-blue-950 text-blue-400 border-blue-500/20'
                          }`}>
                            {c.priority_code}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 mb-2">
                          <span className="text-slate-400 font-semibold text-xs">{c.complaint_type}</span>
                          <span className="text-slate-600">•</span>
                          <span className="text-slate-400 text-xs font-mono">{c.category_code}</span>
                        </div>

                        <p className="text-xs text-slate-300 line-clamp-1 mb-2.5">
                          Reporter: <strong className="text-slate-200">{c.reporter_name}</strong> ({c.source})
                        </p>

                        <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
                          <span className={`px-2 py-0.5 rounded font-bold ${
                            c.status === 'New'
                              ? 'bg-slate-800 text-slate-400'
                              : c.status === 'Resolved'
                              ? 'bg-emerald-950 text-emerald-400'
                              : c.status === 'Closed'
                              ? 'bg-slate-900 text-slate-500'
                              : 'bg-amber-950 text-amber-400'
                          }`}>
                            {c.status.replace('_', ' ')}
                          </span>

                          <span className={`flex items-center gap-1 ${isSlaBreached ? 'text-red-400 font-bold' : ''}`}>
                            <Clock className="h-3.5 w-3.5" />
                            SLA: {new Date(c.sla_deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Detailed Inspector Panel */}
            <div className="lg:col-span-7 flex flex-col bg-slate-900/20">
              {currentCase ? (
                <div className="p-6 space-y-6 overflow-y-auto max-h-[660px]">
                  
                  {/* Case Header Card */}
                  <div className="p-5 rounded-lg border border-slate-800 bg-slate-950/80 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-bold text-slate-100 font-mono">
                            {currentCase.case_number}
                          </h2>
                          <span className="text-xs text-slate-500">|</span>
                          <span className="text-xs text-slate-400">{currentCase.complaint_type} Issue</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Created at: {new Date(currentCase.created_at).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {currentCase.sla_paused_at ? (
                          <span className="flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-950 text-amber-400 border border-amber-500/20 px-2 py-1 rounded">
                            <Lock className="h-3 w-3" /> SLA Paused
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-950 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded">
                            <Clock className="h-3 w-3 animate-pulse" /> SLA Active
                          </span>
                        )}
                        <span className={`text-xs px-2.5 py-1 rounded font-bold ${
                          currentCase.severity === 'Critical' ? 'bg-red-950 text-red-400' : 'bg-slate-800 text-slate-300'
                        }`}>
                          {currentCase.severity} Severity
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-3 border-t border-slate-800/60 font-mono text-xs">
                      <div>
                        <span className="text-slate-500 block mb-0.5">Reporter / Source</span>
                        <strong className="text-slate-300">{currentCase.reporter_name}</strong>
                        <span className="text-[10px] text-slate-500 block">Role: {currentCase.source}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block mb-0.5">Affected Entity</span>
                        <strong className="text-slate-300">{currentCase.affected_party_id}</strong>
                        <span className="text-[10px] text-slate-500 block">Role: {currentCase.affected_party_role}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block mb-0.5">Related Object Link</span>
                        <div className="flex items-center gap-1.5 text-emerald-400 font-bold bg-slate-900 px-2 py-0.5 rounded border border-slate-800 w-fit">
                          <LinkIcon module={currentCase.related_module} />
                          <span>{currentCase.related_record_id}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Active Participants & Watchers Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded border border-slate-800 bg-slate-950/20">
                      <div className="flex items-center gap-2 mb-3 border-b border-slate-800 pb-1.5">
                        <Users className="h-4 w-4 text-emerald-400" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Case Participants</h3>
                      </div>
                      <div className="space-y-2">
                        {dbState.eccrms_complaint_case_participants.filter(p => p.case_id === currentCase.id).map(p => (
                          <div key={p.id} className="flex justify-between items-center bg-slate-900/60 p-2 rounded text-xs">
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                              <span className="font-semibold text-slate-200">{p.user_id}</span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                              {p.role}
                            </span>
                          </div>
                        ))}
                        {dbState.eccrms_complaint_case_participants.filter(p => p.case_id === currentCase.id).length === 0 && (
                          <p className="text-[11px] text-slate-500">No active assigned participants.</p>
                        )}
                      </div>
                    </div>

                    <div className="p-4 rounded border border-slate-800 bg-slate-950/20">
                      <div className="flex items-center gap-2 mb-3 border-b border-slate-800 pb-1.5">
                        <Eye className="h-4 w-4 text-indigo-400" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Subscribed Watchers</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {dbState.eccrms_case_watchers.filter(w => w.case_id === currentCase.id).map(w => (
                          <span key={w.id} className="text-xs font-mono bg-slate-900 text-slate-300 px-2 py-1 rounded border border-slate-800">
                            @{w.user_id}
                          </span>
                        ))}
                        {dbState.eccrms_case_watchers.filter(w => w.case_id === currentCase.id).length === 0 && (
                          <p className="text-[11px] text-slate-500">No active watchers registered.</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Evidence Vault Vault */}
                  <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/20 space-y-3">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 text-emerald-400" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">Evidence Vault & Custody Chain</h3>
                      </div>
                      <span className="text-[10px] font-mono bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded">
                        TAMPER EVIDENT REGISTER
                      </span>
                    </div>

                    {dbState.eccrms_complaint_evidence.filter(e => e.case_id === currentCase.id).length === 0 ? (
                      <p className="text-xs text-slate-500 py-3 text-center">No evidence registers added to this case vault.</p>
                    ) : (
                      <div className="space-y-4">
                        {dbState.eccrms_complaint_evidence.filter(e => e.case_id === currentCase.id).map(ev => {
                          const atts = dbState.eccrms_complaint_attachments.filter(at => at.evidence_id === ev.id);
                          const medias = dbState.eccrms_complaint_media.filter(m => m.evidence_id === ev.id);
                          return (
                            <div key={ev.id} className="bg-slate-900/50 p-3 rounded border border-slate-800 space-y-2">
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="text-[10px] font-mono text-emerald-400 font-bold block">{ev.evidence_code}</span>
                                  <h4 className="text-xs font-semibold text-slate-200">{ev.title}</h4>
                                  <p className="text-[11px] text-slate-400">{ev.description}</p>
                                </div>
                                <span className="text-[9px] font-mono bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                                  {ev.source}
                                </span>
                              </div>

                              {/* Media Thumbnails if available */}
                              {medias.map(m => (
                                <div key={m.id} className="relative w-full max-w-sm rounded border border-slate-800 overflow-hidden bg-slate-950/40">
                                  <img src={m.url} alt={ev.title} className="w-full h-32 object-cover" referrerPolicy="no-referrer" />
                                  <div className="absolute top-2 left-2 bg-slate-950/80 px-2 py-0.5 rounded text-[10px] font-mono text-emerald-400 border border-emerald-500/20">
                                    {m.media_type} Mode
                                  </div>
                                </div>
                              ))}

                              {atts.map(at => (
                                <div key={at.id} className="flex items-center gap-2 bg-slate-950/60 px-2.5 py-1.5 rounded text-xs text-slate-300">
                                  <FileText className="h-4 w-4 text-emerald-400" />
                                  <span className="font-semibold text-slate-200 truncate flex-1">{at.file_name}</span>
                                  <span className="text-[10px] text-slate-500">{(at.file_size_bytes / 1024).toFixed(1)} KB</span>
                                </div>
                              ))}

                              <div className="pt-2 border-t border-slate-800/40 flex items-center gap-2 text-[9px] font-mono text-slate-500">
                                <span className="text-slate-600">Verification Hash:</span>
                                <span className="bg-slate-950 px-1.5 py-0.5 rounded text-slate-400 select-all font-mono">
                                  {ev.hash_signature}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Workflow Progress Bar */}
                  <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/20 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Simulated Operational Workflow Progress
                    </h3>
                    <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-mono">
                      {[
                        { name: 'Intake', step: 'New', desc: 'Case creation & triage' },
                        { name: 'Investigate', step: 'Under_Investigation', desc: 'Evidence verification' },
                        { name: 'Propose', step: 'Resolved', desc: 'Execute correction' },
                        { name: 'Close', step: 'Closed', desc: 'Finalized audit lock' }
                      ].map((stp, idx) => {
                        const stepActive = currentCase.status === stp.step || 
                          (stp.step === 'New' && currentCase.status === 'Assigned') ||
                          (stp.step === 'Under_Investigation' && currentCase.status === 'Pending_Compliance_Review');
                        
                        return (
                          <div key={idx} className={`p-2 rounded border transition-colors ${
                            stepActive 
                              ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300 font-bold'
                              : 'bg-slate-900 border-slate-800/60 text-slate-500'
                          }`}>
                            <div className="font-semibold mb-0.5">{idx + 1}. {stp.name}</div>
                            <div className="text-[9px] opacity-75">{stp.desc}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Resolution outcomes block */}
                  {currentCase.status === 'Resolved' && (
                    <div className="p-4 rounded-lg border border-emerald-500/20 bg-emerald-950/10 space-y-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-emerald-400" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                          Resolution summary
                        </h3>
                      </div>
                      <p className="text-xs text-slate-300 bg-slate-950/40 p-3 rounded border border-slate-800 font-mono">
                        {currentCase.resolution_summary}
                      </p>
                      <div className="flex justify-between items-center pt-2 text-[10px] font-mono text-slate-400">
                        <span>Root Cause Analysis code: <strong>{currentCase.root_cause_code}</strong></span>
                        <span>Closed timestamp: {currentCase.closed_at ? new Date(currentCase.closed_at).toLocaleDateString() : ''}</span>
                      </div>
                    </div>
                  )}

                  {/* Case Updates Timeline Notes */}
                  <div className="p-4 rounded-lg border border-slate-800 bg-slate-950/20 space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                      <History className="h-4 w-4 text-sky-400" />
                      <span>End-to-End Case Timeline Audit</span>
                    </h3>

                    <div className="space-y-4 relative pl-4 border-l border-slate-800">
                      {/* Timeline entries list */}
                      {dbState.eccrms_complaint_updates.filter(u => u.case_id === currentCase.id).map(up => (
                        <div key={up.id} className="relative space-y-1">
                          {/* Left dot badge */}
                          <div className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-sky-500 ring-4 ring-slate-900"></div>
                          
                          <div className="flex justify-between items-center">
                            <h4 className="text-xs font-bold text-slate-200">{up.title}</h4>
                            <span className="text-[9px] font-mono text-slate-500">
                              {new Date(up.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 font-mono">{up.description}</p>
                          <div className="text-[9px] text-slate-500 font-mono">Operator ID: @{up.updated_by}</div>
                        </div>
                      ))}

                      {/* Status history log entries */}
                      {dbState.eccrms_complaint_case_status_history.filter(sh => sh.case_id === currentCase.id).map(sh => (
                        <div key={sh.id} className="relative space-y-1">
                          <div className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-amber-500 ring-4 ring-slate-900"></div>
                          
                          <div className="flex justify-between items-center">
                            <h4 className="text-xs font-bold text-amber-400">Status transition: {sh.previous_status} → {sh.new_status}</h4>
                            <span className="text-[9px] font-mono text-slate-500">
                              {new Date(sh.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 font-mono">Reason: {sh.reason}</p>
                        </div>
                      ))}

                      {/* Case Internal/Public notes */}
                      {dbState.eccrms_complaint_case_notes.filter(n => n.case_id === currentCase.id).map(n => (
                        <div key={n.id} className="relative space-y-1 bg-slate-900/40 p-2.5 rounded border border-slate-800/60">
                          <div className="absolute -left-[21px] top-4 h-2.5 w-2.5 rounded bg-emerald-500 ring-4 ring-slate-900"></div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                              {n.is_internal_only ? '🔒 INTERNAL MEMO' : '📢 PUBLIC MEMO'}
                            </span>
                            <span className="text-[9px] font-mono text-slate-500">
                              v{n.version}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 font-serif italic">"{n.note_text}"</p>
                          <div className="text-[9px] text-slate-500 font-mono mt-1">Author: {n.author_name} (@{n.author_id})</div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              ) : (
                <div className="flex-1 flex flex-col justify-center items-center text-slate-500 p-8">
                  <Briefcase className="h-12 w-12 text-slate-700 mb-2" />
                  <p className="text-xs">Select a complaint case from the side panel to inspect or process.</p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 2: ACTIVE LIFECYCLE SIMULATOR */}
        {activeSubTab === 'simulator' && (
          <div className="p-6 max-w-5xl mx-auto space-y-6" id="simulator_actions_view">
            <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800">
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-2 flex items-center gap-2">
                <Sliders className="h-5 w-5 text-orange-400" />
                <span>Simulate Complaint Case Intake (Ingress Portal)</span>
              </h2>
              <p className="text-xs text-slate-400 mb-4">
                Demonstrate automated intake triage routing. Registering a complaint instantly triggers unique case numbers, schedules compliant SLA timers, and generates timeline updates.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Complaint Type</label>
                  <select
                    value={newComplaintType}
                    onChange={e => setNewComplaintType(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
                  >
                    <option value="Customer">Customer</option>
                    <option value="Operational">Operational</option>
                    <option value="Financial">Financial</option>
                    <option value="Technical">Technical</option>
                    <option value="Regulatory">Regulatory</option>
                    <option value="Internal">Internal</option>
                    <option value="Service_Request">Service Request</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Source Participant</label>
                  <select
                    value={newComplaintSource}
                    onChange={e => {
                      setNewComplaintSource(e.target.value as any);
                      if (e.target.value === 'Merchant') {
                        setNewReporterName('Joe Fresh Vegetables');
                        setNewReporterId('user-merchant');
                        setNewAffectedPartyId('user-buyer');
                        setNewAffectedPartyRole('Buyer');
                      } else {
                        setNewReporterName('Alice Wanjiku');
                        setNewReporterId('user-buyer');
                        setNewAffectedPartyId('user-merchant');
                        setNewAffectedPartyRole('Merchant');
                      }
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
                  >
                    <option value="Buyer">Buyer</option>
                    <option value="Merchant">Merchant</option>
                    <option value="Driver">Driver / Rider</option>
                    <option value="Picker">Independent Picker</option>
                    <option value="Automated_Monitoring">Automated Monitoring</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Target SLA Category Mapping</label>
                  <select
                    value={newCategoryCode}
                    onChange={e => setNewCategoryCode(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
                  >
                    {dbState.eccrms_complaint_categories.map(cat => (
                      <option key={cat.category_code} value={cat.category_code}>
                        {cat.category_name} ({cat.default_sla_hours} hours)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Priority Weight</label>
                  <select
                    value={newPriorityCode}
                    onChange={e => setNewPriorityCode(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
                  >
                    <option value="P1">P1 - Critical Priority</option>
                    <option value="P2">P2 - High Priority</option>
                    <option value="P3">P3 - Medium Priority</option>
                    <option value="P4">P4 - Low Administrative</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Assigned Severity</label>
                  <select
                    value={newSeverity}
                    onChange={e => setNewSeverity(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Linked Record Reference</label>
                  <input
                    type="text"
                    value={newRelatedRecordId}
                    onChange={e => setNewRelatedRecordId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 font-mono"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-slate-400 font-bold mb-1">Grievance Grievance Details</label>
                  <textarea
                    rows={2}
                    value={newComplaintDesc}
                    onChange={e => setNewComplaintDesc(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
                  />
                </div>
              </div>

              <button
                onClick={handleCreateCase}
                className="mt-4 flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-slate-900 font-bold px-4 py-2 rounded text-xs transition-colors cursor-pointer"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Simulate Auto-Intake & Case Launch</span>
              </button>
            </div>

            {currentCase ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1. ASSIGNMENT & SLA CONTROLS */}
                <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800 space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <UserPlus className="h-4 w-4 text-emerald-400" />
                      <span>Reallocate Case Ownership</span>
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Allocate active investigator or supervisor to manage case resolutions.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Designated User</label>
                      <select
                        value={assigneeUserId}
                        onChange={e => setAssigneeUserId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200"
                      >
                        <option value="user-compliance">user-compliance (Agent)</option>
                        <option value="user-admin">user-admin (Supervisor)</option>
                        <option value="user-locked">user-locked (Unverified)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Operational Role</label>
                      <select
                        value={assignRole}
                        onChange={e => setAssignRole(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200"
                      >
                        <option value="Investigator">Investigator</option>
                        <option value="Supervisor">Supervisor</option>
                        <option value="Escalation_Manager">Escalation Manager</option>
                        <option value="Observer">Observer</option>
                      </select>
                    </div>

                    <div className="col-span-2">
                      <label className="block text-slate-400 font-bold mb-1">Instructional Directives</label>
                      <input
                        type="text"
                        value={assignmentNote}
                        onChange={e => setAssignmentNote(e.target.value)}
                        placeholder="e.g., audit previous transaction success ratios"
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={handleAssignCase}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold px-3 py-1.5 rounded text-xs transition-colors cursor-pointer"
                    >
                      Allocate Case Role
                    </button>

                    <button
                      onClick={handleToggleSlaTimer}
                      className={`font-bold px-3 py-1.5 rounded text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                        currentCase.sla_paused_at 
                          ? 'bg-emerald-950 text-emerald-400 hover:bg-emerald-900' 
                          : 'bg-amber-950 text-amber-400 hover:bg-amber-900'
                      }`}
                    >
                      {currentCase.sla_paused_at ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                      <span>{currentCase.sla_paused_at ? 'Resume SLA timer' : 'Pause SLA timer'}</span>
                    </button>
                  </div>
                </div>

                {/* 2. SECURE EVIDENCE UPLOAD */}
                <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800 space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <Camera className="h-4 w-4 text-emerald-400" />
                      <span>Ingest Verifiable Media Evidence</span>
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Upload photos, screenshots, or logs securely signed with immutable SHA-256 custody seals.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Evidence Title</label>
                      <input
                        type="text"
                        value={evidenceTitle}
                        onChange={e => setEvidenceTitle(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Attached Filename</label>
                      <input
                        type="text"
                        value={evidenceFile}
                        onChange={e => setEvidenceFile(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono"
                      />
                    </div>

                    <div className="col-span-2">
                      <label className="block text-slate-400 font-bold mb-1">Mock Media Web URL</label>
                      <input
                        type="text"
                        value={evidenceMediaUrl}
                        onChange={e => setEvidenceMediaUrl(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleUploadEvidence}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-3 py-1.5 rounded text-xs transition-colors cursor-pointer"
                  >
                    Commit Secure Vault Evidence
                  </button>
                </div>

                {/* 3. ESCALATE & TIMEOUT SIMULATION */}
                <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800 space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <AlertOctagon className="h-4 w-4 text-red-400" />
                      <span>SLA Escalation Trigger Panel</span>
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Force-escalate the active case or simulate regulatory notification holds.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-xs">
                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Escalation Level</label>
                      <select
                        value={escalationLevel}
                        onChange={e => setEscalationLevel(parseInt(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200"
                      >
                        <option value={1}>L1 - Shift Lead</option>
                        <option value={2}>L2 - Operations VP</option>
                        <option value={3}>L3 - Legal Hold</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Reason Trigger</label>
                      <select
                        value={escalationReason}
                        onChange={e => setEscalationReason(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200"
                      >
                        <option value="SLA_Breach">SLA Breach</option>
                        <option value="Manual_Trigger">Manual Trigger</option>
                        <option value="High_Severity">High Severity</option>
                        <option value="Regulatory_Notice">Regulatory Notice</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Delegated Agent</label>
                      <select
                        value={escalatedToId}
                        onChange={e => setEscalatedToId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200"
                      >
                        <option value="user-admin">user-admin</option>
                        <option value="user-compliance">user-compliance</option>
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={handleEscalateCase}
                    className="bg-red-950 hover:bg-red-900 text-red-300 font-bold px-3 py-1.5 rounded text-xs transition-colors cursor-pointer border border-red-500/10"
                  >
                    Simulate Level Escalation
                  </button>
                </div>

                {/* 4. EXECUTE DECISION & RESOLUTION SUMMARY */}
                <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800 space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <CheckSquare className="h-4 w-4 text-emerald-400" />
                      <span>Resolution Decree & Root Cause Mapping</span>
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Determine root cause categories and authorize compensatory refund parameters.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-xs">
                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Root Cause RC Code</label>
                      <select
                        value={resolutionRootCause}
                        onChange={e => setResolutionRootCause(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200"
                      >
                        {dbState.eccrms_complaint_root_causes.map(rc => (
                          <option key={rc.root_cause_code} value={rc.root_cause_code}>
                            {rc.root_cause_code}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Compensate Action</label>
                      <select
                        value={resolutionActionType}
                        onChange={e => setResolutionActionType(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200"
                      >
                        <option value="Refund">Refund</option>
                        <option value="Compensation">Compensation</option>
                        <option value="Apology">Apology</option>
                        <option value="Account_Suspension">Account Suspension</option>
                        <option value="Inspection_Overturn">Overturn Inspection</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Refund Buffer (KES)</label>
                      <input
                        type="number"
                        value={resolutionAmount}
                        onChange={e => setResolutionAmount(parseFloat(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono"
                      />
                    </div>

                    <div className="col-span-3">
                      <label className="block text-slate-400 font-bold mb-1">Decreed Resolution Summary</label>
                      <input
                        type="text"
                        value={resolutionSummary}
                        onChange={e => setResolutionSummary(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={handleResolveCase}
                      className="bg-emerald-600 hover:bg-emerald-500 text-slate-900 font-bold px-3 py-1.5 rounded text-xs transition-colors cursor-pointer"
                    >
                      Authorize Decree & Resolve
                    </button>

                    <button
                      onClick={handleCloseCase}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-3 py-1.5 rounded text-xs transition-colors cursor-pointer"
                    >
                      Archive & Close Case
                    </button>

                    <button
                      onClick={handleReopenCase}
                      className="bg-rose-950 text-rose-300 hover:bg-rose-900 font-bold px-3 py-1.5 rounded text-xs transition-colors cursor-pointer"
                    >
                      Reopen case
                    </button>
                  </div>
                </div>

                {/* 5. MEMO COMMENTS INJECTION */}
                <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800 space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <MessageSquare className="h-4 w-4 text-emerald-400" />
                      <span>Post Case Memorandum Notes</span>
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Submit administrative memos or public updates directly onto the case timeline logs.
                    </p>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <textarea
                        rows={2}
                        placeholder="Type chronological update details..."
                        value={newNoteText}
                        onChange={e => setNewNoteText(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
                      />
                    </div>

                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300">
                        <input
                          type="radio"
                          checked={isInternalNote}
                          onChange={() => setIsInternalNote(true)}
                        />
                        <span>🔒 Internal Only Note</span>
                      </label>

                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300">
                        <input
                          type="radio"
                          checked={!isInternalNote}
                          onChange={() => setIsInternalNote(false)}
                        />
                        <span>📢 Public Client Update</span>
                      </label>
                    </div>
                  </div>

                  <button
                    onClick={handleAddNote}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold px-4 py-2 rounded text-xs transition-colors cursor-pointer"
                  >
                    Inject Memoranda Note
                  </button>
                </div>

                {/* 6. COMPLIANCE REGULATORY CASES HOLD LINKING */}
                <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800 space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <Scale className="h-4 w-4 text-sky-400" />
                      <span>External Regulatory Holds & Litigations</span>
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Interface with government authorities (KEBS, CBK payments audits) to configure legal hold buffers.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Regulator Body</label>
                      <input
                        type="text"
                        value={regBodyName}
                        onChange={e => setRegBodyName(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Reference Legal Citation No.</label>
                      <input
                        type="text"
                        value={regRefNum}
                        onChange={e => setRegRefNum(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-slate-200 font-mono"
                      />
                    </div>

                    <div className="col-span-2 flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={regHoldActive}
                        onChange={e => setRegHoldActive(e.target.checked)}
                        id="reg_hold_check"
                        className="rounded bg-slate-900 border-slate-850 h-4 w-4"
                      />
                      <label htmlFor="reg_hold_check" className="text-slate-300">
                        Enforce Strict Legal Compliance Hold (Locks escrow sweeping)
                      </label>
                    </div>
                  </div>

                  <button
                    onClick={handleLinkRegulatory}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-3 py-1.5 rounded text-xs transition-colors cursor-pointer"
                  >
                    Initiate Regulator Legal Link
                  </button>
                </div>

              </div>
            ) : null}
          </div>
        )}

        {/* TAB 3: ANALYTICS & KPIS */}
        {activeSubTab === 'analytics' && (
          <div className="p-6 max-w-5xl mx-auto space-y-6" id="analytics_kpi_dashboard">
            
            {/* Top KPI row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-950/60 rounded-lg border border-slate-800">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block mb-1">
                  Overall SLA Compliance Rate
                </span>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold font-mono text-emerald-400">97.6%</span>
                  <span className="text-xs text-emerald-500 font-mono">▲ 1.2% this week</span>
                </div>
              </div>

              <div className="p-4 bg-slate-950/60 rounded-lg border border-slate-800">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block mb-1">
                  Average Resolution Speed
                </span>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold font-mono text-indigo-400">8.5 Hrs</span>
                  <span className="text-xs text-indigo-500 font-mono">▼ 1.5 Hrs (Faster)</span>
                </div>
              </div>

              <div className="p-4 bg-slate-950/60 rounded-lg border border-slate-800">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block mb-1">
                  Automated Escalation Ratio
                </span>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold font-mono text-red-400">4.2%</span>
                  <span className="text-xs text-red-500 font-mono">▼ 0.8% decrease</span>
                </div>
              </div>

              <div className="p-4 bg-slate-950/60 rounded-lg border border-slate-800">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block mb-1">
                  Customer CSAT Score
                </span>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold font-mono text-emerald-400">4.8 / 5.0</span>
                  <span className="text-xs text-slate-400">98% surveyed</span>
                </div>
              </div>
            </div>

            {/* Graphs grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Complaints by Category */}
              <div className="p-5 rounded-lg border border-slate-800 bg-slate-950/40">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4 flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-emerald-400" />
                  <span>Complaints Volume by Category</span>
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analyticsCategoryData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="name" stroke="#64748B" fontSize={9} />
                      <YAxis stroke="#64748B" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', color: '#F1F5F9' }} />
                      <Bar dataKey="value" fill="#10B981" radius={[4, 4, 0, 0]}>
                        {analyticsCategoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#10B981' : '#3B82F6'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* SLA Target Metrics Compliance */}
              <div className="p-5 rounded-lg border border-slate-800 bg-slate-950/40">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4 flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-emerald-400" />
                  <span>SLA Breaches & Metrics Compliance</span>
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analyticsSlaCompliance}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {analyticsSlaCompliance.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155' }} />
                      <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '10px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Investigator Workload */}
              <div className="p-5 rounded-lg border border-slate-800 bg-slate-950/40">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4 flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-emerald-400" />
                  <span>Active Workload Distribution (Active Cases)</span>
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analyticsWorkload} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis type="number" stroke="#64748B" fontSize={10} />
                      <YAxis dataKey="name" type="category" stroke="#64748B" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155' }} />
                      <Bar dataKey="cases" fill="#F59E0B" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chronological Complaint Trends */}
              <div className="p-5 rounded-lg border border-slate-800 bg-slate-950/40">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4 flex items-center gap-1.5">
                  <Activity className="h-4 w-4 text-sky-400" />
                  <span>Monthly Ingress Trends (2026-Q3)</span>
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={[
                      { month: 'May', customer: 18, operational: 22, technical: 5 },
                      { month: 'Jun', customer: 24, operational: 28, technical: 9 },
                      { month: 'Jul', customer: 32, operational: 19, technical: 14 }
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="month" stroke="#64748B" fontSize={10} />
                      <YAxis stroke="#64748B" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155' }} />
                      <Line type="monotone" dataKey="customer" stroke="#10B981" strokeWidth={2} />
                      <Line type="monotone" dataKey="operational" stroke="#3B82F6" strokeWidth={2} />
                      <Line type="monotone" dataKey="technical" stroke="#EF4444" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 4: SQL SCHEMA, TRIGGERS & PROCS */}
        {activeSubTab === 'schema' && (
          <div className="p-6 max-w-5xl mx-auto space-y-6" id="sql_schema_code_views">
            
            {/* Inner subtabs */}
            <div className="flex gap-2 border-b border-slate-800 pb-3">
              {[
                { id: 'tables', name: 'DDL Tables & Indexes', icon: Database },
                { id: 'triggers', name: 'Triggers & Auditing', icon: RefreshCw },
                { id: 'procs', name: 'Stored Procedures', icon: FileCheck },
                { id: 'views', name: 'Reporting Views', icon: Eye },
                { id: 'rls', name: 'Row-Level Security (RLS)', icon: Shield }
              ].map(sub => {
                const IconComp = sub.icon;
                return (
                  <button
                    key={sub.id}
                    onClick={() => setSelectedSqlTab(sub.id as any)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded transition-all cursor-pointer ${
                      selectedSqlTab === sub.id
                        ? 'bg-emerald-600 text-slate-950 font-bold'
                        : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    <IconComp className="h-3.5 w-3.5" />
                    <span>{sub.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Display Code Editor Layout */}
            <div className="bg-slate-950 border border-slate-850 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-slate-900 px-4 py-2 flex justify-between items-center border-b border-slate-800">
                <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 font-mono">
                  PostgreSQL Supabase Compilation Engine
                </span>
                <span className="text-xs text-slate-500 font-mono">Target: schema.sql</span>
              </div>
              
              <pre className="p-5 text-xs text-emerald-500/90 font-mono overflow-x-auto select-all leading-relaxed whitespace-pre max-h-[500px]">
                {selectedSqlTab === 'tables' && sqlTablesText}
                {selectedSqlTab === 'triggers' && sqlTriggersText}
                {selectedSqlTab === 'procs' && sqlProcsText}
                {selectedSqlTab === 'views' && sqlViewsText}
                {selectedSqlTab === 'rls' && sqlRlsText}
              </pre>
            </div>
          </div>
        )}

        {/* TAB 5: DATA DICTIONARY */}
        {activeSubTab === 'dictionary' && (
          <div className="p-6 max-w-5xl mx-auto space-y-6" id="data_dictionary_view">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                  ECCRMS Comprehensive Data Dictionary
                </h2>
                <p className="text-xs text-slate-500">
                  Complete breakdown of third-normal-form normalized tables, column structures, and foreign key constraints.
                </p>
              </div>
              <span className="text-[10px] font-mono bg-emerald-950 text-emerald-400 px-2.5 py-1 rounded">
                39 SYSTEM OBJECTS DEFINED
              </span>
            </div>

            <div className="space-y-6 max-h-[550px] overflow-y-auto">
              {dataDictionaryEccrms.map((tbl, tIdx) => (
                <div key={tIdx} className="bg-slate-950/80 rounded-lg border border-slate-800 p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase bg-slate-900 text-sky-400 px-2 py-0.5 rounded border border-slate-850">
                        TABLE_NAME: {tbl.tableName}
                      </span>
                      <p className="text-xs text-slate-300 font-semibold mt-2">{tbl.description}</p>
                    </div>
                  </div>

                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-bold bg-slate-900/40">
                        <th className="py-2 px-2">Column Name</th>
                        <th className="py-2 px-2">Postgres Type</th>
                        <th className="py-2 px-2">Constraints</th>
                        <th className="py-2 px-2">Description / Relationships</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40 text-slate-300 font-mono text-[11px]">
                      {tbl.columns.map((col, cIdx) => (
                        <tr key={cIdx} className="hover:bg-slate-900/20">
                          <td className="py-1.5 px-2 font-bold text-slate-100">{col.name}</td>
                          <td className="py-1.5 px-2 text-indigo-400">{col.type}</td>
                          <td className="py-1.5 px-2">
                            <span className="flex gap-1">
                              {('isPk' in col) && (col as any).isPk && <span className="bg-red-950/60 text-red-400 text-[9px] px-1 rounded font-bold">PK</span>}
                              {('isFk' in col) && (col as any).isFk && <span className="bg-indigo-950/60 text-indigo-400 text-[9px] px-1 rounded font-bold">FK</span>}
                              {('isNullable' in col) && !(col as any).isNullable && <span className="bg-slate-800 text-slate-400 text-[9px] px-1 rounded font-bold">NOT NULL</span>}
                            </span>
                          </td>
                          <td className="py-1.5 px-2 text-slate-400 font-sans">{col.desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// LINK ICON RENDER HELPER
function LinkIcon({ module }: { module: string }) {
  switch (module) {
    case 'OMS':
      return <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />;
    case 'ETOE':
      return <Scale className="h-3.5 w-3.5 text-sky-400" />;
    case 'LPMS':
      return <Compass className="h-3.5 w-3.5 text-orange-400" />;
    default:
      return <Sliders className="h-3.5 w-3.5 text-indigo-400" />;
  }
}

// DATA DICTIONARY SCHEMATIC DATA
const dataDictionaryEccrms = [
  {
    tableName: 'complaint_cases',
    description: 'Central case registration schema storing primary issue records, priority allocations, current lifecycle states, and initial ingress telemetry.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true, isNullable: false, desc: 'Unique tracking identification.' },
      { name: 'case_number', type: 'VARCHAR(32)', isPk: false, isNullable: false, desc: 'Immutable, chronological human-readable invoice-like citation.' },
      { name: 'complaint_type', type: 'VARCHAR(24)', isPk: false, isNullable: false, desc: 'Classifies under Customer, Operational, Financial, Technical, Regulatory, or Internal.' },
      { name: 'source', type: 'VARCHAR(24)', isPk: false, isNullable: false, desc: 'Originating actor type (Buyer, Merchant, Driver, Automated Monitor).' },
      { name: 'reporter_id', type: 'UUID', isPk: false, isNullable: false, desc: 'References foreign users.id registration.' },
      { name: 'affected_party_id', type: 'UUID', isPk: false, isNullable: false, desc: 'References foreign users.id of affected actor.' },
      { name: 'category_code', type: 'VARCHAR(32)', isPk: false, isNullable: false, desc: 'References complaint_categories.category_code.' },
      { name: 'priority_code', type: 'VARCHAR(8)', isPk: false, isNullable: false, desc: 'References complaint_priorities.priority_code.' },
      { name: 'status', type: 'VARCHAR(32)', isPk: false, isNullable: false, desc: 'Operational state (New, Assigned, Investigating, Resolved, Closed).' },
      { name: 'sla_deadline', type: 'TIMESTAMPTZ', isPk: false, isNullable: false, desc: 'Calculated resolution cutoff date based on priority configuration.' }
    ]
  },
  {
    tableName: 'complaint_case_participants',
    description: 'Tracks multiple authorized internal personnel (investigators, compliance agents, supervisors) allocated to actively audit the specific case files.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true, isNullable: false, desc: 'Unique record tracker.' },
      { name: 'case_id', type: 'UUID', isPk: false, isNullable: false, desc: 'References complaint_cases.id' },
      { name: 'user_id', type: 'UUID', isPk: false, isNullable: false, desc: 'References authorized staff users.id.' },
      { name: 'role', type: 'VARCHAR(24)', isPk: false, isNullable: false, desc: 'Authorized role capacity: Investigator, Supervisor, Escalation_Manager, Observer.' },
      { name: 'permissions_json', type: 'JSONB', isPk: false, isNullable: true, desc: 'Granular policy privileges granted (e.g. view_evidence, propose_refund).' }
    ]
  },
  {
    tableName: 'complaint_evidence',
    description: 'Registry of verified proof uploaded during investigation with mandatory SHA-256 validation lock seals to secure data against post-submission manipulation.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true, isNullable: false, desc: 'Unique tracker id.' },
      { name: 'case_id', type: 'UUID', isPk: false, isNullable: false, desc: 'References target complaint_cases.id' },
      { name: 'title', type: 'VARCHAR(128)', isPk: false, isNullable: false, desc: 'Short clear descriptive name of evidence object.' },
      { name: 'hash_signature', type: 'VARCHAR(128)', isPk: false, isNullable: false, desc: 'SHA-256 cryptographic verification checksum.' },
      { name: 'submitted_by', type: 'UUID', isPk: false, isNullable: false, desc: 'References users.id of physical submitting operator.' }
    ]
  }
];

// SQL RAW TEXT STRINGS FOR DISPLAY
const sqlTablesText = `-- ECCRMS MODULE 17 MIGRATION SCRIPT
-- Objective: Production-grade Enterprise Complaint, Case & Resolution Management System (ECCRMS)

CREATE TABLE IF NOT EXISTS complaint_categories (
  category_code VARCHAR(32) PRIMARY KEY,
  category_name VARCHAR(128) NOT NULL,
  description TEXT,
  default_sla_hours INT NOT NULL DEFAULT 24,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS complaint_priorities (
  priority_code VARCHAR(8) PRIMARY KEY,
  priority_name VARCHAR(64) NOT NULL,
  priority_weight INT NOT NULL DEFAULT 3, -- 1 to 5 scale
  color VARCHAR(16)
);

CREATE TABLE IF NOT EXISTS complaint_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_number VARCHAR(32) UNIQUE NOT NULL,
  complaint_type VARCHAR(32) NOT NULL, -- Customer, Operational, Financial, Technical, etc.
  source VARCHAR(32) NOT NULL, -- Buyer, Merchant, Logistics, etc.
  reporter_id UUID NOT NULL REFERENCES users(id),
  reporter_name VARCHAR(128) NOT NULL,
  affected_party_id UUID NOT NULL REFERENCES users(id),
  affected_party_role VARCHAR(32) NOT NULL,
  related_module VARCHAR(16), -- OMS, ETOE, LPMS, MMS
  related_record_id VARCHAR(64), -- order_id, wallet_id
  category_code VARCHAR(32) NOT NULL REFERENCES complaint_categories(category_code),
  priority_code VARCHAR(8) NOT NULL REFERENCES complaint_priorities(priority_code),
  severity VARCHAR(16) NOT NULL DEFAULT 'Medium', -- Low, Medium, High, Critical
  status VARCHAR(32) NOT NULL DEFAULT 'New',
  sla_target_hours INT NOT NULL,
  sla_deadline TIMESTAMPTZ NOT NULL,
  sla_paused_at TIMESTAMPTZ,
  sla_paused_duration_seconds INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at TIMESTAMPTZ,
  resolution_summary TEXT,
  root_cause_code VARCHAR(32)
);

CREATE TABLE IF NOT EXISTS complaint_case_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES complaint_cases(id) ON DELETE CASCADE,
  previous_status VARCHAR(32) NOT NULL,
  new_status VARCHAR(32) NOT NULL,
  changed_by UUID NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS complaint_case_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES complaint_cases(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  role VARCHAR(32) NOT NULL, -- Investigator, Supervisor, Escalation_Manager
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  permissions_json JSONB,
  UNIQUE(case_id, user_id, role)
);

-- Optimize critical telemetry queries
CREATE INDEX IF NOT EXISTS idx_cases_lookup ON complaint_cases(case_number);
CREATE INDEX IF NOT EXISTS idx_cases_status ON complaint_cases(status);
CREATE INDEX IF NOT EXISTS idx_cases_sla ON complaint_cases(sla_deadline) WHERE status != 'Closed';
`;

const sqlTriggersText = `-- ECCRMS AUTOMATED TRIGGER CONSTRAINTS
-- Enforces immutable audit logging and automatic SLA warning recalculations

CREATE TABLE IF NOT EXISTS complaint_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL,
  action_type VARCHAR(64) NOT NULL,
  operator_id UUID NOT NULL,
  payload_details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION log_complaint_case_change()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    INSERT INTO complaint_audit_logs (case_id, action_type, operator_id, payload_details)
    VALUES (NEW.id, 'CASE_CREATE', NEW.reporter_id, row_to_json(NEW)::jsonb);
  ELSIF (TG_OP = 'UPDATE') THEN
    IF (OLD.status != NEW.status) THEN
      INSERT INTO complaint_audit_logs (case_id, action_type, operator_id, payload_details)
      VALUES (NEW.id, 'STATUS_TRANSITION', NEW.reporter_id, json_build_object('old', OLD.status, 'new', NEW.status)::jsonb);
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_complaint_cases
AFTER INSERT OR UPDATE ON complaint_cases
FOR EACH ROW EXECUTE FUNCTION log_complaint_case_change();
`;

const sqlProcsText = `-- ECCRMS REUSABLE STORED PROCEDURES
-- Simplifies complex transactional calculations on backend node triggers

CREATE OR REPLACE PROCEDURE create_complaint_case(
  p_type VARCHAR,
  p_source VARCHAR,
  p_reporter_id UUID,
  p_reporter_name VARCHAR,
  p_affected_id UUID,
  p_affected_role VARCHAR,
  p_module VARCHAR,
  p_record_id VARCHAR,
  p_cat_code VARCHAR,
  p_prio_code VARCHAR,
  p_severity VARCHAR,
  p_desc TEXT
)
LANGUAGE plpgsql AS $$
DECLARE
  v_sla_hours INT;
  v_case_num VARCHAR;
  v_case_id UUID;
BEGIN
  -- 1. Grab target SLA hours
  SELECT default_sla_hours INTO v_sla_hours
  FROM complaint_categories
  WHERE category_code = p_cat_code;

  -- 2. Construct invoice-style case code
  v_case_num := 'CASE-' || to_char(NOW(), 'YYYYMMDD') || '-' || floor(random() * 900000 + 100000)::text;
  v_case_id := gen_random_uuid();

  -- 3. Ingest primary case master
  INSERT INTO complaint_cases (
    id, case_number, complaint_type, source, reporter_id, reporter_name,
    affected_party_id, affected_party_role, related_module, related_record_id,
    category_code, priority_code, severity, sla_target_hours, sla_deadline
  ) VALUES (
    v_case_id, v_case_num, p_type, p_source, p_reporter_id, p_reporter_name,
    p_affected_id, p_affected_role, p_module, p_record_id,
    p_cat_code, p_prio_code, p_severity, v_sla_hours, NOW() + (v_sla_hours || ' hours')::interval
  );

  -- 4. Initial status state
  INSERT INTO complaint_case_status_history (case_id, previous_status, new_status, changed_by, reason)
  VALUES (v_case_id, 'None', 'New', p_reporter_id, 'Case registration automated triage.');
END;
$$;
`;

const sqlViewsText = `-- ECCRMS OPERATIONAL REPORTING VIEWS
-- Provides aggregated, real-time KPI structures for executive auditing

CREATE OR REPLACE VIEW open_complaint_dashboard AS
SELECT
  c.id,
  c.case_number,
  c.complaint_type,
  c.severity,
  c.status,
  c.sla_deadline,
  c.reporter_name,
  (c.sla_deadline < NOW()) AS is_overdue,
  EXTRACT(EPOCH FROM (c.sla_deadline - NOW())) AS seconds_remaining
FROM complaint_cases c
WHERE c.status != 'Closed' AND c.status != 'Resolved';

CREATE OR REPLACE VIEW resolution_performance_dashboard AS
SELECT
  category_code,
  COUNT(id) AS total_cases,
  ROUND(AVG(EXTRACT(EPOCH FROM (closed_at - created_at))/3600)) AS avg_resolution_time_hours,
  COUNT(id) FILTER (WHERE status = 'Closed') AS closed_count
FROM complaint_cases
GROUP BY category_code;
`;

const sqlRlsText = `-- ECCRMS ROW-LEVEL SECURITY (RLS) POLICIES
-- Configures ironclad security protocols restricting data access to authorized players

-- Enable global tables RLS locks
ALTER TABLE complaint_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaint_evidence ENABLE ROW LEVEL SECURITY;

-- 1. BUYER PRIVILEGE: View and add complaints they submitted
CREATE POLICY buyer_access_policy ON complaint_cases
  FOR SELECT
  USING (auth.uid() = reporter_id OR auth.uid() = affected_party_id);

-- 2. MERCHANT PRIVILEGE: Inspect cases linked to their store profile
CREATE POLICY merchant_access_policy ON complaint_cases
  FOR SELECT
  USING (
    auth.uid() = affected_party_id 
    OR EXISTS (
      SELECT 1 FROM merchant_users mu 
      WHERE mu.user_id = auth.uid() AND mu.merchant_id = complaint_cases.affected_party_id
    )
  );

-- 3. RBAC PRIVILEGE: Operations, Legal, and Compliance have full master view
CREATE POLICY backoffice_staff_policy ON complaint_cases
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM user_roles ur
      JOIN roles r ON ur.role_id = r.id
      WHERE ur.user_id = auth.uid() AND r.role_name IN ('Compliance_Officer', 'Operations_Lead', 'Auditor')
    )
  );
`;
