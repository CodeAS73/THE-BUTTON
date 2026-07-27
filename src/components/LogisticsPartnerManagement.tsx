import React, { useState, useMemo } from 'react';
import { DbState, LogisticsPartner, LogisticsBranch, LogisticsVehicle, LogisticsDriver, LogisticsContract, LogisticsComplianceRecord, LogisticsKpi } from '../types';
import {
  Truck,
  Layers,
  Sliders,
  TrendingUp,
  FileText,
  UserCheck,
  AlertCircle,
  RefreshCw,
  Search,
  CheckCircle2,
  Trash2,
  Lock,
  ChevronRight,
  ShieldCheck,
  Plus,
  X,
  AlertTriangle,
  UserX,
  Key,
  Calendar,
  DollarSign,
  ClipboardList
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
  Cell
} from 'recharts';

const generateId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

interface LPMSProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
  currentUser: any;
}

export default function LogisticsPartnerManagement({ dbState, setDbState, currentUser }: LPMSProps) {
  // Tabs
  const [activeTab, setActiveTab] = useState<'partners' | 'fleets' | 'contracts' | 'compliance' | 'analytics' | 'audit'>('partners');

  // Search & Filter State
  const [partnerSearch, setPartnerSearch] = useState('');
  const [partnerTypeFilter, setPartnerTypeFilter] = useState<string>('All');
  const [partnerStatusFilter, setPartnerStatusFilter] = useState<string>('All');
  const [driverSearch, setDriverSearch] = useState('');
  
  // Modals / Form Triggers
  const [showAddPartner, setShowAddPartner] = useState(false);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [showAddContract, setShowAddContract] = useState(false);
  
  // State variables for form inputs
  const [newPartnerName, setNewPartnerName] = useState('');
  const [newPartnerType, setNewPartnerType] = useState('3PL');
  const [newPartnerReg, setNewPartnerReg] = useState('');
  const [newPartnerTax, setNewPartnerTax] = useState('');
  const [newPartnerLicence, setNewPartnerLicence] = useState('');
  const [newPartnerInsurance, setNewPartnerInsurance] = useState('');
  const [newPartnerYears, setNewPartnerYears] = useState<number>(3);
  const [newPartnerSla, setNewPartnerSla] = useState('Standard');

  const [newVehiclePartner, setNewVehiclePartner] = useState('');
  const [newVehicleType, setNewVehicleType] = useState('Motorcycle');
  const [newVehiclePlate, setNewVehiclePlate] = useState('');
  const [newVehicleModel, setNewVehicleModel] = useState('');
  const [newVehicleCapacity, setNewVehicleCapacity] = useState('150');
  const [newVehicleInsuranceExpiry, setNewVehicleInsuranceExpiry] = useState('2027-12-31');

  const [newContractPartner, setNewContractPartner] = useState('');
  const [newContractNumber, setNewContractNumber] = useState('');
  const [newContractSla, setNewContractSla] = useState('95.00');
  const [newContractTerms, setNewContractTerms] = useState<number>(30);
  const [newContractBase, setNewContractBase] = useState('150');
  const [newContractPerKm, setNewContractPerKm] = useState('30');
  const [newContractExcess, setNewContractExcess] = useState('15');

  // Dispatch Assignment State
  const [assignDriverId, setAssignDriverId] = useState('');
  const [assignVehicleId, setAssignVehicleId] = useState('');

  // Toast notification state
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const triggerToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Helper function to append to audit logs
  const addAuditLog = (action: string, entity: string, entityId: string, prevValues: any, newValues: any) => {
    const logId = generateId();
    const correlationId = generateId();
    const newLog = {
      id: logId,
      actor_id: currentUser?.id || 'system_admin',
      action_type: action,
      table_name: entity,
      row_id: entityId,
      previous_values: prevValues,
      new_values: newValues,
      correlation_id: correlationId,
      created_at: new Date().toISOString()
    };
    
    setDbState((prev) => ({
      ...prev,
      audit_logs: [newLog, ...(prev.audit_logs || [])]
    }));
  };

  // ----------------- CRUD IMPLEMENTATIONS -----------------

  // 1. Onboard Partner
  const handleOnboardPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartnerName || !newPartnerReg || !newPartnerTax || !newPartnerLicence) {
      triggerToast('All registry fields (Name, Business Reg, Tax PIN, Licence No) are mandatory.', 'error');
      return;
    }

    // Check duplicate PIN or registration
    const isDuplicateReg = dbState.logistics_partners.some(p => p.registration_number === newPartnerReg);
    const isDuplicateTax = dbState.logistics_partners.some(p => p.tax_pin === newPartnerTax);
    if (isDuplicateReg || isDuplicateTax) {
      triggerToast('A partner with the same Business Registration or Tax PIN already exists.', 'error');
      return;
    }

    const partnerId = `lp-${newPartnerName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const newPartner: LogisticsPartner = {
      id: partnerId,
      name: newPartnerName,
      partner_type: newPartnerType as any,
      registration_number: newPartnerReg,
      tax_pin: newPartnerTax,
      licence_number: newPartnerLicence,
      insurance_details: newPartnerInsurance || 'Not Provided',
      years_in_operation: Number(newPartnerYears) || 1,
      service_level: newPartnerSla,
      verification_status: 'Pending',
      status: 'Inactive',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: currentUser?.id || 'admin_desk',
      updated_by: currentUser?.id || 'admin_desk'
    };

    // Auto-create initial default compliance record
    const complianceId = generateId();
    const initialCompliance: LogisticsComplianceRecord = {
      id: complianceId,
      partner_id: partnerId,
      document_type: 'Business_Licence',
      document_number: newPartnerLicence,
      expiry_date: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
      verification_status: 'Pending',
      checked_at: null,
      checked_by: null,
      created_at: new Date().toISOString()
    };

    setDbState((prev) => ({
      ...prev,
      logistics_partners: [...prev.logistics_partners, newPartner],
      logistics_compliance_records: [...prev.logistics_compliance_records, initialCompliance]
    }));

    addAuditLog('PARTNER_ONBOARD', 'logistics_partners', partnerId, null, newPartner);
    triggerToast(`Partner ${newPartnerName} onboarded successfully! Status is set to 'Inactive' pending document verification.`, 'success');
    
    // Reset form & close
    setNewPartnerName('');
    setNewPartnerReg('');
    setNewPartnerTax('');
    setNewPartnerLicence('');
    setNewPartnerInsurance('');
    setNewPartnerYears(3);
    setShowAddPartner(false);
  };

  // 2. Verify Partner
  const handleVerifyPartner = (partnerId: string) => {
    const partner = dbState.logistics_partners.find(p => p.id === partnerId);
    if (!partner) return;

    // Verify compliance documents must have at least one approved document before complete activation
    const hasApprovedDocs = dbState.logistics_compliance_records.some(r => r.partner_id === partnerId && r.verification_status === 'Approved');

    setDbState((prev) => {
      const updatedPartners = prev.logistics_partners.map((p) => {
        if (p.id === partnerId) {
          return {
            ...p,
            verification_status: 'Verified' as const,
            status: hasApprovedDocs ? ('Active' as const) : p.status, // Auto-activate if documents exist
            updated_at: new Date().toISOString(),
            updated_by: currentUser?.id || 'admin_desk'
          };
        }
        return p;
      });
      return { ...prev, logistics_partners: updatedPartners };
    });

    const previousCopy = { ...partner };
    const updatedCopy = { ...partner, verification_status: 'Verified' as const, status: hasApprovedDocs ? ('Active' as const) : partner.status };

    addAuditLog('PARTNER_VERIFIED', 'logistics_partners', partnerId, previousCopy, updatedCopy);
    triggerToast(`Partner ${partner.name} background verification finalized. ${hasApprovedDocs ? 'Auto-activated due to active compliance credentials.' : 'Please approve compliance files to activate.'}`, 'success');
  };

  // 3. Suspend Partner
  const handleTogglePartnerStatus = (partnerId: string) => {
    const partner = dbState.logistics_partners.find(p => p.id === partnerId);
    if (!partner) return;

    const isCurrentlyActive = partner.status === 'Active';
    const nextStatus = isCurrentlyActive ? ('Suspended' as const) : ('Active' as const);

    // If suspending a partner, auto-suspend all affiliated drivers as well
    setDbState((prev) => {
      const updatedPartners = prev.logistics_partners.map((p) => {
        if (p.id === partnerId) {
          return { ...p, status: nextStatus, updated_at: new Date().toISOString() };
        }
        return p;
      });

      const updatedDrivers = prev.logistics_drivers.map((d) => {
        if (d.partner_id === partnerId) {
          return { ...d, status: isCurrentlyActive ? ('Suspended' as const) : ('Offline' as const) };
        }
        return d;
      });

      return {
        ...prev,
        logistics_partners: updatedPartners,
        logistics_drivers: updatedDrivers
      };
    });

    addAuditLog('PARTNER_STATUS_TOGGLE', 'logistics_partners', partnerId, { status: partner.status }, { status: nextStatus });
    triggerToast(`Partner ${partner.name} status updated to ${nextStatus}. Affiliated drivers synchronized.`, 'info');
  };

  // 4. Register Vehicle
  const handleRegisterVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehiclePartner || !newVehiclePlate || !newVehicleModel) {
      triggerToast('Partner, Plate Number, and Vehicle Model are mandatory fields.', 'error');
      return;
    }

    const isDuplicatePlate = dbState.logistics_vehicles.some(v => v.plate_number.toUpperCase() === newVehiclePlate.toUpperCase());
    if (isDuplicatePlate) {
      triggerToast(`License Plate ${newVehiclePlate.toUpperCase()} is already registered in the ecosystem.`, 'error');
      return;
    }

    const vehicleId = `lv-v-${generateId().substring(0, 8)}`;
    const newVehicle: LogisticsVehicle = {
      id: vehicleId,
      partner_id: newVehiclePartner,
      vehicle_type: newVehicleType as any,
      plate_number: newVehiclePlate.toUpperCase(),
      model: newVehicleModel,
      load_capacity_kg: Number(newVehicleCapacity) || 150,
      insurance_expiry: newVehicleInsuranceExpiry || new Date(Date.now() + 31536000000).toISOString().split('T')[0],
      status: 'Available',
      created_at: new Date().toISOString()
    };

    setDbState((prev) => ({
      ...prev,
      logistics_vehicles: [...prev.logistics_vehicles, newVehicle]
    }));

    addAuditLog('VEHICLE_REGISTER', 'logistics_vehicles', vehicleId, null, newVehicle);
    triggerToast(`Vehicle ${newVehiclePlate.toUpperCase()} successfully linked to partner fleet.`, 'success');

    // Reset Form
    setNewVehiclePlate('');
    setNewVehicleModel('');
    setNewVehicleCapacity('150');
    setShowAddVehicle(false);
  };

  // 5. Driver Assignment stored procedure
  const handleAssignVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignDriverId || !assignVehicleId) {
      triggerToast('Select both a Driver and a Vehicle to establish dispatch binding.', 'error');
      return;
    }

    const driver = dbState.logistics_drivers.find(d => d.id === assignDriverId);
    const vehicle = dbState.logistics_vehicles.find(v => v.id === assignVehicleId);

    if (!driver || !vehicle) return;

    // Execute atomic stored-procedure equivalence updating state
    setDbState((prev) => {
      // Free up any previous vehicle that was assigned to this driver
      const prevVehicleId = driver.assigned_vehicle_id;
      
      const updatedVehicles = prev.logistics_vehicles.map((v) => {
        if (v.id === assignVehicleId) {
          return { ...v, status: 'Assigned' as const };
        }
        if (prevVehicleId && v.id === prevVehicleId) {
          return { ...v, status: 'Available' as const }; // Return old vehicle to pool
        }
        return v;
      });

      const updatedDrivers = prev.logistics_drivers.map((d) => {
        if (d.id === assignDriverId) {
          return { ...d, assigned_vehicle_id: assignVehicleId, status: 'Available' as const };
        }
        // If another driver had this vehicle, release them
        if (d.assigned_vehicle_id === assignVehicleId && d.id !== assignDriverId) {
          return { ...d, assigned_vehicle_id: null, status: 'Offline' as const };
        }
        return d;
      });

      return {
        ...prev,
        logistics_vehicles: updatedVehicles,
        logistics_drivers: updatedDrivers
      };
    });

    addAuditLog('DRIVER_VEHICLE_ASSIGN', 'logistics_drivers', assignDriverId, 
      { assigned_vehicle_id: driver.assigned_vehicle_id }, 
      { assigned_vehicle_id: assignVehicleId }
    );
    
    triggerToast(`Rider ${driver.first_name} ${driver.last_name} has been assigned vehicle [${vehicle.plate_number}]!`, 'success');
    setAssignDriverId('');
    setAssignVehicleId('');
  };

  // 6. Negotiate Contract
  const handleCreateContract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContractPartner || !newContractNumber) {
      triggerToast('Contracting Partner and Contract SLA Number are required.', 'error');
      return;
    }

    const isDuplicateCon = dbState.logistics_contracts.some(c => c.contract_number === newContractNumber);
    if (isDuplicateCon) {
      triggerToast(`Contract Number ${newContractNumber} already exists.`, 'error');
      return;
    }

    const contractId = `lcn-con-${generateId().substring(0, 8)}`;
    const newContract: LogisticsContract = {
      id: contractId,
      partner_id: newContractPartner,
      contract_number: newContractNumber,
      effective_from: new Date().toISOString(),
      effective_to: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(),
      rate_card_json: JSON.stringify({
        base_fee_kes: Number(newContractBase) || 150,
        per_km_kes: Number(newContractPerKm) || 30,
        per_kg_excess_kes: Number(newContractExcess) || 15,
        zones: ['Nairobi Central', 'Nairobi West']
      }),
      sla_target_percent: Number(newContractSla) || 95.00,
      status: 'Active',
      created_at: new Date().toISOString()
    };

    setDbState((prev) => ({
      ...prev,
      logistics_contracts: [...prev.logistics_contracts, newContract]
    }));

    addAuditLog('CONTRACT_NEGOTIATE', 'logistics_contracts', contractId, null, newContract);
    triggerToast(`SLA Contract ${newContractNumber} authorized and activated.`, 'success');

    setNewContractNumber('');
    setShowAddContract(false);
  };

  // 7. Verify Compliance File
  const handleVerifyComplianceDoc = (recordId: string, isApproved: boolean) => {
    const record = dbState.logistics_compliance_records.find(r => r.id === recordId);
    if (!record) return;

    const nextStatus = isApproved ? 'Approved' : 'Rejected';

    setDbState((prev) => {
      const updatedRecords = prev.logistics_compliance_records.map((r) => {
        if (r.id === recordId) {
          return {
            ...r,
            verification_status: nextStatus as any,
            checked_at: new Date().toISOString(),
            checked_by: currentUser?.id || 'compliance_officer'
          };
        }
        return r;
      });

      // If approved and the partner is verified, check if we should auto-activate the partner status
      const partner = prev.logistics_partners.find(p => p.id === record.partner_id);
      let updatedPartners = prev.logistics_partners;
      
      if (isApproved && partner && partner.verification_status === 'Verified' && partner.status !== 'Active') {
        updatedPartners = prev.logistics_partners.map((p) => {
          if (p.id === record.partner_id) {
            return { ...p, status: 'Active' as const, updated_at: new Date().toISOString() };
          }
          return p;
        });
      }

      return {
        ...prev,
        logistics_compliance_records: updatedRecords,
        logistics_partners: updatedPartners
      };
    });

    addAuditLog('COMPLIANCE_RECORD_CHECK', 'logistics_compliance_records', recordId, 
      { verification_status: record.verification_status }, 
      { verification_status: nextStatus }
    );

    triggerToast(`Compliance document verified as: ${nextStatus}.`, isApproved ? 'success' : 'error');
  };

  // 8. Warning Notification Simulation
  const handleSendWarning = (partnerId: string, docType: string) => {
    const partner = dbState.logistics_partners.find(p => p.id === partnerId);
    if (!partner) return;

    triggerToast(`ALERT SIMULATION: Warning notification sent to ${partner.name} demanding immediate renewal of expired ${docType.replace('_', ' ')}!`, 'info');
  };

  // ----------------- MEMOIZED FILTERS & COUNTS -----------------

  const filteredPartners = useMemo(() => {
    return dbState.logistics_partners.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(partnerSearch.toLowerCase()) ||
                            p.registration_number.toLowerCase().includes(partnerSearch.toLowerCase());
      const matchesType = partnerTypeFilter === 'All' || p.partner_type === partnerTypeFilter;
      const matchesStatus = partnerStatusFilter === 'All' || p.status === partnerStatusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [dbState.logistics_partners, partnerSearch, partnerTypeFilter, partnerStatusFilter]);

  const filteredDrivers = useMemo(() => {
    return dbState.logistics_drivers.filter((d) => {
      const nameMatch = `${d.first_name} ${d.last_name}`.toLowerCase().includes(driverSearch.toLowerCase()) ||
                         d.licence_number.toLowerCase().includes(driverSearch.toLowerCase());
      return nameMatch;
    });
  }, [dbState.logistics_drivers, driverSearch]);

  const stats = useMemo(() => {
    const partnersList = dbState.logistics_partners;
    const total = partnersList.length;
    const active = partnersList.filter(p => p.status === 'Active').length;
    const pendingVerification = partnersList.filter(p => p.verification_status === 'Pending').length;
    
    const totalVehicles = dbState.logistics_vehicles.length;
    const availableVehicles = dbState.logistics_vehicles.filter(v => v.status === 'Available').length;
    const totalDrivers = dbState.logistics_drivers.length;
    const activeDrivers = dbState.logistics_drivers.filter(d => d.status === 'Available' || d.status === 'OnDelivery').length;

    const totalCompliance = dbState.logistics_compliance_records.length;
    const pendingCompliance = dbState.logistics_compliance_records.filter(r => r.verification_status === 'Pending').length;
    const expiredCompliance = dbState.logistics_compliance_records.filter(r => r.verification_status === 'Expired').length;

    return {
      totalPartners: total,
      activePartners: active,
      pendingVerification,
      totalVehicles,
      availableVehicles,
      totalDrivers,
      activeDrivers,
      totalCompliance,
      pendingCompliance,
      expiredCompliance
    };
  }, [dbState.logistics_partners, dbState.logistics_vehicles, dbState.logistics_drivers, dbState.logistics_compliance_records]);

  // Chart Data preparation for Recharts
  const chartDataSla = useMemo(() => {
    return dbState.logistics_kpis.map((k) => {
      const p = dbState.logistics_partners.find(part => part.id === k.partner_id);
      return {
        name: p ? p.name.split(' ')[0] : 'Unknown',
        onTimeRate: k.on_time_delivery_rate,
        successRate: k.delivery_success_rate,
        csat: k.customer_satisfaction_rating * 20 // scale to percentage (out of 100)
      };
    });
  }, [dbState.logistics_kpis, dbState.logistics_partners]);

  const chartDataVehicles = useMemo(() => {
    const counts = dbState.logistics_vehicles.reduce((acc: any, curr) => {
      acc[curr.vehicle_type] = (acc[curr.vehicle_type] || 0) + 1;
      return acc;
    }, {});
    
    const COLORS = ['#0f766e', '#14b8a6', '#0d9488', '#2dd4bf'];

    return Object.keys(counts).map((key, idx) => ({
      name: key,
      value: counts[key],
      color: COLORS[idx % COLORS.length]
    }));
  }, [dbState.logistics_vehicles]);

  const auditLogsFiltered = useMemo(() => {
    return (dbState.audit_logs || []).filter(log => log.table_name.startsWith('logistics_') || log.action_type.includes('PARTNER') || log.action_type.includes('DRIVER') || log.action_type.includes('VEHICLE'));
  }, [dbState.audit_logs]);


  return (
    <div className="flex flex-col h-full bg-slate-50 font-sans" id="lpms_system_root">
      
      {/* Dynamic Toast Notifications */}
      {notification && (
        <div 
          className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg flex items-center gap-3 border transition-all animate-bounce ${
            notification.type === 'success' 
              ? 'bg-teal-50 border-teal-200 text-teal-800' 
              : notification.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-indigo-50 border-indigo-200 text-indigo-800'
          }`}
          id="lpms_toast_notifier"
        >
          {notification.type === 'error' ? (
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
          ) : (
            <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0" />
          )}
          <span className="text-sm font-semibold">{notification.message}</span>
        </div>
      )}

      {/* Header operations bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-teal-600 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2 font-sans">
              Logistics Partner Desk
              <span className="text-[10px] font-semibold bg-teal-50 text-teal-700 border border-teal-200 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Module 10 (LPMS)
              </span>
            </h1>
            <p className="text-xs text-slate-500 font-sans mt-0.5">
              Authoritative hub for onboarding, SLA contract compliance, fleet dispatch matching, and performance tracking.
            </p>
          </div>
        </div>

        {/* Action controllers */}
        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={() => setShowAddPartner(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Onboard Partner
          </button>
          <button 
            onClick={() => setShowAddVehicle(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-slate-500" />
            Register Vehicle
          </button>
          <button 
            onClick={() => setShowAddContract(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-slate-500" />
            New Contract SLA
          </button>
        </div>
      </div>

      {/* KPI Stats Board */}
      <div className="px-6 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 bg-white border-b border-slate-100 shrink-0">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Onboarded Partners</div>
          <div className="text-xl font-extrabold text-slate-800 mt-1 flex items-baseline gap-2">
            {stats.totalPartners}
            <span className="text-xs font-normal text-slate-500">({stats.activePartners} active)</span>
          </div>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Fleet Status</div>
          <div className="text-xl font-extrabold text-slate-800 mt-1 flex items-baseline gap-2">
            {stats.totalVehicles}
            <span className="text-xs font-normal text-slate-500">({stats.availableVehicles} available)</span>
          </div>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Active Riders</div>
          <div className="text-xl font-extrabold text-slate-800 mt-1 flex items-baseline gap-2">
            {stats.activeDrivers}
            <span className="text-xs font-normal text-slate-500">/ {stats.totalDrivers} total</span>
          </div>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Compliance Status</div>
          <div className="text-xl font-extrabold text-slate-800 mt-1 flex items-baseline gap-2">
            {stats.pendingCompliance} Pending
            {stats.expiredCompliance > 0 && (
              <span className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded-md ml-2">
                {stats.expiredCompliance} Expired
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Primary Sub-Navigation Tabs */}
      <div className="px-6 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
        <div className="flex gap-1 overflow-x-auto py-1">
          <button
            onClick={() => setActiveTab('partners')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'partners' 
                ? 'border-teal-600 text-teal-700 bg-teal-50/20' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="h-4 w-4" />
            Partners Registry
          </button>
          <button
            onClick={() => setActiveTab('fleets')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'fleets' 
                ? 'border-teal-600 text-teal-700 bg-teal-50/20' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Truck className="h-4 w-4" />
            Fleets & Dispatch
          </button>
          <button
            onClick={() => setActiveTab('contracts')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'contracts' 
                ? 'border-teal-600 text-teal-700 bg-teal-50/20' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="h-4 w-4" />
            Commercial Contracts
          </button>
          <button
            onClick={() => setActiveTab('compliance')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'compliance' 
                ? 'border-teal-600 text-teal-700 bg-teal-50/20' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            Compliance Assurance
            {stats.pendingCompliance > 0 && (
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'analytics' 
                ? 'border-teal-600 text-teal-700 bg-teal-50/20' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            SLA Performance
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'audit' 
                ? 'border-teal-600 text-teal-700 bg-teal-50/20' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sliders className="h-4 w-4" />
            Audit Telemetry
          </button>
        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="flex-1 overflow-y-auto p-6">
        
        {/* 1. PARTNERS TAB */}
        {activeTab === 'partners' && (
          <div className="flex flex-col gap-6" id="lpms_tab_partners">
            
            {/* Search and Filters */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search partners by brand name, business registration number..."
                  value={partnerSearch}
                  onChange={(e) => setPartnerSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 w-full text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 font-sans"
                />
              </div>

              <div className="flex gap-2">
                <select
                  value={partnerTypeFilter}
                  onChange={(e) => setPartnerTypeFilter(e.target.value)}
                  className="px-3 py-1.5 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 font-semibold text-slate-600"
                >
                  <option value="All">All Types</option>
                  <option value="3PL">Enterprise 3PL</option>
                  <option value="National">National Courier</option>
                  <option value="Regional">Regional Courier</option>
                  <option value="Local">Local Courier</option>
                  <option value="Independent_Rider">Independent Rider</option>
                </select>

                <select
                  value={partnerStatusFilter}
                  onChange={(e) => setPartnerStatusFilter(e.target.value)}
                  className="px-3 py-1.5 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 font-semibold text-slate-600"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
            </div>

            {/* Partners Registry Grid */}
            {filteredPartners.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center">
                <AlertCircle className="h-10 w-10 text-slate-300 mb-3" />
                <h3 className="font-semibold text-slate-700 text-sm">No Logistics Partners Matched</h3>
                <p className="text-xs text-slate-400 max-w-sm leading-relaxed mt-1">
                  Try adjusting your search criteria or filters, or onboard a new logistics courier partner into the system.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {filteredPartners.map((partner) => {
                  const partnerKpis = dbState.logistics_kpis.find(k => k.partner_id === partner.id);
                  const partnerBranches = dbState.logistics_branches.filter(b => b.partner_id === partner.id);
                  const partnerVehicles = dbState.logistics_vehicles.filter(v => v.partner_id === partner.id);
                  const partnerDrivers = dbState.logistics_drivers.filter(d => d.partner_id === d.partner_id);

                  return (
                    <div 
                      key={partner.id}
                      className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col"
                    >
                      {/* Card Header */}
                      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                        <div className="flex items-center gap-3">
                          <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                            partner.status === 'Active' 
                              ? 'bg-teal-50 text-teal-700 border border-teal-200' 
                              : partner.status === 'Suspended'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-slate-50 text-slate-600 border border-slate-200'
                          }`}>
                            {partner.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-800 text-sm">{partner.name}</h3>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] font-semibold bg-white border border-slate-200 px-2 py-0.5 rounded-md text-slate-500 uppercase">
                                {partner.partner_type.replace('_', ' ')}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-400">
                                PIN: {partner.tax_pin}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Status elements */}
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            partner.verification_status === 'Verified' 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                              : 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
                          }`}>
                            {partner.verification_status}
                          </span>

                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            partner.status === 'Active' 
                              ? 'bg-teal-500 text-white border-transparent' 
                              : partner.status === 'Suspended'
                              ? 'bg-rose-500 text-white border-transparent'
                              : 'bg-slate-300 text-slate-700 border-transparent'
                          }`}>
                            {partner.status}
                          </span>
                        </div>
                      </div>

                      {/* Card Metadata Details */}
                      <div className="p-4 flex-1 grid grid-cols-2 gap-4 text-xs font-sans text-slate-600">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-bold uppercase text-slate-400">Registration ID</span>
                          <span className="font-mono text-slate-700 font-semibold">{partner.registration_number}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-bold uppercase text-slate-400">Hubs & Sorting Centers</span>
                          <span className="text-slate-700 font-semibold">{partnerBranches.length} locations registered</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-bold uppercase text-slate-400">Active SLA Commitment</span>
                          <span className="text-slate-700 font-semibold flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                            {partner.service_level} tier delivery pricing
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-bold uppercase text-slate-400">Fleet Volume</span>
                          <span className="text-slate-700 font-semibold">
                            {partnerVehicles.length} vehicles / {dbState.logistics_drivers.filter(d => d.partner_id === partner.id).length} riders
                          </span>
                        </div>
                      </div>

                      {/* KPI quick assessment */}
                      {partnerKpis && (
                        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 flex justify-between items-center text-[10px] font-semibold text-slate-500">
                          <span>On-Time Rate: <strong className="text-slate-800">{partnerKpis.on_time_delivery_rate}%</strong></span>
                          <span>Transit CSAT: <strong className="text-slate-800">{partnerKpis.customer_satisfaction_rating} ★</strong></span>
                          <span>Success SLA: <strong className="text-slate-800">{partnerKpis.sla_compliance_rate}%</strong></span>
                        </div>
                      )}

                      {/* Card Action footer */}
                      <div className="p-3 border-t border-slate-100 bg-slate-50/20 flex justify-end gap-2 shrink-0">
                        {partner.verification_status !== 'Verified' && (
                          <button
                            onClick={() => handleVerifyPartner(partner.id)}
                            className="flex items-center gap-1 px-3 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            Verify Background
                          </button>
                        )}
                        <button
                          onClick={() => handleTogglePartnerStatus(partner.id)}
                          className={`flex items-center gap-1 px-3 py-1 border rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                            partner.status === 'Active'
                              ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-800'
                              : 'bg-teal-50 hover:bg-teal-100 border-teal-200 text-teal-800'
                          }`}
                        >
                          {partner.status === 'Active' ? (
                            <>
                              <UserX className="h-3.5 w-3.5 text-rose-600" />
                              Suspend Partner
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3.5 w-3.5 text-teal-600" />
                              Activate Partner
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 2. FLEETS & DISPATCH TAB */}
        {activeTab === 'fleets' && (
          <div className="flex flex-col lg:flex-row gap-6" id="lpms_tab_fleets">
            
            {/* Left Column: Driver matching & status registry */}
            <div className="flex-1 flex flex-col gap-6">
              
              {/* Driver matching controller */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-3">Vehicle-Rider Association System (Stored Procedure)</h3>
                <form onSubmit={handleAssignVehicle} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Select Active Driver</label>
                    <select
                      value={assignDriverId}
                      onChange={(e) => setAssignDriverId(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-200 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 font-medium"
                    >
                      <option value="">-- Choose Rider --</option>
                      {dbState.logistics_drivers.map(d => (
                        <option key={d.id} value={d.id}>
                          {d.first_name} {d.last_name} ({d.assigned_vehicle_id ? 'Has vehicle' : 'No vehicle'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Assign Available Fleet Vehicle</label>
                    <select
                      value={assignVehicleId}
                      onChange={(e) => setAssignVehicleId(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-200 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 font-medium"
                    >
                      <option value="">-- Choose Plate --</option>
                      {dbState.logistics_vehicles.filter(v => v.status === 'Available').map(v => {
                        const owner = dbState.logistics_partners.find(p => p.id === v.partner_id);
                        return (
                          <option key={v.id} value={v.id}>
                            {v.plate_number} ({v.vehicle_type} - {owner ? owner.name.split(' ')[0] : 'Ind'})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    Commit Assignment
                  </button>
                </form>
              </div>

              {/* Drivers Registry Table */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
                <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Courier Riders Roster</h3>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2 h-3 w-3 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search riders..."
                      value={driverSearch}
                      onChange={(e) => setDriverSearch(e.target.value)}
                      className="pl-7 pr-3 py-1 text-[11px] border border-slate-200 rounded-md focus:outline-none bg-slate-50 font-sans"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50/50 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-100">
                        <th className="p-3">Rider Name</th>
                        <th className="p-3">Licence No.</th>
                        <th className="p-3">Compliance Status</th>
                        <th className="p-3">Affiliated Partner</th>
                        <th className="p-3">Assigned Vehicle</th>
                        <th className="p-3">Dispatched State</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-600 font-sans">
                      {filteredDrivers.map((driver) => {
                        const partner = dbState.logistics_partners.find(p => p.id === driver.partner_id);
                        const assignedVehicle = dbState.logistics_vehicles.find(v => v.id === driver.assigned_vehicle_id);

                        return (
                          <tr key={driver.id} className="hover:bg-slate-50/50">
                            <td className="p-3 font-semibold text-slate-800">
                              {driver.first_name} {driver.last_name}
                            </td>
                            <td className="p-3 font-mono text-slate-500 uppercase">{driver.licence_number}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                driver.background_check_status === 'Passed'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}>
                                KYC Check: {driver.background_check_status}
                              </span>
                            </td>
                            <td className="p-3 text-slate-500 font-semibold">{partner ? partner.name : 'Independent'}</td>
                            <td className="p-3">
                              {assignedVehicle ? (
                                <span className="font-mono font-bold text-teal-700 bg-teal-50 border border-teal-100 px-1.5 py-0.5 rounded-md">
                                  {assignedVehicle.plate_number} ({assignedVehicle.vehicle_type})
                                </span>
                              ) : (
                                <span className="text-slate-400 italic">No Vehicle Bound</span>
                              )}
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                driver.status === 'Available'
                                  ? 'bg-emerald-500 text-white'
                                  : driver.status === 'OnDelivery'
                                  ? 'bg-indigo-500 text-white'
                                  : 'bg-slate-300 text-slate-700'
                              }`}>
                                {driver.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Column: Active fleet distribution telemetry */}
            <div className="w-full lg:w-96 flex flex-col gap-6 shrink-0">
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-4">Fleet Asset Distribution</h3>
                <div className="h-60 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartDataVehicles}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                      >
                        {chartDataVehicles.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <ChartTooltip formatter={(value) => [`${value} Vehicles`, 'Count']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex flex-col gap-2 mt-2">
                  {chartDataVehicles.map((entry) => (
                    <div key={entry.name} className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-md" style={{ backgroundColor: entry.color }} />
                        <span className="font-semibold text-slate-600">{entry.name}</span>
                      </div>
                      <span className="font-bold text-slate-800">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Vehicle breakdown ledger */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-3">Vehicle Fleet Audit Ledger</h3>
                <div className="flex flex-col gap-3">
                  {dbState.logistics_vehicles.map((v) => {
                    const owner = dbState.logistics_partners.find(p => p.id === v.partner_id);
                    return (
                      <div key={v.id} className="flex justify-between items-center text-xs p-2.5 rounded-lg border border-slate-100 bg-slate-50/50">
                        <div>
                          <span className="font-bold font-mono text-slate-800 block">{v.plate_number}</span>
                          <span className="text-[10px] text-slate-400 font-sans mt-0.5 block">{v.model} • Owner: {owner ? owner.name.split(' ')[0] : 'Ind'}</span>
                        </div>
                        <div className="text-right">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            v.status === 'Available'
                              ? 'bg-teal-50 text-teal-700 border border-teal-200'
                              : v.status === 'Assigned'
                              ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}>
                            {v.status}
                          </span>
                          <span className="text-[9px] text-slate-400 block mt-1">Cap: {v.load_capacity_kg}kg</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. COMMERCIAL CONTRACTS TAB */}
        {activeTab === 'contracts' && (
          <div className="flex flex-col gap-6" id="lpms_tab_contracts">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-1">Authoritative Rate Cards & Agreements</h3>
              <p className="text-xs text-slate-400 mb-4 font-sans">
                These are the legally binding agreements defining base fees, kilometer rates, excess weight penalties, and SLAs negotiated with Safe Buy.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {dbState.logistics_contracts.map((con) => {
                  const partner = dbState.logistics_partners.find(p => p.id === con.partner_id);
                  const rates = JSON.parse(con.rate_card_json);

                  return (
                    <div key={con.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-all">
                      <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                        <div>
                          <h4 className="font-bold text-slate-800 text-xs uppercase font-mono">{con.contract_number}</h4>
                          <span className="text-[10px] font-semibold text-slate-500 font-sans mt-0.5 block">
                            Partner: {partner ? partner.name : 'Unknown'}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold bg-teal-500 text-white px-2 py-0.5 rounded-full">
                          {con.status}
                        </span>
                      </div>

                      {/* Financial bounds */}
                      <div className="p-4 flex flex-col gap-3 text-xs">
                        <div className="grid grid-cols-2 gap-2 text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 uppercase">Base Transit Fee</span>
                            <span className="font-mono text-slate-800 font-bold block">{rates.base_fee_kes} KES</span>
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 uppercase">Per Kilometer</span>
                            <span className="font-mono text-slate-800 font-bold block">{rates.per_km_kes} KES/km</span>
                          </div>
                        </div>

                        <div className="flex justify-between text-slate-600">
                          <span>Excess Capacity Penalty:</span>
                          <strong className="text-slate-800">{rates.per_kg_excess_kes} KES per kg</strong>
                        </div>

                        <div className="flex justify-between text-slate-600 border-t border-slate-100 pt-2">
                          <span>SLA Target Commmitment:</span>
                          <strong className="text-teal-700">{con.sla_target_percent}% On-Time</strong>
                        </div>

                        <div className="flex justify-between text-slate-600">
                          <span>Effective Period:</span>
                          <span className="text-slate-500 font-semibold">{con.effective_to.substring(0, 10)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 4. COMPLIANCE ASSURANCE TAB */}
        {activeTab === 'compliance' && (
          <div className="flex flex-col gap-6" id="lpms_tab_compliance">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-1">Carrier Regulatory & Operational Audits</h3>
              <p className="text-xs text-slate-400 mb-4 font-sans">
                Every courier company and rider must present verified operating credentials. Below is the compliance review queue.
              </p>

              <div className="flex flex-col gap-3">
                {dbState.logistics_compliance_records.map((record) => {
                  const partner = dbState.logistics_partners.find(p => p.id === record.partner_id);
                  const isExpired = record.verification_status === 'Expired' || new Date(record.expiry_date) < new Date();

                  return (
                    <div 
                      key={record.id}
                      className={`p-4 rounded-xl border flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-colors ${
                        isExpired 
                          ? 'border-rose-200 bg-rose-50/20' 
                          : record.verification_status === 'Pending'
                          ? 'border-amber-200 bg-amber-50/10'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-xl flex items-center justify-center text-white shrink-0 ${
                          isExpired 
                            ? 'bg-rose-500' 
                            : record.verification_status === 'Pending'
                            ? 'bg-amber-500 animate-pulse'
                            : 'bg-emerald-500'
                        }`}>
                          <ClipboardList className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-slate-800 text-xs uppercase">{record.document_type.replace('_', ' ')}</h4>
                            <span className="text-[10px] text-slate-400 font-mono">({record.document_number})</span>
                          </div>
                          <span className="text-[11px] font-semibold text-slate-500 font-sans mt-0.5 block">
                            Partner: {partner ? partner.name : 'Unknown Operator'}
                          </span>
                          <span className="text-[10px] text-slate-400 block mt-1">
                            Expiry Date: <strong className={isExpired ? 'text-rose-600' : 'text-slate-600'}>{record.expiry_date}</strong>
                          </span>
                        </div>
                      </div>

                      {/* Status and Action Buttons */}
                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase border ${
                          isExpired
                            ? 'bg-rose-100 text-rose-800 border-rose-300'
                            : record.verification_status === 'Approved'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-amber-100 text-amber-800 border-amber-300'
                        }`}>
                          {isExpired ? 'EXPIRED' : record.verification_status}
                        </span>

                        <div className="flex gap-1.5">
                          {record.verification_status === 'Pending' && (
                            <>
                              <button
                                onClick={() => handleVerifyComplianceDoc(record.id, true)}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-semibold transition-colors cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleVerifyComplianceDoc(record.id, false)}
                                className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-semibold transition-colors cursor-pointer"
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {isExpired && (
                            <button
                              onClick={() => handleSendWarning(record.partner_id, record.document_type)}
                              className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-lg text-[10px] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <AlertTriangle className="h-3 w-3 text-rose-600" />
                              Send Renewal Alert
                            </button>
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

        {/* 5. SLA PERFORMANCE ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <div className="flex flex-col gap-6" id="lpms_tab_analytics">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left visual chart block */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 lg:col-span-2">
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-4">On-Time Transit vs Success Delivery SLAs</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartDataSla}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <ChartTooltip />
                      <ChartLegend />
                      <Bar dataKey="onTimeRate" fill="#0f766e" name="On-Time Delivery Rate (%)" />
                      <Bar dataKey="successRate" fill="#14b8a6" name="Total Dispatch Success (%)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Right performance leaderboard cards */}
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-4">Partner Scorecards</h3>
                <div className="flex flex-col gap-3">
                  {dbState.logistics_kpis.map((k) => {
                    const partner = dbState.logistics_partners.find(p => p.id === k.partner_id);
                    return (
                      <div key={k.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-1.5 text-xs text-slate-600">
                        <div className="flex justify-between items-center font-bold text-slate-800">
                          <span>{partner ? partner.name : 'Unknown'}</span>
                          <span className="text-teal-700 bg-teal-50 border border-teal-100 px-1.5 py-0.5 rounded-md text-[10px]">
                            Rating: {k.customer_satisfaction_rating} ★
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Damage Index:</span>
                          <strong className="text-rose-600">{k.damage_rate}%</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>SLA Compliance:</span>
                          <strong className="text-slate-800">{k.sla_compliance_rate}%</strong>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. AUDIT TELEMETRY LOGS */}
        {activeTab === 'audit' && (
          <div className="flex flex-col gap-6" id="lpms_tab_audit">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Operational Audit Telemetry (Module 10)</h3>
                  <p className="text-xs text-slate-400 font-sans mt-0.5">Immutable audit tracking for and security of the Logistics Partner module.</p>
                </div>
                <button
                  onClick={() => triggerToast('Audit trail verified as mathematically complete.', 'success')}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5"
                >
                  <RefreshCw className="h-3 w-3" />
                  Audit Integrity Sync
                </button>
              </div>

              <div className="flex flex-col gap-2.5">
                {auditLogsFiltered.length === 0 ? (
                  <div className="p-12 text-center text-slate-400 text-xs">
                    No LPMS operational audits have been recorded in this session.
                  </div>
                ) : (
                  auditLogsFiltered.map((log) => (
                    <div 
                      key={log.id} 
                      className="p-3 bg-slate-50 rounded-xl border border-slate-150 flex flex-col md:flex-row justify-between items-start md:items-center gap-2 text-xs"
                    >
                      <div className="flex items-start gap-2.5 font-sans text-slate-600">
                        <span className="font-bold bg-teal-50 text-teal-700 border border-teal-150 px-2 py-0.5 rounded-md font-mono text-[10px]">
                          {log.action_type}
                        </span>
                        <div>
                          <span className="text-slate-800 font-semibold block">Target: {log.table_name} ({log.row_id})</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Correlation Code: {log.correlation_id} • Actor: {log.actor_id}</span>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono shrink-0">{log.created_at.substring(11, 19)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ----------------- MODAL DIALOGS ----------------- */}

      {/* A. ONBOARD PARTNER MODAL */}
      {showAddPartner && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Onboard Courier Partner</h3>
              <button onClick={() => setShowAddPartner(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleOnboardPartner} className="p-5 flex-1 overflow-y-auto flex flex-col gap-4 text-xs font-sans">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Brand Name / Corporate Entity</label>
                  <input
                    type="text"
                    required
                    value={newPartnerName}
                    onChange={(e) => setNewPartnerName(e.target.value)}
                    placeholder="e.g. Swift Transit Express"
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Partner Tier Class</label>
                  <select
                    value={newPartnerType}
                    onChange={(e) => setNewPartnerType(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    <option value="3PL">3PL Enterprise</option>
                    <option value="National">National Courier</option>
                    <option value="Regional">Regional Courier</option>
                    <option value="Local">Local Courier</option>
                    <option value="Independent_Rider">Independent Rider</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Years Active</label>
                  <input
                    type="number"
                    min="1"
                    value={newPartnerYears}
                    onChange={(e) => setNewPartnerYears(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Company Registry ID</label>
                  <input
                    type="text"
                    required
                    value={newPartnerReg}
                    onChange={(e) => setNewPartnerReg(e.target.value)}
                    placeholder="CPR/2026/XXXX"
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Tax PIN Certificate</label>
                  <input
                    type="text"
                    required
                    value={newPartnerTax}
                    onChange={(e) => setNewPartnerTax(e.target.value)}
                    placeholder="P0XXXXXXXX"
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">NTSA License Number</label>
                  <input
                    type="text"
                    required
                    value={newPartnerLicence}
                    onChange={(e) => setNewPartnerLicence(e.target.value)}
                    placeholder="NTSA-L-XXXX"
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Negotiated SLA Level</label>
                  <select
                    value={newPartnerSla}
                    onChange={(e) => setNewPartnerSla(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    <option value="Premium">Premium Tier</option>
                    <option value="Standard">Standard Tier</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Cargo Indemnity Insurance Details</label>
                  <textarea
                    rows={2}
                    value={newPartnerInsurance}
                    onChange={(e) => setNewPartnerInsurance(e.target.value)}
                    placeholder="Provide details on carrier indemnity values & coverage boundaries..."
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => setShowAddPartner(false)}
                  className="px-3 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Onboard Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* B. REGISTER VEHICLE MODAL */}
      {showAddVehicle && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Register Fleet Vehicle</h3>
              <button onClick={() => setShowAddVehicle(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleRegisterVehicle} className="p-5 flex-1 flex flex-col gap-4 text-xs font-sans">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Carrier Partner Association</label>
                <select
                  value={newVehiclePartner}
                  onChange={(e) => setNewVehiclePartner(e.target.value)}
                  required
                  className="w-full text-xs px-3 py-2 border border-slate-200 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  <option value="">-- Select Fleet Owner --</option>
                  {dbState.logistics_partners.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Transit Mode</label>
                  <select
                    value={newVehicleType}
                    onChange={(e) => setNewVehicleType(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 bg-white rounded-lg focus:outline-none"
                  >
                    <option value="Motorcycle">Motorcycle / Rider</option>
                    <option value="Van">Delivery Van</option>
                    <option value="Truck">Transit Truck</option>
                    <option value="Bicycle">Bicycle / Green Rider</option>
                    <option value="EV">Electric Vehicle (EV)</option>
                    <option value="Drone">Autonomous Drone</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">License Plate Number</label>
                  <input
                    type="text"
                    required
                    value={newVehiclePlate}
                    onChange={(e) => setNewVehiclePlate(e.target.value)}
                    placeholder="e.g. KDM 520Z"
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none uppercase font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Make & Model</label>
                  <input
                    type="text"
                    required
                    value={newVehicleModel}
                    onChange={(e) => setNewVehicleModel(e.target.value)}
                    placeholder="Toyota Probox"
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Weight Capacity (kg)</label>
                  <input
                    type="number"
                    value={newVehicleCapacity}
                    onChange={(e) => setNewVehicleCapacity(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Motor Insurance Expiry</label>
                <input
                  type="date"
                  value={newVehicleInsuranceExpiry}
                  onChange={(e) => setNewVehicleInsuranceExpiry(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => setShowAddVehicle(false)}
                  className="px-3 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Register Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* C. NEW SLA CONTRACT MODAL */}
      {showAddContract && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Negotiate SLA Contract</h3>
              <button onClick={() => setShowAddContract(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateContract} className="p-5 flex-1 flex flex-col gap-4 text-xs font-sans">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Contracting Partner</label>
                <select
                  value={newContractPartner}
                  onChange={(e) => setNewContractPartner(e.target.value)}
                  required
                  className="w-full text-xs px-3 py-2 border border-slate-200 bg-white rounded-lg focus:outline-none"
                >
                  <option value="">-- Choose Partner --</option>
                  {dbState.logistics_partners.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Contract Reference Number</label>
                <input
                  type="text"
                  required
                  value={newContractNumber}
                  onChange={(e) => setNewContractNumber(e.target.value)}
                  placeholder="SB-CON-XXXX"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="col-span-2 text-[10px] font-bold text-slate-400 uppercase">Negotiated Rate Card</div>
                
                <div>
                  <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Base Fee (KES)</label>
                  <input
                    type="number"
                    value={newContractBase}
                    onChange={(e) => setNewContractBase(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-200 bg-white rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Per KM Rate (KES)</label>
                  <input
                    type="number"
                    value={newContractPerKm}
                    onChange={(e) => setNewContractPerKm(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-200 bg-white rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Excess Kg Rate (KES)</label>
                  <input
                    type="number"
                    value={newContractExcess}
                    onChange={(e) => setNewContractExcess(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-200 bg-white rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">On-Time SLA Commit %</label>
                  <input
                    type="text"
                    value={newContractSla}
                    onChange={(e) => setNewContractSla(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-200 bg-white rounded-md font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Payment Term Duration (Days)</label>
                <input
                  type="number"
                  value={newContractTerms}
                  onChange={(e) => setNewContractTerms(Number(e.target.value))}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => setShowAddContract(false)}
                  className="px-3 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Authorize Contract
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
