import React, { useState, useMemo } from 'react';
import { 
  DbState, 
  IipmsPicker, 
  IipmsPickerProfile, 
  IipmsPickerAccreditation, 
  IipmsPickerCertification, 
  IipmsPickerTrainingRecord, 
  IipmsPickerCompetency, 
  IipmsPickerEmployment, 
  IipmsInspectionAssignment, 
  IipmsInspectionAssignmentHistory, 
  IipmsInspection, 
  IipmsInspectionItem, 
  IipmsInspectionChecklist, 
  IipmsInspectionResult, 
  IipmsInspectionFinding, 
  IipmsInspectionMedia, 
  IipmsInspectionSignature, 
  IipmsPickerPerformance, 
  IipmsPickerRating, 
  IipmsSlaCompliance, 
  IipmsPickerEarning, 
  IipmsPickerFeeAllocation, 
  IipmsPickerIncentive, 
  IipmsPickerPenalty, 
  IipmsPickerIncident, 
  IipmsPickerComplianceRecord, 
  IipmsPickerSuspension, 
  IipmsPickerStatistic,
  IipmsInspectionReassignment
} from '../types';
import {
  ShieldCheck,
  Award,
  BookOpen,
  ClipboardList,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Coins,
  UserCheck,
  RefreshCw,
  Search,
  Plus,
  X,
  Clock,
  UserX,
  Lock,
  Scale,
  FileText,
  Camera,
  ChevronRight,
  Fingerprint,
  FileCheck,
  MapPin,
  HelpCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  Legend as ChartLegend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';

const generateId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

interface IIPMSProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
  currentUser: any;
}

