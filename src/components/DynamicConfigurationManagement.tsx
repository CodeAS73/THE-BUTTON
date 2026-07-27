import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Settings, 
  Key, 
  Sliders, 
  Plus, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Database, 
  FileCode, 
  TrendingUp, 
  RefreshCw, 
  SlidersHorizontal, 
  Sparkles, 
  Percent, 
  ShieldCheck, 
  Terminal, 
  ArrowLeftRight, 
  Send, 
  Globe, 
  Languages, 
  Activity,
  UserCheck,
  Search,
  Filter,
  Eye,
  Trash2,
  BellRing,
  Truck,
  RotateCcw,
  Zap,
  Check,
  Building
} from 'lucide-react';
import { DbState, EdcsfmpSystemSetting, EdcsfmpFeatureFlag, EdcsfmpFeeSetting, EdcsfmpBusinessRule, EdcsfmpConfigurationRequest } from '../types';
import { generateId } from '../data/seedData';
import { sqlSectionsEdcsfmp } from '../data/schemaSqlEdcsfmp';

interface DynamicConfigurationManagementProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export default function DynamicConfigurationManagement({ dbState, setDbState }: DynamicConfigurationManagementProps) {
  // Tabs within EDCSFMP
  const [activeSubTab, setActiveSubTab] = useState<'catalog' | 'flags' | 'fees' | 'rules' | 'operational' | 'workflows' | 'analytics' | 'schema'>('catalog');
  
  // Filtering & Searches
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [envFilter, setEnvFilter] = useState<string>('All');
  
