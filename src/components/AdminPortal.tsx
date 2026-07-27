import React, { useState, useMemo } from 'react';
import { DbState } from '../types';
import { 
  Building, Users, Shield, TrendingUp, Coins, Calendar, FileText,
  Search, Filter, Download, Plus, Check, AlertCircle, RefreshCw, 
  ArrowUpRight, ArrowDownRight, UserCheck, Settings, Mail, Bell, 
  HelpCircle, Sparkles, PieChart, BarChart2, DollarSign, BookOpen, 
  Activity, Briefcase, FileSpreadsheet, Send, ShieldAlert, CheckSquare, Clock
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Legend, PieChart as RePieChart, Pie, Cell } from 'recharts';

interface AdminPortalProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export default function AdminPortal({ dbState, setDbState }: AdminPortalProps) {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'dashboards' | 'bi' | 'reports' | 'collections' | 'finance' | 'crm' | 'hr' | 'settings' | 'pricing_fees'>('pricing_fees');

  // Sub-tabs for Dashboards
  const [dashboardSubTab, setDashboardSubTab] = useState<'executive' | 'operations' | 'compliance' | 'ai'>('executive');

  // Common Notification State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // --- LOCAL MUTABLE SIMULATION STATES ---

  // 1. BI States
  const [biForecastPeriod, setBiForecastPeriod] = useState<'3months' | '6months' | '12months'>('6months');
  const [biCategoryFilter, setBiCategoryFilter] = useState('all');

  // 2. Reports Center States
  const [reportSearch, setReportSearch] = useState('');
  const [reportType, setReportType] = useState<'all' | 'financial' | 'fraud' | 'escrow' | 'merchant'>('all');
  const [reportRange, setReportRange] = useState('30days');

  // 3. Collections States
  const [ptpSearch, setPtpSearch] = useState('');
  const [selectedCollector, setSelectedCollector] = useState('all');
  const [ptpList, setPtpList] = useState([
    { id: 'PTP-101', buyer: 'Grace Mwangi', amount: 84000, dueDate: '2026-07-20', status: 'Pending', riskScore: 84, collector: 'Alvin Kirimi' },
    { id: 'PTP-102', buyer: 'Silas Kemboi', amount: 154000, dueDate: '2026-07-22', status: 'Promise Kept', riskScore: 32, collector: 'David Mwangi' },
    { id: 'PTP-103', buyer: 'Amara Diop', amount: 45000, dueDate: '2026-07-19', status: 'Overdue', riskScore: 91, collector: 'Alvin Kirimi' },
    { id: 'PTP-104', buyer: 'Musa Keita', amount: 210000, dueDate: '2026-07-25', status: 'Pending', riskScore: 48, collector: 'Susan Wanjiku' }
  ]);
  const [newPtp, setNewPtp] = useState({ buyer: '', amount: '', dueDate: '', collector: 'Alvin Kirimi' });

  // 4. Finance & Treasury States
  const [reconciliationStatus, setReconciliationStatus] = useState<'unreconciled' | 'reconciling' | 'success'>('unreconciled');
  const [escrowFilterStatus, setEscrowFilterStatus] = useState('all');
  const [payoutRequests, setPayoutRequests] = useState([
    { id: 'OVR-101', orderNo: 'SB-ORD-1193', type: 'Dispute Release Override', reason: 'Dispute Raised (Cargo Handover Delay Claim)', evidence: 'Buyer Filed Claim #3902. Photo verification pending.', status: 'Pending L2 Signature', signs: ['Admin (Approved)', 'Compliance Director (Pending)'], amount: 150000 },
    { id: 'OVR-102', orderNo: 'SB-ORD-90123', type: 'Compliance Hold', reason: 'Risk Review (High Velocity Transaction Limit)', evidence: 'Merchant daily sales exceeded trust limit tier.', status: 'Dual-Approved', signs: ['Admin (Approved)', 'Compliance Director (Approved)'], amount: 320000 },
    { id: 'OVR-103', orderNo: 'SB-ORD-4412', type: 'Fraud AML Hold', reason: 'AML Investigation Hold on suspected transfer', evidence: 'Account flag by Central Bank suspicious activity index.', status: 'Pending L1 Signature', signs: ['Admin (Pending)', 'Compliance Director (Approved)'], amount: 64000 }
  ]);

  // Compliance intervention input states
  const [newOverrideOrderNo, setNewOverrideOrderNo] = useState('');
  const [newOverrideType, setNewOverrideType] = useState('Dispute Release Override');
  const [newOverrideReason, setNewOverrideReason] = useState('');
  const [newOverrideEvidence, setNewOverrideEvidence] = useState('');
  const [newOverrideAmount, setNewOverrideAmount] = useState('');

  // 5. CRM Customer 360 States
  const [crmSearch, setCrmSearch] = useState('');
  const [selectedCrmUser, setSelectedCrmUser] = useState<any>(null);
  const [crmTickets, setCrmTickets] = useState([
    { id: 'TKT-501', title: 'Payment mismatch in Escrow #42', user: 'Silas Kemboi', status: 'Open', priority: 'High', date: '2026-07-18' },
    { id: 'TKT-502', title: 'Wrong dispatch code error', user: 'Amara Diop', status: 'In_Progress', priority: 'Medium', date: '2026-07-19' },
    { id: 'TKT-503', title: 'Incomplete API documentation query', user: 'Tech Hub Developer', status: 'Resolved', priority: 'Low', date: '2026-07-15' }
  ]);
  const [ticketResponse, setTicketResponse] = useState('');

  // 6. HR & Onboarding Workflow States
  const [hrSearch, setHrSearch] = useState('');
  const [employees, setEmployees] = useState([
    { id: 'EMP-01', name: 'Alvin Kirimi', dept: 'Collections & Risk', role: 'Senior Collector', email: 'a.kirimi@safebuy.internal', onboardStage: 'Complete', status: 'Active' },
    { id: 'EMP-02', name: 'Susan Wanjiku', dept: 'Collections & Risk', role: 'Collector Associate', email: 's.wanjiku@safebuy.internal', onboardStage: 'Complete', status: 'Active' },
    { id: 'EMP-03', name: 'David Mwangi', dept: 'Finance & Escrow', role: 'Reconciliation Officer', email: 'd.mwangi@safebuy.internal', onboardStage: 'Complete', status: 'Active' },
    { id: 'EMP-04', name: 'Mercy Jebet', dept: 'Operations', role: 'Logistics Supervisor', email: 'm.jebet@safebuy.internal', onboardStage: 'Verification', status: 'Pending Activation' }
  ]);
  const [onboardingChecks, setOnboardingChecks] = useState({
    itDeviceAssigned: false,
    securityRbacProvisioned: false,
    financePayrollSetup: false,
    trainingModulesCleared: false
  });
  const [isAddingEmployee, setIsAddingEmployee] = useState(false);
  const [newEmp, setNewEmp] = useState({ name: '', dept: 'Operations', role: '', email: '' });

  // 7. System Settings States
  const [settingsForm, setSettingsForm] = useState({
    platformBranding: 'Safe Buy Kenya Ltd',
    escrowCommissionPct: '2.5',
    maxHoldDurationDays: '14',
    featureMaintenanceMode: false,
    featureAIGrounding: true,
    fraudRiskThreshold: '75',
    amlLimitKes: '1000000',
    kycRequirementStrict: true
  });
  const [settingsAuditTrail, setSettingsAuditTrail] = useState([
    { timestamp: '2026-07-19 04:30', user: 'root@safebuy.internal', field: 'fraudRiskThreshold', oldVal: '80', newVal: '75' },
    { timestamp: '2026-07-18 11:15', user: 'finance-lead@safebuy.internal', field: 'escrowCommissionPct', oldVal: '3.0', newVal: '2.5' }
  ]);