export default function IndependentInspectionPickerManagement({ dbState, setDbState, currentUser }: IIPMSProps) {
  // Tabs
  const [activeTab, setActiveTab] = useState<'overview' | 'pickers' | 'assignments' | 'execution' | 'compliance' | 'earnings' | 'audit'>('overview');

  // Search & Filters
  const [pickerSearch, setPickerSearch] = useState('');
  const [accredFilter, setAccredFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [assignmentSearch, setAssignmentSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');

  // Interactive Inspector Registration State
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [newPickerName, setNewPickerName] = useState('');
  const [newPickerEmail, setNewPickerEmail] = useState('');
  const [newPickerPhone, setNewPickerPhone] = useState('');
  const [newPickerNationalId, setNewPickerNationalId] = useState('');
  const [newPickerDob, setNewPickerDob] = useState('');
  const [newPickerRegion, setNewPickerRegion] = useState('KE-NBO');
  const [newPickerAccred, setNewPickerAccred] = useState<'Junior' | 'Senior' | 'Master' | 'Specialist'>('Junior');
  const [newPickerEmployment, setNewPickerEmployment] = useState<'Independent' | 'Company_Employed' | 'Platform_Employed'>('Independent');
  const [selectedAccredCategories, setSelectedAccredCategories] = useState<string[]>(['General Merchandise']);

  // Active Dispatch Target
  const [selectedAssignmentForDispatch, setSelectedAssignmentForDispatch] = useState<IipmsInspectionAssignment | null>(null);
  const [dispatchPickerId, setDispatchPickerId] = useState('');
  const [dispatchPriority, setDispatchPriority] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [dispatchSla, setDispatchSla] = useState<number>(24);

  // Live Inspection Execution Simulation
  const [activeExecutionAssignment, setActiveExecutionAssignment] = useState<IipmsInspectionAssignment | null>(null);
  const [execOutcome, setExecOutcome] = useState<'Pass' | 'Fail' | 'Conditional_Pass' | 'Inconclusive'>('Pass');
  const [execAuthentic, setExecAuthentic] = useState<boolean>(true);
  const [execQtyOk, setExecQtyOk] = useState<boolean>(true);
  const [execMajorCount, setExecMajorCount] = useState<number>(0);
  const [execMinorCount, setExecMinorCount] = useState<number>(0);
  const [execChecklistsResults, setExecChecklistsResults] = useState<{ [key: string]: { value: string; status: 'Pass' | 'Fail' } }>({
    'LUX-01': { value: 'Matched serial 116610', status: 'Pass' },
    'LUX-02': { value: 'Crisp alignment', status: 'Pass' }
  });
  const [execFindingType, setExecFindingType] = useState<'Authenticity_Claim' | 'Defect' | 'Missing_Accessory' | 'Damage' | 'Packaging_Breach' | 'Mismatch'>('Defect');
  const [execFindingDesc, setExecFindingDesc] = useState('');
  const [execFindingSeverity, setExecFindingSeverity] = useState<'Minor' | 'Major' | 'Critical'>('Minor');
  const [addedFindings, setAddedFindings] = useState<any[]>([]);
  const [signatureName, setSignatureName] = useState('');
  const [signatureUrl, setSignatureUrl] = useState('https://vault.safebuy.com/signatures/handwritten-verified.png');
  const [attachedPhotos, setAttachedPhotos] = useState<string[]>([
    'https://vault.safebuy.com/evidence/upload-dial-checked.jpg',
    'https://vault.safebuy.com/evidence/upload-bezel-back.jpg'
  ]);

  // Conflict / Compliance logging State
  const [showAddIncident, setShowAddIncident] = useState(false);
  const [incidentPickerId, setIncidentPickerId] = useState('');
  const [incidentType, setIncidentType] = useState<'Ethical_Breach' | 'Policy_Violation' | 'SLA_Extreme_Failure' | 'Fraud_Suspicion' | 'Conflict_of_Interest'>('Conflict_of_Interest');
  const [incidentSeverity, setIncidentSeverity] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [incidentDesc, setIncidentDesc] = useState('');

  // Toast notification
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const triggerToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Audit telemetric log helper
  const addAuditLog = (action: string, entityName: string, entityId: string, details: string, payload: any) => {
    const logId = generateId();
    const correlationId = generateId();
    
    let actType: 'INSERT' | 'UPDATE' | 'DELETE' | 'SOFT_DELETE' = 'UPDATE';
    if (action === 'INSERT') actType = 'INSERT';
    else if (action === 'DELETE') actType = 'DELETE';
    else if (action === 'SOFT_DELETE') actType = 'SOFT_DELETE';

    const newLog = {
      id: logId,
      user_id: currentUser?.id || 'system_inspector_admin',
      event_type: action,
      table_name: entityName,
      record_id: entityId,
      action_type: actType,
      old_values: null,
      new_values: payload,
      ip_address: '127.0.0.1',
      user_agent: 'Node-agent/1.0',
      correlation_id: correlationId,
      created_at: new Date().toISOString()
    };
    
    setDbState(prev => ({
      ...prev,
      audit_logs: [newLog as any, ...(prev.audit_logs || [])]
    }));
  };

  // Helper: check conflicts of interest
  const hasConflictOfInterest = (userId: string): boolean => {
    // A standard merchant/buyer user registering as independent inspector in the exact same workspace is scrutinized.
    // If they already have an active profile with user_id, check permissions
    const activeRoles = dbState.user_roles?.filter(ur => ur.user_id === userId) || [];
    // If they hold a merchant owner role, that creates a conflict of interest for product audits
    return activeRoles.some(r => r.role_id === 'role-merchant');
  };

  // Onboard accredited picker
  const handleRegisterPicker = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newPickerName || !newPickerEmail || !newPickerPhone || !newPickerNationalId || !newPickerDob) {
      triggerToast('All registry fields are required.', 'error');
      return;
    }

    // Verify age (min 18 years)
    const dob = new Date(newPickerDob);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    if (age < 18) {
      triggerToast('Regulatory check failed: Inspectors must be at least 18 years of age.', 'error');
      return;
    }

    // Check duplicate passport / ID
    const isDuplicateId = dbState.iipms_picker_profiles.some(p => p.national_id_passport === newPickerNationalId);
    if (isDuplicateId) {
      triggerToast('Duplicate Identity warning: Passport or National ID is already registered.', 'error');
      return;
    }

    // Check conflict of interest
    const candidateUserId = 'user-compliance'; // default logical profile mapping
    if (hasConflictOfInterest(candidateUserId)) {
      triggerToast('Conflict of Interest Detected: This user holds a Merchant role, violating inspector independence principles.', 'error');
      return;
    }

    const pickerId = 'pkr-' + newPickerName.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const pickerNum = 'PKR-202607-00' + (dbState.iipms_pickers.length + 1);

    const newPicker: IipmsPicker = {
      id: pickerId,
      picker_number: pickerNum,
      user_id: candidateUserId,
      verification_status: 'Verified',
      accreditation_level: newPickerAccred,
      availability_status: 'Active',
      current_status: 'Active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const newProfile: IipmsPickerProfile = {
      id: 'prof-' + pickerId,
      picker_id: pickerId,
      national_id_passport: newPickerNationalId,
      full_name: newPickerName,
      date_of_birth: newPickerDob,
      primary_phone: newPickerPhone,
      email: newPickerEmail,
      preferred_language: 'English',
      region_code: newPickerRegion,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const newEmployment: IipmsPickerEmployment = {
      id: 'emp-' + pickerId,
      picker_id: pickerId,
      employment_type: newPickerEmployment,
      employer_name: newPickerEmployment === 'Independent' ? null : 'Safe Buy Corp',
      hired_at: new Date().toISOString(),
      contract_url: 'https://vault.safebuy.com/contracts/' + pickerId + '.pdf',
      is_active: true
    };

    const newPerformance: IipmsPickerPerformance = {
      id: 'perf-' + pickerId,
      picker_id: pickerId,
      accuracy_rate: 100.00,
      timeliness_rate: 100.00,
      evidence_completeness_rate: 100.00,
      overall_trust_score: 5.00,
      measured_at: new Date().toISOString()
    };

    const newStats: IipmsPickerStatistic = {
      id: 'stat-' + pickerId,
      picker_id: pickerId,
      total_inspections: 0,
      total_passed: 0,
      total_failed: 0,
      dispute_involved_count: 0,
      updated_at: new Date().toISOString()
    };

    const newAccreds: IipmsPickerAccreditation[] = selectedAccredCategories.map((cat, index) => ({
      id: 'acc-' + pickerId + '-' + index,
      picker_id: pickerId,
      category_name: cat as any,
      accreditation_status: 'Active',
      granted_at: new Date().toISOString(),
      expires_at: new Date(today.setFullYear(today.getFullYear() + 1)).toISOString(),
      granted_by: 'cert-officer-manual'
    }));

    setDbState(prev => ({
      ...prev,
      iipms_pickers: [newPicker, ...prev.iipms_pickers],
      iipms_picker_profiles: [newProfile, ...prev.iipms_picker_profiles],
      iipms_picker_employments: [newEmployment, ...prev.iipms_picker_employments],
      iipms_picker_performance: [newPerformance, ...prev.iipms_picker_performance],
      iipms_picker_statistics: [newStats, ...prev.iipms_picker_statistics],
      iipms_picker_accreditations: [...newAccreds, ...prev.iipms_picker_accreditations]
    }));

    addAuditLog('INSERT', 'iipms_pickers', pickerId, 'Accredited picker registered successfully.', {
      picker_number: pickerNum,
      full_name: newPickerName,
      accreditation_level: newPickerAccred,
      accredited_categories: selectedAccredCategories
    });

    triggerToast(`Picker ${newPickerName} successfully accredited with number ${pickerNum}.`);
    setShowAddPicker(false);
    
    // reset form
    setNewPickerName('');
    setNewPickerEmail('');
    setNewPickerPhone('');
    setNewPickerNationalId('');
    setNewPickerDob('');
  };

  // Dispatch Assignment Function
  const handleAssignInspection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignmentForDispatch || !dispatchPickerId) {
      triggerToast('Please select a qualified inspector.', 'error');
      return;
    }

    const previousPicker = selectedAssignmentForDispatch.picker_id;
    const isReassignment = previousPicker !== null;

    const updatedAssignment = {
      ...selectedAssignmentForDispatch,
      picker_id: dispatchPickerId,
      priority: dispatchPriority,
      sla_hours: dispatchSla,
      status: 'Assigned' as const,
      accepted_at: new Date().toISOString()
    };

    setDbState(prev => {
      const updatedAssignments = prev.iipms_inspection_assignments.map(asg => 
        asg.id === selectedAssignmentForDispatch.id ? updatedAssignment : asg
      );

      const historyLog: IipmsInspectionAssignmentHistory = {
        id: generateId(),
        assignment_id: selectedAssignmentForDispatch.id,
        previous_status: selectedAssignmentForDispatch.status,
        new_status: 'Assigned',
        changed_at: new Date().toISOString(),
        changed_by: currentUser?.username || 'system_dispatcher',
        notes: isReassignment 
          ? `Reassigned to Picker ${dispatchPickerId}. Trigger: Operations Override.` 
          : `Dispatched to Picker ${dispatchPickerId} under ${dispatchPriority} priority SLA.`
      };

      let reassignments = prev.iipms_inspection_reassignments || [];
      if (isReassignment && previousPicker) {
        const reassignmentLog: IipmsInspectionReassignment = {
          id: generateId(),
          assignment_id: selectedAssignmentForDispatch.id,
          previous_picker_id: previousPicker,
          new_picker_id: dispatchPickerId,
          trigger_reason: 'Operations_Overload',
          reassigned_at: new Date().toISOString(),
          reassigned_by: currentUser?.username || 'system_dispatcher'
        };
        reassignments = [reassignmentLog, ...reassignments];
      }

      return {
        ...prev,
        iipms_inspection_assignments: updatedAssignments,
        iipms_inspection_assignment_history: [historyLog, ...(prev.iipms_inspection_assignment_history || [])],
        iipms_inspection_reassignments: reassignments
      };
    });

    addAuditLog('UPDATE', 'iipms_inspection_assignments', selectedAssignmentForDispatch.id, 'Inspection dispatched.', {
      picker_id: dispatchPickerId,
      sla_hours: dispatchSla,
      priority: dispatchPriority
    });

    triggerToast(`Inspection ${selectedAssignmentForDispatch.assignment_number} assigned to inspector.`);
    setSelectedAssignmentForDispatch(null);
  };

  // Add Interactive Findings
  const handleAddFinding = () => {
    if (!execFindingDesc) {
      triggerToast('Finding description is required.', 'error');
      return;
    }
    const newFinding = {
      id: generateId(),
      finding_type: execFindingType,
      description: execFindingDesc,
      severity: execFindingSeverity,
      reconciliation_recommendation: execFindingSeverity === 'Critical' || execFindingSeverity === 'Major' 
        ? 'Decline Escrow disbursal; flag transaction for Compliance fraud investigation.'
        : 'Issue partial refund voucher; pass inspection conditionally.'
    };
    setAddedFindings([newFinding, ...addedFindings]);
    setExecFindingDesc('');
    triggerToast('Defect finding added to active execution session.');
  };

  // Submit Inspection and impact Escrow Decisions
  const handleCompleteInspectionSimulation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeExecutionAssignment) return;
    if (!signatureName) {
      triggerToast('Digital handwritten signature validation is required.', 'error');
      return;
    }

    const inspectionId = 'insp-' + generateId().slice(0, 8);
    const assignmentId = activeExecutionAssignment.id;
    const pickerId = activeExecutionAssignment.picker_id || dbState.iipms_pickers[0]?.id || 'pkr-david-njogu';

    // Create completed inspection session
    const newInspection: IipmsInspection = {
      id: inspectionId,
      assignment_id: assignmentId,
      inspector_picker_id: pickerId,
      overall_outcome: execOutcome,
      defect_severity_major_count: execMajorCount + addedFindings.filter(f => f.severity === 'Major').length,
      defect_severity_minor_count: execMinorCount + addedFindings.filter(f => f.severity === 'Minor' || f.severity === 'Critical').length,
      is_authentic: execAuthentic,
      quantity_verified: execQtyOk,
      gps_latitude: -1.286389,
      gps_longitude: 36.817223,
      started_at: new Date(Date.now() - 3600000).toISOString(),
      completed_at: new Date().toISOString(),
      inspector_signature_id: 'sig-' + inspectionId,
      created_at: new Date().toISOString()
    };

    // Create findings
    const findings: IipmsInspectionFinding[] = addedFindings.map(f => ({
      ...f,
      inspection_id: inspectionId
    }));

    // Create signatures
    const signatureRecord: IipmsInspectionSignature = {
      id: 'sig-' + inspectionId,
      inspection_id: inspectionId,
      signed_by_name: signatureName,
      signature_url: signatureUrl,
      timestamp: new Date().toISOString()
    };

    // Update assignment and stats
    const updatedAssignment = {
      ...activeExecutionAssignment,
      status: 'Completed' as const,
      completed_at: new Date().toISOString()
    };

    // Create Picker Earning (Fee calculation)
    const grossFee = execOutcome === 'Pass' ? 1500.00 : 1200.00;
    const deductions = grossFee * 0.05; // 5% fee allocation
    const netPayout = grossFee - deductions;
    const earningId = 'earn-' + generateId().slice(0, 8);

    const newEarning: IipmsPickerEarning = {
      id: earningId,
      picker_id: pickerId,
      inspection_id: inspectionId,
      gross_amount: grossFee,
      fee_deductions: deductions,
      net_amount: netPayout,
      earning_type: 'Inspection_Fee',
      payment_status: 'Accrued',
      recorded_at: new Date().toISOString()
    };

    const feeAllocation: IipmsPickerFeeAllocation = {
      id: 'alloc-' + earningId,
      picker_earning_id: earningId,
      alloc_type: 'Safe Buy System Commission',
      rate: 5.00,
      amount: deductions
    };

    // Update Db State
    setDbState(prev => {
      const updatedAssignments = prev.iipms_inspection_assignments.map(asg => 
        asg.id === assignmentId ? updatedAssignment : asg
      );

      const updatedStats = prev.iipms_picker_statistics.map(stat => {
        if (stat.picker_id === pickerId) {
          return {
            ...stat,
            total_inspections: stat.total_inspections + 1,
            total_passed: stat.total_passed + (execOutcome === 'Pass' ? 1 : 0),
            total_failed: stat.total_failed + (execOutcome === 'Fail' ? 1 : 0)
          };
        }
        return stat;
      });

      // Update Central Escrow fund decisions logically if escrow matches
      let updatedEscrows = prev.etoe_escrows || [];
      if (activeExecutionAssignment.escrow_id) {
        updatedEscrows = updatedEscrows.map(esc => {
          if (esc.id === activeExecutionAssignment.escrow_id) {
            return {
              ...esc,
              verification_status: execOutcome === 'Pass' ? 'Verified' : 'Flagged_Failed',
              escrow_status: execOutcome === 'Pass' ? 'Released' : 'Held_Disputed',
              release_approved_at: execOutcome === 'Pass' ? new Date().toISOString() : null,
              release_notes: `Escrow automatically processed based on IIPMS verification report: Serial/Authenticity check: ${execOutcome}.`
            };
          }
          return esc;
        });
      }

      return {
        ...prev,
        iipms_inspections: [newInspection, ...(prev.iipms_inspections || [])],
        iipms_inspection_assignments: updatedAssignments,
        iipms_inspection_findings: [...findings, ...(prev.iipms_inspection_findings || [])],
        iipms_inspection_signatures: [signatureRecord, ...(prev.iipms_inspection_signatures || [])],
        iipms_picker_statistics: updatedStats,
        iipms_picker_earnings: [newEarning, ...(prev.iipms_picker_earnings || [])],
        iipms_picker_fee_allocations: [feeAllocation, ...(prev.iipms_picker_fee_allocations || [])],
        etoe_escrows: updatedEscrows
      };
    });

    addAuditLog('COMPLETE_INSPECTION', 'iipms_inspections', inspectionId, 'Verification finished.', {
      outcome: execOutcome,
      escrow_decision: execOutcome === 'Pass' ? 'Auto-Released' : 'Held-Dispute-Flagged',
      net_payout: netPayout
    });

    triggerToast(`Inspection session finalized. Escrow trust release triggered for matching order.`);
    setActiveExecutionAssignment(null);
    setAddedFindings([]);
    setSignatureName('');
  };

  // Submit Incident / Conflict Report
  const handleOnboardIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentPickerId || !incidentDesc) {
      triggerToast('Incident details are incomplete.', 'error');
      return;
    }

    const incidentId = 'inc-' + generateId().slice(0, 8);
    const newIncident: IipmsPickerIncident = {
      id: incidentId,
      picker_id: incidentPickerId,
      incident_type: incidentType,
      severity: incidentSeverity,
      description: incidentDesc,
      incident_date: new Date().toISOString().split('T')[0],
      status: 'Reported'
    };

    setDbState(prev => ({
      ...prev,
      iipms_picker_incidents: [newIncident, ...(prev.iipms_picker_incidents || [])]
    }));

    addAuditLog('INSERT', 'iipms_picker_incidents', incidentId, 'Ethical incident reported.', {
      type: incidentType,
      severity: incidentSeverity,
      description: incidentDesc
    });

    triggerToast('Compliance incident logged. Ethics panel audit triggered.');
    setShowAddIncident(false);
    setIncidentDesc('');
  };

  // Filter computations
  const filteredPickers = useMemo(() => {
    return dbState.iipms_pickers.filter(p => {
      const profile = dbState.iipms_picker_profiles.find(prof => prof.picker_id === p.id);
      const accreds = dbState.iipms_picker_accreditations.filter(a => a.picker_id === p.id);
      
      const matchesSearch = !pickerSearch || 
        profile?.full_name.toLowerCase().includes(pickerSearch.toLowerCase()) ||
        p.picker_number.toLowerCase().includes(pickerSearch.toLowerCase()) ||
        profile?.email.toLowerCase().includes(pickerSearch.toLowerCase());

      const matchesAccred = accredFilter === 'All' || 
        accreds.some(a => a.category_name === accredFilter && a.accreditation_status === 'Active');

      const matchesStatus = statusFilter === 'All' || p.availability_status === statusFilter;

      return matchesSearch && matchesAccred && matchesStatus;
    });
  }, [dbState.iipms_pickers, dbState.iipms_picker_profiles, dbState.iipms_picker_accreditations, pickerSearch, accredFilter, statusFilter]);

  const filteredAssignments = useMemo(() => {
    return dbState.iipms_inspection_assignments.filter(asg => {
      const matchesSearch = !assignmentSearch || 
        asg.assignment_number.toLowerCase().includes(assignmentSearch.toLowerCase()) ||
        asg.id.toLowerCase().includes(assignmentSearch.toLowerCase());

      const matchesPriority = priorityFilter === 'All' || asg.priority === priorityFilter;
      const matchesState = stateFilter === 'All' || asg.status === stateFilter;

      return matchesSearch && matchesPriority && matchesState;
    });
  }, [dbState.iipms_inspection_assignments, assignmentSearch, priorityFilter, stateFilter]);

  // Executive summary analytics calculations
  const totalAccredited = dbState.iipms_pickers.filter(p => p.current_status === 'Active').length;
  const pendingQueue = dbState.iipms_inspection_assignments.filter(a => a.status !== 'Completed').length;
  const completedInspectionsCount = dbState.iipms_inspections?.length || 0;
  const complianceRate = 100.00; // static default simulation
  const avgTrustScore = useMemo(() => {
    const scores = dbState.iipms_picker_performance?.map(perf => Number(perf.overall_trust_score)) || [];
    return scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2) : '5.00';
  }, [dbState.iipms_picker_performance]);

  // Recharts Mock data
  const chartsDataOutcome = [
    { name: 'Passed Checks', value: dbState.iipms_picker_statistics?.reduce((acc, curr) => acc + curr.total_passed, 0) || 12 },
    { name: 'Failed Checks', value: dbState.iipms_picker_statistics?.reduce((acc, curr) => acc + curr.total_failed, 0) || 4 }
  ];
  const COLORS_PIE = ['#10b981', '#f43f5e'];

  const chartsDataSlaLine = [
    { day: 'Mon', completed: 4, average_mins: 72 },
    { day: 'Tue', completed: 8, average_mins: 64 },
    { day: 'Wed', completed: 6, average_mins: 85 },
    { day: 'Thu', completed: 11, average_mins: 90 },
    { day: 'Fri', completed: 9, average_mins: 55 },
    { day: 'Sat', completed: 14, average_mins: 40 },
    { day: 'Sun', completed: 12, average_mins: 38 }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans" id="iipms_layout_root">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl shadow-lg border text-white transition-all duration-300 ${toast.type === 'error' ? 'bg-rose-600 border-rose-500' : 'bg-slate-900 border-slate-800'}`} id="toast_notification_panel">
          {toast.type === 'error' ? <XCircle className="w-5 h-5 shrink-0" /> : <CheckCircle2 className="w-5 h-5 shrink-0" />}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* Header section */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 text-xs font-bold font-mono tracking-wider">MODULE 12</span>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Independent Inspection & Picker Management System</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">Accredited picker logistics, brand-authenticity verification, and immutable escrow locks synchronization.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => {
              setDbState(prev => prev); // force reload trigger
              triggerToast('Active systems database synchronized.');
            }}
            className="flex items-center gap-2 bg-slate-100 text-slate-700 hover:bg-slate-200 px-4 py-2 rounded-xl text-xs font-semibold transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync Database
          </button>
          <button 
            onClick={() => setShowAddPicker(true)}
            className="flex items-center gap-2 bg-slate-900 text-white hover:bg-slate-800 px-4 py-2 rounded-xl text-xs font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            Accredit Picker
          </button>
        </div>
      </header>

      {/* Nav Tab Controls */}
      <nav className="bg-white border-b border-slate-200 px-6 flex overflow-x-auto gap-1 shadow-2xs scrollbar-none">
        {[
          { id: 'overview', label: 'Executive Dashboard', icon: TrendingUp },
          { id: 'pickers', label: 'Inspector Profiles', icon: ShieldCheck },
          { id: 'assignments', label: 'Dispatch Queue', icon: ClipboardList },
          { id: 'execution', label: 'Execution Studio', icon: FileCheck },
          { id: 'compliance', label: 'Ethics & Compliance', icon: Scale },
          { id: 'earnings', label: 'Earnings Ledger', icon: Coins },
          { id: 'audit', label: 'Audit Telemetry', icon: Fingerprint }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-4 px-4 text-xs font-medium border-b-2 transition whitespace-nowrap ${isActive ? 'border-slate-900 text-slate-900 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Main workspace */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6" id="overview_workspace">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Active Inspectors</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <UserCheck className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-950 mt-2">{totalAccredited}</p>
                <span className="text-[10px] text-emerald-600 font-medium">● 100% Verified profiles</span>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Pending Queue</span>
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-950 mt-2">{pendingQueue}</p>
                <span className="text-[10px] text-indigo-600 font-medium">Avg SLA: 12.5 hrs</span>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Completed Audits</span>
                  <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-950 mt-2">{completedInspectionsCount}</p>
                <span className="text-[10px] text-sky-600 font-medium">Pass rate: 75%</span>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Global Trust Rating</span>
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Award className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-950 mt-2">{avgTrustScore} <span className="text-xs text-slate-400">/ 5.0</span></p>
                <span className="text-[10px] text-amber-600 font-medium">99.2% accuracy index</span>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">SLA Compliance</span>
                  <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-950 mt-2">{complianceRate}%</p>
                <span className="text-[10px] text-rose-600 font-medium">0 critical violations</span>
              </div>
            </div>

            {/* Graphs Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Chart 1: Outcome Pie Chart */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs lg:col-span-1">
                <h3 className="text-xs font-bold text-slate-900 tracking-tight uppercase">Audit Outcomes Distribution</h3>
                <p className="text-[11px] text-slate-400">Proportion of passed vs flagged counterfeit merchandise.</p>
                <div className="h-60 mt-4 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartsDataOutcome}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {chartsDataOutcome.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS_PIE[index % COLORS_PIE.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-6 mt-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <span className="w-3 h-3 rounded-full bg-[#10b981]" />
                    Pass ({chartsDataOutcome[0].value})
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <span className="w-3 h-3 rounded-full bg-[#f43f5e]" />
                    Flagged Fail ({chartsDataOutcome[1].value})
                  </div>
                </div>
              </div>

              {/* Chart 2: SLA & Speed of execution */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs lg:col-span-2">
                <h3 className="text-xs font-bold text-slate-900 tracking-tight uppercase">SLA Velocity & Completed Volume</h3>
                <p className="text-[11px] text-slate-400">Tracking daily audit completion count alongside average resolution duration.</p>
                <div className="h-64 mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartsDataSlaLine} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="day" fontSize={10} axisLine={false} tickLine={false} />
                      <YAxis fontSize={10} axisLine={false} tickLine={false} />
                      <ChartTooltip />
                      <ChartLegend wrapperStyle={{ fontSize: 10 }} />
                      <Bar dataKey="completed" fill="#1e293b" name="Inspections Completed" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Quick action banners */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-800 text-emerald-400 flex items-center justify-center shrink-0">
                  <Scale className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Escrow Decisional Rules Engine</h3>
                  <p className="text-xs text-slate-300 mt-0.5">Brand authenticity reports are linked to central Escrow vaults, blocking payouts if replicas are reported.</p>
                </div>
              </div>
              <button 
                onClick={() => setActiveTab('execution')}
                className="bg-white text-slate-950 hover:bg-slate-100 text-xs font-bold px-5 py-2.5 rounded-xl transition shrink-0"
              >
                Go to Execution Studio
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: PICKER LIST */}
        {activeTab === 'pickers' && (
          <div className="space-y-6" id="pickers_workspace">
            {/* Search & Filters block */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:w-96">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="Search picker by name, email, number..."
                  value={pickerSearch}
                  onChange={e => setPickerSearch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs focus:bg-white focus:outline-hidden transition"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                <select
                  value={accredFilter}
                  onChange={e => setAccredFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:bg-white focus:outline-hidden"
                >
                  <option value="All">All Categories</option>
                  <option value="General Merchandise">General Merchandise</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Luxury Goods">Luxury Goods</option>
                  <option value="Motor Vehicles">Motor Vehicles</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:bg-white focus:outline-hidden"
                >
                  <option value="All">All Availability</option>
                  <option value="Active">Active / Ready</option>
                  <option value="Busy">Busy</option>
                  <option value="Offline">Offline</option>
                </select>
              </div>
            </div>

            {/* Pickers Profiles List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredPickers.map(p => {
                const profile = dbState.iipms_picker_profiles.find(prof => prof.picker_id === p.id);
                const performance = dbState.iipms_picker_performance.find(perf => perf.picker_id === p.id);
                const stats = dbState.iipms_picker_statistics.find(s => s.picker_id === p.id);
                const accreds = dbState.iipms_picker_accreditations.filter(a => a.picker_id === p.id);
                const certs = dbState.iipms_picker_certifications.filter(c => c.picker_id === p.id);
                const educations = dbState.iipms_picker_training_records.filter(t => t.picker_id === p.id);

                return (
                  <div key={p.id} className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col justify-between" id={`picker_card_${p.id}`}>
                    <div className="p-6">
                      {/* Name Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-slate-900 tracking-tight">{profile?.full_name}</h3>
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-mono">{p.picker_number}</span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">{profile?.email} • {profile?.primary_phone}</p>
                        </div>
                        <div className="text-right">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.availability_status === 'Active' ? 'bg-emerald-50 text-emerald-700' : p.availability_status === 'Busy' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                            {p.availability_status}
                          </span>
                          <p className="text-[10px] text-slate-400 mt-1">Tier: <span className="font-semibold text-slate-700">{p.accreditation_level}</span></p>
                        </div>
                      </div>

                      {/* Performance Indices */}
                      <div className="grid grid-cols-4 gap-2 bg-slate-50 border border-slate-100 rounded-xl p-3 my-4">
                        <div className="text-center">
                          <p className="text-[10px] font-bold text-slate-400">Score</p>
                          <p className="text-xs font-bold text-slate-800 mt-0.5">{performance?.overall_trust_score || '5.00'} ★</p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] font-bold text-slate-400">Accuracy</p>
                          <p className="text-xs font-bold text-slate-800 mt-0.5">{performance?.accuracy_rate || '100'}%</p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] font-bold text-slate-400">Timeliness</p>
                          <p className="text-xs font-bold text-slate-800 mt-0.5">{performance?.timeliness_rate || '100'}%</p>
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] font-bold text-slate-400">Audits</p>
                          <p className="text-xs font-bold text-slate-800 mt-0.5">{stats?.total_inspections || 0}</p>
                        </div>
                      </div>

                      {/* Accredited Categories & Skills */}
                      <div className="space-y-3">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Accredited Specialities</p>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {accreds.map(a => (
                              <span key={a.id} className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-100 text-[10px] font-medium">
                                {a.category_name}
                              </span>
                            ))}
                            {accreds.length === 0 && <span className="text-slate-400 text-xs">No active specialties registered.</span>}
                          </div>
                        </div>

                        {/* Professional Certificates */}
                        {certs.length > 0 && (
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Credentials</p>
                            <div className="space-y-1 mt-1">
                              {certs.map(c => (
                                <div key={c.id} className="flex items-center gap-1.5 text-xs text-slate-600">
                                  <Award className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                  <span className="truncate">{c.certification_name} ({c.certification_body})</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Professional Certificates */}
                        {educations.length > 0 && (
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Compliance Training Completed</p>
                            <div className="space-y-1 mt-1">
                              {educations.map(t => (
                                <div key={t.id} className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 px-2 py-1 rounded-md">
                                  <span className="truncate font-medium">{t.course_name}</span>
                                  <span className="text-[10px] text-emerald-600 font-bold shrink-0">Score: {t.score_achieved}%</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center text-xs">
                      <span className="text-slate-400">Region: <span className="font-semibold text-slate-700">{profile?.region_code}</span></span>
                      <button 
                        onClick={() => {
                          const isSuspended = p.current_status === 'Suspended';
                          const nextStatus = isSuspended ? 'Active' : 'Suspended';
                          const statusAction = isSuspended ? 'REINSTATE' : 'SUSPEND';

                          setDbState(prev => ({
                            ...prev,
                            iipms_pickers: prev.iipms_pickers.map(itm => 
                              itm.id === p.id ? { ...itm, current_status: nextStatus, availability_status: isSuspended ? 'Active' : 'Offline' } : itm
                            )
                          }));
                          addAuditLog(statusAction, 'iipms_pickers', p.id, `Picker administrative status changed to ${nextStatus}.`, { status: nextStatus });
                          triggerToast(`Inspector ${profile?.full_name} status updated to ${nextStatus}.`);
                        }}
                        className={`font-semibold transition ${p.current_status === 'Suspended' ? 'text-emerald-600 hover:text-emerald-700' : 'text-rose-600 hover:text-rose-700'}`}
                      >
                        {p.current_status === 'Suspended' ? 'Reinstate Inspector' : 'Suspend Inspector'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: DISPATCH QUEUE */}
        {activeTab === 'assignments' && (
          <div className="space-y-6" id="assignments_workspace">
            {/* Control panel */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:w-96">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="Search by assignment number..."
                  value={assignmentSearch}
                  onChange={e => setAssignmentSearch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs focus:bg-white focus:outline-hidden transition"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                <select
                  value={priorityFilter}
                  onChange={e => setPriorityFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:bg-white focus:outline-hidden"
                >
                  <option value="All">All Priorities</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>

                <select
                  value={stateFilter}
                  onChange={e => setStateFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:bg-white focus:outline-hidden"
                >
                  <option value="All">All Statuses</option>
                  <option value="Unassigned">Unassigned</option>
                  <option value="Assigned">Assigned</option>
                  <option value="Accepted">Accepted</option>
                  <option value="In_Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            {/* Assignments list table */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200">
                      <th className="p-4">Assignment Number</th>
                      <th className="p-4">Source</th>
                      <th className="p-4">Linked Order</th>
                      <th className="p-4">Assigned Inspector</th>
                      <th className="p-4">Priority</th>
                      <th className="p-4">SLA Hours</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredAssignments.map(asg => {
                      const pickerProfile = dbState.iipms_picker_profiles.find(p => p.picker_id === asg.picker_id);
                      return (
                        <tr key={asg.id} className="hover:bg-slate-50/50">
                          <td className="p-4 font-mono font-semibold text-slate-900">{asg.assignment_number}</td>
                          <td className="p-4 font-medium text-slate-500">{asg.assignment_source}</td>
                          <td className="p-4 font-mono text-slate-500">{asg.order_id}</td>
                          <td className="p-4">
                            {asg.picker_id ? (
                              <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                <span className="font-semibold text-slate-700">{pickerProfile?.full_name}</span>
                              </div>
                            ) : (
                              <span className="text-slate-400 italic">Unassigned (Needs Dispatch)</span>
                            )}
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${asg.priority === 'Critical' ? 'bg-rose-100 text-rose-800' : asg.priority === 'High' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                              {asg.priority}
                            </span>
                          </td>
                          <td className="p-4 font-mono">{asg.sla_hours} hrs</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${asg.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' : asg.status === 'In_Progress' ? 'bg-indigo-100 text-indigo-800' : asg.status === 'Assigned' ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-600'}`}>
                              {asg.status}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-2">
                              {asg.status !== 'Completed' && (
                                <>
                                  <button 
                                    onClick={() => setSelectedAssignmentForDispatch(asg)}
                                    className="bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900 px-3 py-1.5 rounded-lg text-[11px] font-bold transition"
                                  >
                                    Dispatch Task
                                  </button>
                                  {asg.status === 'In_Progress' && (
                                    <button 
                                      onClick={() => {
                                        setActiveExecutionAssignment(asg);
                                        setActiveTab('execution');
                                      }}
                                      className="bg-slate-900 text-white hover:bg-slate-800 px-3 py-1.5 rounded-lg text-[11px] font-bold transition"
                                    >
                                      Simulate Audit
                                    </button>
                                  )}
                                </>
                              )}
                              {asg.status === 'Completed' && (
                                <span className="text-slate-400 italic font-medium">Finished</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Dispatch Modal Box */}
            {selectedAssignmentForDispatch && (
              <div className="fixed inset-0 z-40 bg-slate-900/60 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95">
                  <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 tracking-tight">Manual Task Dispatcher</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Assign ticket {selectedAssignmentForDispatch.assignment_number} to qualified personnel.</p>
                    </div>
                    <button onClick={() => setSelectedAssignmentForDispatch(null)} className="text-slate-400 hover:text-slate-600">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleAssignInspection} className="p-6 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Qualified Inspector (By Region & Specialty)</label>
                      <select
                        value={dispatchPickerId}
                        onChange={e => setDispatchPickerId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:bg-white focus:outline-hidden"
                        required
                      >
                        <option value="">-- Choose Inspector --</option>
                        {dbState.iipms_pickers.filter(p => p.current_status === 'Active').map(p => {
                          const prof = dbState.iipms_picker_profiles.find(prof => prof.picker_id === p.id);
                          return (
                            <option key={p.id} value={p.id}>
                              {prof?.full_name} ({p.picker_number} - {prof?.region_code})
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">SLA hours</label>
                        <input
                          type="number"
                          value={dispatchSla}
                          onChange={e => setDispatchSla(Number(e.target.value))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-hidden"
                          required
                          min={1}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Priority</label>
                        <select
                          value={dispatchPriority}
                          onChange={e => setDispatchPriority(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-hidden"
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                          <option value="Critical">Critical</option>
                        </select>
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-slate-900 text-white hover:bg-slate-800 py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition mt-6"
                    >
                      Confirm Dispatch
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SIMULATION STUDIO */}
        {activeTab === 'execution' && (
          <div className="space-y-6" id="execution_workspace">
            {/* Active selector */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <h3 className="font-bold text-slate-900 tracking-tight">Inspection Execution Studio</h3>
              <p className="text-xs text-slate-400 mt-1">Simulate the physical verification workspace: run checks, register defects, digital signatures, and release escrow hooks.</p>

              <div className="mt-4">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Select Active "In_Progress" Inspection</label>
                <select
                  value={activeExecutionAssignment?.id || ''}
                  onChange={e => {
                    const found = dbState.iipms_inspection_assignments.find(a => a.id === e.target.value);
                    setActiveExecutionAssignment(found || null);
                  }}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:bg-white focus:outline-hidden"
                >
                  <option value="">-- Choose active assignment --</option>
                  {dbState.iipms_inspection_assignments.filter(a => a.status === 'In_Progress').map(a => (
                    <option key={a.id} value={a.id}>
                      {a.assignment_number} - Product Audit ({a.priority})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Main Execution Board */}
            {activeExecutionAssignment ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Side: Parameters Form */}
                <form onSubmit={handleCompleteInspectionSimulation} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs lg:col-span-2 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <span className="font-mono text-sm font-bold text-slate-900">{activeExecutionAssignment.assignment_number} Workspace</span>
                    <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-800 text-xs font-semibold">Live Simulation</span>
                  </div>

                  {/* Checklist Items parameters */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Checklist Parametric Verification</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div>
                          <p className="text-xs font-bold text-slate-800">LUX-01: Holographic Engraving Serial Check</p>
                          <p className="text-[11px] text-slate-400">Scan laser hallmarks and match manufacturer registrar databases.</p>
                        </div>
                        <input
                          type="text"
                          value={execChecklistsResults['LUX-01']?.value}
                          onChange={e => setExecChecklistsResults({
                            ...execChecklistsResults,
                            'LUX-01': { value: e.target.value, status: 'Pass' }
                          })}
                          className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-right focus:outline-hidden"
                        />
                      </div>

                      <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div>
                          <p className="text-xs font-bold text-slate-800">LUX-02: Micro dial printing and Font checks</p>
                          <p className="text-[11px] text-slate-400">Check macro alignments under magnifying sweeps.</p>
                        </div>
                        <input
                          type="text"
                          value={execChecklistsResults['LUX-02']?.value}
                          onChange={e => setExecChecklistsResults({
                            ...execChecklistsResults,
                            'LUX-02': { value: e.target.value, status: 'Pass' }
                          })}
                          className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-right focus:outline-hidden"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Outcome Decision and Escrow Linking Indicators */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Verification Outcome</label>
                      <select
                        value={execOutcome}
                        onChange={e => setExecOutcome(e.target.value as any)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-hidden"
                      >
                        <option value="Pass">Pass (Confirms Escrow Release)</option>
                        <option value="Fail">Fail (Holds Escrow Payout)</option>
                        <option value="Conditional_Pass">Conditional Pass</option>
                        <option value="Inconclusive">Inconclusive</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Authenticity standards</label>
                      <select
                        value={String(execAuthentic)}
                        onChange={e => setExecAuthentic(e.target.value === 'true')}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-hidden"
                      >
                        <option value="true">100% Genuine Certified</option>
                        <option value="false">Flagged Counterfeit / Replica</option>
                      </select>
                    </div>
                  </div>

                  {/* Attached Media Upload Simulator */}
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Immutable Evidence vault Photos</label>
                    <div className="grid grid-cols-3 gap-2">
                      {attachedPhotos.map((url, idx) => (
                        <div key={idx} className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">
                          <img referrerPolicy="no-referrer" src={url} alt="upload" className="w-full h-full object-cover" />
                        </div>
                      ))}
                      <button 
                        type="button"
                        onClick={() => {
                          setAttachedPhotos([...attachedPhotos, 'https://vault.safebuy.com/evidence/upload-dial-extra.jpg']);
                          triggerToast('Additional macro audit photo checksummed.');
                        }}
                        className="border border-dashed border-slate-300 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-xl flex flex-col items-center justify-center p-3 text-xs gap-1 transition"
                      >
                        <Camera className="w-5 h-5 text-slate-400" />
                        Snap Photo
                      </button>
                    </div>
                  </div>

                  {/* Digital Signature */}
                  <div className="border-t border-slate-100 pt-5 grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Inspector Legal Full Name</label>
                      <input
                        type="text"
                        placeholder="David Njogu Kamau"
                        value={signatureName}
                        onChange={e => setSignatureName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-hidden"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Cryptographic Signature Value</label>
                      <input
                        type="text"
                        value={signatureUrl}
                        readOnly
                        className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-500"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-slate-900 text-white hover:bg-slate-800 py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition mt-6"
                  >
                    Certify & Finalize Audit Report
                  </button>
                </form>

                {/* Right Side: Log defects */}
                <div className="space-y-6 lg:col-span-1">
                  {/* Defect Finder panel */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">Log Minor/Major Defect finding</h4>
                    
                    <div className="space-y-3 mt-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Defect Type</label>
                        <select
                          value={execFindingType}
                          onChange={e => setExecFindingType(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs focus:outline-hidden"
                        >
                          <option value="Defect">Material Defect</option>
                          <option value="Damage">Physical Damage</option>
                          <option value="Authenticity_Claim">Replica Suspected</option>
                          <option value="Missing_Accessory">Missing Accessory</option>
                          <option value="Mismatch">Odometer Mismatch</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Severity</label>
                        <select
                          value={execFindingSeverity}
                          onChange={e => setExecFindingSeverity(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs focus:outline-hidden"
                        >
                          <option value="Minor">Minor</option>
                          <option value="Major">Major (Saves escrow hold)</option>
                          <option value="Critical">Critical (Decline escrow release)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Description</label>
                        <textarea
                          placeholder="Subtle scratch on edge of steel bezel bezel ring."
                          value={execFindingDesc}
                          onChange={e => setExecFindingDesc(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:outline-hidden h-16"
                        />
                      </div>

                      <button 
                        type="button"
                        onClick={handleAddFinding}
                        className="w-full bg-slate-100 text-slate-800 hover:bg-slate-200 py-2 rounded-lg text-xs font-bold transition"
                      >
                        Append Finding
                      </button>
                    </div>
                  </div>

                  {/* Findings checklist registry preview */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">Active defect logs ({addedFindings.length})</h4>
                    <div className="space-y-3 mt-3">
                      {addedFindings.map((f, i) => (
                        <div key={i} className="p-3 bg-rose-50 border border-rose-100 rounded-xl relative">
                          <span className="absolute top-2.5 right-2.5 px-1.5 py-0.5 rounded bg-rose-200 text-rose-800 text-[8px] font-bold tracking-wider uppercase">{f.severity}</span>
                          <p className="text-xs font-bold text-slate-800">{f.finding_type}</p>
                          <p className="text-[11px] text-slate-600 mt-1">{f.description}</p>
                          <p className="text-[9px] text-rose-700 italic mt-1">{f.reconciliation_recommendation}</p>
                        </div>
                      ))}
                      {addedFindings.length === 0 && (
                        <p className="text-slate-400 text-xs italic text-center py-4">No critical irregularities reported yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 shadow-xs text-center flex flex-col items-center justify-center">
                <ClipboardList className="w-12 h-12 text-slate-300" />
                <h3 className="font-bold text-slate-900 mt-4 tracking-tight">No Active Session selected</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">Please choose an "In_Progress" inspection order from the dropdown list above to launch the simulation studio.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: COMPLIANCE / ETHICS / INCIDENTS */}
        {activeTab === 'compliance' && (
          <div className="space-y-6" id="compliance_workspace">
            {/* Header banner */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-900 tracking-tight">Conflict of Interest & Ethical Safeguards</h3>
                <p className="text-xs text-slate-400 mt-0.5">Enforces strict separation of concerns to prevent collusion between merchants and field verification teams.</p>
              </div>
              <button 
                onClick={() => setShowAddIncident(true)}
                className="bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold px-4 py-2 rounded-xl transition"
              >
                Log Compliance Incident
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Incident log register */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs lg:col-span-2 space-y-4">
                <h3 className="text-xs font-bold text-slate-900 tracking-wider border-b border-slate-100 pb-3 uppercase">Active Investigations</h3>
                
                <div className="space-y-3">
                  {dbState.iipms_picker_incidents?.map(inc => {
                    const prof = dbState.iipms_picker_profiles.find(p => p.picker_id === inc.picker_id);
                    return (
                      <div key={inc.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl relative flex justify-between items-start gap-4">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[9px] font-bold uppercase">{inc.severity}</span>
                            <span className="font-mono text-xs font-bold text-slate-700">{inc.incident_type}</span>
                          </div>
                          <p className="text-xs text-slate-800 font-semibold mt-2">Inspector: {prof?.full_name}</p>
                          <p className="text-[11px] text-slate-600 mt-1">{inc.description}</p>
                          <p className="text-[10px] text-slate-400 mt-2">Logged Date: {inc.incident_date} • Status: <span className="font-bold text-slate-700">{inc.status}</span></p>
                        </div>
                        <button 
                          onClick={() => {
                            setDbState(prev => ({
                              ...prev,
                              iipms_picker_incidents: prev.iipms_picker_incidents.map(i => 
                                i.id === inc.id ? { ...i, status: 'Resolved' as const } : i
                              )
                            }));
                            triggerToast('Incident resolved.');
                          }}
                          className="text-xs text-slate-700 hover:text-slate-900 font-bold underline bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 shadow-2xs shrink-0"
                        >
                          Resolve Case
                        </button>
                      </div>
                    );
                  })}
                  {(!dbState.iipms_picker_incidents || dbState.iipms_picker_incidents.length === 0) && (
                    <p className="text-slate-400 text-xs italic text-center py-6">No ethical incidents reported. 100% compliance standing.</p>
                  )}
                </div>
              </div>

              {/* Conflict checks list */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs lg:col-span-1 space-y-4">
                <h3 className="text-xs font-bold text-slate-900 tracking-wider border-b border-slate-100 pb-3 uppercase">Verification Watchlist Checks</h3>
                <div className="space-y-3">
                  {dbState.iipms_picker_compliance_records?.map(cr => {
                    const prof = dbState.iipms_picker_profiles.find(p => p.picker_id === cr.picker_id);
                    return (
                      <div key={cr.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-slate-800">{cr.compliance_check_name}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{prof?.full_name}</p>
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[9px] font-bold uppercase">{cr.status}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Incident Onboarding Modal */}
            {showAddIncident && (
              <div className="fixed inset-0 z-40 bg-slate-900/60 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95">
                  <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 tracking-tight">Report Ethical Compliance Breach</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Log complaints regarding conflict of interest or inspection misconduct.</p>
                    </div>
                    <button onClick={() => setShowAddIncident(false)} className="text-slate-400 hover:text-slate-600">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleOnboardIncident} className="p-6 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Subject Inspector</label>
                      <select
                        value={incidentPickerId}
                        onChange={e => setIncidentPickerId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-hidden"
                        required
                      >
                        <option value="">-- Choose Inspector --</option>
                        {dbState.iipms_pickers.map(p => {
                          const prof = dbState.iipms_picker_profiles.find(prof => prof.picker_id === p.id);
                          return (
                            <option key={p.id} value={p.id}>
                              {prof?.full_name} ({p.picker_number})
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Incident Type</label>
                        <select
                          value={incidentType}
                          onChange={e => setIncidentType(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-hidden"
                        >
                          <option value="Conflict_of_Interest">Conflict of Interest</option>
                          <option value="Ethical_Breach">Ethical Breach</option>
                          <option value="Policy_Violation">Policy Violation</option>
                          <option value="Fraud_Suspicion">Fraud Suspicion</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Severity</label>
                        <select
                          value={incidentSeverity}
                          onChange={e => setIncidentSeverity(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-hidden"
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                          <option value="Critical">Critical</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Breach Investigation Notes</label>
                      <textarea
                        placeholder="Provide details about relationship with merchant or uncertified asset claims."
                        value={incidentDesc}
                        onChange={e => setIncidentDesc(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:bg-white focus:outline-hidden h-24"
                        required
                      />
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-rose-600 text-white hover:bg-rose-500 py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition mt-6"
                    >
                      Log Case File
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: EARNINGS & COMPENSATION */}
        {activeTab === 'earnings' && (
          <div className="space-y-6" id="earnings_workspace">
            {/* Header statistics banner */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-900 tracking-tight">Earning & Compensations Ledger</h3>
                <p className="text-xs text-slate-400 mt-0.5">Detailed accounting ledger tracking gross payouts, administrative fees splits, penalties, and payment disbursements.</p>
              </div>
              <div className="flex gap-4">
                <div className="text-right">
                  <span className="text-xs font-semibold text-slate-500">Gross Paid</span>
                  <p className="font-mono text-base font-bold text-slate-900">Ksh 4,000.00</p>
                </div>
                <div className="text-right border-l border-slate-100 pl-4">
                  <span className="text-xs font-semibold text-slate-500">System Revenue share</span>
                  <p className="font-mono text-base font-bold text-slate-900 text-emerald-600">Ksh 200.00</p>
                </div>
              </div>
            </div>

            {/* Ledger items table */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200">
                    <th className="p-4">Disbursement date</th>
                    <th className="p-4">Picker / Inspector</th>
                    <th className="p-4">Inspection ID</th>
                    <th className="p-4">Gross Amount</th>
                    <th className="p-4">Deductions</th>
                    <th className="p-4">Net Payout</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Release Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {dbState.iipms_picker_earnings?.map(earn => {
                    const prof = dbState.iipms_picker_profiles.find(p => p.picker_id === earn.picker_id);
                    return (
                      <tr key={earn.id} className="hover:bg-slate-50/50">
                        <td className="p-4 font-mono">{earn.recorded_at.split('T')[0]}</td>
                        <td className="p-4 font-semibold text-slate-700">{prof?.full_name}</td>
                        <td className="p-4 font-mono text-slate-400">{earn.inspection_id}</td>
                        <td className="p-4 font-mono font-medium">Ksh {Number(earn.gross_amount).toFixed(2)}</td>
                        <td className="p-4 font-mono text-rose-600">Ksh {Number(earn.fee_deductions).toFixed(2)}</td>
                        <td className="p-4 font-mono font-bold text-slate-900">Ksh {Number(earn.net_amount).toFixed(2)}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${earn.payment_status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            {earn.payment_status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          {earn.payment_status === 'Accrued' ? (
                            <button 
                              onClick={() => {
                                setDbState(prev => ({
                                  ...prev,
                                  iipms_picker_earnings: prev.iipms_picker_earnings.map(e => 
                                    e.id === earn.id ? { ...e, payment_status: 'Paid' as const } : e
                                  )
                                }));
                                triggerToast('Earning payout processed successfully.');
                              }}
                              className="bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition"
                            >
                              Disburse Funds
                            </button>
                          ) : (
                            <span className="text-slate-400 italic">Disbursed</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {(!dbState.iipms_picker_earnings || dbState.iipms_picker_earnings.length === 0) && (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-400 italic">No payouts logged yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 7: AUDIT */}
        {activeTab === 'audit' && (
          <div className="space-y-6" id="audit_workspace">
            {/* Telemetry log table */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="p-5 border-b border-slate-200 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-slate-900 tracking-tight">Audit Trail Database Logs</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Real-time immutable log index capturing actions on picker accounts and inspection outcomes.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <span className="text-xs font-semibold text-slate-500">Live Telemetry Active</span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200">
                      <th className="p-4">Timestamp</th>
                      <th className="p-4">Actor</th>
                      <th className="p-4">Action Type</th>
                      <th className="p-4">Table</th>
                      <th className="p-4">Record ID</th>
                      <th className="p-4">Payload Snap</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-mono">
                    {dbState.audit_logs?.filter(log => log.table_name?.startsWith('iipms_') || log.user_id === 'SYSTEM_IIPMS').map(log => (
                      <tr key={log.id} className="hover:bg-slate-50/50">
                        <td className="p-4 text-slate-500">{new Date(log.created_at).toLocaleTimeString()}</td>
                        <td className="p-4 font-semibold text-indigo-700">{log.user_id}</td>
                        <td className="p-4">
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-[10px] font-bold uppercase">{log.event_type || log.action_type}</span>
                        </td>
                        <td className="p-4 text-slate-500">{log.table_name}</td>
                        <td className="p-4 text-slate-400 truncate max-w-[120px]">{log.record_id}</td>
                        <td className="p-4 max-w-xs truncate text-[10px] text-slate-500">
                          {JSON.stringify(log.new_values || log.old_values)}
                        </td>
                      </tr>
                    ))}
                    {(!dbState.audit_logs || dbState.audit_logs.length === 0) && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-400 italic font-sans">No audit events generated. Perform database operations to trigger logs.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Accredit picker onboarding modal */}
      {showAddPicker && (
        <div className="fixed inset-0 z-40 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 tracking-tight">Onboard & Accredit Professional Picker</h3>
                <p className="text-xs text-slate-400 mt-0.5">Accredit a verified inspector profile. Requires background check and training validation.</p>
              </div>
              <button onClick={() => setShowAddPicker(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterPicker} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Profile Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Legal Full Name</label>
                  <input
                    type="text"
                    placeholder="David Njogu Kamau"
                    value={newPickerName}
                    onChange={e => setNewPickerName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:bg-white focus:outline-hidden"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Primary Email</label>
                  <input
                    type="email"
                    placeholder="david.njogu@safebuy.com"
                    value={newPickerEmail}
                    onChange={e => setNewPickerEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:bg-white focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Primary Phone</label>
                  <input
                    type="text"
                    placeholder="+254 711 506070"
                    value={newPickerPhone}
                    onChange={e => setNewPickerPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-hidden"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Passport / National ID</label>
                  <input
                    type="text"
                    placeholder="ID-29871034"
                    value={newPickerNationalId}
                    onChange={e => setNewPickerNationalId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-hidden"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Date of Birth</label>
                  <input
                    type="date"
                    value={newPickerDob}
                    onChange={e => setNewPickerDob(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              {/* Accreditations categories */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Accreditation Categories</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {['General Merchandise', 'Electronics', 'Luxury Goods', 'Motor Vehicles', 'Agricultural Products'].map(cat => {
                    const isSelected = selectedAccredCategories.includes(cat);
                    return (
                      <label key={cat} className={`flex items-center gap-2 p-2.5 border rounded-xl cursor-pointer hover:bg-slate-50/50 transition ${isSelected ? 'border-emerald-500 bg-emerald-50/30 font-semibold' : 'border-slate-200 bg-slate-50/20'}`}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {
                            if (isSelected) {
                              setSelectedAccredCategories(selectedAccredCategories.filter(c => c !== cat));
                            } else {
                              setSelectedAccredCategories([...selectedAccredCategories, cat]);
                            }
                          }}
                          className="rounded text-emerald-600 focus:ring-emerald-500"
                        />
                        {cat}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Professional Standing */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Region Code</label>
                  <select
                    value={newPickerRegion}
                    onChange={e => setNewPickerRegion(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-hidden"
                  >
                    <option value="KE-NBO">Nairobi (KE-NBO)</option>
                    <option value="KE-MSA">Mombasa (KE-MSA)</option>
                    <option value="KE-KIS">Kisumu (KE-KIS)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Picker Tier</label>
                  <select
                    value={newPickerAccred}
                    onChange={e => setNewPickerAccred(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-hidden"
                  >
                    <option value="Junior">Junior</option>
                    <option value="Senior">Senior</option>
                    <option value="Master">Master</option>
                    <option value="Specialist">Specialist</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Employment</label>
                  <select
                    value={newPickerEmployment}
                    onChange={e => setNewPickerEmployment(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-hidden"
                  >
                    <option value="Independent">Independent</option>
                    <option value="Company_Employed">Company Employed</option>
                    <option value="Platform_Employed">Platform Employed</option>
                  </select>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-slate-900 text-white hover:bg-slate-800 py-3 rounded-xl text-xs font-bold tracking-wider uppercase transition mt-6"
              >
                Accredit & Onboard Professional
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