  // Banner / Notification Helper
  const [banner, setBanner] = useState<{ type: 'success' | 'error' | 'info', text: string } | null>(null);
  const showBanner = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 4000);
  };

  // State elements
  const systemSettings = dbState.edcsfmp_system_settings || [];
  const categories = dbState.edcsfmp_setting_categories || [];
  const groups = dbState.edcsfmp_setting_groups || [];
  const featureFlags = dbState.edcsfmp_feature_flags || [];
  const featureFlagRules = dbState.edcsfmp_feature_flag_rules || [];
  const featureFlagRollouts = dbState.edcsfmp_feature_flag_rollouts || [];
  const feeSettings = dbState.edcsfmp_fee_settings || [];
  const feeTiers = dbState.edcsfmp_fee_tiers || [];
  const feeOverrides = dbState.edcsfmp_fee_overrides || [];
  const businessRules = dbState.edcsfmp_business_rules || [];
  const ruleConditions = dbState.edcsfmp_rule_conditions || [];
  const ruleActions = dbState.edcsfmp_rule_actions || [];
  const aiConfigurations = dbState.edcsfmp_ai_configurations || [];
  const fraudThresholds = dbState.edcsfmp_fraud_thresholds || [];
  const amlThresholds = dbState.edcsfmp_aml_thresholds || [];
  const riskParameters = dbState.edcsfmp_risk_parameters || [];
  const notificationSettings = dbState.edcsfmp_notification_settings || [];
  const messageTemplates = dbState.edcsfmp_message_templates || [];
  const logisticsSettings = dbState.edcsfmp_logistics_settings || [];
  const courierConfigurations = dbState.edcsfmp_courier_configurations || [];
  const pickerConfigurations = dbState.edcsfmp_picker_configurations || [];
  const securitySettings = dbState.edcsfmp_security_settings || [];
  const authenticationSettings = dbState.edcsfmp_authentication_settings || [];
  const passwordPolicies = dbState.edcsfmp_password_policies || [];
  const uiSettings = dbState.edcsfmp_ui_settings || [];
  const themeConfigurations = dbState.edcsfmp_theme_configurations || [];
  const localisationSettings = dbState.edcsfmp_localisation_settings || [];
  const configRequests = dbState.edcsfmp_configuration_requests || [];
  const configApprovals = dbState.edcsfmp_configuration_approvals || [];
  const configHistory = dbState.edcsfmp_setting_change_history || [];
  const settingVersions = dbState.edcsfmp_setting_versions || [];
  const configUsage = dbState.edcsfmp_configuration_usages || [];
  const configEffectiveness = dbState.edcsfmp_configuration_effectiveness || [];
  const featureAdoption = dbState.edcsfmp_feature_adoption_metrics || [];

  // Active SQL & interactive editing states
  const [editingSetting, setEditingSetting] = useState<EdcsfmpSystemSetting | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editReason, setEditReason] = useState('');
  
  // Adding custom setting modal/form
  const [showAddSettingModal, setShowAddSettingModal] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCatId, setNewCatId] = useState(categories[0]?.id || '');
  const [newGroupId, setNewGroupId] = useState(groups[0]?.id || '');
  const [newDataType, setNewDataType] = useState<'String' | 'Integer' | 'Decimal' | 'Boolean' | 'JSON' | 'Array' | 'Date' | 'Time' | 'Enum'>('String');
  const [newDefaultVal, setNewDefaultVal] = useState('');
  const [newRules, setNewRules] = useState('');
  const [newEnv, setNewEnv] = useState<'Development' | 'UAT' | 'Production'>('Production');

  // Interactive Fee Configuration Modal
  const [showAddFeeModal, setShowAddFeeModal] = useState(false);
  const [feeCode, setFeeCode] = useState('');
  const [feeName, setFeeName] = useState('');
  const [feeDesc, setFeeDesc] = useState('');
  const [feeType, setFeeType] = useState<'Percentage' | 'Fixed' | 'Tiered'>('Percentage');
  const [feeVal, setFeeVal] = useState('0.02');

  // Interactive Feature Flag Modal
  const [showAddFlagModal, setShowAddFlagModal] = useState(false);
  const [flagCode, setFlagCode] = useState('');
  const [flagName, setFlagName] = useState('');
  const [flagDesc, setFlagDesc] = useState('');
  const [flagGlobal, setFlagGlobal] = useState(false);

  // Stored Proc / Rule Simulation States
  const [simOrderAmount, setSimOrderAmount] = useState('6500');
  const [simResults, setSimResults] = useState<{ triggered: boolean, action: string, message: string } | null>(null);

  // Dual Approval Simulation Request Modal
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [reqType, setReqType] = useState<'Create' | 'Update' | 'Rollback' | 'FeatureToggle'>('Update');
  const [reqDetails, setReqDetails] = useState('{"escrow.trust_rate": "0.0120"}');

  // SQL Schema View Section
  const [selectedSqlSection, setSelectedSqlSection] = useState(0);

  // ----------------------------------------------------
  // ACTION HANDLERS
  // ----------------------------------------------------

  const handleUpdateSetting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSetting) return;

    // Simulate database trigger and audit update
    const prevVal = editingSetting.current_value;
    const nextVerNo = (settingVersions.filter(v => v.setting_id === editingSetting.id).length || 0) + 1;
    
    const newVersionRecord = {
      id: generateId(),
      setting_id: editingSetting.id,
      version_number: nextVerNo,
      value: editValue,
      changed_by: 'admin-user-id-uuid',
      change_reason: editReason || 'Manual Configuration update on Admin console',
      approval_reference: null,
      created_at: new Date().toISOString()
    };

    const newHistoryRecord = {
      id: generateId(),
      setting_id: editingSetting.id,
      version_id: newVersionRecord.id,
      previous_value: prevVal,
      new_value: editValue,
      changed_by: 'admin-user-id-uuid',
      approval_reference: null,
      rollback_reference: null,
      deployment_status: 'Success' as const,
      created_at: new Date().toISOString()
    };

    const updatedSettings = systemSettings.map(s => {
      if (s.id === editingSetting.id) {
        return { ...s, current_value: editValue, updated_at: new Date().toISOString() };
      }
      return s;
    });

    setDbState(prev => ({
      ...prev,
      edcsfmp_system_settings: updatedSettings,
      edcsfmp_setting_versions: [...(prev.edcsfmp_setting_versions || []), newVersionRecord],
      edcsfmp_setting_change_history: [...(prev.edcsfmp_setting_change_history || []), newHistoryRecord]
    }));

    // Increment count on usage tracking
    const updatedUsages = configUsage.map(u => {
      if (u.setting_code === editingSetting.setting_code) {
        return { ...u, access_count: u.access_count + 1, last_accessed_at: new Date().toISOString() };
      }
      return u;
    });
    setDbState(prev => ({ ...prev, edcsfmp_configuration_usages: updatedUsages }));

    showBanner(`Successfully updated settings parameter: ${editingSetting.setting_code} to version ${nextVerNo}`);
    setEditingSetting(null);
    setEditValue('');
    setEditReason('');
  };

  const handleCreateSetting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode || !newName || !newDefaultVal) {
      showBanner('Setting code, name, and default value are required.', 'error');
      return;
    }

    const newSetting: EdcsfmpSystemSetting = {
      id: generateId(),
      setting_code: newCode,
      setting_name: newName,
      description: newDesc,
      category_id: newCatId,
      group_id: newGroupId,
      data_type: newDataType,
      default_value: newDefaultVal,
      current_value: newDefaultVal,
      validation_rules: newRules || null,
      environment: newEnv,
      effective_date: new Date().toISOString(),
      expiry_date: null,
      status: 'Active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      edcsfmp_system_settings: [...(prev.edcsfmp_system_settings || []), newSetting]
    }));

    showBanner(`Central configuration ${newCode} provisioned successfully!`);
    setShowAddSettingModal(false);
    setNewCode('');
    setNewName('');
    setNewDesc('');
    setNewDefaultVal('');
    setNewRules('');
  };

  const handleCreateFee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feeCode || !feeName) {
      showBanner('Fee setting code and name are required', 'error');
      return;
    }

    const newFee: EdcsfmpFeeSetting = {
      id: generateId(),
      fee_code: feeCode,
      fee_name: feeName,
      description: feeDesc,
      fee_type: feeType,
      default_value: parseFloat(feeVal) || 0,
      status: 'Active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      edcsfmp_fee_settings: [...(prev.edcsfmp_fee_settings || []), newFee]
    }));

    showBanner(`Escrow Fee strategy ${feeCode} initialized.`);
    setShowAddFeeModal(false);
    setFeeCode('');
    setFeeName('');
    setFeeDesc('');
  };

  const handleCreateFlag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flagCode || !flagName) {
      showBanner('Flag code and name are required', 'error');
      return;
    }

    const newFlag: EdcsfmpFeatureFlag = {
      id: generateId(),
      flag_code: flagCode,
      flag_name: flagName,
      description: flagDesc,
      is_globally_enabled: flagGlobal,
      status: 'Development',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      edcsfmp_feature_flags: [...(prev.edcsfmp_feature_flags || []), newFlag]
    }));

    showBanner(`Feature Flag: ${flagCode} deployed to configuration catalog (Status: Development).`);
    setShowAddFlagModal(false);
    setFlagCode('');
    setFlagName('');
    setFlagDesc('');
    setFlagGlobal(false);
  };

  const toggleFlagState = (id: string) => {
    const updated = featureFlags.map(f => {
      if (f.id === id) {
        const nextState = !f.is_globally_enabled;
        showBanner(`Feature Flag: ${f.flag_code} is now ${nextState ? 'Globally Enabled' : 'Globally Disabled'}`);
        return { ...f, is_globally_enabled: nextState, updated_at: new Date().toISOString() };
      }
      return f;
    });

    setDbState(prev => ({ ...prev, edcsfmp_feature_flags: updated }));
  };

  const handleSimulateRules = () => {
    const amt = parseFloat(simOrderAmount);
    if (isNaN(amt)) {
      showBanner('Please provide a valid numeric value', 'error');
      return;
    }

    // Evaluate Business Rule 1 (High Value Escrow Limit check > $5000)
    if (amt > 5000) {
      setSimResults({
        triggered: true,
        action: 'RequireApproval',
        message: 'Order total exceeds threshold limit ($5000). Forwarded to Finance Governance.'
      });
    } else {
      setSimResults({
        triggered: false,
        action: 'Direct Release',
        message: 'Order within normal bounds. Auto-approval released through standard checkout pipeline.'
      });
    }
  };

  const handleCreateApprovalRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const newReq: EdcsfmpConfigurationRequest = {
      id: generateId(),
      requested_by: 'admin-user-id-uuid',
      request_type: reqType,
      details_json: reqDetails,
      status: 'Submitted',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      edcsfmp_configuration_requests: [...(prev.edcsfmp_configuration_requests || []), newReq]
    }));

    showBanner('Ecosystem dynamic configuration request submitted for administrative dual review.');
    setShowRequestModal(false);
  };

  const processApprovalDecision = (reqId: string, decision: 'Approved' | 'Rejected') => {
    const updatedReqs = configRequests.map(r => {
      if (r.id === reqId) {
        return { ...r, status: decision === 'Approved' ? ('Scheduled' as const) : ('Rejected' as const), updated_at: new Date().toISOString() };
      }
      return r;
    });

    const targetReq = configRequests.find(r => r.id === reqId);
    if (decision === 'Approved' && targetReq) {
      // Parse details and apply automatically
      try {
        const details = JSON.parse(targetReq.details_json);
        const codeToUpdate = Object.keys(details)[0];
        const valueToApply = details[codeToUpdate];

        const updatedSettings = systemSettings.map(s => {
          if (s.setting_code === codeToUpdate) {
            return { ...s, current_value: valueToApply, updated_at: new Date().toISOString() };
          }
          return s;
        });

        // Add history and version
        const targetSetting = systemSettings.find(s => s.setting_code === codeToUpdate);
        if (targetSetting) {
          const nextVerNo = (settingVersions.filter(v => v.setting_id === targetSetting.id).length || 0) + 1;
          const newVersionRecord = {
            id: generateId(),
            setting_id: targetSetting.id,
            version_number: nextVerNo,
            value: valueToApply,
            changed_by: 'dual-approver-admin-id',
            change_reason: 'Approved via Dual consensus process',
            approval_reference: targetReq.id,
            created_at: new Date().toISOString()
          };

          const newHistoryRecord = {
            id: generateId(),
            setting_id: targetSetting.id,
            version_id: newVersionRecord.id,
            previous_value: targetSetting.current_value,
            new_value: valueToApply,
            changed_by: 'dual-approver-admin-id',
            approval_reference: targetReq.id,
            rollback_reference: null,
            deployment_status: 'Success' as const,
            created_at: new Date().toISOString()
          };

          setDbState(prev => ({
            ...prev,
            edcsfmp_system_settings: updatedSettings,
            edcsfmp_setting_versions: [...(prev.edcsfmp_setting_versions || []), newVersionRecord],
            edcsfmp_setting_change_history: [...(prev.edcsfmp_setting_change_history || []), newHistoryRecord]
          }));
        }
      } catch (err) {
        console.error("Failed to apply configuration from dual approved request payload", err);
      }
    }

    setDbState(prev => ({ ...prev, edcsfmp_configuration_requests: updatedReqs }));
    showBanner(`Request ${decision === 'Approved' ? 'Approved & Activated' : 'Rejected'} by Administrative Secondary Gatekeeper.`);
  };

  const handleRollback = (settingId: string, versionNumber: number) => {
    const setting = systemSettings.find(s => s.id === settingId);
    const versionRecord = settingVersions.find(v => v.setting_id === settingId && v.version_number === versionNumber);
    if (!setting || !versionRecord) return;

    const rollbackRecord = {
      id: generateId(),
      setting_id: settingId,
      target_version_number: versionNumber,
      executed_by: 'admin-user-id-uuid',
      reason: 'Console direct administrative manual rollback',
      previous_value: setting.current_value,
      new_value: versionRecord.value,
      created_at: new Date().toISOString()
    };

    // Change setting value back
    const updatedSettings = systemSettings.map(s => {
      if (s.id === settingId) {
        return { ...s, current_value: versionRecord.value, updated_at: new Date().toISOString() };
      }
      return s;
    });

    const nextVerNo = (settingVersions.filter(v => v.setting_id === settingId).length || 0) + 1;
    const newVersionRecord = {
      id: generateId(),
      setting_id: settingId,
      version_number: nextVerNo,
      value: versionRecord.value,
      changed_by: 'admin-user-id-uuid',
      change_reason: `Rollback to Version ${versionNumber}`,
      approval_reference: null,
      created_at: new Date().toISOString()
    };

    const newHistoryRecord = {
      id: generateId(),
      setting_id: settingId,
      version_id: newVersionRecord.id,
      previous_value: setting.current_value,
      new_value: versionRecord.value,
      changed_by: 'admin-user-id-uuid',
      approval_reference: null,
      rollback_reference: rollbackRecord.id,
      deployment_status: 'Success' as const,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      edcsfmp_system_settings: updatedSettings,
      edcsfmp_setting_versions: [...(prev.edcsfmp_setting_versions || []), newVersionRecord],
      edcsfmp_setting_change_history: [...(prev.edcsfmp_setting_change_history || []), newHistoryRecord],
      edcsfmp_setting_rollbacks: [...(prev.edcsfmp_setting_rollbacks || []), rollbackRecord]
    }));

    showBanner(`Successfully rolled back setting ${setting.setting_code} to Version ${versionNumber}`);
  };

  // Filter conditions
  const filteredSettings = systemSettings.filter(s => {
    const matchesSearch = s.setting_code.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.setting_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || s.category_id === categoryFilter;
    const matchesEnv = envFilter === 'All' || s.environment === envFilter;
    return matchesSearch && matchesCategory && matchesEnv;
  });

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 font-sans" id="edcsfmp_root">
      
      {/* Banner message */}
      {banner && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-2xl flex items-center gap-3 animate-bounce ${
          banner.type === 'success' ? 'bg-emerald-600 text-white' : 
          banner.type === 'error' ? 'bg-rose-600 text-white' : 'bg-blue-600 text-white'
        }`} id="edcsfmp_alert_banner">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span className="font-semibold">{banner.text}</span>
        </div>
      )}

      {/* Hero Stats Section */}
      <div className="p-6 bg-slate-950 border-b border-slate-800" id="edcsfmp_stats_hero">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Dynamic Parameters</p>
              <h3 className="text-2xl font-bold mt-1 text-teal-400">{systemSettings.length} Active</h3>
              <p className="text-[10px] text-slate-500 mt-1">Real-time updateable</p>
            </div>
            <div className="p-3 bg-teal-500/10 text-teal-400 rounded-lg">
              <Sliders className="h-6 w-6" />
            </div>
          </div>

          <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Feature Flags</p>
              <h3 className="text-2xl font-bold mt-1 text-rose-400">
                {featureFlags.filter(f => f.is_globally_enabled).length} / {featureFlags.length} Enabled
              </h3>
              <p className="text-[10px] text-slate-500 mt-1">A/B rollouts active</p>
            </div>
            <div className="p-3 bg-rose-500/10 text-rose-400 rounded-lg">
              <Key className="h-6 w-6" />
            </div>
          </div>

          <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Pending Approvals</p>
              <h3 className="text-2xl font-bold mt-1 text-amber-400">
                {configRequests.filter(r => r.status === 'Submitted').length} Requests
              </h3>
              <p className="text-[10px] text-slate-500 mt-1">Requires dual authorization</p>
            </div>
            <div className="p-3 bg-amber-500/10 text-amber-400 rounded-lg">
              <UserCheck className="h-6 w-6" />
            </div>
          </div>

          <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Setting Audits</p>
              <h3 className="text-2xl font-bold mt-1 text-purple-400">
                {settingVersions.length} Iterations
              </h3>
              <p className="text-[10px] text-slate-500 mt-1">Immutably stored history</p>
            </div>
            <div className="p-3 bg-purple-500/10 text-purple-400 rounded-lg">
              <HistoryTrackerIcon className="h-6 w-6" />
            </div>
          </div>

        </div>
      </div>

      {/* Secondary Sub Navigation Tabs */}
      <div className="bg-slate-950 px-6 py-2 border-b border-slate-800 flex flex-wrap gap-2 items-center justify-between" id="edcsfmp_subnav">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setActiveSubTab('catalog')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
              activeSubTab === 'catalog' ? 'bg-slate-800 text-teal-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            Configuration Catalog
          </button>
          
          <button
            onClick={() => setActiveSubTab('flags')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
              activeSubTab === 'flags' ? 'bg-slate-800 text-rose-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Key className="h-3.5 w-3.5" />
            Feature Flags
          </button>

          <button
            onClick={() => setActiveSubTab('fees')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
              activeSubTab === 'fees' ? 'bg-slate-800 text-emerald-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Percent className="h-3.5 w-3.5" />
            Escrow & Fee Strategies
          </button>

          <button
            onClick={() => setActiveSubTab('rules')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
              activeSubTab === 'rules' ? 'bg-slate-800 text-amber-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Business Rules Engine
          </button>

          <button
            onClick={() => setActiveSubTab('operational')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
              activeSubTab === 'operational' ? 'bg-slate-800 text-blue-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            Ecosystem Settings
          </button>

          <button
            onClick={() => setActiveSubTab('workflows')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
              activeSubTab === 'workflows' ? 'bg-slate-800 text-purple-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Dual Approvals Gate
          </button>

          <button
            onClick={() => setActiveSubTab('analytics')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
              activeSubTab === 'analytics' ? 'bg-slate-800 text-orange-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            Analytics & adoption
          </button>

          <button
            onClick={() => setActiveSubTab('schema')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
              activeSubTab === 'schema' ? 'bg-slate-800 text-cyan-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileCode className="h-3.5 w-3.5" />
            PostgreSQL DDL
          </button>
        </div>
      </div>

      {/* Main Panel Content */}
      <div className="flex-1 overflow-y-auto p-6" id="edcsfmp_main_content">
        
        {/* TAB 1: Configuration Catalog */}
        {activeSubTab === 'catalog' && (
          <div className="space-y-6 animate-fadeIn" id="catalog_section">
            
            {/* Filter controls */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:w-72">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search code, parameters..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="flex flex-wrap gap-2 w-full md:w-auto justify-end">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500"
                >
                  <option value="All">All Categories</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.category_name}</option>
                  ))}
                </select>

                <select
                  value={envFilter}
                  onChange={(e) => setEnvFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500"
                >
                  <option value="All">All Environments</option>
                  <option value="Production">Production</option>
                  <option value="UAT">UAT</option>
                  <option value="Development">Development</option>
                </select>

                <button
                  onClick={() => setShowAddSettingModal(true)}
                  className="bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs px-4 py-2 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Parameter
                </button>
              </div>
            </div>

            {/* List of Settings parameters */}
            <div className="grid grid-cols-1 gap-4" id="edcsfmp_settings_grid">
              {filteredSettings.length === 0 ? (
                <div className="bg-slate-950 p-8 rounded-xl border border-slate-800 text-center text-slate-400">
                  <Sliders className="h-12 w-12 text-slate-600 mx-auto mb-3" />
                  <p className="font-semibold text-sm">No dynamic settings matched the query parameters.</p>
                </div>
              ) : (
                filteredSettings.map(setting => {
                  const paramVersions = settingVersions.filter(v => v.setting_id === setting.id);
                  return (
                    <div key={setting.id} className="bg-slate-950 p-5 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors flex flex-col md:flex-row justify-between gap-4">
                      
                      <div className="space-y-2 max-w-xl">
                        <div className="flex items-center gap-2">
                          <span className="text-xs bg-slate-800 border border-slate-700 text-teal-400 font-mono font-bold px-2.5 py-0.5 rounded-full">
                            {setting.setting_code}
                          </span>
                          <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-extrabold ${
                            setting.environment === 'Production' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                            setting.environment === 'UAT' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          }`}>
                            {setting.environment}
                          </span>
                          <span className="text-[10px] text-slate-500 font-semibold font-mono">
                            Type: {setting.data_type}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-slate-100">{setting.setting_name}</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">{setting.description}</p>

                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                          <span>Effective Date: <strong className="text-slate-300 font-medium">{new Date(setting.effective_date).toLocaleDateString()}</strong></span>
                          {setting.validation_rules && (
                            <span className="font-mono">Rules: <strong className="text-slate-300 font-normal">{setting.validation_rules}</strong></span>
                          )}
                          <span>Versions: <strong className="text-teal-400 font-medium">{paramVersions.length} total</strong></span>
                        </div>
                      </div>

                      {/* Editing and Current values block */}
                      <div className="flex flex-col justify-between items-end gap-3 min-w-[200px]">
                        <div className="text-right">
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Current Active Value</p>
                          <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-teal-400 mt-1 inline-block select-all">
                            {setting.current_value}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          {/* Versions view & manual rollback list */}
                          {paramVersions.length > 1 && (
                            <div className="relative group">
                              <button className="bg-slate-900 border border-slate-700 text-slate-300 font-semibold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 hover:bg-slate-800 cursor-pointer">
                                <RotateCcw className="h-3.5 w-3.5 text-purple-400" />
                                Rollback
                              </button>
                              <div className="hidden group-hover:block absolute right-0 bottom-full mb-1 z-20 bg-slate-950 border border-slate-700 rounded-xl shadow-2xl p-3 w-64 text-left">
                                <p className="text-[10px] text-slate-500 font-bold uppercase mb-2">Select Target Version</p>
                                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                                  {paramVersions.map(v => (
                                    <button
                                      key={v.id}
                                      onClick={() => handleRollback(setting.id, v.version_number)}
                                      className="w-full bg-slate-900 hover:bg-slate-800 p-2 rounded-lg text-xs text-left text-slate-300 flex justify-between items-center transition-colors border border-transparent hover:border-slate-700"
                                    >
                                      <div>
                                        <p className="font-bold font-mono text-purple-400">Ver #{v.version_number}</p>
                                        <p className="text-[10px] text-slate-400 truncate max-w-[140px]">{v.change_reason}</p>
                                      </div>
                                      <span className="font-mono text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-teal-400 font-semibold">{v.value}</span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}

                          <button
                            onClick={() => {
                              setEditingSetting(setting);
                              setEditValue(setting.current_value);
                              setEditReason('');
                            }}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5 text-teal-400" />
                            Update Value
                          </button>
                        </div>

                      </div>

                    </div>
                  );
                })
              )}
            </div>

            {/* EDITING SLIDEOVER/MODAL SIMULATOR */}
            {editingSetting && (
              <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-2xl shadow-2xl p-6 relative"
                >
                  <button 
                    onClick={() => setEditingSetting(null)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white"
                  >
                    <XCircle className="h-5 w-5" />
                  </button>

                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <Sliders className="text-teal-400 h-5 w-5" />
                    Modify Parameter Value
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    System parameter: <strong className="text-teal-400 font-mono">{editingSetting.setting_code}</strong>
                  </p>

                  <form onSubmit={handleUpdateSetting} className="space-y-4 mt-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5 font-semibold">New Active Value</label>
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-teal-400 focus:outline-none focus:border-teal-500"
                        placeholder="Enter parameter value..."
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5 font-semibold">Change Reason / Audit Trail Record</label>
                      <textarea
                        value={editReason}
                        onChange={(e) => setEditReason(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500 h-20 resize-none"
                        placeholder="Reason for making this configuration modification..."
                        required
                      />
                    </div>

                    {editingSetting.validation_rules && (
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] text-slate-400 font-mono">
                        <span className="text-teal-400 font-semibold">Enforced Constraint Rules:</span> {editingSetting.validation_rules}
                      </div>
                    )}

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingSetting(null)}
                        className="bg-slate-800 text-slate-300 font-semibold text-xs px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        Save & Commit version
                      </button>
                    </div>

                  </form>
                </motion.div>
              </div>
            )}

            {/* ADD SYSTEM CONFIG PARAMETER MODAL */}
            {showAddSettingModal && (
              <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-slate-900 border border-slate-800 max-w-lg w-full rounded-2xl shadow-2xl p-6 relative"
                >
                  <button
                    onClick={() => setShowAddSettingModal(false)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white"
                  >
                    <XCircle className="h-5 w-5" />
                  </button>

                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <Plus className="text-teal-400 h-5 w-5" />
                    Deploy New Dynamic Parameter
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Register settings for the Safe Buy service engine.</p>

                  <form onSubmit={handleCreateSetting} className="space-y-4 mt-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1 font-semibold">Setting Code / Identifier</label>
                        <input
                          type="text"
                          value={newCode}
                          onChange={(e) => setNewCode(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-teal-400 focus:outline-none focus:border-teal-500"
                          placeholder="payout.lock_days"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1 font-semibold">Parameter Name</label>
                        <input
                          type="text"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                          placeholder="Settlement escrow delay period"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1 font-semibold">Description</label>
                      <input
                        type="text"
                        value={newDesc}
                        onChange={(e) => setNewDesc(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                        placeholder="Purpose of this configuration value..."
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1 font-semibold">Data Type</label>
                        <select
                          value={newDataType}
                          onChange={(e) => setNewDataType(e.target.value as any)}
                          className="w-full bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500"
                        >
                          <option value="String">String</option>
                          <option value="Integer">Integer</option>
                          <option value="Decimal">Decimal</option>
                          <option value="Boolean">Boolean</option>
                          <option value="JSON">JSON</option>
                          <option value="Array">Array</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1 font-semibold">Environment</label>
                        <select
                          value={newEnv}
                          onChange={(e) => setNewEnv(e.target.value as any)}
                          className="w-full bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500"
                        >
                          <option value="Production">Production</option>
                          <option value="UAT">UAT</option>
                          <option value="Development">Development</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1 font-semibold">Default / Current Value</label>
                        <input
                          type="text"
                          value={newDefaultVal}
                          onChange={(e) => setNewDefaultVal(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-teal-400 font-mono focus:outline-none focus:border-teal-500"
                          placeholder="e.g. 7"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1 font-semibold">Validation Constraints (JSON)</label>
                        <input
                          type="text"
                          value={newRules}
                          onChange={(e) => setNewRules(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-300 focus:outline-none focus:border-teal-500"
                          placeholder='e.g. {"min": 1, "max": 30}'
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddSettingModal(false)}
                        className="bg-slate-800 text-slate-300 font-semibold text-xs px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        Register Setting
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}

          </div>
        )}

        {/* TAB 2: Feature Flags */}
        {activeSubTab === 'flags' && (
          <div className="space-y-6 animate-fadeIn" id="feature_flags_section">
            
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex justify-between items-center flex-wrap gap-3">
              <div>
                <h4 className="text-sm font-bold text-slate-100">Simulate Flag Activations</h4>
                <p className="text-xs text-slate-400 mt-0.5">Control selective department, geographic, or percentage A/B testing rollouts instantly.</p>
              </div>
              <button
                onClick={() => setShowAddFlagModal(true)}
                className="bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs px-4 py-2 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Deploy Feature Toggle
              </button>
            </div>

            {/* List of Flags */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featureFlags.map(flag => {
                const rules = featureFlagRules.filter(r => r.flag_id === flag.id);
                const rollouts = featureFlagRollouts.filter(ro => ro.flag_id === flag.id);
                return (
                  <div key={flag.id} className="bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col justify-between space-y-4">
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs bg-slate-900 border border-slate-700 font-mono text-rose-400 font-bold px-2 py-0.5 rounded">
                          {flag.flag_code}
                        </span>
                        <div className="flex items-center gap-1">
                          <span className={`h-2.5 w-2.5 rounded-full ${flag.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                          <span className="text-[10px] text-slate-400 font-medium">{flag.status}</span>
                        </div>
                      </div>

                      <h4 className="text-sm font-bold text-slate-200">{flag.flag_name}</h4>
                      <p className="text-xs text-slate-400 leading-normal">{flag.description}</p>
                    </div>

                    {/* Rollout rules meta */}
                    <div className="bg-slate-900 p-3 rounded-lg space-y-2 text-xs">
                      <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">A/B Segment Targets</span>
                        <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-300 font-semibold">{rules.length} active rule</span>
                      </div>
                      
                      <div className="space-y-1 text-slate-300">
                        {rules.map((rule, idx) => (
                          <div key={idx} className="flex justify-between items-center text-[11px]">
                            <span>Rule: <strong className="text-slate-200">{rule.rule_name}</strong></span>
                            <span className="text-rose-400 font-medium">{rule.rule_type} ({rule.target_value}%)</span>
                          </div>
                        ))}
                        {rollouts.map((rollout, idx) => (
                          <div key={idx} className="flex justify-between items-center text-[11px] text-slate-400">
                            <span>Target: {rollout.target_type}</span>
                            <span>Enabled: <strong className={rollout.is_enabled ? 'text-emerald-400' : 'text-rose-400'}>{rollout.is_enabled ? 'Yes' : 'No'}</strong></span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Toggle and execution commands */}
                    <div className="flex justify-between items-center border-t border-slate-800 pt-3">
                      <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Global Status</span>
                      
                      <div className="flex items-center gap-3">
                        <span className={`text-xs font-bold font-mono ${flag.is_globally_enabled ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {flag.is_globally_enabled ? 'ENABLED' : 'DISABLED'}
                        </span>
                        <button
                          onClick={() => toggleFlagState(flag.id)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            flag.is_globally_enabled ? 'bg-rose-600' : 'bg-slate-800'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                              flag.is_globally_enabled ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                    </div>

                  </div>
                );
              })}
            </div>

            {/* ADD FEATURE FLAG MODAL */}
            {showAddFlagModal && (
              <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-2xl shadow-2xl p-6 relative"
                >
                  <button
                    onClick={() => setShowAddFlagModal(false)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white"
                  >
                    <XCircle className="h-5 w-5" />
                  </button>

                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <Key className="text-rose-400 h-5 w-5" />
                    Deploy Feature Toggle
                  </h3>

                  <form onSubmit={handleCreateFlag} className="space-y-4 mt-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1 font-semibold">Flag Code / Identifier</label>
                      <input
                        type="text"
                        value={flagCode}
                        onChange={(e) => setFlagCode(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-rose-400 focus:outline-none focus:border-teal-500"
                        placeholder="FEAT_LOYALTY_PROGRAMME"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1 font-semibold">Feature Name</label>
                      <input
                        type="text"
                        value={flagName}
                        onChange={(e) => setFlagName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                        placeholder="Loyalty Rewards Points System"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1 font-semibold">Description</label>
                      <textarea
                        value={flagDesc}
                        onChange={(e) => setFlagDesc(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500 h-16 resize-none"
                        placeholder="Describe the rollout objectives..."
                      />
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-800 pt-3">
                      <span className="text-xs text-slate-400 font-semibold">Globally Enabled on Genesis Deployment?</span>
                      <button
                        type="button"
                        onClick={() => setFlagGlobal(!flagGlobal)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          flagGlobal ? 'bg-rose-600' : 'bg-slate-800'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                            flagGlobal ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddFlagModal(false)}
                        className="bg-slate-800 text-slate-300 font-semibold text-xs px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        Save Flag
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}

          </div>
        )}

        {/* TAB 3: Fee Configurations */}
        {activeSubTab === 'fees' && (
          <div className="space-y-6 animate-fadeIn" id="fees_section">
            
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex justify-between items-center flex-wrap gap-3">
              <div>
                <h4 className="text-sm font-bold text-slate-100">Fee Tiering & Campaigns</h4>
                <p className="text-xs text-slate-400 mt-0.5">Control pricing metrics, escrow percentage rates, and active merchant-level commission overrides.</p>
              </div>
              <button
                onClick={() => setShowAddFeeModal(true)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Initialize Fee Matrix
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Table of Active rates */}
              <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                  <Percent className="h-4 w-4 text-emerald-400" />
                  Ecosystem Fee Catalog
                </h3>

                <div className="space-y-3">
                  {feeSettings.map(fee => {
                    const tiers = feeTiers.filter(t => t.fee_setting_id === fee.id);
                    return (
                      <div key={fee.id} className="bg-slate-900/60 p-4 rounded-lg border border-slate-800 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] bg-slate-800 border border-slate-700 text-emerald-400 font-mono font-bold px-2 py-0.5 rounded">
                              {fee.fee_code}
                            </span>
                            <h4 className="text-xs font-bold text-slate-200 mt-1.5">{fee.fee_name}</h4>
                            <p className="text-[11px] text-slate-400 mt-0.5">{fee.description}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-mono font-bold text-emerald-400">
                              Base: {fee.fee_type === 'Percentage' ? `${(fee.default_value * 100).toFixed(2)}%` : `$${fee.default_value.toFixed(2)}`}
                            </span>
                          </div>
                        </div>

                        {/* Tier levels */}
                        {tiers.length > 0 && (
                          <div className="border-t border-slate-800/80 pt-2.5">
                            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1.5">Pricing Tiers (Transaction Values)</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-400">
                              {tiers.map(t => (
                                <div key={t.id} className="bg-slate-950 p-2 rounded border border-slate-800 flex justify-between">
                                  <span>${t.min_amount} - ${t.max_amount}</span>
                                  <strong className="text-emerald-400">{(t.tier_value * 100).toFixed(2)}%</strong>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Overrides and active campaigns */}
              <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-emerald-400" />
                  Ecosystem Fee Overrides & Promos
                </h3>

                <div className="space-y-3">
                  {feeOverrides.map(override => (
                    <div key={override.id} className="bg-slate-900 p-4 rounded-lg border border-slate-800 relative">
                      <span className="absolute top-4 right-4 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/20">
                        ACTIVE PROMO
                      </span>
                      <p className="text-xs font-semibold text-slate-200">Justification: {override.justification}</p>
                      
                      <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                        <div className="bg-slate-950 p-2 rounded border border-slate-800">
                          <p className="text-[10px] text-slate-500 uppercase">Promo Rate</p>
                          <p className="text-xs font-bold text-emerald-400 mt-1 font-mono">{(override.override_value * 100).toFixed(1)}%</p>
                        </div>
                        <div className="bg-slate-950 p-2 rounded border border-slate-800">
                          <p className="text-[10px] text-slate-500 uppercase">Effective</p>
                          <p className="text-xs font-medium text-slate-300 mt-1">{new Date(override.effective_date).toLocaleDateString()}</p>
                        </div>
                        <div className="bg-slate-950 p-2 rounded border border-slate-800">
                          <p className="text-[10px] text-slate-500 uppercase">Expiry</p>
                          <p className="text-xs font-medium text-slate-300 mt-1">{override.expiry_date ? new Date(override.expiry_date).toLocaleDateString() : 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* ADD FEE MODAL */}
            {showAddFeeModal && (
              <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-2xl shadow-2xl p-6 relative"
                >
                  <button
                    onClick={() => setShowAddFeeModal(false)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white"
                  >
                    <XCircle className="h-5 w-5" />
                  </button>

                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <Percent className="text-emerald-400 h-5 w-5" />
                    Configure Escrow Fee Target
                  </h3>

                  <form onSubmit={handleCreateFee} className="space-y-4 mt-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1 font-semibold">Fee Code / Identifier</label>
                      <input
                        type="text"
                        value={feeCode}
                        onChange={(e) => setFeeCode(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-emerald-400 focus:outline-none focus:border-teal-500"
                        placeholder="ESCROW_PSP_FEE"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1 font-semibold">Strategy Name</label>
                      <input
                        type="text"
                        value={feeName}
                        onChange={(e) => setFeeName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                        placeholder="Ecosystem Bank PSP processing fee"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1 font-semibold">Type</label>
                      <select
                        value={feeType}
                        onChange={(e) => setFeeType(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500"
                      >
                        <option value="Percentage">Percentage-based</option>
                        <option value="Fixed">Fixed Amount</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1 font-semibold">Value (Decimal ratio or Flat rate)</label>
                      <input
                        type="text"
                        value={feeVal}
                        onChange={(e) => setFeeVal(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-emerald-400 focus:outline-none focus:border-teal-500"
                        placeholder="e.g. 0.015 for 1.5% commission"
                        required
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddFeeModal(false)}
                        className="bg-slate-800 text-slate-300 font-semibold text-xs px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        Save Strategy
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}

          </div>
        )}

        {/* TAB 4: Business Rules Engine */}
        {activeSubTab === 'rules' && (
          <div className="space-y-6 animate-fadeIn" id="rules_engine_section">
            
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Terminal className="h-5 w-5 text-amber-500" />
                Dynamic Logic Rules Engine & Condition Validator
              </h3>
              <p className="text-xs text-slate-400">
                Configure conditional parameters that execute logic pathways automatically based on order sizes, lock statuses, or verification intervals.
              </p>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Active Rules & conditions */}
                <div className="space-y-4">
                  <p className="text-xs text-slate-400 font-semibold">Active Rules Catalog</p>
                  {businessRules.map(rule => {
                    const conds = ruleConditions.filter(rc => rc.rule_id === rule.id);
                    const acts = ruleActions.filter(ra => ra.rule_id === rule.id);
                    return (
                      <div key={rule.id} className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-mono font-bold text-amber-400">{rule.rule_code}</span>
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20">ACTIVE</span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-200">{rule.rule_name}</h4>
                        <p className="text-[11px] text-slate-400">{rule.description}</p>

                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2 text-xs">
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold">Trigger Parameters</p>
                          {conds.map(c => (
                            <div key={c.id} className="flex justify-between items-center text-[11px] font-mono text-slate-300">
                              <span>Condition: {c.parameter_name} {c.operator}</span>
                              <strong className="text-amber-400">{c.value}</strong>
                            </div>
                          ))}
                          {acts.map(a => (
                            <div key={a.id} className="flex justify-between items-center text-[11px] font-mono text-slate-400 pt-1 border-t border-slate-900">
                              <span>Action: {a.action_type}</span>
                              <strong className="text-teal-400">{a.action_value}</strong>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Simulator box */}
                <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 space-y-4 flex flex-col justify-between">
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
                      <Sparkles className="h-4 w-4 text-amber-400 animate-spin" />
                      Dynamic Validator Sandbox
                    </h4>
                    <p className="text-xs text-slate-400">
                      Simulate a payload context to evaluate configured business logic rules against incoming merchant transactions.
                    </p>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5 font-semibold">Incoming Order Amount ($)</label>
                      <input
                        type="number"
                        value={simOrderAmount}
                        onChange={(e) => setSimOrderAmount(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none focus:border-teal-500"
                        placeholder="e.g. 6000"
                      />
                    </div>

                    {simResults && (
                      <div className={`p-4 rounded-xl border text-xs space-y-2 ${
                        simResults.triggered ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                      }`}>
                        <div className="flex justify-between items-center font-bold">
                          <span>Result: {simResults.action}</span>
                          <span className="uppercase">{simResults.triggered ? 'Triggered' : 'Direct Pass'}</span>
                        </div>
                        <p className="text-[11px] text-slate-300">{simResults.message}</p>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleSimulateRules}
                    className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Activity className="h-4 w-4" />
                    Evaluate Rules Payload
                  </button>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* TAB 5: Operational Domain Settings */}
        {activeSubTab === 'operational' && (
          <div className="space-y-6 animate-fadeIn" id="ecosystem_settings_section">
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              {/* Security & MFA variables */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  Security Policies
                </h4>
                <p className="text-xs text-slate-400">Configure global authentication constraints, lock thresholds and pass rules.</p>
                
                <div className="space-y-2.5 text-xs text-slate-300 font-mono">
                  {authenticationSettings.map(auth => (
                    <div key={auth.id} className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-1.5">
                      <div className="flex justify-between">
                        <span>Require MFA:</span>
                        <span className="font-bold text-teal-400">{auth.mfa_required ? 'TRUE' : 'FALSE'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Session Timeout:</span>
                        <span className="font-bold text-teal-400">{auth.session_timeout_minutes} min</span>
                      </div>
                      <div className="flex justify-between">
                        <span>OTP Expiry:</span>
                        <span className="font-bold text-teal-400">{auth.otp_expiry_seconds} sec</span>
                      </div>
                    </div>
                  ))}
                  {passwordPolicies.map(pw => (
                    <div key={pw.id} className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-1.5">
                      <div className="flex justify-between">
                        <span>Min Password Length:</span>
                        <span className="font-bold text-teal-400">{pw.min_length} chars</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Special Symbol Forced:</span>
                        <span className="font-bold text-teal-400">{pw.require_special ? 'TRUE' : 'FALSE'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notification templates */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                  <BellRing className="h-4 w-4" />
                  Notification templates
                </h4>
                <p className="text-xs text-slate-400">SMS, Email, Push templates used for transaction verification alerts.</p>
                
                <div className="space-y-3">
                  {messageTemplates.map(template => (
                    <div key={template.id} className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2 text-xs">
                      <div className="flex justify-between font-mono">
                        <span className="text-[10px] text-rose-400 font-bold">{template.template_code}</span>
                        <span className="text-[10px] bg-slate-800 px-1 py-0.5 rounded text-slate-400">{template.channel}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 font-mono bg-slate-950 p-2 rounded border border-slate-800">
                        {template.body_template}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Localization & Themes */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Globe className="h-4 w-4" />
                  Localization & Themes
                </h4>
                <p className="text-xs text-slate-400">Global active currency conversions, timezone scopes and design theme colors.</p>
                
                <div className="space-y-3 text-xs">
                  {localisationSettings.map(loc => (
                    <div key={loc.id} className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-1.5 font-mono">
                      <div className="flex justify-between">
                        <span>Locale code:</span>
                        <strong className="text-cyan-400">{loc.locale}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Default Currency:</span>
                        <strong className="text-cyan-400">{loc.currency}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Timezone:</span>
                        <strong className="text-cyan-400">{loc.timezone}</strong>
                      </div>
                    </div>
                  ))}

                  {themeConfigurations.map(theme => (
                    <div key={theme.id} className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2">
                      <p className="text-[10px] font-bold text-slate-400">Active Theme: {theme.theme_name}</p>
                      <div className="flex gap-2">
                        <div className="flex-1 h-6 rounded flex items-center justify-center text-[10px] font-bold text-white font-mono" style={{ backgroundColor: theme.primary_color }}>
                          Primary
                        </div>
                        <div className="flex-1 h-6 rounded flex items-center justify-center text-[10px] font-bold text-white font-mono" style={{ backgroundColor: theme.secondary_color }}>
                          Secondary
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB 6: Dual Approvals Gate */}
        {activeSubTab === 'workflows' && (
          <div className="space-y-6 animate-fadeIn" id="workflows_section">
            
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
              <div className="flex justify-between items-center flex-wrap gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-purple-400 animate-pulse" />
                    Dual Administrative Authorization consensus Pipeline
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Every modification to high-impact variables requires approval from a secondary administrator before actual database promotion.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setShowRequestModal(true);
                    setReqDetails('{"escrow.trust_rate": "0.0125"}');
                  }}
                  className="bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs px-4 py-2 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Draft Configuration Change
                </button>
              </div>

              {/* Active list of Submitted changes */}
              <div className="space-y-4 pt-3">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Submitted Requests Queued for Consensus</p>
                {configRequests.length === 0 ? (
                  <div className="bg-slate-900 p-8 rounded-xl border border-slate-800 text-center text-slate-400">
                    <Check className="h-10 w-10 text-emerald-500 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-300">No pending configuration requests require secondary sign-off.</p>
                  </div>
                ) : (
                  configRequests.map(req => (
                    <div key={req.id} className="bg-slate-900 p-5 rounded-xl border border-slate-800 flex flex-col md:flex-row justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-purple-500/10 text-purple-400 font-bold px-2 py-0.5 rounded-full border border-purple-500/20">
                            {req.request_type}
                          </span>
                          <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2.5 py-0.5 rounded-full border border-amber-500/20 uppercase font-extrabold tracking-wider">
                            {req.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">
                          Draft parameters payload:
                        </p>
                        <pre className="text-xs bg-slate-950 p-3 rounded-lg border border-slate-800 text-teal-400 font-mono max-w-lg overflow-x-auto">
                          {req.details_json}
                        </pre>
                        <p className="text-[10px] text-slate-500">Submitted: {new Date(req.created_at).toLocaleString()}</p>
                      </div>

                      {req.status === 'Submitted' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => processApprovalDecision(req.id, 'Rejected')}
                            className="bg-rose-500/15 hover:bg-rose-500/35 text-rose-400 font-semibold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer border border-rose-500/25"
                          >
                            Reject Request
                          </button>
                          <button
                            onClick={() => processApprovalDecision(req.id, 'Approved')}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                          >
                            <Check className="h-4 w-4" />
                            Sign & Approve
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* DRAFT CONFIGURATION MODAL */}
            {showRequestModal && (
              <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-2xl shadow-2xl p-6 relative"
                >
                  <button
                    onClick={() => setShowRequestModal(false)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white"
                  >
                    <XCircle className="h-5 w-5" />
                  </button>

                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <ShieldCheck className="text-purple-400 h-5 w-5" />
                    Draft Dynamic Settings change
                  </h3>

                  <form onSubmit={handleCreateApprovalRequest} className="space-y-4 mt-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1 font-semibold">Request Type</label>
                      <select
                        value={reqType}
                        onChange={(e) => setReqType(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-teal-500"
                      >
                        <option value="Update">Update Parameter</option>
                        <option value="Create">Create Parameter</option>
                        <option value="Rollback">Rollback Version</option>
                        <option value="FeatureToggle">Toggle Feature Flag</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1 font-semibold">Change Payload (JSON format)</label>
                      <textarea
                        value={reqDetails}
                        onChange={(e) => setReqDetails(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-teal-400 focus:outline-none focus:border-teal-500 h-28 resize-none"
                        required
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowRequestModal(false)}
                        className="bg-slate-800 text-slate-300 font-semibold text-xs px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        Submit for Review
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}

          </div>
        )}

        {/* TAB 7: Analytics & Adoption */}
        {activeSubTab === 'analytics' && (
          <div className="space-y-6 animate-fadeIn" id="analytics_section">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Feature Adoption metrics */}
              <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-orange-400" />
                  Feature Adoption & Volume Analytics
                </h3>

                <div className="space-y-3">
                  {featureAdoption.map(metric => (
                    <div key={metric.id} className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs bg-slate-800 px-2 py-0.5 rounded font-mono font-bold text-orange-400">
                          {metric.flag_code}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">As of {new Date(metric.measured_at).toLocaleDateString()}</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-center">
                          <p className="text-[10px] text-slate-500 uppercase">Active adoption Count</p>
                          <p className="text-sm font-bold text-slate-200 mt-1">{metric.active_users_count} Users</p>
                        </div>
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-center">
                          <p className="text-[10px] text-slate-500 uppercase">Ecosystem Impact</p>
                          <p className="text-sm font-bold text-emerald-400 mt-1 font-mono">${metric.payout_volume_impact_usd.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Parameter Access counts */}
              <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-teal-400" />
                  Parameter Lookup Frequency (Real-time)
                </h3>

                <div className="space-y-3">
                  {configUsage.map(usage => (
                    <div key={usage.id} className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex justify-between items-center">
                      <div>
                        <span className="text-xs font-mono font-bold text-slate-200">{usage.setting_code}</span>
                        <p className="text-[10px] text-slate-500 mt-0.5">Last Accessed: {new Date(usage.last_accessed_at).toLocaleTimeString()}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-teal-400 bg-teal-500/10 px-2.5 py-1 rounded border border-teal-500/20">
                          {usage.access_count.toLocaleString()} calls
                        </span>
                      </div>
                    </div>
                  ))}

                  {/* A/B Effectiveness Metrics */}
                  <div className="border-t border-slate-800 pt-4 mt-2">
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2.5">A/B Conversion Effectiveness</p>
                    {configEffectiveness.map(eff => (
                      <div key={eff.id} className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                        <p className="font-bold text-slate-300">{eff.metric_name}</p>
                        <div className="grid grid-cols-2 gap-2 text-center text-[11px] font-mono">
                          <div className="bg-slate-950 p-2 rounded border border-slate-800">
                            <span className="text-slate-500 block">Baseline</span>
                            <span className="text-slate-400 font-medium">{eff.pre_change_value}</span>
                          </div>
                          <div className="bg-slate-950 p-2 rounded border border-slate-800">
                            <span className="text-emerald-400 block font-bold">Outcome</span>
                            <span className="text-emerald-400 font-bold">{eff.post_change_value}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 8: PostgreSQL Schema DDL */}
        {activeSubTab === 'schema' && (
          <div className="space-y-6 animate-fadeIn" id="ddl_section">
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <Database className="h-5 w-5 text-cyan-400" />
                    Supabase PostgreSQL Production-Grade Migrations
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Centralized versioning and immutable catalog definitions, triggers, and functions.</p>
                </div>
                <div className="flex items-center gap-2 text-xs bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 font-mono">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>SUPABASE RLS ENGAGED</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                <div className="lg:col-span-4 space-y-1">
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2 pl-2">Migration Steps</p>
                  {sqlSectionsEdcsfmp.map((sec, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedSqlSection(idx)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-150 flex items-center justify-between cursor-pointer border ${
                        selectedSqlSection === idx 
                          ? 'bg-slate-800 text-cyan-400 border-cyan-500/30 font-bold' 
                          : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/50'
                      }`}
                    >
                      <span>{sec.title}</span>
                      <ArrowLeftRight className="h-3 w-3 opacity-60" />
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-8 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex flex-col h-[520px]">
                  <div className="bg-slate-900 px-4 py-2 flex justify-between items-center border-b border-slate-800">
                    <span className="text-cyan-400 font-bold text-[10px] uppercase font-mono tracking-wider">
                      {sqlSectionsEdcsfmp[selectedSqlSection].title}
                    </span>
                    <span className="text-slate-500 text-[10px] font-mono">DDL Script</span>
                  </div>
                  <pre className="flex-1 p-4 overflow-auto text-[11px] font-mono text-slate-300 leading-relaxed bg-slate-950/60 selection:bg-slate-800 select-text">
                    <code>{sqlSectionsEdcsfmp[selectedSqlSection].sql}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// Inline fallback icon for local audit version iterations
function HistoryTrackerIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 8v4l3 3" />
      <path d="M3.05 11a9 9 0 1 1 .5 4m-.5 5v-5h5" />
    </svg>
  );
}