  // Pricing & Fee Management States
  const [newRuleType, setNewRuleType] = useState('ESCROW_TRUST_FEE');
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleRate, setNewRuleRate] = useState<number>(1.5);
  const [newRuleFixed, setNewRuleFixed] = useState<number>(50);
  const [newRuleMin, setNewRuleMin] = useState<number>(50);
  const [newRuleMax, setNewRuleMax] = useState<number>(1500);
  const [newRulePayer, setNewRulePayer] = useState<'Buyer' | 'Merchant'>('Buyer');

  const [newContractPartner, setNewContractPartner] = useState('');
  const [newContractType, setNewContractType] = useState<'Merchant' | 'PSP' | 'Courier' | 'Insurance'>('Merchant');
  const [newContractRef, setNewContractRef] = useState('');
  const [newContractRate, setNewContractRate] = useState<number>(2.0);
  const [newContractFixed, setNewContractFixed] = useState<number>(50);

  const [simPrice, setSimPrice] = useState<number>(25000);
  const [simPayer, setSimPayer] = useState<'Buyer' | 'Merchant'>('Buyer');
  const [pricingSubTab, setPricingSubTab] = useState<'rules' | 'contracts' | 'simulator' | 'audit'>('rules');

  // AI-generated summary simulation text
  const aiExecutiveBriefing = useMemo(() => {
    return `**AI EXECUTIVE BRIEFING (July 19, 2026)**:
- **Finance**: Success fee revenue is tracking **14.2% above** forecast due to high-value solar energy transactions. Escrow isolation reservoirs hold KES **42.1M** securely.
- **Risk & Collections**: PTP recovery campaigns have hit a **78% success rate**, driven by the automated SMS sequence. We recommend prioritizing Alvin Kirimi’s high-risk docket.
- **Onboarding**: 1 operations team member is in the queue, awaiting active Security Role allocation. All systems operating at nominal latency.`;
  }, []);

  // --- CALCULATIONS & DERIVATIONS ---

  // CRM Users List
  const crmUsers = useMemo(() => {
    return dbState.user_profiles.map(p => {
      const user = dbState.users.find(u => u.id === p.user_id);
      const userEmail = user?.email || '';
      const userMobile = user?.mobile_number || '';
      const userStatus = user?.account_status || 'Active';
      const wallets = dbState.buyer_wallets.find(w => w.buyer_id === p.user_id) || { balance: 0 };
      const orders = dbState.oms_orders.filter(o => o.buyer_id === p.user_id);
      
      return {
        ...p,
        email: userEmail,
        mobile: userMobile,
        status: userStatus,
        walletBalance: wallets.balance,
        ordersCount: orders.length,
        totalSpent: orders.reduce((sum, o) => {
          const pb = dbState.oms_order_price_breakdowns.find(breakdown => breakdown.order_id === o.id);
          return sum + (pb?.total_payable || 120000);
        }, 0)
      };
    });
  }, [dbState.user_profiles, dbState.users, dbState.buyer_wallets, dbState.oms_orders, dbState.oms_order_price_breakdowns]);

  // Filtered CRM Users based on search
  const filteredCrmUsers = useMemo(() => {
    if (!crmSearch) return crmUsers;
    const s = crmSearch.toLowerCase();
    return crmUsers.filter(u => 
      u.first_name.toLowerCase().includes(s) || 
      u.last_name.toLowerCase().includes(s) || 
      u.email.toLowerCase().includes(s) ||
      u.national_id?.includes(s)
    );
  }, [crmUsers, crmSearch]);

  // HR Search Filter
  const filteredEmployees = useMemo(() => {
    if (!hrSearch) return employees;
    const s = hrSearch.toLowerCase();
    return employees.filter(e => 
      e.name.toLowerCase().includes(s) || 
      e.dept.toLowerCase().includes(s) || 
      e.role.toLowerCase().includes(s)
    );
  }, [employees, hrSearch]);

  // PTP Filtered List
  const filteredPtps = useMemo(() => {
    let result = ptpList;
    if (ptpSearch) {
      const s = ptpSearch.toLowerCase();
      result = result.filter(p => p.buyer.toLowerCase().includes(s));
    }
    if (selectedCollector !== 'all') {
      result = result.filter(p => p.collector === selectedCollector);
    }
    return result;
  }, [ptpList, ptpSearch, selectedCollector]);

  // Escrow records
  const escrowRecords = useMemo(() => {
    return dbState.oms_orders.map(o => {
      const merchantObj = dbState.merchants.find(m => m.id === 'merchant-joe') || { name: 'Direct Merchant' };
      const buyerObj = dbState.user_profiles.find(b => b.user_id === o.buyer_id) || { first_name: 'Regular', last_name: 'Buyer' };
      const pb = dbState.oms_order_price_breakdowns.find(breakdown => breakdown.order_id === o.id);
      return {
        id: o.id,
        orderNo: o.order_number,
        escrowAmount: pb?.total_payable || 145000,
        status: o.escrow_status || 'Isolated_In_Escrow',
        buyerName: `${buyerObj.first_name} ${buyerObj.last_name}`,
        merchantName: merchantObj.name,
        date: o.created_at.substring(0, 10)
      };
    });
  }, [dbState.oms_orders, dbState.merchants, dbState.user_profiles, dbState.oms_order_price_breakdowns]);

  // Filtered Escrow Records
  const filteredEscrows = useMemo(() => {
    if (escrowFilterStatus === 'all') return escrowRecords;
    return escrowRecords.filter(e => e.status === escrowFilterStatus);
  }, [escrowRecords, escrowFilterStatus]);

  // Total escrow stats
  const escrowTotalValue = useMemo(() => {
    return escrowRecords.reduce((sum, e) => sum + e.escrowAmount, 0);
  }, [escrowRecords]);

  // Charts data
  const weeklyBiData = [
    { week: 'WK 25', Revenue: 1450000, Escrow: 12000000, FraudAlerts: 4 },
    { week: 'WK 26', Revenue: 1850000, Escrow: 14500000, FraudAlerts: 1 },
    { week: 'WK 27', Revenue: 2100000, Escrow: 18400000, FraudAlerts: 2 },
    { week: 'WK 28', Revenue: 2450000, Escrow: 22100000, FraudAlerts: 0 },
    { week: 'WK 29', Revenue: 2890000, Escrow: 29500000, FraudAlerts: 3 },
    { week: 'WK 30', Revenue: 3450000, Escrow: 42100000, FraudAlerts: 1 },
  ];

  const collectorPerformanceData = [
    { name: 'Alvin Kirimi', Recovered: 840000, Promised: 1200000 },
    { name: 'Susan Wanjiku', Recovered: 620000, Promised: 750000 },
    { name: 'David Mwangi', Recovered: 450000, Promised: 500000 }
  ];

  const categoryShareData = [
    { name: 'Solar & Energy', value: 55 },
    { name: 'Consumer Electronics', value: 25 },
    { name: 'Wholesale Agri', value: 12 },
    { name: 'Others', value: 8 },
  ];
  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899'];

  // --- HANDLERS ---

  // 1. Log Promise to Pay
  const handleAddPtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPtp.buyer || !newPtp.amount || !newPtp.dueDate) {
      showToast('Please enter buyer, amount, and due date.', 'error');
      return;
    }

    const p: any = {
      id: `PTP-${Math.floor(100 + Math.random() * 900)}`,
      buyer: newPtp.buyer,
      amount: parseFloat(newPtp.amount),
      dueDate: newPtp.dueDate,
      status: 'Pending',
      riskScore: Math.floor(30 + Math.random() * 60),
      collector: newPtp.collector
    };

    setPtpList(prev => [p, ...prev]);
    setNewPtp({ buyer: '', amount: '', dueDate: '', collector: 'Alvin Kirimi' });
    showToast('New Promise to Pay logged successfully!');
  };

  // 2. Trigger Campaign
  const triggerCampaign = (type: 'SMS' | 'Email') => {
    showToast(`Automated ${type} Collections sequence blasted to all high-risk overdue customers!`, 'info');
  };

  // 3. Dual-Sign Compliance Override Handler
  const approvePayout = (id: string) => {
    setPayoutRequests(prev => prev.map(p => {
      if (p.id === id) {
        const updatedSigns = [...p.signs];
        let nextStatus = p.status;

        if (p.status === 'Pending L1 Signature') {
          updatedSigns[0] = 'Admin (Approved)';
          nextStatus = 'Pending L2 Signature';
          showToast(`L1 sign-off completed for ${id}. Awaiting compliance director review.`, 'info');
        } else if (p.status === 'Pending L2 Signature') {
          updatedSigns[1] = 'Compliance Director (Approved)';
          nextStatus = 'Dual-Approved';
          showToast(`L2 dual sign-off completed for ${id}! Direct trust override settlement approved.`, 'success');
        }

        // Write immutable compliance entry to system audit logs
        const auditEntry = {
          id: `OVR-LOG-${Math.floor(1000 + Math.random() * 9000)}`,
          user: 'System Compliance Board',
          action: 'TRUST_OVERRIDE_SIGNED',
          field: 'escrow_status',
          oldValue: p.status,
          newValue: nextStatus,
          timestamp: new Date().toISOString(),
          details: `Dual-Signature escalation completed on order #${p.orderNo}. Reason: ${p.reason}. Evidence: ${p.evidence}`
        };

        if (dbState && setDbState) {
          setDbState(statePrev => ({
            ...statePrev,
            pricing_audit_logs: [auditEntry, ...(statePrev.pricing_audit_logs || [])]
          }));
        }

        return { ...p, status: nextStatus, signs: updatedSigns };
      }
      return p;
    }));
  };

  const handleNewOverrideSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOverrideOrderNo || !newOverrideReason || !newOverrideEvidence) {
      showToast('All compliance override fields are mandatory!', 'error');
      return;
    }

    const ovrId = `OVR-${Math.floor(100 + Math.random() * 900)}`;
    const amt = parseFloat(newOverrideAmount) || 0;

    const newOvr = {
      id: ovrId,
      orderNo: newOverrideOrderNo,
      type: newOverrideType,
      reason: newOverrideReason,
      evidence: newOverrideEvidence,
      status: 'Pending L1 Signature',
      signs: ['Admin (Pending)', 'Compliance Director (Approved)'],
      amount: amt
    };

    setPayoutRequests(prev => [newOvr, ...prev]);

    // Save to global audit log as immutable log
    const auditEntry = {
      id: `OVR-LOG-INIT-${Math.floor(1000 + Math.random() * 9000)}`,
      user: 'Administrator Office',
      action: 'ESCROW_OVERRIDE_INITIALIZED',
      field: 'compliance_hold',
      oldValue: 'None',
      newValue: 'Pending L1 Signature',
      timestamp: new Date().toISOString(),
      details: `Compliance Intervention hold initialized on order #${newOverrideOrderNo} for ${newOverrideType}. Reason: ${newOverrideReason}`
    };

    if (dbState && setDbState) {
      setDbState(statePrev => ({
        ...statePrev,
        pricing_audit_logs: [auditEntry, ...(statePrev.pricing_audit_logs || [])]
      }));
    }

    // Reset inputs
    setNewOverrideOrderNo('');
    setNewOverrideReason('');
    setNewOverrideEvidence('');
    setNewOverrideAmount('');

    showToast(`Compliance Intervention hold ${ovrId} registered. Awaiting L1 signature.`, 'success');
  };

  // 4. Trigger bank reconciliation process
  const runBankReconciliation = () => {
    setReconciliationStatus('reconciling');
    setTimeout(() => {
      setReconciliationStatus('success');
      showToast('Treasury match complete! 419 transactions verified against Co-operative Bank ledger.');
    }, 1500);
  };

  // 5. Save Ticket Response
  const replyCrmTicket = (id: string) => {
    if (!ticketResponse.trim()) {
      showToast('Response cannot be empty.', 'error');
      return;
    }
    setCrmTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'Resolved' } : t));
    showToast('Ticket reply dispatched & CRM historical log saved.');
    setTicketResponse('');
  };

  // 6. Complete Operational Staff Onboarding
  const verifyOnboardingStage = (empId: string) => {
    if (!onboardingChecks.itDeviceAssigned || !onboardingChecks.securityRbacProvisioned || 
        !onboardingChecks.financePayrollSetup || !onboardingChecks.trainingModulesCleared) {
      showToast('All 4 compliance stages must be checked before final activation.', 'error');
      return;
    }

    setEmployees(prev => prev.map(e => e.id === empId ? { ...e, status: 'Active', onboardStage: 'Complete' } : e));
    showToast('Operational safety checklist passed! Employee access token activated.');
    
    // Clear onboarding checklist checks for next test
    setOnboardingChecks({
      itDeviceAssigned: false,
      securityRbacProvisioned: false,
      financePayrollSetup: false,
      trainingModulesCleared: false
    });
  };

  // Add new employee manual
  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmp.name || !newEmp.role || !newEmp.email) {
      showToast('Please enter employee name, role, and corporate email.', 'error');
      return;
    }

    const n = {
      id: `EMP-${Math.floor(10 + Math.random() * 90)}`,
      name: newEmp.name,
      dept: newEmp.dept,
      role: newEmp.role,
      email: newEmp.email,
      onboardStage: 'Verification',
      status: 'Pending Activation'
    };

    setEmployees(prev => [...prev, n]);
    setIsAddingEmployee(false);
    setNewEmp({ name: '', dept: 'Operations', role: '', email: '' });
    showToast('Employee added to onboarding queue. Compliance validation required.');
  };

  // 7. Save Dynamic Settings with Audit trail
  const saveSetting = (field: string, val: any) => {
    const oldVal = (settingsForm as any)[field];
    setSettingsForm(prev => ({ ...prev, [field]: val }));
    
    // Log to settings audit
    const newLog = {
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      user: 'root@safebuy.internal',
      field,
      oldVal: String(oldVal),
      newVal: String(val)
    };
    setSettingsAuditTrail(prev => [newLog, ...prev]);
    showToast(`Setting "${field}" updated. Version control audit saved!`);
  };

  // Export mock report files
  const triggerExport = (reportId: string, format: 'CSV' | 'Excel' | 'PDF') => {
    showToast(`Compiling schema and exporting "${reportId}" in ${format} format...`);
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 font-sans" id="admin_portal_layout">
      {/* Toast Alert Banner */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 transition-all duration-300 transform translate-y-0 ${
          toast.type === 'success' ? 'bg-indigo-600 text-white' : 
          toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-white'
        }`} id="admin_toast_alert">
          {toast.type === 'success' ? <CheckCircleIcon className="h-5 w-5 shrink-0" /> : <AlertCircle className="h-5 w-5 shrink-0" />}
          <span className="text-sm font-semibold">{toast.message}</span>
        </div>
      )}

      {/* ADMIN CONTROL HEADER */}
      <div className="bg-slate-900 text-white px-8 py-5 flex flex-col lg:flex-row items-center justify-between gap-4 border-b border-slate-800">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-tr from-indigo-600 to-indigo-500 rounded-xl">
            <Building className="h-6 w-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black tracking-tight">Enterprise Operations Portal (EOP)</h2>
              <span className="bg-indigo-900 text-indigo-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-700">Root Admin</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">Global command center managing multiple departments, dynamic risk systems, audit trails, and treasury settlements.</p>
          </div>
        </div>

        {/* Rapid Actions */}
        <div className="flex items-center gap-2">
          <button 
            onClick={runBankReconciliation}
            className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl border border-slate-700 flex items-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Quick Reconcile
          </button>
          <button 
            onClick={() => {
              setActiveTab('settings');
              showToast('Scrolled to critical compliance settings', 'info');
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all cursor-pointer"
          >
            <Settings className="h-3.5 w-3.5" />
            System Parameters
          </button>
        </div>
      </div>

      {/* NAVIGATION TABS BAR */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40 px-8 flex overflow-x-auto gap-2">
        {[
          { id: 'dashboards', label: 'Dashboards', icon: BarChart2 },
          { id: 'bi', label: 'BI Workspace', icon: PieChart },
          { id: 'reports', label: 'Reports Center', icon: FileText },
          { id: 'pricing_fees', label: 'Pricing & Fee Centre', icon: DollarSign },
          { id: 'collections', label: 'Collections', icon: ShieldAlert },
          { id: 'finance', label: 'Finance & Treasury', icon: Coins },
          { id: 'crm', label: 'Customer 360 CRM', icon: Users },
          { id: 'hr', label: 'HR Onboarding', icon: UserCheck },
          { id: 'settings', label: 'Dynamic Settings', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-4 text-xs font-bold uppercase tracking-wider border-b-2 flex items-center gap-2.5 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'border-indigo-600 text-indigo-600 font-black' 
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* CENTRAL MODULE WRAPPER */}
      <div className="p-8">

        {/* --- 1. DASHBOARDS PANEL --- */}
        {activeTab === 'dashboards' && (
          <div className="space-y-8" id="admin_dashboards_container">
            {/* Horizontal Sub tab selection */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
                {[
                  { id: 'executive', label: 'Executive Command' },
                  { id: 'operations', label: 'Operations & Delivery' },
                  { id: 'compliance', label: 'Compliance & AML' },
                  { id: 'ai', label: 'AI Agent Monitor' }
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setDashboardSubTab(st.id as any)}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      dashboardSubTab === st.id ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {/* Saved View Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-400">View Configuration:</span>
                <select className="bg-white border border-slate-200 text-xs px-3 py-1.5 rounded-lg text-slate-600 outline-none">
                  <option>Standard Corporate View</option>
                  <option>Nightly Settlement View</option>
                  <option>AML Exception Review</option>
                </select>
              </div>
            </div>

            {/* Sub-tab 1: Executive Control */}
            {dashboardSubTab === 'executive' && (
              <div className="space-y-8 animate-fadeIn">
                {/* AI Executive Summary Card */}
                <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl border border-slate-700 p-6 shadow-lg text-white flex flex-col md:flex-row gap-6 items-start">
                  <div className="p-3 bg-indigo-600/30 rounded-xl border border-indigo-500/30 text-indigo-400">
                    <Sparkles className="h-6 w-6 animate-pulse" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="text-xs uppercase font-bold text-indigo-400 tracking-wider">Strategic Recommendation Agent</span>
                      <span className="bg-emerald-900/40 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-md border border-emerald-800">Operational Health: Optimum</span>
                    </div>
                    <div className="text-sm leading-relaxed text-slate-300" dangerouslySetInnerHTML={{ __html: aiExecutiveBriefing.replace(/\n/g, '<br/>') }} />
                  </div>
                </div>

                {/* KPI metrics row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Escrow Isolation Vol</span>
                    <div className="flex items-baseline justify-between mt-2">
                      <h3 className="text-2xl font-black font-mono">KES {(escrowTotalValue || 42100000).toLocaleString()}</h3>
                      <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                        +18.4%
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2 font-mono">Hold duration limit: {settingsForm.maxHoldDurationDays} Days</p>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Success Fee Revenue</span>
                    <div className="flex items-baseline justify-between mt-2">
                      <h3 className="text-2xl font-black font-mono text-indigo-600">KES 2,890,450</h3>
                      <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                        +12.1%
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2">Platform rate: {settingsForm.escrowCommissionPct}% per checkout</p>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Active Onboarded Merchants</span>
                    <div className="flex items-baseline justify-between mt-2">
                      <h3 className="text-2xl font-black font-mono">{dbState.merchants.length} Accounts</h3>
                      <span className="text-xs text-slate-400 font-bold">100% Verified</span>
                    </div>
                    <p className="text-[10px] text-emerald-600 mt-2">0 Suspended, {dbState.merchants.filter(m => m.status === 'Active').length} Active</p>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Trust & Complaints Resolution</span>
                    <div className="flex items-baseline justify-between mt-2">
                      <h3 className="text-2xl font-black font-mono">98.2%</h3>
                      <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                        +0.8%
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2">Avg complaint time: 4.1 Hrs</p>
                  </div>
                </div>

                {/* Chart Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Revenue area chart */}
                  <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <div className="flex items-center justify-between mb-6">
                      <h4 className="text-sm font-bold text-slate-800">Executive Financial & Platform Volume Progression</h4>
                      <div className="flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-indigo-600"></span>
                        <span className="text-xs text-slate-400 mr-4">KES Revenue</span>
                        <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                        <span className="text-xs text-slate-400">Escrow Isolation</span>
                      </div>
                    </div>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={weeklyBiData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="week" />
                          <YAxis />
                          <Tooltip />
                          <Area type="monotone" dataKey="Revenue" stroke="#6366f1" fill="#6366f1" fillOpacity={0.05} strokeWidth={2.5} />
                          <Area type="monotone" dataKey="Escrow" stroke="#10b981" fill="#10b981" fillOpacity={0.02} strokeWidth={2} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Share chart */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 mb-4">Volume Share by Category</h4>
                      <div className="h-44 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <RePieChart>
                            <Pie
                              data={categoryShareData}
                              cx="50%"
                              cy="50%"
                              innerRadius={50}
                              outerRadius={70}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {categoryShareData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </RePieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs border-t border-slate-100 pt-3">
                      {categoryShareData.map((c, i) => (
                        <div key={c.name} className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[i] }} />
                          <span className="text-slate-500 truncate">{c.name} ({c.value}%)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Sub-tab 2: Operations */}
            {dashboardSubTab === 'operations' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Pending Escrow Shipments</span>
                    <h3 className="text-2xl font-black font-mono text-amber-600 mt-2">
                      {dbState.oms_orders.filter(o => o.overall_status === 'Processing' || o.overall_status === 'Created').length} Orders
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-2">Awaiting courier dispatch confirmation.</p>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Active Transit Shipments</span>
                    <h3 className="text-2xl font-black font-mono text-indigo-600 mt-2">
                      {dbState.oms_orders.filter(o => o.logistics_status === 'In_Transit').length} Shipments
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-2">Monitored by Independent Picker agents.</p>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Logistics Partner Verification</span>
                    <h3 className="text-2xl font-black font-mono text-emerald-600 mt-2">100% Operational</h3>
                    <p className="text-[10px] text-slate-400 mt-2">SLA delivery rate: 99.4%</p>
                  </div>
                </div>

                {/* Operations exceptions / tracking list */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                  <h4 className="text-sm font-bold text-slate-800 mb-4">Operations & Delivery Monitor Desk</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left text-slate-500">
                      <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-100">
                        <tr>
                          <th className="py-3 px-4">Order Ref</th>
                          <th className="py-3 px-4">Logistics Status</th>
                          <th className="py-3 px-4">Escrow Status</th>
                          <th className="py-3 px-4">Transit Provider</th>
                          <th className="py-3 px-4">Courier Contact</th>
                          <th className="py-3 px-4">Update Stamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {dbState.oms_orders.map(o => (
                          <tr key={o.id} className="hover:bg-slate-50/50">
                            <td className="py-3.5 px-4 font-bold text-indigo-600">#{o.order_number}</td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                o.logistics_status === 'Delivered' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                                o.logistics_status === 'In_Transit' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100 animate-pulse' :
                                'bg-amber-50 text-amber-600 border border-amber-100'
                              }`}>
                                {o.logistics_status || 'Pending_Dispatch'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="text-slate-600">{o.escrow_status || 'Isolated_In_Escrow'}</span>
                            </td>
                            <td className="py-3.5 px-4 font-sans text-slate-700">Safe Logistics Corp</td>
                            <td className="py-3.5 px-4 font-sans text-slate-500">+254 711 029283</td>
                            <td className="py-3.5 px-4 font-sans text-slate-400">{o.updated_at.substring(0, 16).replace('T', ' ')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Sub-tab 3: Compliance & AML */}
            {dashboardSubTab === 'compliance' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Compliance Summary */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                    <h4 className="text-sm font-bold text-slate-800 mb-4">Risk & Anti-Money Laundering Safeguards</h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-rose-50 border border-rose-100 rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-rose-100 text-rose-600 rounded-lg">
                            <ShieldAlert className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-800">AML Threshold Triggers</span>
                            <p className="text-[10px] text-slate-500">Transfers exceeding KES {(parseFloat(settingsForm.amlLimitKes)).toLocaleString()}</p>
                          </div>
                        </div>
                        <span className="bg-rose-100 text-rose-700 font-bold font-mono text-[10px] px-2.5 py-1 rounded-md">
                          Strict Lock Enabled
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-100 rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                            <Check className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-800">Suspicious Identity Score Filter</span>
                            <p className="text-[10px] text-slate-500">Dynamic IP geolocation mismatch blocking</p>
                          </div>
                        </div>
                        <span className="text-xs font-bold font-mono text-emerald-600">
                          Active - Threshold: {settingsForm.fraudRiskThreshold}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Policy Settings card */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 mb-2">Platform KYC Compliance Parameter</h4>
                      <p className="text-xs text-slate-500 leading-relaxed mb-4">
                        Merchant registrations require immediate validation of CR12 corporate structures, KRA PIN numbers, and National ID photo biometric cross-matches.
                      </p>
                      <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-150">
                        <span className="text-xs font-bold text-slate-700">Enforce Strict Registration Flow:</span>
                        <span className={`px-3 py-1 text-[10px] font-bold rounded-lg border uppercase tracking-wider ${
                          settingsForm.kycRequirementStrict ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-slate-200 border-slate-300 text-slate-600'
                        }`}>
                          {settingsForm.kycRequirementStrict ? 'Mandatory' : 'Optional'}
                        </span>
                      </div>
                    </div>

                    <button 
                      onClick={() => saveSetting('kycRequirementStrict', !settingsForm.kycRequirementStrict)}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all cursor-pointer mt-4"
                    >
                      Toggle Strict Verification Rule
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Sub-tab 4: AI Agent Monitor */}
            {dashboardSubTab === 'ai' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 space-y-6 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">AGAODIP AI Agent Cluster Health & Diagnostics</h4>
                    <p className="text-xs text-slate-500 mt-1">Autonomous decision models tracking automated contract logic, risk predictions, and dispute draft engines.</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-bold bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
                    <Sparkles className="h-4 w-4 animate-spin" />
                    AGAODIP Live Agent
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-150">
                    <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Predictive Recovery Rate</span>
                    <h4 className="text-lg font-black font-mono text-slate-800 mt-1">84.2% Accurate</h4>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-150">
                    <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Agent Autonomy Ratio</span>
                    <h4 className="text-lg font-black font-mono text-emerald-600 mt-1">94.0% Automatic</h4>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-150">
                    <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Average Inference Latency</span>
                    <h4 className="text-lg font-black font-mono text-indigo-600 mt-1">112ms</h4>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-150">
                    <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Prompt Sandbox Shield</span>
                    <h4 className="text-lg font-black font-mono text-emerald-600 mt-1">Lock Protected</h4>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* --- 2. BUSINESS INTELLIGENCE WORKSPACE --- */}
        {activeTab === 'bi' && (
          <div className="space-y-8" id="bi_workspace_tab">
            <div className="bg-white rounded-2xl border border-slate-200 p-8 space-y-6 shadow-xs">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-100 pb-6">
                <div>
                  <h3 className="text-base font-bold text-slate-800">Predictive BI & Forecasting Desk</h3>
                  <p className="text-xs text-slate-500">Run linear auto-regression forecasting model based on Safe Buy transaction registers.</p>
                </div>

                {/* BI Options */}
                <div className="flex items-center gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 mr-2">Trend Horizon:</label>
                    <select 
                      value={biForecastPeriod}
                      onChange={(e) => setBiForecastPeriod(e.target.value as any)}
                      className="bg-slate-50 border border-slate-200 text-xs rounded-lg px-2.5 py-1.5 text-slate-700 outline-none"
                    >
                      <option value="3months">Next 3 Months</option>
                      <option value="6months">Next 6 Months</option>
                      <option value="12months">Next 12 Months</option>
                    </select>
                  </div>

                  <button 
                    onClick={() => showToast('Predictive linear model recalibrated using K-means clustering.', 'success')}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Run Model
                  </button>
                </div>
              </div>

              {/* Forecast Simulation graph */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-3 bg-slate-55 rounded-xl border border-slate-200 p-4">
                  <h4 className="text-xs font-bold text-slate-700 mb-4">Projected Transaction Revenue & Escrow Reserves (KES Millions)</h4>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={[
                        { month: 'Jul 2026', Real: 3.45, Forecast: 3.45 },
                        { month: 'Aug 2026', Real: null, Forecast: 3.84 },
                        { month: 'Sep 2026', Real: null, Forecast: 4.25 },
                        { month: 'Oct 2026', Real: null, Forecast: 4.89 },
                        { month: 'Nov 2026', Real: null, Forecast: biForecastPeriod === '3months' ? null : 5.61 },
                        { month: 'Dec 2026', Real: null, Forecast: biForecastPeriod === '3months' ? null : 6.45 },
                        { month: 'Jan 2027', Real: null, Forecast: biForecastPeriod === '12months' ? 7.21 : null },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Area type="monotone" dataKey="Real" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={2.5} />
                        <Area type="monotone" dataKey="Forecast" stroke="#6366f1" fill="#6366f1" fillOpacity={0.03} strokeWidth={2.5} strokeDasharray="5 5" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Side parameters stats */}
                <div className="space-y-4">
                  <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">Estimated Success Fees</span>
                    <h3 className="text-xl font-bold text-indigo-700 font-mono mt-1">KES 14.8M</h3>
                    <p className="text-[9px] text-indigo-500 mt-1">Expected cumulative runrate inside the horizon period.</p>
                  </div>

                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Escrow Buffer Safety</span>
                    <h3 className="text-xl font-bold text-emerald-700 font-mono mt-1">99.8% Confident</h3>
                    <p className="text-[9px] text-emerald-500 mt-1">Probability of maintaining absolute escrow liquidity isolation.</p>
                  </div>

                  <button 
                    onClick={() => showToast('Strategic pivot spreadsheets compiled.', 'info')}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    Export Pivot Table
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- 3. REPORTS CENTER PANEL --- */}
        {activeTab === 'reports' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 space-y-6 shadow-xs" id="reports_center_tab">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-100 pb-6">
              <div>
                <h3 className="text-base font-bold text-slate-800">Operational & Compliance Reports Center</h3>
                <p className="text-xs text-slate-500">Download, schedule, and configure legal reports for Safe Buy leadership and Central Bank audits.</p>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input 
                    type="text" 
                    value={reportSearch}
                    onChange={(e) => setReportSearch(e.target.value)}
                    placeholder="Search standard reports..."
                    className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none w-52 text-slate-700 font-semibold"
                  />
                </div>

                <select 
                  value={reportType} 
                  onChange={(e) => setReportType(e.target.value as any)}
                  className="bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-1.5 text-slate-700 outline-none"
                >
                  <option value="all">All Category Types</option>
                  <option value="financial">Financial Reports</option>
                  <option value="fraud">Fraud & AML</option>
                  <option value="escrow">Escrow isolation</option>
                  <option value="merchant">Merchant audits</option>
                </select>
              </div>
            </div>

            {/* List of reports */}
            <div className="space-y-4">
              {[
                { id: 'REP-001', name: 'Treasury Cashflow & Escrow Reconcile Ledger', category: 'financial', desc: 'Detailed hourly breakdown of escrow deposits, holding balances, success fee splits, and outbound treasury payouts.', lastRun: 'Today 04:00', size: '14.2 MB' },
                { id: 'REP-002', name: 'AML Transactional Limit Exception Audits', category: 'fraud', desc: 'Identifies buyer and merchant transactions exceeding standard CBK currency verification limits.', lastRun: 'Yesterday', size: '4.1 MB' },
                { id: 'REP-003', name: 'Independent Picker & Inspector Quality SLA Report', category: 'merchant', desc: 'Performance records of warehouse pickers, item grading accuracy, and logistics transit handovers.', lastRun: '2026-07-15', size: '8.4 MB' },
                { id: 'REP-004', name: 'Escrow Reserve Protection Isolation Ledger', category: 'escrow', desc: 'Verifies the non-fungible segregation of escrow holdings from platform operation funds.', lastRun: 'Weekly Auto-run', size: '24.1 MB' }
              ]
              .filter(r => reportType === 'all' || r.category === reportType)
              .filter(r => !reportSearch || r.name.toLowerCase().includes(reportSearch.toLowerCase()))
              .map(r => (
                <div key={r.id} className="p-5 bg-slate-50 border border-slate-150 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-slate-300 transition-all">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">{r.id}</span>
                      <h4 className="text-xs font-bold text-slate-800">{r.name}</h4>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">{r.desc}</p>
                    <div className="flex items-center gap-4 text-[10px] text-slate-400 font-mono pt-1">
                      <span>Last generated: {r.lastRun}</span>
                      <span>•</span>
                      <span>Size: {r.size}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button 
                      onClick={() => triggerExport(r.id, 'CSV')}
                      className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Download className="h-3 w-3" />
                      CSV
                    </button>
                    <button 
                      onClick={() => triggerExport(r.id, 'Excel')}
                      className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Download className="h-3 w-3" />
                      Excel
                    </button>
                    <button 
                      onClick={() => triggerExport(r.id, 'PDF')}
                      className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Download className="h-3 w-3" />
                      PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- 4. COLLECTIONS MANAGEMENT --- */}
        {activeTab === 'collections' && (
          <div className="space-y-8" id="collections_management_tab">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Collector Performance and Charts */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h4 className="text-sm font-bold text-slate-800">Collector Performance Scorecard</h4>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => triggerCampaign('SMS')}
                      className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1.5 rounded-lg border border-indigo-100 transition-all cursor-pointer"
                    >
                      Trigger Campaign SMS
                    </button>
                    <button 
                      onClick={() => triggerCampaign('Email')}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-200 transition-all cursor-pointer"
                    >
                      Email Blaster
                    </button>
                  </div>
                </div>

                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={collectorPerformanceData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="Recovered" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Promised" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Log new PTP Promise card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-800 mb-2">Log Promise to Pay (PTP)</h4>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Document commitments from buyers with past due orders to prevent automated collateral isolation or escrow litigation triggers.
                  </p>

                  <form onSubmit={handleAddPtp} className="space-y-3.5">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Buyer Name</label>
                      <input 
                        type="text" 
                        value={newPtp.buyer} 
                        onChange={(e) => setNewPtp(prev => ({ ...prev, buyer: e.target.value }))}
                        className="w-full border border-slate-200 p-2 text-xs rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50"
                        placeholder="e.g. Silas Kemboi"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Promise Amount (KES)</label>
                      <input 
                        type="number" 
                        value={newPtp.amount} 
                        onChange={(e) => setNewPtp(prev => ({ ...prev, amount: e.target.value }))}
                        className="w-full border border-slate-200 p-2 text-xs rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 font-mono bg-slate-50"
                        placeholder="e.g. 154000"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Promise Commitment Due Date</label>
                      <input 
                        type="date" 
                        value={newPtp.dueDate} 
                        onChange={(e) => setNewPtp(prev => ({ ...prev, dueDate: e.target.value }))}
                        className="w-full border border-slate-200 p-2 text-xs rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50"
                      />
                    </div>
                    <button 
                      type="submit"
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-lg transition-all cursor-pointer"
                    >
                      Log Legal Commitment
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* PTP Queue Monitor */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-4">
                <h4 className="text-sm font-bold text-slate-800">Promise to Pay (PTP) Tracking Queue</h4>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={ptpSearch}
                    onChange={(e) => setPtpSearch(e.target.value)}
                    placeholder="Search by buyer..."
                    className="border border-slate-200 text-xs px-3 py-1.5 rounded-lg outline-none bg-slate-50"
                  />
                  <select 
                    value={selectedCollector}
                    onChange={(e) => setSelectedCollector(e.target.value)}
                    className="border border-slate-200 text-xs px-3 py-1.5 rounded-lg outline-none bg-slate-50"
                  >
                    <option value="all">All Collectors</option>
                    <option value="Alvin Kirimi">Alvin Kirimi</option>
                    <option value="David Mwangi">David Mwangi</option>
                    <option value="Susan Wanjiku">Susan Wanjiku</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-500">
                  <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-100">
                    <tr>
                      <th className="py-3 px-4">PTP ID</th>
                      <th className="py-3 px-4">Debtor Buyer</th>
                      <th className="py-3 px-4">PTP Amount</th>
                      <th className="py-3 px-4">Due Date</th>
                      <th className="py-3 px-4">Assigned Collector</th>
                      <th className="py-3 px-4">Risk Level</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {filteredPtps.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50/50">
                        <td className="py-3.5 px-4 font-bold text-slate-700">{p.id}</td>
                        <td className="py-3.5 px-4 font-sans text-slate-900 font-semibold">{p.buyer}</td>
                        <td className="py-3.5 px-4 text-slate-800">KES {p.amount.toLocaleString()}</td>
                        <td className="py-3.5 px-4 font-sans text-slate-500">{p.dueDate}</td>
                        <td className="py-3.5 px-4 font-sans text-slate-600">{p.collector}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            p.riskScore > 80 ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                            p.riskScore > 50 ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                            'bg-emerald-50 text-emerald-600 border border-emerald-100'
                          }`}>
                            Score: {p.riskScore}%
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-sans">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            p.status === 'Promise Kept' ? 'bg-emerald-50 text-emerald-600' :
                            p.status === 'Overdue' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
                          }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-sans">
                          {p.status === 'Pending' && (
                            <button 
                              onClick={() => {
                                setPtpList(prev => prev.map(item => item.id === p.id ? { ...item, status: 'Promise Kept' } : item));
                                showToast('Debt recovery logged! Merchant funds unlocked.');
                              }}
                              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                            >
                              Mark Kept
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* --- 5. FINANCE & TREASURY PANEL --- */}
        {activeTab === 'finance' && (
          <div className="space-y-8" id="finance_treasury_tab">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Escrow monitoring list */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h4 className="text-sm font-bold text-slate-800">Active Escrow Protection Vault isolation</h4>
                  
                  <select 
                    value={escrowFilterStatus}
                    onChange={(e) => setEscrowFilterStatus(e.target.value)}
                    className="border border-slate-200 text-xs px-3 py-1.5 rounded-lg outline-none bg-slate-50"
                  >
                    <option value="all">All Escrow Status</option>
                    <option value="Isolated_In_Escrow">Isolated_In_Escrow</option>
                    <option value="Released_To_Merchant">Released_To_Merchant</option>
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left text-slate-500">
                    <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-100">
                      <tr>
                        <th className="py-3 px-4">Order Ref</th>
                        <th className="py-3 px-4">Buyer Debtor</th>
                        <th className="py-3 px-4">Merchant Creditor</th>
                        <th className="py-3 px-4">Held Amount</th>
                        <th className="py-3 px-4">Safe Isolation Status</th>
                        <th className="py-3 px-4">Auto Release Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      {filteredEscrows.map(e => (
                        <tr key={e.id} className="hover:bg-slate-50/50">
                          <td className="py-3.5 px-4 font-bold text-indigo-600">#{e.orderNo}</td>
                          <td className="py-3.5 px-4 font-sans text-slate-700">{e.buyerName}</td>
                          <td className="py-3.5 px-4 font-sans text-slate-700">{e.merchantName}</td>
                          <td className="py-3.5 px-4 text-slate-900 font-bold">KES {e.escrowAmount.toLocaleString()}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              e.status === 'Released_To_Merchant' ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600 animate-pulse'
                            }`}>
                              {e.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-sans text-slate-400">{e.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Settlement Payout approvals -> Refactored to Compliance Override Center */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                    <ShieldAlert className="h-5 w-5 text-indigo-600 animate-pulse" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Compliance & Escrow Override Center</h4>
                      <p className="text-[11px] text-slate-400 font-medium">Safe Buy Trustee Dual-Sign Workflow</p>
                    </div>
                  </div>
                  
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Escrow release is an automated system event. Standard payouts do not require human approvals. Any manually triggered hold, override, or intervention requires dual-sign-off and records an immutable log.
                  </p>

                  <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                    {payoutRequests.map(p => (
                      <div key={p.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col gap-3 text-xs">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-extrabold text-slate-800 flex items-center gap-1">
                              <span className="h-1.5 w-1.5 rounded-full bg-indigo-600"></span>
                              {p.type}
                            </span>
                            <p className="text-[10px] text-slate-400 mt-0.5">Order Ref: <strong className="text-indigo-600">#{p.orderNo}</strong> | Reg ID: {p.id}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${
                            p.status === 'Dual-Approved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'
                          }`}>
                            {p.status}
                          </span>
                        </div>

                        <div className="bg-white p-2.5 rounded-lg border border-slate-100 text-[10px] text-slate-600 space-y-1.5">
                          <p><strong>Reason:</strong> {p.reason}</p>
                          <p><strong>Supporting Evidence:</strong> {p.evidence}</p>
                          <p className="font-mono text-indigo-600 font-bold">Escrow Valuation: KES {p.amount?.toLocaleString()}</p>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                          <div className="space-y-1">
                            <span className="text-[9px] text-slate-400 font-bold uppercase block">Signatures:</span>
                            <div className="flex gap-1.5 flex-wrap">
                              {p.signs?.map((sign, idx) => (
                                <span key={idx} className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded ${
                                  sign.includes('Approved') ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-100 text-slate-500 border border-slate-200'
                                }`}>
                                  {sign}
                                </span>
                              ))}
                            </div>
                          </div>

                          {(p.status === 'Pending L1 Signature' || p.status === 'Pending L2 Signature') && (
                            <button 
                              onClick={() => approvePayout(p.id)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold py-1.5 px-3 rounded-lg transition-all cursor-pointer shrink-0"
                            >
                              {p.status === 'Pending L1 Signature' ? 'L1 Sign-Off' : 'L2 Sign-Off'}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ESCROW COMPLIANCE OVERRIDE REGISTRATION FORM */}
                <div className="border-t border-slate-100 pt-5">
                  <h5 className="text-xs font-bold text-slate-700 mb-2">Initialize Compliance Escalation & Intervention</h5>
                  <form onSubmit={handleNewOverrideSubmit} className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-0.5">Order Ref #</label>
                        <input 
                          type="text" 
                          placeholder="e.g. SB-ORD-209"
                          value={newOverrideOrderNo}
                          onChange={(e) => setNewOverrideOrderNo(e.target.value)}
                          className="w-full border border-slate-200 rounded p-1.5 text-xs bg-slate-50 focus:bg-white outline-hidden"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-0.5">Escrow Value (KES)</label>
                        <input 
                          type="number" 
                          placeholder="e.g. 150000"
                          value={newOverrideAmount}
                          onChange={(e) => setNewOverrideAmount(e.target.value)}
                          className="w-full border border-slate-200 rounded p-1.5 text-xs bg-slate-50 focus:bg-white outline-hidden"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-400 mb-0.5">Intervention Type</label>
                      <select 
                        value={newOverrideType}
                        onChange={(e) => setNewOverrideType(e.target.value)}
                        className="w-full border border-slate-200 rounded p-1.5 text-xs bg-slate-50 focus:bg-white outline-hidden"
                      >
                        <option value="Dispute Release Override">Dispute Release Override</option>
                        <option value="Compliance Hold">Compliance Hold</option>
                        <option value="Fraud AML Hold">Fraud AML Hold</option>
                        <option value="Refund Hold Override">Refund Hold Override</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-400 mb-0.5">Intervention Reason (Reason is Mandatory)</label>
                      <textarea 
                        placeholder="State legal or compliance reason..."
                        value={newOverrideReason}
                        onChange={(e) => setNewOverrideReason(e.target.value)}
                        className="w-full border border-slate-200 rounded p-1.5 text-xs bg-slate-50 focus:bg-white outline-hidden h-11 resize-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-400 mb-0.5">Supporting Evidence Details</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Court order, police report ref, AML score..."
                        value={newOverrideEvidence}
                        onChange={(e) => setNewOverrideEvidence(e.target.value)}
                        className="w-full border border-slate-200 rounded p-1.5 text-xs bg-slate-50 focus:bg-white outline-hidden"
                        required
                      />
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded-lg transition-all cursor-pointer"
                    >
                      Initialize Escalation Hold
                    </button>
                  </form>
                </div>

                {/* Quick reconciliation trigger status */}
                <div className="border-t border-slate-100 pt-4 mt-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-slate-500">Bank Ledger Reconciliation:</span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${
                      reconciliationStatus === 'success' ? 'text-emerald-600' : 'text-amber-600'
                    }`}>
                      {reconciliationStatus}
                    </span>
                  </div>
                  {reconciliationStatus === 'unreconciled' && (
                    <button 
                      onClick={runBankReconciliation}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-xl transition-all cursor-pointer"
                    >
                      Match Co-operative Bank Statement
                    </button>
                  )}
                  {reconciliationStatus === 'reconciling' && (
                    <button disabled className="w-full bg-slate-100 text-slate-400 text-xs font-bold py-2.5 rounded-xl cursor-not-allowed flex items-center justify-center gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin text-indigo-500" />
                      Parsing statement entries...
                    </button>
                  )}
                  {reconciliationStatus === 'success' && (
                    <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-center text-xs text-emerald-700 font-bold">
                      ✓ Vault Reconciliation Matches Ledger Balance
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- 6. CRM CUSTOMER 360 PANEL --- */}
        {activeTab === 'crm' && (
          <div className="space-y-8" id="crm_tab_view">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Directory lookup card */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Safe Buy Customer 360 Profile Directory</h4>
                    <p className="text-xs text-slate-500">Review consumer profiles, wallet balances, dispute history, and transaction trends.</p>
                  </div>
                  
                  <div className="relative">
                    <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input 
                      type="text" 
                      value={crmSearch} 
                      onChange={(e) => setCrmSearch(e.target.value)}
                      placeholder="Search name, national ID..."
                      className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none w-52 text-slate-700 font-semibold"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left text-slate-500">
                    <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-100">
                      <tr>
                        <th className="py-3 px-4">Debtor/Buyer</th>
                        <th className="py-3 px-4">National ID No</th>
                        <th className="py-3 px-4">Corporate Email</th>
                        <th className="py-3 px-4">Ledger wallet</th>
                        <th className="py-3 px-4">Total Orders</th>
                        <th className="py-3 px-4">Accumulated Spent</th>
                        <th className="py-3 px-4 text-right">Profile View</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredCrmUsers.map(u => (
                        <tr key={u.id} className="hover:bg-slate-50/50">
                          <td className="py-3.5 px-4 font-semibold text-slate-900">{u.first_name} {u.last_name}</td>
                          <td className="py-3.5 px-4 font-mono text-slate-500">{u.national_id || '9039281'}</td>
                          <td className="py-3.5 px-4 font-mono text-slate-600">{u.email}</td>
                          <td className="py-3.5 px-4 font-mono text-emerald-600 font-bold">KES {u.walletBalance.toLocaleString()}</td>
                          <td className="py-3.5 px-4 font-mono text-center text-slate-700">{u.ordersCount}</td>
                          <td className="py-3.5 px-4 font-mono text-slate-800">KES {u.totalSpent.toLocaleString()}</td>
                          <td className="py-3.5 px-4 text-right">
                            <button 
                              onClick={() => {
                                setSelectedCrmUser(u);
                                showToast(`Loaded Customer 360 profile for ${u.first_name}`, 'info');
                              }}
                              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Side ticket feedback and User 360 view */}
              <div className="space-y-6">
                {/* 360 Detail inspect card */}
                {selectedCrmUser ? (
                  <div className="bg-white rounded-2xl border border-indigo-200 p-6 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-150 pb-3">
                      <h4 className="text-xs uppercase font-black text-indigo-600 tracking-wider">Customer 360 Timeline Profile</h4>
                      <button onClick={() => setSelectedCrmUser(null)} className="text-slate-400 hover:text-slate-600">
                        ✕
                      </button>
                    </div>

                    <div className="space-y-3.5 text-xs">
                      <div>
                        <span className="text-slate-400">National ID Reference</span>
                        <p className="font-mono text-slate-800 font-bold">{selectedCrmUser.national_id || '9039281'}</p>
                      </div>
                      <div>
                        <span className="text-slate-400">Compliance & Registration Status</span>
                        <p className="text-emerald-600 font-bold">Verified Account Active</p>
                      </div>
                      <div className="pt-2 border-t border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-bold uppercase mb-2">Platform Interaction History Timeline:</span>
                        <div className="space-y-3 font-mono text-[10px] border-l-2 border-indigo-100 pl-3">
                          <div className="relative">
                            <div className="absolute -left-[17px] top-1 h-2 w-2 rounded-full bg-emerald-500" />
                            <p className="font-bold text-slate-700">Account Verified</p>
                            <span className="text-slate-400">Onboarding cleared by Compliance Office</span>
                          </div>
                          <div className="relative">
                            <div className="absolute -left-[17px] top-1 h-2 w-2 rounded-full bg-indigo-500" />
                            <p className="font-bold text-slate-700">First Escrow Isolated</p>
                            <span className="text-slate-400">KES 145,000 isolated for Hybrid Solar Solar Kit</span>
                          </div>
                          <div className="relative">
                            <div className="absolute -left-[17px] top-1 h-2 w-2 rounded-full bg-indigo-500" />
                            <p className="font-bold text-slate-700">OTP Handover release</p>
                            <span className="text-slate-400">Escrow released securely via verified courier OTP</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-100 rounded-2xl p-6 text-center text-xs text-slate-400 border border-dashed border-slate-300">
                    Select a customer from the directory to inspect their full 360 compliance history timeline.
                  </div>
                )}

                {/* Pending CRM tickets support */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                  <h4 className="text-sm font-bold text-slate-800">Support Ticket Resolver</h4>
                  <div className="space-y-3">
                    {crmTickets.map(t => (
                      <div key={t.id} className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold font-mono text-indigo-600">{t.id}</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            t.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                          }`}>
                            {t.status}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-800">{t.title}</p>
                        <p className="text-[10px] text-slate-500">User: {t.user} | Priority: {t.priority}</p>

                        {t.status !== 'Resolved' && (
                          <div className="pt-2">
                            <textarea 
                              rows={2} 
                              value={ticketResponse}
                              onChange={(e) => setTicketResponse(e.target.value)}
                              placeholder="Type resolution notes..."
                              className="w-full border border-slate-200 p-2 text-[11px] rounded-lg outline-none bg-white mb-2"
                            />
                            <button 
                              onClick={() => replyCrmTicket(t.id)}
                              className="w-full bg-slate-950 hover:bg-slate-800 text-white text-[10px] font-bold py-1.5 rounded-lg transition-all cursor-pointer"
                            >
                              Dispatch Resolution
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- 7. HR ONBOARDING & STAFF PLATFORM --- */}
        {activeTab === 'hr' && (
          <div className="space-y-8" id="hr_onboarding_tab">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Directory lookups */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Operational & Corporate Staff Directory</h4>
                    <p className="text-xs text-slate-500">Track department designations, compliance, leave, and security permissions.</p>
                  </div>

                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={hrSearch}
                      onChange={(e) => setHrSearch(e.target.value)}
                      placeholder="Search employee or role..."
                      className="border border-slate-200 text-xs px-3 py-1.5 rounded-lg outline-none bg-slate-50 text-slate-700"
                    />
                    <button 
                      onClick={() => setIsAddingEmployee(true)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      Add Employee
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left text-slate-500">
                    <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-100">
                      <tr>
                        <th className="py-3 px-4">Employee Name</th>
                        <th className="py-3 px-4">Department Unit</th>
                        <th className="py-3 px-4">Corporate Role</th>
                        <th className="py-3 px-4">Email Address</th>
                        <th className="py-3 px-4">Onboarding Flow</th>
                        <th className="py-3 px-4">System Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredEmployees.map(e => (
                        <tr key={e.id} className="hover:bg-slate-50/50">
                          <td className="py-3.5 px-4 font-semibold text-slate-900">{e.name}</td>
                          <td className="py-3.5 px-4 font-sans text-slate-600">{e.dept}</td>
                          <td className="py-3.5 px-4 font-sans text-slate-700 font-bold">{e.role}</td>
                          <td className="py-3.5 px-4 font-mono text-slate-500">{e.email}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              e.onboardStage === 'Complete' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100 animate-pulse'
                            }`}>
                              {e.onboardStage}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              e.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                            }`}>
                              {e.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            {e.status === 'Pending Activation' ? (
                              <button 
                                onClick={() => {
                                  showToast('Load safety checklist to approve employee profile.', 'info');
                                }}
                                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer animate-bounce"
                              >
                                Clear Safety List
                              </button>
                            ) : (
                              <span className="text-slate-400 text-xs">Ready</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Onboarding Compliance check card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-800 mb-2">Operational Onboarding Safety Gate</h4>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Before activating operational user profiles, verify that IT, Security, Finance, and Training departments have completed setup.
                  </p>

                  <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-150">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Verify: Mercy Jebet (Operations)</span>
                    
                    <label className="flex items-center gap-3 py-1 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={onboardingChecks.itDeviceAssigned}
                        onChange={(e) => setOnboardingChecks(prev => ({ ...prev, itDeviceAssigned: e.target.checked }))}
                        className="rounded border-slate-200 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-xs text-slate-700">IT: Secure Device Assigned</span>
                    </label>

                    <label className="flex items-center gap-3 py-1 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={onboardingChecks.securityRbacProvisioned}
                        onChange={(e) => setOnboardingChecks(prev => ({ ...prev, securityRbacProvisioned: e.target.checked }))}
                        className="rounded border-slate-200 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-xs text-slate-700">Security: RBAC role provisioned</span>
                    </label>

                    <label className="flex items-center gap-3 py-1 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={onboardingChecks.financePayrollSetup}
                        onChange={(e) => setOnboardingChecks(prev => ({ ...prev, financePayrollSetup: e.target.checked }))}
                        className="rounded border-slate-200 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-xs text-slate-700">Finance: Payroll ledger synced</span>
                    </label>

                    <label className="flex items-center gap-3 py-1 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={onboardingChecks.trainingModulesCleared}
                        onChange={(e) => setOnboardingChecks(prev => ({ ...prev, trainingModulesCleared: e.target.checked }))}
                        className="rounded border-slate-200 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-xs text-slate-700">Training: Escrow policy certificate cleared</span>
                    </label>
                  </div>
                </div>

                <button 
                  onClick={() => verifyOnboardingStage('EMP-04')}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-xl transition-all cursor-pointer mt-4"
                >
                  Activate Employee Profile Access
                </button>
              </div>
            </div>

            {/* Modal style Add employee form */}
            {isAddingEmployee && (
              <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="text-sm font-bold text-slate-800">Add New Operational Employee</h4>
                    <button onClick={() => setIsAddingEmployee(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                  </div>

                  <form onSubmit={handleAddEmployee} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                      <input 
                        type="text" 
                        required
                        value={newEmp.name}
                        onChange={(e) => setNewEmp(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="e.g. David Mwangi"
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Department</label>
                        <select 
                          value={newEmp.dept}
                          onChange={(e) => setNewEmp(prev => ({ ...prev, dept: e.target.value }))}
                          className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none"
                        >
                          <option value="Operations">Operations Unit</option>
                          <option value="Collections & Risk">Collections & Risk</option>
                          <option value="Finance & Escrow">Finance & Escrow</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Corporate Role</label>
                        <input 
                          type="text" 
                          required
                          value={newEmp.role}
                          onChange={(e) => setNewEmp(prev => ({ ...prev, role: e.target.value }))}
                          placeholder="e.g. Risk Auditor"
                          className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Corporate Email</label>
                      <input 
                        type="email" 
                        required
                        value={newEmp.email}
                        onChange={(e) => setNewEmp(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="e.g. d.mwangi@safebuy.internal"
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 rounded-xl transition-all cursor-pointer"
                    >
                      Draft Profile for Onboarding
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* --- 8. DYNAMIC SYSTEM SETTINGS & AUDIT PARAMETERS --- */}
        {activeTab === 'settings' && (
          <div className="space-y-8" id="system_settings_tab">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form setting controls */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Dynamic Policy Rules & Parameter Configuration</h4>
                  <p className="text-xs text-slate-500">Update corporate escrow limits, transaction safety ratios, maintenance toggles, and feature flags.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Platform Legal Entity Name</label>
                      <input 
                        type="text" 
                        value={settingsForm.platformBranding} 
                        onChange={(e) => saveSetting('platformBranding', e.target.value)}
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-semibold bg-slate-50 text-slate-800"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Escrow Success Commission (%)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        value={settingsForm.escrowCommissionPct} 
                        onChange={(e) => saveSetting('escrowCommissionPct', e.target.value)}
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-mono bg-slate-50 text-slate-800"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Max Escrow Hold Duration Limit (Days)</label>
                      <input 
                        type="number" 
                        value={settingsForm.maxHoldDurationDays} 
                        onChange={(e) => saveSetting('maxHoldDurationDays', e.target.value)}
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-mono bg-slate-50 text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">AML Limit Trigger (KES)</label>
                      <input 
                        type="number" 
                        value={settingsForm.amlLimitKes} 
                        onChange={(e) => saveSetting('amlLimitKes', e.target.value)}
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-mono bg-slate-50 text-slate-800"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Fraud Detection Risk Index Limit (%)</label>
                      <input 
                        type="number" 
                        value={settingsForm.fraudRiskThreshold} 
                        onChange={(e) => saveSetting('fraudRiskThreshold', e.target.value)}
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-mono bg-slate-50 text-slate-800"
                      />
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 space-y-2.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Operational Safety Switches</span>
                      
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={settingsForm.featureMaintenanceMode}
                          onChange={(e) => saveSetting('featureMaintenanceMode', e.target.checked)}
                          className="rounded border-slate-200 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="text-xs text-slate-700 font-semibold">Enable Platform Maintenance Mode</span>
                      </label>

                      <label className="flex items-center gap-3 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={settingsForm.featureAIGrounding}
                          onChange={(e) => saveSetting('featureAIGrounding', e.target.checked)}
                          className="rounded border-slate-200 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="text-xs text-slate-700 font-semibold">Allow AGAODIP Grounding Models</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Version Control Audit history trail */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Settings Version Control Ledger</h4>
                    <p className="text-xs text-slate-500">Immutable ledger of administrative mutations. Every setting modification is cryptographically auditable.</p>
                  </div>

                  <div className="space-y-3 font-mono text-[10px]">
                    {settingsAuditTrail.map((log, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 border border-slate-150 rounded-lg space-y-1.5">
                        <div className="flex items-center justify-between text-slate-400">
                          <span>{log.timestamp}</span>
                          <span className="text-indigo-600">{log.user}</span>
                        </div>
                        <p className="font-bold text-slate-700">Mutation Field: {log.field}</p>
                        <div className="flex justify-between text-slate-500">
                          <span>Old: <strong className="text-rose-600">{log.oldVal}</strong></span>
                          <span>New: <strong className="text-emerald-600">{log.newVal}</strong></span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 mt-6 text-[10px] text-slate-400 text-center leading-relaxed font-semibold">
                  Securely Signed by Root Administrator Token <br />
                  <span className="font-mono text-indigo-500 font-bold">SHA256: 8a73...ef12</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- 9. TRUST-FIRST PRICING & FEE MANAGEMENT CENTRE --- */}
        {activeTab === 'pricing_fees' && (
          <div className="space-y-8 animate-fade-in" id="pricing_fee_centre_tab">
            
            {/* Horizontal sub tab selector */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
                {[
                  { id: 'rules', label: 'Dynamic Fee Rules' },
                  { id: 'contracts', label: 'SLA Contracts' },
                  { id: 'simulator', label: 'Interactive Split Simulator' },
                  { id: 'audit', label: 'Pricing History & Auditing' }
                ].map((st) => (
                  <button 
                    key={st.id}
                    onClick={() => setPricingSubTab(st.id as any)}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      pricingSubTab === st.id 
                        ? 'bg-white text-slate-800 shadow-xs' 
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              <div className="text-xs font-bold text-indigo-600 font-mono bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
                ACTIVE CODES: WELCOME100, MIDMONTH5
              </div>
            </div>

            {/* SUB-PANEL 1: DYNAMIC FEE RULES */}
            {pricingSubTab === 'rules' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Active Rules List */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Global Pricing Fee Rules Database</h4>
                    <p className="text-xs text-slate-500">Governing escrow safeguards, PSP clearance fees, and success commission splits.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {dbState.fee_rules?.map((rule) => (
                      <div key={rule.id} className="border border-slate-150 rounded-xl p-4 flex flex-col justify-between space-y-4 bg-slate-50 hover:border-slate-300 transition-all">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase text-indigo-600 font-mono bg-indigo-50 px-2 py-0.5 rounded">
                              {rule.fee_type}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                              rule.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                            }`}>
                              {rule.is_active ? 'Active' : 'Draft'}
                            </span>
                          </div>
                          <h5 className="text-xs font-bold text-slate-800 mt-1">{rule.rule_name}</h5>
                          <p className="text-[10px] text-slate-400">Payer target: <strong className="text-slate-600">{rule.payer}</strong></p>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs font-mono border-t border-slate-100 pt-3">
                          <div>
                            <span className="text-[10px] text-slate-400 block">Rate Rate</span>
                            <span className="font-bold text-slate-800">{rule.rate_percent}%</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Fixed Payout</span>
                            <span className="font-bold text-slate-800">KES {rule.fixed_charge}</span>
                          </div>
                          <div className="col-span-2">
                            <span className="text-[10px] text-slate-400 block">Bounds Min/Max</span>
                            <span className="font-semibold text-slate-600">KES {rule.min_value} - KES {rule.max_value}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                          <button 
                            onClick={() => {
                              const updatedRules = dbState.fee_rules.map(r => r.id === rule.id ? { ...r, is_active: !r.is_active } : r);
                              const auditEntry = {
                                id: `pal-${Date.now()}`,
                                entity_type: 'Fee' as const,
                                entity_id: rule.id,
                                action: (rule.is_active ? 'DISABLE' : 'ENABLE') as any,
                                old_value: rule.is_active ? 'Active' : 'Inactive',
                                new_value: rule.is_active ? 'Inactive' : 'Active',
                                performed_by: 'root@safebuy.internal',
                                timestamp: new Date().toISOString()
                              };
                              setDbState(prev => ({
                                ...prev,
                                fee_rules: updatedRules,
                                pricing_audit_logs: [auditEntry, ...prev.pricing_audit_logs]
                              }));
                              showToast(`Rule state updated successfully`, 'info');
                            }}
                            className={`text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer ${
                              rule.is_active ? 'bg-amber-50 text-amber-600 border border-amber-200' : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                            }`}
                          >
                            {rule.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                          <button 
                            onClick={() => {
                              const updatedRules = dbState.fee_rules.filter(r => r.id !== rule.id);
                              const auditEntry = {
                                id: `pal-${Date.now()}`,
                                entity_type: 'Fee' as const,
                                entity_id: rule.id,
                                action: 'DELETE' as const,
                                old_value: rule.rule_name,
                                new_value: 'N/A',
                                performed_by: 'root@safebuy.internal',
                                timestamp: new Date().toISOString()
                              };
                              setDbState(prev => ({
                                ...prev,
                                fee_rules: updatedRules,
                                pricing_audit_logs: [auditEntry, ...prev.pricing_audit_logs]
                              }));
                              showToast(`Rule deleted successfully`, 'error');
                            }}
                            className="bg-rose-50 text-rose-600 border border-rose-200 text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add Fee Rule Form */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Deploy New Fee Rule</h4>
                    <p className="text-xs text-slate-500">Inject dynamic commission, protective holding rules, or third-party bank charges instantly.</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Fee Type / Category</label>
                      <select 
                        value={newRuleType}
                        onChange={(e) => setNewRuleType(e.target.value)}
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl outline-none font-semibold bg-slate-50 text-slate-800"
                      >
                        <option value="ESCROW_TRUST_FEE">ESCROW_TRUST_FEE</option>
                        <option value="PLATFORM_SERVICE_FEE">PLATFORM_SERVICE_FEE</option>
                        <option value="MERCHANT_SUCCESS_FEE">MERCHANT_SUCCESS_FEE</option>
                        <option value="COURIER_COMMISSION">COURIER_COMMISSION</option>
                        <option value="INSURANCE_PREMIUM">INSURANCE_PREMIUM</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Rule Identifier / Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Standard Escrow Cap"
                        value={newRuleName} 
                        onChange={(e) => setNewRuleName(e.target.value)}
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-semibold text-slate-800 font-sans"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Rate (%)</label>
                        <input 
                          type="number" 
                          step="0.1"
                          value={newRuleRate} 
                          onChange={(e) => setNewRuleRate(parseFloat(e.target.value) || 0)}
                          className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-mono text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Fixed Fee (KES)</label>
                        <input 
                          type="number" 
                          value={newRuleFixed} 
                          onChange={(e) => setNewRuleFixed(parseInt(e.target.value) || 0)}
                          className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-mono text-slate-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Min bound (KES)</label>
                        <input 
                          type="number" 
                          value={newRuleMin} 
                          onChange={(e) => setNewRuleMin(parseInt(e.target.value) || 0)}
                          className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-mono text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Max Bound (KES)</label>
                        <input 
                          type="number" 
                          value={newRuleMax} 
                          onChange={(e) => setNewRuleMax(parseInt(e.target.value) || 0)}
                          className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-mono text-slate-800"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Payer Account</label>
                      <select 
                        value={newRulePayer}
                        onChange={(e) => setNewRulePayer(e.target.value as any)}
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl outline-none font-semibold bg-slate-50 text-slate-800"
                      >
                        <option value="Buyer">Buyer</option>
                        <option value="Merchant">Merchant</option>
                      </select>
                    </div>

                    <button 
                      onClick={() => {
                        if (!newRuleName.trim()) {
                          showToast('Please specify a valid rule name identifier', 'error');
                          return;
                        }
                        const newRuleObj = {
                          id: `fr-${Date.now()}`,
                          fee_type: newRuleType,
                          rule_name: newRuleName,
                          rate_percent: newRuleRate,
                          fixed_charge: newRuleFixed,
                          min_value: newRuleMin,
                          max_value: newRuleMax,
                          payer: newRulePayer,
                          is_active: true,
                          effective_date: new Date().toISOString(),
                          expiry_date: null
                        };
                        const auditEntry = {
                          id: `pal-${Date.now()}`,
                          entity_type: 'Fee' as const,
                          entity_id: newRuleObj.id,
                          action: 'CREATE' as const,
                          old_value: 'N/A',
                          new_value: JSON.stringify({ rate: newRuleRate, fixed: newRuleFixed }),
                          performed_by: 'root@safebuy.internal',
                          timestamp: new Date().toISOString()
                        };
                        setDbState(prev => ({
                          ...prev,
                          fee_rules: [...(prev.fee_rules || []), newRuleObj],
                          pricing_audit_logs: [auditEntry, ...(prev.pricing_audit_logs || [])]
                        }));
                        showToast('New dynamic fee rule deployed successfully!', 'success');
                        setNewRuleName('');
                      }}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-3 rounded-xl transition-all cursor-pointer shadow-xs"
                    >
                      Publish Dynamic Rule
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-PANEL 2: SLA CONTRACTS */}
            {pricingSubTab === 'contracts' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Active SLA list */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Commercial SLA Partner Contracts</h4>
                    <p className="text-xs text-slate-500">Authorized negotiated rates for corporate partners, banking gateways, and exclusive merchants.</p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left text-slate-500">
                      <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-150">
                        <tr>
                          <th className="py-3 px-4">Partner Name</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Contract Ref</th>
                          <th className="py-3 px-4 text-right">Negotiated Rate</th>
                          <th className="py-3 px-4 text-right">Negotiated Fixed</th>
                          <th className="py-3 px-4 text-center">Status</th>
                          <th className="py-3 px-4 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono text-slate-700">
                        {dbState.fee_contracts?.map((contract) => (
                          <tr key={contract.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-sans font-bold text-slate-800">{contract.partner_name}</td>
                            <td className="py-3 px-4 font-sans font-semibold text-slate-500">{contract.partner_type}</td>
                            <td className="py-3 px-4 font-mono font-bold text-indigo-600">{contract.contract_ref}</td>
                            <td className="py-3 px-4 text-right text-slate-900">{contract.negotiated_rate}%</td>
                            <td className="py-3 px-4 text-right text-slate-900">KES {contract.negotiated_fixed}</td>
                            <td className="py-3 px-4 text-center">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                contract.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                              }`}>
                                {contract.is_active ? 'Active' : 'Draft'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-center space-x-1.5 whitespace-nowrap">
                              <button 
                                onClick={() => {
                                  const updated = dbState.fee_contracts.map(c => c.id === contract.id ? { ...c, is_active: !c.is_active } : c);
                                  const auditEntry = {
                                    id: `pal-${Date.now()}`,
                                    entity_type: 'Contract' as const,
                                    entity_id: contract.id,
                                    action: (contract.is_active ? 'DISABLE' : 'ENABLE') as any,
                                    old_value: contract.is_active ? 'Active' : 'Inactive',
                                    new_value: contract.is_active ? 'Inactive' : 'Active',
                                    performed_by: 'root@safebuy.internal',
                                    timestamp: new Date().toISOString()
                                  };
                                  setDbState(prev => ({
                                    ...prev,
                                    fee_contracts: updated,
                                    pricing_audit_logs: [auditEntry, ...prev.pricing_audit_logs]
                                  }));
                                  showToast('Contract status modified', 'info');
                                }}
                                className="text-slate-500 hover:text-indigo-600 font-sans font-bold text-[10px] bg-slate-100 p-1.5 rounded cursor-pointer"
                              >
                                Toggle
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Add Contract Form */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Draft Negotiated SLA Contract</h4>
                    <p className="text-xs text-slate-500">Inject custom negotiated commercial coefficients override parameters.</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Partner Entity Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Equity Bank Group"
                        value={newContractPartner} 
                        onChange={(e) => setNewContractPartner(e.target.value)}
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-semibold text-slate-800 font-sans"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Partner SLA Class</label>
                      <select 
                        value={newContractType}
                        onChange={(e) => setNewContractType(e.target.value as any)}
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl outline-none font-semibold bg-slate-50 text-slate-800"
                      >
                        <option value="Merchant">Merchant Partner</option>
                        <option value="PSP">PSP Gateway</option>
                        <option value="Courier">Courier Logistics</option>
                        <option value="Insurance">Dispute Underwriter</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Unique Legal Reference Code</label>
                      <input 
                        type="text" 
                        placeholder="e.g. SB-CON-EQT-2026"
                        value={newContractRef} 
                        onChange={(e) => setNewContractRef(e.target.value)}
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-mono text-slate-800 font-sans"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Negotiated Rate (%)</label>
                        <input 
                          type="number" 
                          step="0.05"
                          value={newContractRate} 
                          onChange={(e) => setNewContractRate(parseFloat(e.target.value) || 0)}
                          className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-mono text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Negotiated Fixed</label>
                        <input 
                          type="number" 
                          value={newContractFixed} 
                          onChange={(e) => setNewContractFixed(parseInt(e.target.value) || 0)}
                          className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-mono text-slate-800"
                        />
                      </div>
                    </div>

                    <button 
                      onClick={() => {
                        if (!newContractPartner.trim() || !newContractRef.trim()) {
                          showToast('Please specify partner name and reference code', 'error');
                          return;
                        }
                        const newContractObj = {
                          id: `fc-${Date.now()}`,
                          partner_name: newContractPartner,
                          partner_type: newContractType,
                          contract_ref: newContractRef,
                          negotiated_rate: newContractRate,
                          negotiated_fixed: newContractFixed,
                          is_active: true,
                          effective_from: new Date().toISOString(),
                          effective_to: new Date(Date.now() + 86400000 * 365).toISOString()
                        };
                        const auditEntry = {
                          id: `pal-${Date.now()}`,
                          entity_type: 'Contract' as const,
                          entity_id: newContractObj.id,
                          action: 'CREATE' as const,
                          old_value: 'N/A',
                          new_value: JSON.stringify({ rate: newContractRate, fixed: newContractFixed }),
                          performed_by: 'root@safebuy.internal',
                          timestamp: new Date().toISOString()
                        };
                        setDbState(prev => ({
                          ...prev,
                          fee_contracts: [...(prev.fee_contracts || []), newContractObj],
                          pricing_audit_logs: [auditEntry, ...(prev.pricing_audit_logs || [])]
                        }));
                        showToast('Commercial SLA contract created and approved!', 'success');
                        setNewContractPartner('');
                        setNewContractRef('');
                      }}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-3 rounded-xl transition-all cursor-pointer shadow-xs"
                    >
                      Authorize SLA Contract
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-PANEL 3: INTERACTIVE SPLIT SIMULATOR */}
            {pricingSubTab === 'simulator' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Simulator Inputs */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 flex flex-col justify-between">
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Split Simulator Engine</h4>
                      <p className="text-xs text-slate-500">Run a simulated payment clearing transaction to observe the cascading dynamic rule allocations.</p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Simulated Subtotal Price (KES)</label>
                        <input 
                          type="number" 
                          step="1000"
                          value={simPrice} 
                          onChange={(e) => setSimPrice(parseInt(e.target.value) || 0)}
                          className="w-full border border-slate-200 p-3 text-sm font-mono rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-bold text-slate-800 bg-slate-50"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Client Payer Context</label>
                        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                          <button 
                            onClick={() => setSimPayer('Buyer')}
                            className={`py-2 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                              simPayer === 'Buyer' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500'
                            }`}
                          >
                            Buyer pays overhead
                          </button>
                          <button 
                            onClick={() => setSimPayer('Merchant')}
                            className={`py-2 text-xs font-bold rounded-lg cursor-pointer transition-all ${
                              simPayer === 'Merchant' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500'
                            }`}
                          >
                            Merchant absorbs
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl text-xs space-y-2 text-slate-600 font-mono">
                    <p className="font-bold text-slate-800">Cascade Evaluation Parameters:</p>
                    <p>• Escrow Rule: Standard Buyer (1.5% + 50)</p>
                    <p>• Platform Rule: Standard Service (1.0% + 100)</p>
                    <p>• Success Rule: Success Cut (2.5% + 0)</p>
                    <p>• Stat Tax Value: <span className="text-emerald-600 font-bold">0% (REMOVED)</span></p>
                  </div>
                </div>

                {/* Simulated Outputs & Charts */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Computed Clearing Splits Breakdown</h4>
                    <p className="text-xs text-slate-500">Real-time simulation outputs following dynamic execution priority paths.</p>
                  </div>

                  {(() => {
                    // Compute splits on-the-fly safely
                    const trustRuleObj = dbState.fee_rules?.find(r => r.fee_type === 'ESCROW_TRUST_FEE' && r.is_active);
                    const platformRuleObj = dbState.fee_rules?.find(r => r.fee_type === 'PLATFORM_SERVICE_FEE' && r.is_active);
                    const successRuleObj = dbState.fee_rules?.find(r => r.fee_type === 'MERCHANT_SUCCESS_FEE' && r.is_active);

                    const computedEscrow = trustRuleObj ? Math.round((simPrice * trustRuleObj.rate_percent / 100) + trustRuleObj.fixed_charge) : 500;
                    const computedPlatform = platformRuleObj ? Math.round((simPrice * platformRuleObj.rate_percent / 100) + platformRuleObj.fixed_charge) : 250;
                    const computedSuccess = successRuleObj ? Math.round((simPrice * successRuleObj.rate_percent / 100) + successRuleObj.fixed_charge) : 500;
                    const pspCharge = Math.round(simPrice * 0.008 + 15); // M-Pesa SLA standard fallback

                    const buyerOverhead = simPayer === 'Buyer' ? (computedEscrow + computedPlatform) : 0;
                    const totalCollectedFromBuyer = simPrice + buyerOverhead;
                    const merchantAbsorb = simPayer === 'Merchant' ? (computedEscrow + computedPlatform) : 0;
                    const netClearedMerchantSplit = simPrice - merchantAbsorb - computedSuccess - pspCharge;

                    const splitData = [
                      { name: 'Buyer Base Price', amount: simPrice },
                      { name: 'Escrow Reserve', amount: computedEscrow },
                      { name: 'Platform Infrastructure', amount: computedPlatform },
                      { name: 'Success Success Cut', amount: computedSuccess },
                      { name: 'PSP Gateway', amount: pspCharge }
                    ];

                    return (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl space-y-1">
                            <span className="text-[10px] text-slate-400 font-bold block uppercase">Buyer Pays Total</span>
                            <span className="text-xl font-mono font-black text-slate-800">KES {totalCollectedFromBuyer.toLocaleString()}</span>
                          </div>
                          <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl space-y-1">
                            <span className="text-[10px] text-indigo-400 font-bold block uppercase">Total platform cut</span>
                            <span className="text-xl font-mono font-black text-indigo-700">KES {(computedEscrow + computedPlatform + computedSuccess).toLocaleString()}</span>
                          </div>
                          <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl space-y-1">
                            <span className="text-[10px] text-emerald-400 font-bold block uppercase">Net Merchant Payout</span>
                            <span className="text-xl font-mono font-black text-emerald-700">KES {netClearedMerchantSplit.toLocaleString()}</span>
                          </div>
                        </div>

                        {/* Recharts split display */}
                        <div className="h-64 border border-slate-150 rounded-xl p-4">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={splitData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                              <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                              <Tooltip />
                              <Bar dataKey="amount" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* SUB-PANEL 4: AUDIT LEDGER */}
            {pricingSubTab === 'audit' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Pricing and Fee Modifications Log</h4>
                  <p className="text-xs text-slate-500">Tamper-evident cryptographically sealed record of pricing and fee rule modifications.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left text-slate-500">
                    <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-150">
                      <tr>
                        <th className="py-3 px-4">Timestamp</th>
                        <th className="py-3 px-4">Entity Category</th>
                        <th className="py-3 px-4">Entity ID</th>
                        <th className="py-3 px-4">Modification Action</th>
                        <th className="py-3 px-4">Previous Coefficient</th>
                        <th className="py-3 px-4">Mutated Coefficient</th>
                        <th className="py-3 px-4">Performed By</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono text-slate-700">
                      {dbState.pricing_audit_logs?.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4">{new Date(log.timestamp).toLocaleString()}</td>
                          <td className="py-3 px-4 font-sans font-bold text-slate-800">{log.entity_type}</td>
                          <td className="py-3 px-4 text-indigo-600 font-bold">{log.entity_id}</td>
                          <td className="py-3 px-4">
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                              log.action === 'CREATE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' : 
                              log.action === 'UPDATE' ? 'bg-indigo-50 text-indigo-700 border border-indigo-150' : 
                              'bg-rose-50 text-rose-700 border border-rose-150'
                            }`}>
                              {log.action}
                            </span>
                          </td>
                          <td className="py-3 px-4 max-w-[150px] truncate">{log.old_value}</td>
                          <td className="py-3 px-4 max-w-[150px] truncate text-slate-950 font-black">{log.new_value}</td>
                          <td className="py-3 px-4 font-sans font-semibold text-slate-500">{log.performed_by}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}

// Icon helper components as sub imports to solve React lucide name conflicts
function CheckCircleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  );
}
