import React, { useState } from 'react';
import { 
  DbState, 
  FdieFraudEvent, 
  FdieFraudRule, 
  FdieFraudRuleCondition, 
  FdieFraudRuleAction, 
  FdieFraudRiskScore, 
  FdieBehaviourProfile, 
  FdieBehaviourBaseline, 
  FdieBehaviourAnomaly, 
  FdieDeviceIntelligence, 
  FdieDeviceBlacklist, 
  FdieLinkedEntity, 
  FdieFraudNetwork, 
  FdieGeoEvent, 
  FdieLocationProfile, 
  FdieAiFraudPrediction, 
  FdieFraudResponse, 
  FdiePerformanceMetric, 
  FdieAuditLog,
  DataDictionaryEntry
} from '../types';
import { sqlSectionsFdie, getFullFdieMigrationScript } from '../data/schemaSqlFdie';
import { dataDictionaryFdie } from '../data/dataDictionaryFdie';
import { 
  Shield, 
  Activity, 
  Sliders, 
  BrainCircuit, 
  Cpu, 
  UserCheck, 
  AlertTriangle, 
  Terminal, 
  FileCode, 
  BookOpen, 
  Network, 
  Globe, 
  Smartphone, 
  Database, 
  Play, 
  Plus, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Clock, 
  TrendingUp, 
  Lock, 
  Key, 
  Coins, 
  Truck, 
  Eye, 
  RefreshCw 
} from 'lucide-react';

interface FraudDetectionIntelligenceEngineProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export default function FraudDetectionIntelligenceEngine({ 
  dbState, 
  setDbState 
}: FraudDetectionIntelligenceEngineProps) {
  const [activeTab, setActiveTab] = useState<'events' | 'rules' | 'behavior' | 'devices' | 'ai' | 'schema' | 'dictionary'>('events');
  const [selectedEvent, setSelectedEvent] = useState<FdieFraudEvent | null>(null);
  const [showNotification, setShowNotification] = useState<string | null>(null);

  // Form states for Rule Creation
  const [ruleCode, setRuleCode] = useState('');
  const [ruleName, setRuleName] = useState('');
  const [ruleDesc, setRuleDesc] = useState('');
  const [rulePriority, setRulePriority] = useState<number>(3);
  const [ruleWeight, setRuleWeight] = useState<number>(30);
  const [ruleThreshold, setRuleThreshold] = useState<number>(100);

  // Quick pointers to FDIE slices
  const events = dbState.fdie_fraud_events || [];
  const rules = dbState.fdie_fraud_rules || [];
  const riskScores = dbState.fdie_fraud_risk_scores || [];
  const profiles = dbState.fdie_behaviour_profiles || [];
  const anomalies = dbState.fdie_behaviour_anomalies || [];
  const devices = dbState.fdie_device_intelligence || [];
  const blacklist = dbState.fdie_device_blacklist || [];
  const networks = dbState.fdie_fraud_networks || [];
  const links = dbState.fdie_linked_entities || [];
  const geos = dbState.fdie_geo_events || [];
  const aiPredictions = dbState.fdie_ai_fraud_predictions || [];
  const responses = dbState.fdie_fraud_responses || [];
  const auditLogs = dbState.fdie_audit_logs || [];
  
  // Aggregate Metrics from first record or defaults
  const performance = dbState.fdie_performance_metrics?.[0] || {
    detection_rate: 98.4,
    precision_score: 0.94,
    recall_score: 0.91,
    false_positive_rate: 0.08,
    avg_response_time_ms: 12,
    prevented_loss_kes: 3450000.00
  };

  const triggerToast = (message: string) => {
    setShowNotification(message);
    setTimeout(() => setShowNotification(null), 4000);
  };

  // 1. Live Event Simulation Engine
  const handleSimulateEvent = (scenario: string) => {
    const eventId = 'evt-sim-' + Math.floor(Math.random() * 10000);
    let newEvent: FdieFraudEvent;
    let newAnomaly: FdieBehaviourAnomaly | null = null;
    let newPrediction: FdieAiFraudPrediction | null = null;
    let newResponse: FdieFraudResponse | null = null;
    let newScore: FdieFraudRiskScore | null = null;

    switch (scenario) {
      case 'impossible_travel':
        newEvent = {
          id: eventId,
          event_type: 'User Login',
          source_system: 'Mobile Ingress API',
          actor_type: 'User',
          actor_id: 'buyer-alice',
          ip_address: '82.145.2.22',
          device_fingerprint: 'dev-fingerprint-993d',
          payload: JSON.stringify({
            latitude: 48.8566,
            longitude: 2.3522,
            country: 'France',
            velocity_check: 'IMPOSSIBLE_TRAVEL_SPEED_850KMH'
          }),
          created_at: new Date().toISOString()
        };
        newAnomaly = {
          id: 'anom-' + Math.floor(Math.random() * 1000),
          profile_id: 'bp-01',
          anomaly_type: 'Impossible Geolocation Speed',
          deviation_score: 8.5,
          description: 'Login from Paris, France recorded 45 minutes after active session in Nairobi, Kenya.',
          created_at: new Date().toISOString()
        };
        newPrediction = {
          id: 'pred-' + Math.floor(Math.random() * 1000),
          event_id: eventId,
          prediction_label: 'Review',
          confidence_score: 0.890,
          explanation: 'Dynamic velocity threshold breach. Distance indicates aircraft speed travel required.',
          supporting_evidence: JSON.stringify({ previous_country: 'Kenya', current_country: 'France', minutes_delta: 45 }),
          recommended_action: 'Hold active orders, prompt voice/video OTP verification cycle.',
          created_at: new Date().toISOString()
        };
        newResponse = {
          id: 'resp-' + Math.floor(Math.random() * 1000),
          event_id: eventId,
          action_taken: 'Request OTP Challenge',
          reason: 'Dynamic traveling baseline verification triggered.',
          status: 'Active',
          created_at: new Date().toISOString()
        };
        newScore = {
          id: 'score-' + Math.floor(Math.random() * 1000),
          entity_type: 'User',
          entity_id: 'buyer-alice',
          overall_score: 65,
          user_component: 40,
          merchant_component: 0,
          buyer_component: 70,
          product_component: 0,
          order_component: 50,
          wallet_component: 30,
          escrow_component: 20,
          device_component: 15,
          last_calculated_at: new Date().toISOString()
        };
        break;

      case 'escrow_bypass':
        newEvent = {
          id: eventId,
          event_type: 'Wallet Transfer',
          source_system: 'Multi-Wallet Service',
          actor_type: 'Merchant',
          actor_id: 'merch-karanja',
          ip_address: '197.248.33.102',
          device_fingerprint: 'dev-fingerprint-aa82',
          payload: JSON.stringify({
            target_account: 'wallet-direct-992',
            intent_code: 'bypass_escrow_intent',
            amount_kes: 250000.00
          }),
          created_at: new Date().toISOString()
        };
        newPrediction = {
          id: 'pred-' + Math.floor(Math.random() * 1000),
          event_id: eventId,
          prediction_label: 'Block',
          confidence_score: 0.950,
          explanation: 'Highly coordinated escrow bypass behavior. Transaction patterns mirror circular fund laundering techniques.',
          supporting_evidence: JSON.stringify({ direct_settlement: true, circular_path_detected: true, volume_kes: 250000 }),
          recommended_action: 'Freeze Wallet, hold escrow disbursement, alert AML officer.',
          created_at: new Date().toISOString()
        };
        newResponse = {
          id: 'resp-' + Math.floor(Math.random() * 1000),
          event_id: eventId,
          action_taken: 'Freeze Wallet & Hold Escrow',
          reason: 'Ecosystem escrow bypass circular pattern mitigation.',
          status: 'Active',
          created_at: new Date().toISOString()
        };
        newScore = {
          id: 'score-' + Math.floor(Math.random() * 1000),
          entity_type: 'Merchant',
          entity_id: 'merch-karanja',
          overall_score: 92,
          user_component: 70,
          merchant_component: 95,
          buyer_component: 0,
          product_component: 50,
          order_component: 80,
          wallet_component: 95,
          escrow_component: 90,
          device_component: 80,
          last_calculated_at: new Date().toISOString()
        };
        break;

      case 'driver_collusion':
        newEvent = {
          id: eventId,
          event_type: 'Delivery Confirmation',
          source_system: 'Logistics Tracker',
          actor_type: 'Driver',
          actor_id: 'driver-f62d',
          ip_address: '102.135.99.14',
          device_fingerprint: 'dev-fingerprint-emu7',
          payload: JSON.stringify({
            latitude: -1.2921,
            longitude: 36.8219,
            spoofed_gps_detected: true,
            delivery_distance_meters: 2
          }),
          created_at: new Date().toISOString()
        };
        newAnomaly = {
          id: 'anom-' + Math.floor(Math.random() * 1000),
          profile_id: 'bp-02',
          anomaly_type: 'GPS Spoofing & Collusion',
          deviation_score: 9.8,
          description: 'Delivery signed off within 2 meters of product creation warehouse without vehicle motion vector updates.',
          created_at: new Date().toISOString()
        };
        newPrediction = {
          id: 'pred-' + Math.floor(Math.random() * 1000),
          event_id: eventId,
          prediction_label: 'Block',
          confidence_score: 0.990,
          explanation: 'Fraudulent proof of delivery. GPS emulator tools detected. Vehicle telemetry has not modified geolocation indices.',
          supporting_evidence: JSON.stringify({ spoof_tool_signatures: ['FakeGPS_v4', 'MockLocation'], motion_vectors: 'Static' }),
          recommended_action: 'Suspend driver, hold merchant settlement escrow, alert courier company.',
          created_at: new Date().toISOString()
        };
        newResponse = {
          id: 'resp-' + Math.floor(Math.random() * 1000),
          event_id: eventId,
          action_taken: 'Suspend Account & Hold Escrow',
          reason: 'GPS spoof collusion and fraudulent proof of delivery confirmation.',
          status: 'Active',
          created_at: new Date().toISOString()
        };
        break;

      default:
        newEvent = {
          id: eventId,
          event_type: 'User Registration',
          source_system: 'IAM Service',
          actor_type: 'Buyer',
          actor_id: 'buyer-random-' + Math.floor(Math.random() * 100),
          ip_address: '102.134.45.19',
          device_fingerprint: 'dev-fingerprint-rand',
          payload: JSON.stringify({ phone_number: '+254711223344', identity_verification: 'Passed' }),
          created_at: new Date().toISOString()
        };
    }

    setDbState(prev => {
      const updatedEvents = [newEvent, ...prev.fdie_fraud_events];
      const updatedAnomalies = newAnomaly ? [newAnomaly, ...prev.fdie_behaviour_anomalies] : prev.fdie_behaviour_anomalies;
      const updatedPredictions = newPrediction ? [newPrediction, ...prev.fdie_ai_fraud_predictions] : prev.fdie_ai_fraud_predictions;
      const updatedResponses = newResponse ? [newResponse, ...prev.fdie_fraud_responses] : prev.fdie_fraud_responses;
      
      let updatedRiskScores = prev.fdie_fraud_risk_scores;
      if (newScore) {
        updatedRiskScores = prev.fdie_fraud_risk_scores.filter(
          rs => !(rs.entity_type === newScore!.entity_type && rs.entity_id === newScore!.entity_id)
        );
        updatedRiskScores = [newScore, ...updatedRiskScores];
      }

      // Add to audit log
      const newAudit: FdieAuditLog = {
        id: 'al-' + Math.floor(Math.random() * 1000),
        action_type: 'EVENT_STREAM_INGESTED',
        performed_by: 'Simulated Ingress Agent',
        details: `Simulated event of type '${newEvent.event_type}' processed. Risk level checked dynamically. AI predictions and responses triggered.`,
        timestamp: new Date().toISOString()
      };

      // Increase prevented loss slightly for blocked simulation to show progress
      const currentMetrics = prev.fdie_performance_metrics[0] || performance;
      const updatedMetrics: FdiePerformanceMetric = {
        ...currentMetrics,
        prevented_loss_kes: currentMetrics.prevented_loss_kes + (newResponse ? 150000.00 : 0)
      };

      return {
        ...prev,
        fdie_fraud_events: updatedEvents,
        fdie_behaviour_anomalies: updatedAnomalies,
        fdie_ai_fraud_predictions: updatedPredictions,
        fdie_fraud_responses: updatedResponses,
        fdie_fraud_risk_scores: updatedRiskScores,
        fdie_performance_metrics: [updatedMetrics],
        fdie_audit_logs: [newAudit, ...prev.fdie_audit_logs]
      };
    });

    triggerToast(`Successfully processed simulated event: ${newEvent.event_type} - Dynamic evaluation completed!`);
  };

  // 2. Add New Fraud Rule definition
  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleCode || !ruleName) {
      triggerToast('Rule Code and Rule Name are required.');
      return;
    }

    const newRuleId = 'rule-' + Math.floor(Math.random() * 10000);
    const newRule: FdieFraudRule = {
      id: newRuleId,
      rule_code: ruleCode,
      rule_name: ruleName,
      description: ruleDesc,
      priority: rulePriority,
      weight: ruleWeight,
      threshold: ruleThreshold,
      is_active: true,
      version: '1.0.0',
      created_at: new Date().toISOString()
    };

    setDbState(prev => {
      const updatedRules = [...prev.fdie_fraud_rules, newRule];
      const newAudit: FdieAuditLog = {
        id: 'al-' + Math.floor(Math.random() * 1000),
        action_type: 'FRAUD_RULE_REGISTERED',
        performed_by: 'Compliance Administrator',
        details: `Created new fraud evaluation policy rule: ${ruleCode} with priority ${rulePriority}, weight ${ruleWeight}.`,
        timestamp: new Date().toISOString()
      };
      return {
        ...prev,
        fdie_fraud_rules: updatedRules,
        fdie_audit_logs: [newAudit, ...prev.fdie_audit_logs]
      };
    });

    setRuleCode('');
    setRuleName('');
    setRuleDesc('');
    triggerToast(`Rule ${ruleCode} successfully deployed to live evaluation rules engine.`);
  };

  // Toggle active status of rule
  const handleToggleRule = (id: string) => {
    setDbState(prev => {
      const updatedRules = prev.fdie_fraud_rules.map(r => r.id === id ? { ...r, is_active: !r.is_active } : r);
      const rule = prev.fdie_fraud_rules.find(r => r.id === id);
      const newAudit: FdieAuditLog = {
        id: 'al-' + Math.floor(Math.random() * 1000),
        action_type: 'FRAUD_RULE_TOGGLED',
        performed_by: 'Compliance Officer',
        details: `Rule ${rule?.rule_code} active state toggled to ${!rule?.is_active}.`,
        timestamp: new Date().toISOString()
      };
      return {
        ...prev,
        fdie_fraud_rules: updatedRules,
        fdie_audit_logs: [newAudit, ...prev.fdie_audit_logs]
      };
    });
    triggerToast('Fraud engine rule state updated.');
  };

  // Delete/Archive rule
  const handleDeleteRule = (id: string) => {
    setDbState(prev => {
      const rule = prev.fdie_fraud_rules.find(r => r.id === id);
      const updatedRules = prev.fdie_fraud_rules.filter(r => r.id !== id);
      const newAudit: FdieAuditLog = {
        id: 'al-' + Math.floor(Math.random() * 1000),
        action_type: 'FRAUD_RULE_ARCHIVED',
        performed_by: 'Compliance Administrator',
        details: `Archived rule ${rule?.rule_code} from live rules engine catalog.`,
        timestamp: new Date().toISOString()
      };
      return {
        ...prev,
        fdie_fraud_rules: updatedRules,
        fdie_audit_logs: [newAudit, ...prev.fdie_audit_logs]
      };
    });
    triggerToast('Rule archived successfully.');
  };

  // Reset simulated components to defaults
  const handleResetDbState = () => {
    setDbState(prev => {
      const newAudit: FdieAuditLog = {
        id: 'al-' + Math.floor(Math.random() * 1000),
        action_type: 'ENGINE_LEDGER_RESET',
        performed_by: 'System Administrator',
        details: 'Re-initialized FDIE parameters, state thresholds and metrics to baseline settings.',
        timestamp: new Date().toISOString()
      };
      return {
        ...prev,
        fdie_fraud_events: [],
        fdie_behaviour_anomalies: [],
        fdie_ai_fraud_predictions: [],
        fdie_fraud_responses: [],
        fdie_audit_logs: [newAudit, ...prev.fdie_audit_logs]
      };
    });
    triggerToast('Ecosystem simulation metrics re-initialized to default database state.');
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl max-w-7xl mx-auto my-6 w-full" id="fdie-app-root">
      {/* Toast Alert Notification */}
      {showNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-indigo-600 text-white px-5 py-3 rounded-lg shadow-2xl flex items-center gap-3 animate-bounce border border-indigo-400">
          <Shield className="h-5 w-5 text-indigo-200" />
          <span className="text-sm font-medium">{showNotification}</span>
        </div>
      )}

      {/* Main Banner Header */}
      <div className="p-6 bg-slate-900 border-b border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2 bg-rose-950 text-rose-500 rounded-lg border border-rose-900/50">
              <Shield className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                Fraud Detection & Intelligence Engine <span className="text-xs bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded-full font-mono">FDIE 19A</span>
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Defensive AI sentinel layer. Evaluates transaction velocity, network links, geolocation patterns, and logs immutable enforcement results.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 self-stretch md:self-auto justify-end">
          <button
            onClick={handleResetDbState}
            className="px-3.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-md transition-all flex items-center gap-2"
          >
            <RefreshCw className="h-3 w-3" />
            Reset State
          </button>
        </div>
      </div>

      {/* Dynamic 24/7 Engine KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 border-b border-slate-800 bg-slate-900/40">
        <div className="p-4 border-r border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Detection Accuracy</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-xl font-mono font-bold text-emerald-400">{performance.detection_rate}%</span>
            <TrendingUp className="h-3 w-3 text-emerald-500" />
          </div>
          <p className="text-[9px] text-slate-500 mt-0.5">True Positive evaluation</p>
        </div>

        <div className="p-4 border-r border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">False Positive Rate</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-xl font-mono font-bold text-indigo-400">{performance.false_positive_rate}%</span>
          </div>
          <p className="text-[9px] text-slate-500 mt-0.5">Highly filtered triggers</p>
        </div>

        <div className="p-4 border-r border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Response Latency</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-xl font-mono font-bold text-rose-400">{performance.avg_response_time_ms}ms</span>
          </div>
          <p className="text-[9px] text-slate-500 mt-0.5">Direct ecosystem response</p>
        </div>

        <div className="p-4 border-r border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Financial Loss Prevented</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-xl font-mono font-bold text-amber-400">{performance.prevented_loss_kes.toLocaleString()} KES</span>
          </div>
          <p className="text-[9px] text-slate-500 mt-0.5">Secured Safe Buy assets</p>
        </div>

        <div className="p-4 border-r border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Active Rules Live</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-xl font-mono font-bold text-white">{rules.filter(r => r.is_active).length} / {rules.length}</span>
          </div>
          <p className="text-[9px] text-slate-500 mt-0.5">Compiled state policies</p>
        </div>

        <div className="p-4">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">AML Referrals</span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-xl font-mono font-bold text-purple-400">{responses.length}</span>
          </div>
          <p className="text-[9px] text-slate-500 mt-0.5">Enforcements dispatched</p>
        </div>
      </div>

      {/* Primary Tab Navigation */}
      <div className="flex items-center overflow-x-auto border-b border-slate-800 bg-slate-900/60 p-1">
        <button
          onClick={() => setActiveTab('events')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'events' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          Real-Time Event Stream
        </button>

        <button
          onClick={() => setActiveTab('rules')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'rules' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          Fraud Rules Engine
        </button>

        <button
          onClick={() => setActiveTab('behavior')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'behavior' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <UserCheck className="h-3.5 w-3.5" />
          Behavioural & Geolocation
        </button>

        <button
          onClick={() => setActiveTab('devices')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'devices' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" />
          Device & Networks
        </button>

        <button
          onClick={() => setActiveTab('ai')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'ai' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <BrainCircuit className="h-3.5 w-3.5" />
          AI predictions & Responses
        </button>

        <button
          onClick={() => setActiveTab('schema')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'schema' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Database className="h-3.5 w-3.5" />
          PostgreSQL DDL & Triggers
        </button>

        <button
          onClick={() => setActiveTab('dictionary')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'dictionary' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Data Dictionary (18 Tables)
        </button>
      </div>

      {/* Main Board Area */}
      <div className="p-6">
        {/* TAB 1: Real-Time Event Stream */}
        {activeTab === 'events' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Event Simulator Panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 h-fit">
              <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Play className="h-4 w-4 text-emerald-400" />
                Live Fraud Scenario Simulator
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Trigger real-time transaction event streams. The FDIE system intercepts these, updates entity components and calculates immediate enforcement holds.
              </p>

              <div className="space-y-3">
                <button
                  onClick={() => handleSimulateEvent('impossible_travel')}
                  className="w-full p-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-lg text-left transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white group-hover:text-indigo-400">Impossible travel login</span>
                    <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full font-mono">Geospatial</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Simulate buyer log-in from Paris 45 minutes after Nairobi activity. Verifies velocity anomalies.
                  </p>
                </button>

                <button
                  onClick={() => handleSimulateEvent('escrow_bypass')}
                  className="w-full p-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-lg text-left transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white group-hover:text-indigo-400">Circular payout bypass</span>
                    <span className="text-[10px] bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded-full font-mono">Escrow / Wallet</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Direct settlements bypassing standard escrow locks to unverified digital wallets.
                  </p>
                </button>

                <button
                  onClick={() => handleSimulateEvent('driver_collusion')}
                  className="w-full p-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-lg text-left transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white group-hover:text-indigo-400">Driver GPS Spoof collusion</span>
                    <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full font-mono">Logistics</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Driver attempts fake delivery proof with mock GPS telemetry and static vehicle vectoring.
                  </p>
                </button>

                <button
                  onClick={() => handleSimulateEvent('basic_registration')}
                  className="w-full p-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-lg text-left transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white group-hover:text-indigo-400">Standard user registration</span>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono">Core IAM</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Normal user account onboarding with verified credentials checking standard baselines.
                  </p>
                </button>
              </div>
            </div>

            {/* Ingress Stream Area */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 flex-1">
                <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-rose-500" />
                    Incoming Monitored Security Event Ingress
                  </h3>
                  <span className="text-[10px] bg-slate-800 text-slate-400 font-mono px-2 py-1 rounded-md">
                    Live Stream: {events.length} Events
                  </span>
                </div>

                <div className="overflow-y-auto max-h-[380px] space-y-2 pr-1">
                  {events.length === 0 ? (
                    <div className="text-center py-12">
                      <Activity className="h-8 w-8 text-slate-600 mx-auto animate-pulse mb-2" />
                      <p className="text-xs text-slate-400">No stream data logged yet. Click simulator triggers to ingest real-time events.</p>
                    </div>
                  ) : (
                    events.map((evt, idx) => {
                      const isSimulated = evt.id.startsWith('evt-sim-');
                      return (
                        <div 
                          key={evt.id} 
                          onClick={() => setSelectedEvent(evt)}
                          className={`p-3 bg-slate-950 border rounded-lg transition-all cursor-pointer hover:border-indigo-500 ${
                            selectedEvent?.id === evt.id ? 'border-indigo-600 bg-slate-900' : 'border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full ${isSimulated ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`}></span>
                              <span className="text-xs font-bold text-white">{evt.event_type}</span>
                            </div>
                            <span className="text-[9px] text-slate-500 font-mono">{new Date(evt.created_at).toLocaleTimeString()}</span>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-2 mt-2 text-[10px] text-slate-400 font-mono">
                            <div>Actor: <span className="text-slate-300 font-sans">{evt.actor_type} ({evt.actor_id.slice(0, 10)})</span></div>
                            <div>Source: <span className="text-slate-300 font-sans">{evt.source_system}</span></div>
                            <div>Fingerprint: <span className="text-slate-300">{evt.device_fingerprint}</span></div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Event Inspector Panel */}
              {selectedEvent && (
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Eye className="h-3.5 w-3.5 text-indigo-400" />
                      Event JSON Payload Inspect
                    </h4>
                    <button onClick={() => setSelectedEvent(null)} className="text-[10px] text-slate-400 hover:text-white font-mono">Close</button>
                  </div>
                  <pre className="p-3 bg-slate-950 border border-slate-800 text-emerald-400 text-[10px] rounded-md font-mono overflow-x-auto max-h-40">
                    {JSON.stringify(selectedEvent, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Fraud Rules Engine */}
        {activeTab === 'rules' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Create Policy Rule Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 h-fit">
              <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Plus className="h-4 w-4 text-indigo-400" />
                Register Evaluation Policy
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Configure real-time safety thresholds, prioritization rankings, and policy risk multipliers.
              </p>

              <form onSubmit={handleCreateRule} className="space-y-3.5">
                <div>
                  <label className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Rule Code</label>
                  <input
                    type="text"
                    required
                    value={ruleCode}
                    onChange={e => setRuleCode(e.target.value.toUpperCase().replace(/\s+/g, '_'))}
                    placeholder="e.g. MULE_IP_VELOCITY"
                    className="w-full p-2 text-xs bg-slate-950 border border-slate-800 rounded text-white focus:border-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Rule Name</label>
                  <input
                    type="text"
                    required
                    value={ruleName}
                    onChange={e => setRuleName(e.target.value)}
                    placeholder="e.g. Multi-IP Account Routing"
                    className="w-full p-2 text-xs bg-slate-950 border border-slate-800 rounded text-white focus:border-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={ruleDesc}
                    onChange={e => setRuleDesc(e.target.value)}
                    placeholder="Triggers when IP subnets map out direct direct circular payouts..."
                    className="w-full p-2 text-xs bg-slate-950 border border-slate-800 rounded text-white focus:border-indigo-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[9px] text-slate-400 uppercase font-bold tracking-wider mb-1">Priority</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={rulePriority}
                      onChange={e => setRulePriority(Number(e.target.value))}
                      className="w-full p-2 text-xs bg-slate-950 border border-slate-800 rounded text-white focus:border-indigo-500 outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-400 uppercase font-bold tracking-wider mb-1">Weight</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={ruleWeight}
                      onChange={e => setRuleWeight(Number(e.target.value))}
                      className="w-full p-2 text-xs bg-slate-950 border border-slate-800 rounded text-white focus:border-indigo-500 outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-400 uppercase font-bold tracking-wider mb-1">Threshold</label>
                    <input
                      type="number"
                      value={ruleThreshold}
                      onChange={e => setRuleThreshold(Number(e.target.value))}
                      className="w-full p-2 text-xs bg-slate-950 border border-slate-800 rounded text-white focus:border-indigo-500 outline-none font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-semibold cursor-pointer transition-all"
                >
                  Deploy Rule to Engine
                </button>
              </form>
            </div>

            {/* Rules Catalog Table */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <Sliders className="h-4 w-4 text-indigo-400" />
                Active Safety Evaluation Catalog
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2.5 px-2">Rule Code</th>
                      <th className="py-2.5 px-2">Description</th>
                      <th className="py-2.5 px-2 text-center">Priority</th>
                      <th className="py-2.5 px-2 text-center">Weight</th>
                      <th className="py-2.5 px-2 text-center">Status</th>
                      <th className="py-2.5 px-2 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {rules.map((rule) => (
                      <tr key={rule.id} className="hover:bg-slate-950/40">
                        <td className="py-3 px-2 font-mono font-bold text-indigo-400">{rule.rule_code}</td>
                        <td className="py-3 px-2 text-slate-300">
                          <div className="font-semibold text-white">{rule.rule_name}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{rule.description}</div>
                        </td>
                        <td className="py-3 px-2 text-center font-mono text-amber-400">P{rule.priority}</td>
                        <td className="py-3 px-2 text-center font-mono text-rose-400">{rule.weight}</td>
                        <td className="py-3 px-2 text-center">
                          <button
                            onClick={() => handleToggleRule(rule.id)}
                            className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase transition-all cursor-pointer ${
                              rule.is_active 
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' 
                                : 'bg-slate-800 text-slate-500 border border-slate-700'
                            }`}
                          >
                            {rule.is_active ? 'Active' : 'Disabled'}
                          </button>
                        </td>
                        <td className="py-3 px-2 text-center">
                          <button
                            onClick={() => handleDeleteRule(rule.id)}
                            className="p-1 text-slate-500 hover:text-red-400 hover:bg-red-950/20 rounded transition-all cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Behavioral & Geolocation Intelligence */}
        {activeTab === 'behavior' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* User Behavioral baselines */}
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-emerald-400" />
                  Ecosystem Behavioral baselines
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  Continuously calculates typical user operations (login rate, cancellation ratios, hourly peaks) to flag deviations.
                </p>

                <div className="space-y-3">
                  {profiles.map(p => (
                    <div key={p.id} className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{p.entity_type}: {p.entity_id}</span>
                        <span className="text-[9px] text-slate-500 font-mono">Last update: {new Date(p.last_updated_at).toLocaleDateString()}</span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2 mt-2 text-[10px] text-slate-400 font-mono">
                        <div>Logins: <span className="text-white">{p.login_frequency_daily}/day</span></div>
                        <div>Volume: <span className="text-white">{p.purchase_volume_avg_kes.toLocaleString()} KES</span></div>
                        <div>Cancels: <span className="text-white">{p.average_cancellations_monthly}/mo</span></div>
                      </div>
                      <div className="text-[9px] bg-slate-900 text-slate-400 p-1.5 rounded font-mono mt-2 overflow-x-auto whitespace-nowrap">
                        Baseline: {p.baseline_data}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Behavior & Geo Anomalies Stream */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-4">
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  Live Behavior & Geolocation Deviations
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  Monitors impossible travel, geolocation mismatches, VPN tunneling speeds, and direct circular transactions.
                </p>

                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {anomalies.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      <Globe className="h-8 w-8 text-slate-600 mx-auto mb-2 animate-pulse" />
                      No geolocation or behavior deviations logged.
                    </div>
                  ) : (
                    anomalies.map(anom => (
                      <div key={anom.id} className="p-3 bg-slate-950 border border-amber-900/40 rounded-lg flex items-start gap-3">
                        <span className="p-1.5 bg-amber-950/40 text-amber-400 rounded border border-amber-900/50">
                          <Globe className="h-4 w-4" />
                        </span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-amber-400">{anom.anomaly_type}</span>
                            <span className="text-[10px] text-red-400 font-mono font-bold">Score Modifier: +{anom.deviation_score}</span>
                          </div>
                          <p className="text-xs text-slate-300 mt-1">{anom.description}</p>
                          <div className="text-[9px] text-slate-500 font-mono mt-1">Ref ID: {anom.profile_id} | Logged: {new Date(anom.created_at).toLocaleTimeString()}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Geolocation Events Ledger Map simulation */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="text-sm font-bold text-white mb-2">Simulated Geographic Event Coordinates</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
                {geos.map(geo => (
                  <div key={geo.id} className="p-3 bg-slate-950 border border-slate-800 rounded flex items-center justify-between font-mono text-[11px]">
                    <div className="flex items-center gap-2">
                      <Globe className="h-3.5 w-3.5 text-indigo-400" />
                      <div>
                        <div className="font-semibold text-white">{geo.country}</div>
                        <div className="text-[9px] text-slate-500">Lat: {geo.latitude} / Long: {geo.longitude}</div>
                      </div>
                    </div>
                    {geo.is_anomaly ? (
                      <span className="px-2 py-0.5 bg-red-950 text-red-400 border border-red-900 rounded text-[9px]">Anomaly</span>
                    ) : (
                      <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-900 rounded text-[9px]">Passed</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Device & Networks */}
        {activeTab === 'devices' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Device Fingerprint reputation */}
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-indigo-400" />
                  Monitored Device Fingerprints & Hardware Reputation
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  Analyzes browser capabilities, emulator signatures, rooted flags, proxy servers and assigns reputation scores.
                </p>

                <div className="space-y-3">
                  {devices.map(di => {
                    const isBlack = blacklist.some(b => b.device_fingerprint === di.device_fingerprint);
                    return (
                      <div key={di.id} className={`p-3 bg-slate-950 border rounded-lg ${isBlack ? 'border-red-900/60' : 'border-slate-800'}`}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-slate-300">{di.device_fingerprint}</span>
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                            di.reputation_score > 70 ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'
                          }`}>
                            Score: {di.reputation_score}/100
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3 mt-2 text-[10px] text-slate-400">
                          <div>OS: <span className="text-white">{di.os}</span></div>
                          <div>Browser: <span className="text-white">{di.browser_fingerprint}</span></div>
                        </div>

                        <div className="flex flex-wrap gap-2 mt-3">
                          {di.emulator_detected && <span className="px-1.5 py-0.5 bg-rose-950 text-rose-400 border border-rose-900/50 rounded text-[9px]">Emulator Detected</span>}
                          {di.root_detected && <span className="px-1.5 py-0.5 bg-rose-950 text-rose-400 border border-rose-900/50 rounded text-[9px]">Rooted / Jailbroken</span>}
                          {di.vpn_detected && <span className="px-1.5 py-0.5 bg-amber-950 text-amber-400 border border-amber-900/50 rounded text-[9px]">VPN Active</span>}
                          {di.proxy_detected && <span className="px-1.5 py-0.5 bg-purple-950 text-purple-400 border border-purple-900/50 rounded text-[9px]">Proxy IP pool</span>}
                        </div>

                        {isBlack && (
                          <div className="mt-2.5 p-2 bg-red-950/25 border border-red-900/50 rounded text-[10px] text-red-400 flex items-start gap-1.5">
                            <Lock className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                            <div>
                              <strong>Blacklisted:</strong> {blacklist.find(b => b.device_fingerprint === di.device_fingerprint)?.reason_blacklisted}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Linked Entities Network Graph representation */}
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
                <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                  <Network className="h-4 w-4 text-purple-400" />
                  Network Intelligence & Collusion Maps
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  Identifies shared phones, bank account details, and devices across seemingly unrelated profiles to stop coordinated fraud rings.
                </p>

                {/* Simulated Network Cards */}
                <div className="space-y-4">
                  {networks.map(net => (
                    <div key={net.id} className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Network className="h-3.5 w-3.5 text-rose-400" />
                          {net.network_name}
                        </span>
                        <span className="text-[10px] bg-red-950 text-red-400 border border-red-900 px-2 py-0.5 rounded font-mono font-bold uppercase">{net.risk_level} RISK</span>
                      </div>

                      {/* Linked members list */}
                      <div className="space-y-1">
                        {links.filter(l => l.network_id === net.id).map(link => (
                          <div key={link.id} className="flex items-center justify-between text-[11px] p-1.5 bg-slate-900 rounded font-mono">
                            <span className="text-slate-300">{link.entity_type} ({link.entity_id.slice(0, 8)}...)</span>
                            <span className="text-indigo-400">{link.link_type}: {link.link_value}</span>
                          </div>
                        ))}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-2 text-right">Associated Entities: {net.associated_entity_count} members mapping</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: AI predictions & Responses */}
        {activeTab === 'ai' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* AI Predictions stream */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <BrainCircuit className="h-4.5 w-4.5 text-indigo-400" />
                Gemini Anomaly Prediction Engine
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Real-time explanations, recommendation indices, and cognitive confidence parameters generated for ecosystem transactions.
              </p>

              <div className="space-y-3">
                {aiPredictions.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <BrainCircuit className="h-8 w-8 text-slate-700 mx-auto mb-2 animate-bounce" />
                    No active AI predictions generated yet. Trigger scenarios in tab 1!
                  </div>
                ) : (
                  aiPredictions.map(ap => (
                    <div key={ap.id} className="p-3 bg-slate-950 border border-indigo-900/40 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-indigo-400">Event Reference: {ap.event_id}</span>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase font-mono border ${
                            ap.prediction_label === 'Block' 
                              ? 'bg-rose-950 text-rose-400 border-rose-900' 
                              : 'bg-amber-950 text-amber-400 border-amber-900'
                          }`}>
                            Prediction: {ap.prediction_label}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">Confidence: {(ap.confidence_score * 100).toFixed(0)}%</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-200 bg-slate-900/50 p-2.5 rounded border border-slate-800 mt-2 font-sans italic">
                        "{ap.explanation}"
                      </p>

                      <div className="text-[10px] text-slate-400 mt-3 font-mono">
                        <div>Recommended Action: <span className="text-white font-sans">{ap.recommended_action}</span></div>
                        <div className="mt-1 text-[9px] bg-slate-900 p-1 rounded overflow-x-auto">Evidence: {ap.supporting_evidence}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Immediate Responses & Enforcements */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Lock className="h-4 w-4 text-rose-500" />
                Immutable Mitigation Responses & Holds
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                State management holds automatically locked in direct sync with Wallets, Escrow Engine, and courier microservices.
              </p>

              <div className="space-y-3">
                {responses.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <CheckCircle className="h-8 w-8 text-slate-700 mx-auto mb-2 animate-pulse" />
                    All ecosystem accounts compliant. No defensive holds active.
                  </div>
                ) : (
                  responses.map(resp => (
                    <div key={resp.id} className="p-3 bg-slate-950 border border-rose-900/40 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
                          <Lock className="h-3.5 w-3.5 text-rose-500" />
                          {resp.action_taken}
                        </span>
                        <span className="text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-900 px-2 py-0.5 rounded font-mono font-bold">ACTIVE LOCK</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">Reason: {resp.reason}</p>
                      <div className="text-[9px] text-slate-500 font-mono mt-1">Event Ref: {resp.event_id} | Dispatched: {new Date(resp.created_at).toLocaleTimeString()}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: Schema & SQL */}
        {activeTab === 'schema' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Database className="h-4.5 w-4.5 text-rose-400" />
                PostgreSQL Schema DDL & Relational Structure
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Review the production-grade table schemas, index configurations, and stored evaluation logic compiled for Supabase/PostgreSQL.
              </p>

              <div className="space-y-4">
                {sqlSectionsFdie.map((section, idx) => (
                  <div key={idx} className="border border-slate-800 rounded-lg overflow-hidden">
                    <div className="bg-slate-950 px-4 py-2 text-xs font-bold text-white border-b border-slate-800 flex items-center justify-between">
                      <span>{section.title}</span>
                      <span className="text-[10px] text-slate-500 font-mono">SQL Block {idx + 1}</span>
                    </div>
                    <pre className="p-3 bg-slate-900 text-slate-300 text-[11px] rounded-b font-mono overflow-x-auto max-h-56">
                      {section.sql}
                    </pre>
                  </div>
                ))}
              </div>
            </div>

            {/* Complete Migration Output Script */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <FileCode className="h-4 w-4 text-emerald-400" />
                Generate Complete Migration SQL Script
              </h3>
              <textarea
                readOnly
                rows={10}
                value={getFullFdieMigrationScript()}
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded text-slate-300 text-[10px] font-mono outline-none"
              />
            </div>
          </div>
        )}

        {/* TAB 7: Data Dictionary */}
        {activeTab === 'dictionary' && (
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <BookOpen className="h-4.5 w-4.5 text-indigo-400" />
                  FDIE Comprehensive Data Dictionary
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Reference guide for all 18 normalized schema structures securing transactions, device footprints and auditing enforcements.
                </p>
              </div>
              <span className="text-xs text-indigo-400 font-mono font-bold bg-indigo-500/10 border border-indigo-500/20 px-2 py-1 rounded-md">
                18 Tables cataloged
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 px-2">Table Name</th>
                    <th className="py-2.5 px-2">Column Name</th>
                    <th className="py-2.5 px-2">Data Type</th>
                    <th className="py-2.5 px-2 text-center">PK/FK</th>
                    <th className="py-2.5 px-2 text-center">Nullable</th>
                    <th className="py-2.5 px-2">Default Value</th>
                    <th className="py-2.5 px-2">Description / Integrity Constraint</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {dataDictionaryFdie.map((entry, idx) => (
                    <tr key={idx} className="hover:bg-slate-950/40 text-[11px]">
                      <td className="py-2.5 px-2 font-bold text-white">{entry.tableName}</td>
                      <td className="py-2.5 px-2 text-indigo-300">{entry.columnName}</td>
                      <td className="py-2.5 px-2 text-slate-400">{entry.dataType}</td>
                      <td className="py-2.5 px-2 text-center">
                        {entry.isPk && <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 py-0.5 rounded font-sans font-bold">PK</span>}
                        {entry.isFk && <span className="text-[9px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1 py-0.5 rounded font-sans font-bold ml-1">FK</span>}
                        {!entry.isPk && !entry.isFk && <span className="text-slate-600">-</span>}
                      </td>
                      <td className="py-2.5 px-2 text-center text-slate-500">{entry.isNullable ? 'YES' : 'NO'}</td>
                      <td className="py-2.5 px-2 text-amber-500">{entry.defaultValue}</td>
                      <td className="py-2.5 px-2 text-slate-300 font-sans">{entry.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Footer System Audit Trail Stream */}
      <div className="bg-slate-900 border-t border-slate-800 p-4">
        <h4 className="text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-2 flex items-center gap-1.5">
          <Terminal className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
          FDIE System Log Trail (Immutable Audit)
        </h4>
        <div className="bg-slate-950 border border-slate-800 rounded p-3 font-mono text-[10px] text-slate-300 space-y-1.5 max-h-32 overflow-y-auto">
          {auditLogs.map((log) => (
            <div key={log.id} className="flex items-start gap-2 border-b border-slate-800/40 pb-1 last:border-0">
              <span className="text-slate-500 font-bold">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
              <span className="text-amber-400 font-bold">{log.action_type}</span>
              <span className="text-slate-500">-</span>
              <span className="text-slate-300">{log.details}</span>
              <span className="text-slate-600 italic ml-auto">By: {log.performed_by}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
