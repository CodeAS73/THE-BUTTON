import React, { useState } from 'react';
import { DbState, DrmsDriver, DrmsDriverProfile, DrmsDriverLicence, DrmsDriverAvailability, DrmsDriverPerformance, DrmsDriverEarning, DrmsDriverIncident, DrmsDriverSuspension, DrmsDriverDocument, DrmsDriverContact, DrmsDriverEmployment } from '../types';
import { 
  Users, UserCheck, ShieldCheck, FileCheck, FileCode, Clock, MapPin, 
  TrendingUp, Award, ShieldAlert, AlertTriangle, ToggleLeft, ToggleRight, 
  Search, CheckCircle2, XCircle, SearchIcon, Filter, ExternalLink, RefreshCw, 
  Coins, Plus, Lock, Unlock, Check, Star, AlertCircle, FileText
} from 'lucide-react';

interface DrmsDeskProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export default function DriverRiderManagementSystem({ dbState, setDbState }: DrmsDeskProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>('drv-kibe');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterVerification, setFilterVerification] = useState<string>('All');

  // Modal forms states
  const [showIncentiveModal, setShowIncentiveModal] = useState(false);
  const [bonusAmount, setBonusAmount] = useState('500');
  const [bonusReason, setBonusReason] = useState('SLA Streak Bonus');

  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [incidentType, setIncidentType] = useState<'Accident' | 'Customer_Complaint' | 'Traffic_Violation' | 'Fraud' | 'Policy_Breach' | 'Safety_Violation'>('Traffic_Violation');
  const [incidentSeverity, setIncidentSeverity] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [incidentDesc, setIncidentDesc] = useState('');

  // 1. Get drivers & profiles
  const driversList = dbState.drms_drivers || [];
  const profilesList = dbState.drms_driver_profiles || [];
  const employmentsList = dbState.drms_driver_employments || [];
  const licList = dbState.drms_driver_licences || [];
  const availList = dbState.drms_driver_availability || [];
  const perfList = dbState.drms_driver_performance || [];
  const earningsList = dbState.drms_driver_earnings || [];
  const incidentsList = dbState.drms_driver_incidents || [];
  const documentsList = dbState.drms_driver_documents || [];
  const suspensionsList = dbState.drms_driver_suspensions || [];

  // Filtered List
  const filteredDrivers = driversList.filter(drv => {
    const profile = profilesList.find(p => p.driver_id === drv.id);
    const employment = employmentsList.find(e => e.driver_id === drv.id);
    const name = profile?.full_name || '';
    const num = drv.driver_number || '';
    const phone = profile?.primary_phone || '';

    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          num.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          phone.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'All' || drv.current_status === filterStatus;
    const matchesVerification = filterVerification === 'All' || drv.verification_status === filterVerification;

    return matchesSearch && matchesStatus && matchesVerification;
  });

  const selectedDriver = driversList.find(d => d.id === selectedDriverId) || driversList[0];
  const selectedProfile = profilesList.find(p => p.driver_id === selectedDriver?.id);
  const selectedEmployment = employmentsList.find(e => e.driver_id === selectedDriver?.id);
  const selectedLicence = licList.find(l => l.driver_id === selectedDriver?.id);
  const selectedAvail = availList.find(a => a.driver_id === selectedDriver?.id);
  const selectedPerf = perfList.find(p => p.driver_id === selectedDriver?.id);
  const selectedDocs = documentsList.filter(doc => doc.driver_id === selectedDriver?.id);
  const selectedDriverIncidents = incidentsList.filter(inc => inc.driver_id === selectedDriver?.id);
  const selectedDriverEarnings = earningsList.filter(earn => earn.driver_id === selectedDriver?.id);
  const selectedSuspension = suspensionsList.find(s => s.driver_id === selectedDriver?.id && !s.reinstated_at);

  // Helper: Get logistics partner name
  const getPartnerName = (partnerId: string | null) => {
    if (!partnerId) return 'Independent';
    const lp = dbState.logistics_partners?.find(p => p.id === partnerId);
    return lp ? lp.name : partnerId;
  };

  // Action: Approve/Verify Identity
  const handleVerifyIdentity = (driverId: string) => {
    setDbState(prev => {
      const updatedDrivers = prev.drms_drivers.map(d => {
        if (d.id === driverId) {
          return { ...d, verification_status: 'Verified' as const };
        }
        return d;
      });
      return { ...prev, drms_drivers: updatedDrivers };
    });
  };

  // Action: Toggle Active status
  const handleToggleStatus = (driverId: string) => {
    setDbState(prev => {
      const updatedDrivers = prev.drms_drivers.map(d => {
        if (d.id === driverId) {
          const nextStatus = d.current_status === 'Active' ? 'Inactive' as const : 'Active' as const;
          return { ...d, current_status: nextStatus };
        }
        return d;
      });
      return { ...prev, drms_drivers: updatedDrivers };
    });
  };

  // Action: Suspend Driver
  const handleSuspendDriver = (driverId: string, reason: string) => {
    setDbState(prev => {
      // Create suspension
      const newSuspension: DrmsDriverSuspension = {
        id: `susp-${Date.now()}`,
        driver_id: driverId,
        suspended_at: new Date().toISOString(),
        suspended_by: 'compliance_officer',
        reason,
        expected_reinstatement: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        reinstated_at: null
      };

      const updatedDrivers = prev.drms_drivers.map(d => {
        if (d.id === driverId) {
          return { ...d, current_status: 'Suspended' as const };
        }
        return d;
      });

      const updatedAvail = prev.drms_driver_availability.map(a => {
        if (a.driver_id === driverId) {
          return { ...a, availability_state: 'Suspended' as const };
        }
        return a;
      });

      return {
        ...prev,
        drms_drivers: updatedDrivers,
        drms_driver_availability: updatedAvail,
        drms_driver_suspensions: [...prev.drms_driver_suspensions, newSuspension]
      };
    });
  };

  // Action: Reinstate suspended driver
  const handleReinstateDriver = (driverId: string) => {
    setDbState(prev => {
      const updatedDrivers = prev.drms_drivers.map(d => {
        if (d.id === driverId) {
          return { ...d, current_status: 'Active' as const };
        }
        return d;
      });

      const updatedAvail = prev.drms_driver_availability.map(a => {
        if (a.driver_id === driverId) {
          return { ...a, availability_state: 'Offline' as const };
        }
        return a;
      });

      const updatedSuspensions = prev.drms_driver_suspensions.map(s => {
        if (s.driver_id === driverId && !s.reinstated_at) {
          return { ...s, reinstated_at: new Date().toISOString() };
        }
        return s;
      });

      return {
        ...prev,
        drms_drivers: updatedDrivers,
        drms_driver_availability: updatedAvail,
        drms_driver_suspensions: updatedSuspensions
      };
    });
  };

  // Action: Award Incentive Bonus
  const handleAwardBonus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDriver) return;

    const amount = parseFloat(bonusAmount);
    if (isNaN(amount) || amount <= 0) return;

    setDbState(prev => {
      const newEarning: DrmsDriverEarning = {
        id: `earn-${Date.now()}`,
        driver_id: selectedDriver.id,
        order_id: null,
        gross_amount: amount,
        net_amount: amount,
        earning_type: 'Bonus',
        payment_status: 'Paid',
        recorded_at: new Date().toISOString()
      };

      return {
        ...prev,
        drms_driver_earnings: [...prev.drms_driver_earnings, newEarning]
      };
    });

    setShowIncentiveModal(false);
  };

  // Action: File Safety Incident
  const handleFileIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDriver) return;

    setDbState(prev => {
      const newIncident: DrmsDriverIncident = {
        id: `incid-${Date.now()}`,
        driver_id: selectedDriver.id,
        incident_type: incidentType,
        severity: incidentSeverity,
        description: incidentDesc || 'SOP guideline breach reported during delivery transit.',
        incident_date: new Date().toISOString().split('T')[0],
        status: incidentSeverity === 'Critical' ? 'Action_Taken' : 'Reported'
      };

      let nextState = { ...prev, drms_driver_incidents: [...prev.drms_driver_incidents, newIncident] };

      // Critical severity triggers automatic suspension
      if (incidentSeverity === 'Critical') {
        const newSuspension: DrmsDriverSuspension = {
          id: `susp-${Date.now()}`,
          driver_id: selectedDriver.id,
          suspended_at: new Date().toISOString(),
          suspended_by: 'system_compliance',
          reason: `Automatic suspension due to Critical incident: ${incidentType}`,
          expected_reinstatement: null,
          reinstated_at: null
        };

        const updatedDrivers = prev.drms_drivers.map(d => {
          if (d.id === selectedDriver.id) {
            return { ...d, current_status: 'Suspended' as const };
          }
          return d;
        });

        const updatedAvail = prev.drms_driver_availability.map(a => {
          if (a.driver_id === selectedDriver.id) {
            return { ...a, availability_state: 'Suspended' as const };
          }
          return a;
        });

        nextState = {
          ...nextState,
          drms_drivers: updatedDrivers,
          drms_driver_availability: updatedAvail,
          drms_driver_suspensions: [...prev.drms_driver_suspensions, newSuspension]
        };
      }

      return nextState;
    });

    setIncidentDesc('');
    setShowIncidentModal(false);
  };

  // Action: Document Approval
  const handleVerifyDoc = (docId: string, approved: boolean) => {
    setDbState(prev => {
      const updatedDocs = prev.drms_driver_documents.map(doc => {
        if (doc.id === docId) {
          return { ...doc, verification_status: (approved ? 'Approved' : 'Rejected') as any };
        }
        return doc;
      });
      return { ...prev, drms_driver_documents: updatedDocs };
    });
  };

  return (
    <div className="flex flex-col gap-6 h-full font-sans" id="drms_ops_desk">
      {/* 1. Header KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Riders Registered</span>
            <p className="text-2xl font-extrabold text-slate-800 font-mono">{driversList.length}</p>
          </div>
          <div className="p-3 bg-fuchsia-50 text-fuchsia-600 rounded-xl">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Active Now</span>
            <p className="text-2xl font-extrabold text-emerald-600 font-mono">
              {availList.filter(a => ['Online', 'Busy', 'OnDelivery'].includes(a.availability_state)).length}
            </p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <RefreshCw className="h-5 w-5 animate-spin-slow" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Pending Compliance</span>
            <p className="text-2xl font-extrabold text-amber-500 font-mono">
              {driversList.filter(d => d.verification_status !== 'Verified').length}
            </p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-500 rounded-xl">
            <ShieldCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Critical Incidents</span>
            <p className="text-2xl font-extrabold text-rose-500 font-mono">
              {incidentsList.filter(i => i.severity === 'Critical' && i.status !== 'Resolved').length}
            </p>
          </div>
          <div className="p-3 bg-rose-50 text-rose-500 rounded-xl">
            <ShieldAlert className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* 2. Main Work Area Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left column: Drivers Registry List */}
        <div className="lg:col-span-4 bg-white border border-slate-150 rounded-2xl shadow-sm flex flex-col overflow-hidden max-h-[750px]">
          {/* List Search & Filter Headers */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col gap-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, code..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-fuchsia-500 bg-white"
              />
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <label className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Status</label>
                <select
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                  className="w-full text-[10px] border border-slate-200 rounded p-1 bg-white"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>

              <div className="flex-1">
                <label className="text-[9px] uppercase font-bold text-slate-400 block mb-1">KYC</label>
                <select
                  value={filterVerification}
                  onChange={e => setFilterVerification(e.target.value)}
                  className="w-full text-[10px] border border-slate-200 rounded p-1 bg-white"
                >
                  <option value="All">All Verification</option>
                  <option value="Verified">Verified</option>
                  <option value="Pending">Pending</option>
                  <option value="Unverified">Unverified</option>
                </select>
              </div>
            </div>
          </div>

          {/* Drivers Rows */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
            {filteredDrivers.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No drivers match criteria.
              </div>
            ) : (
              filteredDrivers.map(drv => {
                const profile = profilesList.find(p => p.driver_id === drv.id);
                const employment = employmentsList.find(e => e.driver_id === drv.id);
                const isSelected = selectedDriverId === drv.id;
                
                // Live availability state colors
                const activeAvail = availList.find(a => a.driver_id === drv.id);
                const state = activeAvail?.availability_state || 'Offline';
                const stateColors: Record<string, string> = {
                  Online: 'bg-emerald-500',
                  Busy: 'bg-amber-500',
                  OnDelivery: 'bg-indigo-500',
                  Suspended: 'bg-rose-500',
                  Offline: 'bg-slate-300'
                };

                return (
                  <div
                    key={drv.id}
                    onClick={() => setSelectedDriverId(drv.id)}
                    className={`p-4 transition-all cursor-pointer border-l-2 ${
                      isSelected 
                        ? 'border-fuchsia-600 bg-fuchsia-50/20' 
                        : 'border-transparent hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-[10px] font-bold text-slate-400">{drv.driver_number}</span>
                      <div className="flex items-center gap-1.5">
                        <span className={`h-1.5 w-1.5 rounded-full ${stateColors[state] || 'bg-slate-300'}`} />
                        <span className="text-[10px] text-slate-500 font-medium">{state}</span>
                      </div>
                    </div>

                    <h4 className="font-bold text-slate-800 text-xs truncate">{profile?.full_name || 'Uncompleted Profile'}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                      {getPartnerName(employment?.employer_partner_id || null)} • <span className="font-mono">{profile?.primary_phone}</span>
                    </p>

                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                        drv.current_status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                        drv.current_status === 'Suspended' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {drv.current_status}
                      </span>

                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                        drv.verification_status === 'Verified' ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        KYC: {drv.verification_status}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right column: Selected Driver Full Operations Workspace */}
        <div className="lg:col-span-8 flex flex-col gap-6 max-h-[750px] overflow-y-auto pr-1">
          {selectedDriver ? (
            <div className="flex flex-col gap-6">
              
              {/* Profile Card Header */}
              <div className="bg-white p-6 border border-slate-150 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-mono text-xs font-bold text-fuchsia-600 bg-fuchsia-50 px-2 py-0.5 rounded border border-fuchsia-100">
                      {selectedDriver.driver_number}
                    </span>
                    <span className="text-xs text-slate-400">Created {new Date(selectedDriver.created_at).toLocaleDateString()}</span>
                  </div>
                  <h2 className="text-xl font-black text-slate-800">{selectedProfile?.full_name || 'No Profile Data'}</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Employment: <strong className="text-slate-700 font-semibold">{selectedEmployment?.employment_type || 'Unknown'}</strong> (
                    {getPartnerName(selectedEmployment?.employer_partner_id || null)}) • Language: {selectedProfile?.preferred_language}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selectedDriver.verification_status !== 'Verified' && (
                    <button
                      onClick={() => handleVerifyIdentity(selectedDriver.id)}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Approve KYC
                    </button>
                  )}

                  {selectedDriver.current_status === 'Suspended' ? (
                    <button
                      onClick={() => handleReinstateDriver(selectedDriver.id)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors"
                    >
                      <Unlock className="h-3.5 w-3.5" />
                      Lift Suspension
                    </button>
                  ) : (
                    <button
                      onClick={() => handleToggleStatus(selectedDriver.id)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors ${
                        selectedDriver.current_status === 'Active' 
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' 
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }`}
                    >
                      {selectedDriver.current_status === 'Active' ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                      {selectedDriver.current_status === 'Active' ? 'Deactivate Account' : 'Activate Account'}
                    </button>
                  )}

                  <button
                    onClick={() => setShowIncidentModal(true)}
                    className="px-3 py-1.5 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    File Incident
                  </button>
                </div>
              </div>

              {/* Suspension warning if active */}
              {selectedSuspension && (
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-rose-950 text-xs">Profile Suspended Administratively</h4>
                    <p className="text-xs text-rose-700 mt-1">
                      <strong>Reason:</strong> {selectedSuspension.reason}
                    </p>
                    <p className="text-[10px] text-rose-500 mt-1">
                      Suspended on {new Date(selectedSuspension.suspended_at).toLocaleString()} by {selectedSuspension.suspended_by}.
                      {selectedSuspension.expected_reinstatement && ` Expected reinstatement: ${new Date(selectedSuspension.expected_reinstatement).toLocaleString()}`}
                    </p>
                  </div>
                </div>
              )}

              {/* 3. Grid details row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Contact & Licensing Box */}
                <div className="bg-white p-5 border border-slate-150 rounded-2xl shadow-sm flex flex-col gap-4">
                  <div className="flex items-center gap-2 border-b border-slate-50 pb-3">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wide">Contacts & Licensing</h3>
                  </div>

                  <div className="flex flex-col gap-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-400">Primary Phone</span>
                      <strong className="text-slate-700 font-semibold">{selectedProfile?.primary_phone}</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-400">Email Address</span>
                      <strong className="text-slate-700 font-semibold truncate max-w-[180px]">{selectedProfile?.email}</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-400">National ID</span>
                      <strong className="text-slate-700 font-semibold">{selectedProfile?.national_id_passport}</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-400">Licence Class</span>
                      <strong className="text-slate-700 font-semibold">{selectedLicence?.licence_type}</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-400">Permit Code</span>
                      <strong className="text-slate-700 font-semibold font-mono">{selectedLicence?.licence_number}</strong>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-400">Permit Expiry</span>
                      <strong className={`font-semibold ${
                        selectedLicence && new Date(selectedLicence.expiry_date) < new Date() ? 'text-rose-500' : 'text-slate-700'
                      }`}>
                        {selectedLicence?.expiry_date}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Real-time Status & Telemetry */}
                <div className="bg-white p-5 border border-slate-150 rounded-2xl shadow-sm flex flex-col gap-4">
                  <div className="flex items-center gap-2 border-b border-slate-50 pb-3">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wide">Live Dispatch Status</h3>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="p-3 bg-slate-50 border rounded-xl flex items-center gap-3">
                      <div className={`h-2.5 w-2.5 rounded-full ${
                        selectedAvail?.availability_state === 'Online' ? 'bg-emerald-500' :
                        selectedAvail?.availability_state === 'Busy' ? 'bg-amber-500' :
                        selectedAvail?.availability_state === 'OnDelivery' ? 'bg-indigo-500 font-bold' :
                        'bg-slate-300'
                      }`} />
                      <div className="flex-1">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Current State</span>
                        <p className="text-xs font-bold text-slate-700">{selectedAvail?.availability_state || 'Offline'}</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Last Coordinate Ping</span>
                        <span className="text-slate-600 text-[10px] font-mono">
                          {selectedAvail ? new Date(selectedAvail.last_ping_at).toLocaleTimeString() : 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Geographic Loc</span>
                        <span className="text-slate-700 font-mono text-[10px]">
                          {selectedAvail?.availability_state !== 'Offline' ? '-1.2748, 36.8115 (Westlands, KE)' : 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Active Vehicle ID</span>
                        <span className="text-slate-700 font-semibold font-mono text-[10px]">
                          {dbState.drms_driver_vehicle_assignments?.find(a => a.driver_id === selectedDriver.id && a.status === 'Active')?.vehicle_id || 'None Assigned'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Compliance Documents Checks */}
              <div className="bg-white p-5 border border-slate-150 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2 border-b border-slate-50 pb-3 mb-4">
                  <FileCheck className="h-4 w-4 text-slate-400" />
                  <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wide">KYC & Document Verification</h3>
                </div>

                <div className="flex flex-col gap-3">
                  {selectedDocs.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-2">No documents uploaded yet by this user.</p>
                  ) : (
                    selectedDocs.map(doc => (
                      <div key={doc.id} className="p-3 bg-slate-50/50 rounded-xl border border-slate-100 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-slate-400" />
                          <div>
                            <p className="font-bold text-slate-700">{doc.document_name}</p>
                            <span className="text-[10px] text-slate-400">
                              Type: {doc.document_type} • No: <span className="font-mono">{doc.document_number}</span>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            doc.verification_status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                            doc.verification_status === 'Rejected' ? 'bg-rose-50 text-rose-700' :
                            'bg-amber-50 text-amber-700'
                          }`}>
                            {doc.verification_status}
                          </span>

                          {doc.verification_status === 'Pending' && (
                            <div className="flex gap-1">
                              <button
                                onClick={() => handleVerifyDoc(doc.id, true)}
                                className="p-1 bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100"
                                title="Approve document"
                              >
                                <Check className="h-3 w-3" />
                              </button>
                              <button
                                onClick={() => handleVerifyDoc(doc.id, false)}
                                className="p-1 bg-rose-50 text-rose-600 rounded hover:bg-rose-100"
                                title="Reject document"
                              >
                                <XCircle className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* 4. SLA & Performance Statistics */}
              <div className="bg-white p-5 border border-slate-150 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2 border-b border-slate-50 pb-3 mb-4 justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-slate-400" />
                    <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wide">SLA Analytics & Performance</h3>
                  </div>
                  <span className="font-mono text-[10px] text-indigo-600 bg-indigo-50 font-bold px-2 py-0.5 rounded">SLA Target: 95.00%</span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">On-Time Rate</span>
                    <p className="text-lg font-extrabold text-slate-800 font-mono">
                      {selectedPerf ? `${selectedPerf.on_time_delivery_rate.toFixed(1)}%` : '100%'}
                    </p>
                  </div>
                  <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Avg Duration</span>
                    <p className="text-lg font-extrabold text-slate-800 font-mono">
                      {selectedPerf ? `${selectedPerf.average_delivery_time_mins} min` : '0 min'}
                    </p>
                  </div>
                  <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Dispute Rate</span>
                    <p className="text-lg font-extrabold text-emerald-600 font-mono">0.00%</p>
                  </div>
                  <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Composite KPI</span>
                    <p className="text-lg font-extrabold text-indigo-600 font-mono flex items-center justify-center gap-1">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {selectedPerf ? selectedPerf.composite_score.toFixed(2) : '5.00'}
                    </p>
                  </div>
                </div>
              </div>

              {/* 5. Wallet & Financial Ledger */}
              <div className="bg-white p-5 border border-slate-150 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-50 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Coins className="h-4 w-4 text-slate-400" />
                    <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wide">Wallet Earnings Ledger</h3>
                  </div>

                  <button
                    onClick={() => setShowIncentiveModal(true)}
                    className="px-2.5 py-1 text-[10px] font-bold text-indigo-600 border border-indigo-200 hover:bg-indigo-50 rounded-md flex items-center gap-1.5 transition-colors"
                  >
                    <Plus className="h-3 w-3" />
                    Reward Bonus
                  </button>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center py-2 px-3 bg-indigo-50/30 rounded-xl border border-indigo-100">
                    <span className="text-xs text-indigo-950 font-medium">Accumulated Direct Earnings</span>
                    <strong className="text-indigo-900 font-mono text-sm">
                      {selectedDriverEarnings.reduce((acc, earn) => acc + earn.net_amount, 0).toFixed(2)} KES
                    </strong>
                  </div>

                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mt-2">Historical Payouts</div>
                  <div className="divide-y divide-slate-100">
                    {selectedDriverEarnings.length === 0 ? (
                      <p className="text-xs text-slate-400 italic py-2">No earning records tracked.</p>
                    ) : (
                      selectedDriverEarnings.map(earn => (
                        <div key={earn.id} className="flex justify-between items-center py-2 text-xs">
                          <div>
                            <span className="font-bold text-slate-700">{earn.earning_type} Payout</span>
                            <span className="text-[10px] text-slate-400 block">{new Date(earn.recorded_at).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                              earn.payment_status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {earn.payment_status}
                            </span>
                            <span className="font-mono text-slate-800 font-bold">+{earn.net_amount.toFixed(2)} KES</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* 6. Safety Incidents & Log */}
              <div className="bg-white p-5 border border-slate-150 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2 border-b border-slate-50 pb-3 mb-4">
                  <ShieldAlert className="h-4 w-4 text-slate-400" />
                  <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wide">Safety & Compliance Incidents</h3>
                </div>

                <div className="flex flex-col gap-3">
                  {selectedDriverIncidents.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-2">No compliance incidents logged for this driver. Exemplary performance!</p>
                  ) : (
                    selectedDriverIncidents.map(inc => (
                      <div key={inc.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-2 text-xs">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                              inc.severity === 'Critical' ? 'bg-rose-100 text-rose-800' :
                              inc.severity === 'High' ? 'bg-orange-100 text-orange-800' :
                              'bg-slate-100 text-slate-700'
                            }`}>
                              {inc.severity} Severity
                            </span>
                            <span className="font-bold text-slate-700">{inc.incident_type}</span>
                          </div>
                          <span className="text-[10px] text-slate-400">{inc.incident_date}</span>
                        </div>

                        <p className="text-slate-600">{inc.description}</p>
                        
                        <div className="flex items-center justify-between border-t border-slate-100 pt-2 mt-1">
                          <span className="text-[10px] text-slate-400">Status: <strong className="text-slate-700">{inc.status}</strong></span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-white p-8 border border-slate-150 rounded-2xl shadow-sm text-center text-slate-400 text-xs">
              Select a driver profile from the left registry directory.
            </div>
          )}
        </div>

      </div>

      {/* MODAL 1: Reward bonus */}
      {showIncentiveModal && selectedDriver && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in">
          <form onSubmit={handleAwardBonus} className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-6 flex flex-col gap-4 font-sans">
            <div>
              <h3 className="text-base font-bold text-slate-800">Reward Performance Bonus</h3>
              <p className="text-xs text-slate-400 mt-1">Credit incentive earnings to {selectedProfile?.full_name}.</p>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-500 font-bold uppercase">Amount (KES)</label>
              <input
                type="number"
                value={bonusAmount}
                onChange={e => setBonusAmount(e.target.value)}
                className="border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-1 focus:ring-fuchsia-500"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-500 font-bold uppercase">Reason</label>
              <input
                type="text"
                value={bonusReason}
                onChange={e => setBonusReason(e.target.value)}
                className="border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-1 focus:ring-fuchsia-500"
              />
            </div>

            <div className="flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setShowIncentiveModal(false)}
                className="px-4 py-2 border rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg"
              >
                Award Payout
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: Incident Form */}
      {showIncidentModal && selectedDriver && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in">
          <form onSubmit={handleFileIncident} className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 flex flex-col gap-4 font-sans">
            <div>
              <h3 className="text-base font-bold text-slate-800">File Safety / Compliance Incident</h3>
              <p className="text-xs text-slate-400 mt-1">Logs a safety incident on {selectedProfile?.full_name}. Critical severity will lock this profile immediately.</p>
            </div>

            <div className="flex gap-4">
              <div className="flex-1 flex flex-col gap-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Incident Type</label>
                <select
                  value={incidentType}
                  onChange={e => setIncidentType(e.target.value as any)}
                  className="border border-slate-200 rounded-lg p-2 text-xs bg-white"
                >
                  <option value="Accident">Accident</option>
                  <option value="Customer_Complaint">Customer Complaint</option>
                  <option value="Traffic_Violation">Traffic Violation</option>
                  <option value="Fraud">Fraud</option>
                  <option value="Policy_Breach">Policy Breach</option>
                  <option value="Safety_Violation">Safety Violation</option>
                </select>
              </div>

              <div className="flex-1 flex flex-col gap-1">
                <label className="text-xs text-slate-500 font-bold uppercase">Severity</label>
                <select
                  value={incidentSeverity}
                  onChange={e => setIncidentSeverity(e.target.value as any)}
                  className="border border-slate-200 rounded-lg p-2 text-xs bg-white"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical (Auto Lock)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-500 font-bold uppercase">Incident Description</label>
              <textarea
                value={incidentDesc}
                onChange={e => setIncidentDesc(e.target.value)}
                placeholder="Specify precise details of safety violation, location, and speed sensors telemetry coordinates..."
                rows={4}
                className="border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-fuchsia-500"
              />
            </div>

            <div className="flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setShowIncidentModal(false)}
                className="px-4 py-2 border rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg"
              >
                File Report
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
