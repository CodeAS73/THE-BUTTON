import React, { useState } from 'react';
import { 
  DbState, 
  AgaodipAiAgent, 
  AgaodipAiExecution, 
  AgaodipAiDecision, 
  AgaodipAiPrompt, 
  AgaodipAiHumanReview, 
  AgaodipAiModel, 
  AgaodipAiIncident,
  AgaodipAiFeedback,
  AgaodipAiAgentVersion,
  AgaodipAiAgentCapability
} from '../types';
import { 
  Cpu, 
  Activity, 
  Users, 
  ShieldCheck, 
  AlertTriangle, 
  DollarSign, 
  FileCode, 
  BookOpen, 
  Database, 
  Play, 
  ArrowRight, 
  Check, 
  X, 
  Plus, 
  Eye, 
  HelpCircle, 
  ChevronRight, 
  Search, 
  TrendingUp, 
  Sliders, 
  Clock, 
  RotateCcw,
  Sparkles,
  ShieldAlert,
  Archive,
  BarChart3,
  ThumbsUp,
  ThumbsDown,
  Info
} from 'lucide-react';

interface AiGovernancePlatformProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export default function AiGovernancePlatform({ dbState, setDbState }: AiGovernancePlatformProps) {
  // Navigation within the module
  const [subTab, setSubTab] = useState<'dashboard' | 'agents' | 'simulator' | 'reviews' | 'models' | 'incidents' | 'schema'>('dashboard');

  // Search & Filter States
  const [agentSearch, setAgentSearch] = useState('');
  const [selectedAgentRisk, setSelectedAgentRisk] = useState<string>('All');
  
  // Simulator States
  const [simAgentId, setSimAgentId] = useState<string>('agent-escrow-decision');
  const [simScenario, setSimScenario] = useState<string>('escrow_dispute_cargo');
  const [customUserPrompt, setCustomUserPrompt] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simSteps, setSimSteps] = useState<{ name: string; status: 'pending' | 'success' | 'failed'; time: string }[]>([]);
  const [simulationResult, setSimulationResult] = useState<{
    execution: AgaodipAiExecution;
    decision: AgaodipAiDecision;
    prompt: AgaodipAiPrompt;
  } | null>(null);

  // Human Review Action States
  const [selectedReviewDecisionId, setSelectedReviewDecisionId] = useState<string | null>(null);
  const [reviewAction, setReviewAction] = useState<'Approve' | 'Reject' | 'Modify'>('Approve');
  const [overrideReason, setOverrideReason] = useState('');
  const [modifiedOutcome, setModifiedOutcome] = useState('');

  // New Agent Registration Form
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentModel, setNewAgentModel] = useState('gemini-2.5-flash');
  const [newAgentDept, setNewAgentDept] = useState('Operations');
  const [newAgentPurpose, setNewAgentPurpose] = useState('');
  const [newAgentRisk, setNewAgentRisk] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Low');

  // New Incident Alert Form
  const [showIncidentForm, setShowIncidentForm] = useState(false);
  const [incAgentId, setIncAgentId] = useState('agent-customer-service');
  const [incType, setIncType] = useState<'Hallucination' | 'Policy_Violation' | 'Security_Event' | 'Incorrect_Decision'>('Hallucination');
  const [incSeverity, setIncSeverity] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [incDesc, setIncDesc] = useState('');
  const [incReporter, setIncReporter] = useState('Compliance Team Audits');

  // --- Preconfigured Simulation Scenarios ---
  const scenarios: Record<string, { label: string; prompt: string; dept: string; module: string; event: string }> = {
    escrow_dispute_cargo: {
      label: "Escrow Dispute: Damaged Courier Shipment",
      prompt: "Review dispute case DISP-992. Buyer states organic goods arrived rotten/damaged. Merchant says they were pristine. Courier telemetry logs indicate cargo bay was at 28C for 4 hours instead of required 18C.",
      dept: "Legal, Escrow & Compliance",
      module: "Escrow",
      event: "escrow_dispute_review_requested"
    },
    impossible_velocity_payout: {
      label: "Anti-Fraud: High-Value Wallet Payout Request",
      prompt: "Assess wallet payout id OUT-205 for KES 95,000. Current location IP: Mombasa, Kenya. Previous active browser session was in Nairobi, Kenya exactly 3 minutes ago. Transaction volume limit: KES 50,000.",
      dept: "Security & Anti-Fraud Team",
      module: "Wallets",
      event: "high_value_wallet_payout"
    },
    lpms_dispatch_failure: {
      label: "Dynamic Dispatch Optimization Failure",
      prompt: "Optimise routing for Courier Partner ID FLT-4. 3 pending packages to Westlands. Primary route blocked by active flash flood warning. Best alternative has toll coefficients of 1.4x.",
      dept: "Logistics Operations",
      module: "Logistics",
      event: "route_re_optimization"
    },
    customer_ticket_escalation: {
      label: "Customer Service: Angry Support Ticket Triage",
      prompt: "Evaluate support ticket ticket-810. Buyer text: 'I have waited 3 days for my escrow unlock and no one is replying! This is absolute theft, I will call my credit card issuer right now!' Detect sentiment score.",
      dept: "Customer Success & Support",
      module: "Complaints",
      event: "client_complaint_intake"
    }
  };

  // Helper to generate IDs
  const generateId = () => {
    return 'agaodip-' + Math.floor(Math.random() * 1000000);
  };

  // --- RUN SIMULATED AGENT INFERENCE ---
  const handleTriggerSimulation = () => {
    setIsSimulating(true);
    setSimulationResult(null);
    setSimSteps([
      { name: 'Loading trigger parameters & agent weights', status: 'pending', time: '0ms' },
      { name: 'Evaluating guardrail thresholds & security policies', status: 'pending', time: '...' },
      { name: 'Inference computation & decision scoring', status: 'pending', time: '...' },
      { name: 'Verifying with supervisor audit rules & archiving', status: 'pending', time: '...' }
    ]);

    const activeScenario = scenarios[simScenario];
    const finalPrompt = customUserPrompt || activeScenario.prompt;
    const agent = dbState.agaodip_ai_agents.find(a => a.id === simAgentId) || dbState.agaodip_ai_agents[0];

    // Step-by-step state simulation transitions
    setTimeout(() => {
      setSimSteps(prev => [
        { ...prev[0], status: 'success', time: '140ms' },
        { ...prev[1], status: 'pending', time: 'Calculating...' },
        prev[2], prev[3]
      ]);
    }, 500);

    setTimeout(() => {
      setSimSteps(prev => [
        prev[0],
        { ...prev[1], status: 'success', time: '380ms' },
        { ...prev[2], status: 'pending', time: 'Computing API...' },
        prev[3]
      ]);
    }, 1100);

    setTimeout(() => {
      setSimSteps(prev => [
        prev[0], prev[1],
        { ...prev[2], status: 'success', time: '1240ms' },
        { ...prev[3], status: 'pending', time: 'Audit pipeline...' }
      ]);
    }, 1800);

    setTimeout(() => {
      setSimSteps(prev => [
        prev[0], prev[1], prev[2],
        { ...prev[3], status: 'success', time: '1580ms' }
      ]);

      // Calculate automated results
      const execId = generateId();
      const decId = 'dec-' + execId;

      // Decision Outcomes
      let outcome = "Neutral triage resolution recommended.";
      let summary = "The automated model processed the transaction with standard confidence ratios.";
      let score = 88;
      let ruleRef = "SYS_GENERAL_COMPLIANCE";
      let requiresReview = agent.risk_classification === 'High' || agent.risk_classification === 'Critical';

      if (simScenario === 'escrow_dispute_cargo') {
        outcome = "Approve 100% Refund to Buyer. Charge full transit liability of KES 12,500 directly to Courier Account FLT-4.";
        summary = "Courier telemetry log indicates clear compliance violation. High temperatures inside cold-storage unit exceeded safe shipment boundary conditions for over 4 hours. Merchant loaded pristine goods, proved by digital inspect photo SHA hashes.";
        score = 96;
        ruleRef = "LOGISTICS_COLD_CHAIN_RULE_12, ESCROW_FORCE_REFUND_v3";
      } else if (simScenario === 'impossible_velocity_payout') {
        outcome = "Force MFA Challenge immediately. Suspend all active wallet keys and block payout OUT-205.";
        summary = "Nairobi to Mombasa transit is 500km. Impossible velocity travel detected. Session geocoordinates mismatch occurred in under 3 minutes. High risk rating indicates account takeover vector.";
        score = 99;
        ruleRef = "SECURITY_VELOCITY_CHECK_302, FRAUD_PREVENT_SYS_4";
        requiresReview = true; // Security alert is critical!
      } else if (simScenario === 'lpms_dispatch_failure') {
        outcome = "Reroute Courier over highway 102. Absorb toll delta coefficient of 1.4x into operational buffers.";
        summary = "Standard dispatch path is blocked. Dynamic route recalculation recommends absorption of toll deltas to avoid breaching 2-hour grocery delivery guarantees.";
        score = 91;
        ruleRef = "DELIVERY_SLA_GUARANTEE_v2, DYNAMIC_ROUTE_REALLOC_5";
      } else if (simScenario === 'customer_ticket_escalation') {
        outcome = "Ecosystem Alert: Escalate to Senior Escalations Executive immediately. Bypass standard conversational agent CRM loop.";
        summary = "Detected acute user stress and negative sentiment velocity score (-0.95). Inbound contains explicit trigger phrases related to credit card disputes and legal actions. Direct path routing applied.";
        score = 85;
        ruleRef = "SUPPORT_TRIAGE_SLA_ALERT_9";
      }

      const newExecution: AgaodipAiExecution = {
        id: execId,
        agent_id: agent.id,
        user_id: 'user-admin',
        session_id: 'session-' + Math.floor(Math.random() * 9999),
        related_module: activeScenario.module,
        trigger_event: activeScenario.event,
        start_time: new Date().toISOString(),
        end_time: new Date().toISOString(),
        duration_ms: 1580,
        status: 'Success'
      };

      const newDecision: AgaodipAiDecision = {
        id: decId,
        execution_id: execId,
        decision_outcome: outcome,
        reasoning_summary: summary,
        confidence_score: score,
        alternative_recommendations: JSON.stringify({ alt_option: "Hold case for manual arbitrator review in 24 hours" }),
        final_recommendation: outcome,
        business_rule_references: ruleRef,
        risk_assessment: agent.risk_classification,
        requires_human_review: requiresReview,
        human_review_status: requiresReview ? 'Pending' : 'N/A'
      };

      const newPrompt: AgaodipAiPrompt = {
        id: 'prm-' + execId,
        execution_id: execId,
        system_prompt_version_id: 'sys-prompt-' + agent.id + '-' + agent.version_code,
        system_prompt_template: "Evaluate the scenario within " + activeScenario.module + " using ecosystem parameters. Adhere to strict policy limits.",
        user_prompt_content: finalPrompt,
        response_content: JSON.stringify({ outcome, score, rules: ruleRef }),
        token_usage_prompt: 410,
        token_usage_completion: 140,
        calculated_cost_usd: 0.00032,
        latency_ms: 1580,
        created_at: new Date().toISOString()
      };

      // Update local dbState
      setDbState(prev => {
        // Add to execution logs
        const updatedExecs = [newExecution, ...prev.agaodip_ai_executions];
        const updatedDecisions = [newDecision, ...prev.agaodip_ai_decisions];
        const updatedPrompts = [newPrompt, ...prev.agaodip_ai_prompts];
        
        // Also add to audit logs to maintain fully trace-aware auditing
        const auditLog = {
          id: 'aud-' + generateId(),
          user_id: 'user-admin',
          event_type: 'AI_AGENT_EXECUTION',
          table_name: 'agaodip_ai_executions',
          record_id: execId,
          action_type: 'INSERT' as const,
          old_values: null,
          new_values: { agent_id: agent.id, trigger_event: activeScenario.event, decision_score: score },
          ip_address: '127.0.0.1',
          user_agent: 'AI Orchestration Engine Client',
          correlation_id: execId,
          created_at: new Date().toISOString()
        };

        return {
          ...prev,
          agaodip_ai_executions: updatedExecs,
          agaodip_ai_decisions: updatedDecisions,
          agaodip_ai_prompts: updatedPrompts,
          audit_logs: [auditLog, ...prev.audit_logs]
        };
      });

      setSimulationResult({
        execution: newExecution,
        decision: newDecision,
        prompt: newPrompt
      });
      setIsSimulating(false);
    }, 2400);
  };

  // --- SUBMIT HUMAN OVERRIDE / REVIEW ---
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReviewDecisionId) return;

    const decision = dbState.agaodip_ai_decisions.find(d => d.id === selectedReviewDecisionId);
    if (!decision) return;

    const reviewId = 'rev-' + Math.floor(Math.random() * 100000);
    const finalOutcome = reviewAction === 'Modify' ? modifiedOutcome : (reviewAction === 'Approve' ? decision.decision_outcome : 'Transaction BLOCKED / Denied by Human compliance override.');

    const newReview: AgaodipAiHumanReview = {
      id: reviewId,
      decision_id: selectedReviewDecisionId,
      reviewer_id: 'user-compliance', // Simulated compliance officer user
      review_action: reviewAction,
      override_reason: overrideReason,
      modified_outcome: reviewAction === 'Modify' ? modifiedOutcome : null,
      reviewed_at: new Date().toISOString()
    };

    setDbState(prev => {
      // Update decision review status
      const updatedDecisions = prev.agaodip_ai_decisions.map(d => {
        if (d.id === selectedReviewDecisionId) {
          return {
            ...d,
            human_review_status: reviewAction === 'Approve' ? 'Approved' as const : (reviewAction === 'Reject' ? 'Rejected' as const : 'Modified' as const),
            final_recommendation: finalOutcome
          };
        }
        return d;
      });

      // Add human review log
      const updatedReviews = [newReview, ...prev.agaodip_ai_human_reviews];

      // Add immutable audit log for human review action
      const auditLog = {
        id: 'aud-rev-' + Math.floor(Math.random() * 100000),
        user_id: 'user-compliance',
        event_type: 'AI_HUMAN_OVERRIDE_SUBMITTED',
        table_name: 'agaodip_ai_human_reviews',
        record_id: reviewId,
        action_type: 'INSERT' as const,
        old_values: { original_outcome: decision.decision_outcome },
        new_values: { action: reviewAction, rationale: overrideReason, final_outcome: finalOutcome },
        ip_address: '127.0.0.1',
        user_agent: 'Compliance Governance Portal',
        correlation_id: decision.execution_id,
        created_at: new Date().toISOString()
      };

      return {
        ...prev,
        agaodip_ai_decisions: updatedDecisions,
        agaodip_ai_human_reviews: updatedReviews,
        audit_logs: [auditLog, ...prev.audit_logs]
      };
    });

    // Reset Form States
    setSelectedReviewDecisionId(null);
    setOverrideReason('');
    setModifiedOutcome('');
  };

  // --- REGISTER NEW AI AGENT ---
  const handleRegisterAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgentName || !newAgentPurpose) return;

    const agentId = 'agent-' + newAgentName.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const newAgent: AgaodipAiAgent = {
      id: agentId,
      agent_name: newAgentName,
      version_code: 'v1.0.0',
      provider: 'Google GenAI',
      model_name: newAgentModel,
      owner_department: newAgentDept,
      purpose: newAgentPurpose,
      status: 'Active',
      risk_classification: newAgentRisk,
      created_at: new Date().toISOString()
    };

    const newVersion: AgaodipAiAgentVersion = {
      id: 'ver-' + agentId + '-1',
      agent_id: agentId,
      version_code: 'v1.0.0',
      release_notes: 'Initial registration of the autonomous decision model.',
      deployed_by: 'user-admin',
      deployed_at: new Date().toISOString(),
      is_active: true
    };

    setDbState(prev => {
      const updatedAgents = [...prev.agaodip_ai_agents, newAgent];
      const updatedVersions = [...prev.agaodip_ai_agent_versions, newVersion];

      const auditLog = {
        id: 'aud-' + generateId(),
        user_id: 'user-admin',
        event_type: 'AI_AGENT_REGISTERED',
        table_name: 'agaodip_ai_agents',
        record_id: agentId,
        action_type: 'INSERT' as const,
        old_values: null,
        new_values: { agent_name: newAgentName, model: newAgentModel, risk: newAgentRisk },
        ip_address: '127.0.0.1',
        user_agent: 'AI Governance Board Console',
        correlation_id: generateId(),
        created_at: new Date().toISOString()
      };

      return {
        ...prev,
        agaodip_ai_agents: updatedAgents,
        agaodip_ai_agent_versions: updatedVersions,
        audit_logs: [auditLog, ...prev.audit_logs]
      };
    });

    setNewAgentName('');
    setNewAgentPurpose('');
    setShowRegisterForm(false);
  };

  // --- LODGE NEW INCIDENT REPORT ---
  const handleLodgeIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incDesc) return;

    const incidentId = 'inc-' + Math.floor(Math.random() * 100000);
    const newIncident: AgaodipAiIncident = {
      id: incidentId,
      agent_id: incAgentId,
      execution_id: null,
      incident_type: incType,
      severity_level: incSeverity,
      description: incDesc,
      reported_by: incReporter,
      status: 'Open',
      action_taken: null,
      created_at: new Date().toISOString()
    };

    setDbState(prev => {
      const updatedIncidents = [newIncident, ...prev.agaodip_ai_incidents];

      const auditLog = {
        id: 'aud-' + generateId(),
        user_id: 'user-compliance',
        event_type: 'AI_SAFETY_INCIDENT_REPORTED',
        table_name: 'agaodip_ai_incidents',
        record_id: incidentId,
        action_type: 'INSERT' as const,
        old_values: null,
        new_values: { incident_type: incType, severity: incSeverity, reporter: incReporter },
        ip_address: '127.0.0.1',
        user_agent: 'AI Safety Watchdog Service',
        correlation_id: generateId(),
        created_at: new Date().toISOString()
      };

      return {
        ...prev,
        agaodip_ai_incidents: updatedIncidents,
        audit_logs: [auditLog, ...prev.audit_logs]
      };
    });

    setIncDesc('');
    setShowIncidentForm(false);
  };

  // --- MITIGATE INCIDENT ---
  const handleMitigateIncident = (incidentId: string) => {
    setDbState(prev => {
      const updatedIncidents = prev.agaodip_ai_incidents.map(inc => {
        if (inc.id === incidentId) {
          return {
            ...inc,
            status: 'Mitigated' as const,
            action_taken: 'Injected stricter system-prompt negative guardrails and locked version deployment.'
          };
        }
        return inc;
      });

      return {
        ...prev,
        agaodip_ai_incidents: updatedIncidents
      };
    });
  };

  // Calculate Metrics
  const totalCost = dbState.agaodip_ai_prompts.reduce((sum, p) => sum + p.calculated_cost_usd, 0);
  const totalTokens = dbState.agaodip_ai_prompts.reduce((sum, p) => sum + p.token_usage_prompt + p.token_usage_completion, 0);
  const totalExecutions = dbState.agaodip_ai_executions.length;
  const pendingReviewsCount = dbState.agaodip_ai_decisions.filter(d => d.requires_human_review && d.human_review_status === 'Pending').length;
  const activeIncidentsCount = dbState.agaodip_ai_incidents.filter(i => i.status !== 'Closed' && i.status !== 'Resolved').length;

  return (
    <div className="space-y-6" id="agaodip_main_view">
      
      {/* MODULE HEADER BAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wider mb-1">
            <Cpu className="h-4 w-4" />
            Module 18 Core Console
          </div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">AI Governance, Agent Orchestration & Decision Intelligence</h2>
          <p className="text-xs text-slate-500 max-w-2xl">
            Governs, monitors, and audits every AI-driven action across all business modules. Guarantees complete explainability, row-level data privacy, and robust human override tracking.
          </p>
        </div>

        {/* SUBTAB CONTROLLER BUTTONS */}
        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button 
            onClick={() => setSubTab('dashboard')} 
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${subTab === 'dashboard' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => setSubTab('agents')} 
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${subTab === 'agents' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Agents Registry
          </button>
          <button 
            onClick={() => setSubTab('simulator')} 
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${subTab === 'simulator' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Inference Desk
          </button>
          <button 
            onClick={() => setSubTab('reviews')} 
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${subTab === 'reviews' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Overrides Board {pendingReviewsCount > 0 && <span className="bg-amber-100 text-amber-800 text-[9px] font-bold px-1.5 py-0.5 rounded-full ml-1">{pendingReviewsCount}</span>}
          </button>
          <button 
            onClick={() => setSubTab('models')} 
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${subTab === 'models' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Models
          </button>
          <button 
            onClick={() => setSubTab('incidents')} 
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${subTab === 'incidents' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Safety {activeIncidentsCount > 0 && <span className="bg-red-100 text-red-800 text-[9px] font-bold px-1.5 py-0.5 rounded-full ml-1">{activeIncidentsCount}</span>}
          </button>
          <button 
            onClick={() => setSubTab('schema')} 
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${subTab === 'schema' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
          >
            SQL & Policies
          </button>
        </div>
      </div>

      {/* ======================================= */}
      {/* SUBTAB 1: OVERVIEW DASHBOARD */}
      {/* ======================================= */}
      {subTab === 'dashboard' && (
        <div className="space-y-6" id="agaodip_dashboard">
          {/* Key Metric Blocks Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Registered Agents</span>
                <Cpu className="h-4 w-4 text-indigo-500" />
              </div>
              <div className="text-2xl font-black text-slate-800">{dbState.agaodip_ai_agents.length}</div>
              <div className="text-[10px] text-slate-400 mt-1 font-mono">Departmental coverage: 100%</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Inferences</span>
                <Activity className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-black text-slate-800">{totalExecutions}</div>
              <div className="text-[10px] text-emerald-600 mt-1 font-sans flex items-center gap-1 font-semibold">
                <TrendingUp className="h-3 w-3" />
                98.4% Success Latency
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Pending Overrides</span>
                <Sliders className="h-4 w-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-slate-800">{pendingReviewsCount}</div>
              <div className="text-[10px] text-slate-400 mt-1 font-mono">High-risk policies require check</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">AI API Token Cost</span>
                <DollarSign className="h-4 w-4 text-pink-500" />
              </div>
              <div className="text-2xl font-black text-slate-800">${totalCost.toFixed(5)}</div>
              <div className="text-[10px] text-slate-400 mt-1 font-mono">{totalTokens.toLocaleString()} tokens logged</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Active Safety Alerts</span>
                <ShieldAlert className="h-4 w-4 text-red-500" />
              </div>
              <div className="text-2xl font-black text-slate-800">{activeIncidentsCount}</div>
              <div className="text-[10px] text-red-600 mt-1 font-semibold">Bias / Hallucination level low</div>
            </div>
          </div>

          {/* Core Visual Statistics Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left: Active Executions Logs */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs lg:col-span-2">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-indigo-500" />
                  <h3 className="font-bold text-slate-900 text-sm">Real-time Agent Execution Trace-Logs</h3>
                </div>
                <button onClick={() => setSubTab('simulator')} className="text-xs text-indigo-600 hover:underline flex items-center font-bold">
                  Run New Simulation
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase tracking-wider text-[10px] font-extrabold">
                      <th className="py-2.5 px-3">Execution ID</th>
                      <th className="py-2.5 px-3">AI Agent</th>
                      <th className="py-2.5 px-3">Ecosystem Module</th>
                      <th className="py-2.5 px-3">Trigger Event</th>
                      <th className="py-2.5 px-3">Latency</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600">
                    {dbState.agaodip_ai_executions.map((exec) => {
                      const agent = dbState.agaodip_ai_agents.find(a => a.id === exec.agent_id);
                      return (
                        <tr key={exec.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{exec.id}</td>
                          <td className="py-2.5 px-3 font-sans font-medium">{agent?.agent_name || exec.agent_id}</td>
                          <td className="py-2.5 px-3">
                            <span className="bg-indigo-50 text-indigo-700 font-bold px-1.5 py-0.5 rounded text-[10px]">
                              {exec.related_module}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-400 truncate max-w-[160px]">{exec.trigger_event}</td>
                          <td className="py-2.5 px-3 font-mono text-slate-400">{exec.duration_ms}ms</td>
                          <td className="py-2.5 px-3">
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                              {exec.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right: Risk Classification & Departmental Breakdown */}
            <div className="space-y-6">
              {/* Risk Distribution Card */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <h3 className="font-bold text-slate-900 text-sm mb-4">Risk Classification Breakdown</h3>
                <div className="space-y-3">
                  {['Critical', 'High', 'Medium', 'Low'].map((risk) => {
                    const count = dbState.agaodip_ai_agents.filter(a => a.risk_classification === risk).length;
                    const pct = (count / dbState.agaodip_ai_agents.length) * 100;
                    
                    let barColor = "bg-slate-400";
                    let textColor = "text-slate-600";
                    if (risk === 'Critical') { barColor = "bg-red-600"; textColor = "text-red-600 font-bold"; }
                    if (risk === 'High') { barColor = "bg-amber-500"; textColor = "text-amber-600 font-bold"; }
                    if (risk === 'Medium') { barColor = "bg-indigo-400"; textColor = "text-indigo-600"; }
                    
                    return (
                      <div key={risk} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className={`${textColor} uppercase font-extrabold tracking-wider text-[10px]`}>{risk} Risk</span>
                          <span className="font-bold text-slate-700">{count} Agents ({pct.toFixed(0)}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className={`h-full ${barColor}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="bg-indigo-50/50 border border-indigo-100 rounded-lg p-3 mt-4 text-[11px] text-indigo-800">
                  <span className="font-bold">Governance Mandate:</span> Critical/High-risk agents enforce strict double-entry prompt auditing and must log human counter-verification before wallet or escrow release occurs.
                </div>
              </div>

              {/* Immutable Audit Trail Snip */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-slate-900 text-sm">Platform Audit Ledger</h3>
                  <span className="font-mono text-[9px] text-indigo-500 uppercase font-bold">IMMUTABLE</span>
                </div>
                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                  {dbState.audit_logs
                    .filter(log => log.event_type.startsWith('AI_'))
                    .map((log) => (
                      <div key={log.id} className="border-l-2 border-indigo-400 pl-3 py-1 text-[11px] text-slate-600">
                        <div className="flex justify-between font-mono text-[9px] text-slate-400">
                          <span>{log.event_type}</span>
                          <span>{new Date(log.created_at).toLocaleTimeString()}</span>
                        </div>
                        <p className="truncate text-slate-800 font-medium">Record {log.record_id} altered in {log.table_name}.</p>
                      </div>
                    ))}
                  {dbState.audit_logs.filter(log => log.event_type.startsWith('AI_')).length === 0 && (
                    <div className="text-center py-4 text-xs text-slate-400">No AI-specific audit logs recorded in active session.</div>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* SUBTAB 2: AI AGENTS DIRECTORY */}
      {/* ======================================= */}
      {subTab === 'agents' && (
        <div className="space-y-6" id="agaodip_agents">
          
          {/* SEARCH & REGISTRATION BAR */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex flex-1 w-full gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Filter agents by name, dept or provider..." 
                  value={agentSearch} 
                  onChange={(e) => setAgentSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-indigo-500 bg-slate-50"
                />
              </div>
              <select 
                value={selectedAgentRisk} 
                onChange={(e) => setSelectedAgentRisk(e.target.value)}
                className="text-xs border border-slate-200 rounded-lg p-1.5 focus:outline-indigo-500 bg-slate-50"
              >
                <option value="All">All Risks</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <button 
              onClick={() => setShowRegisterForm(!showRegisterForm)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-4 rounded-lg flex items-center gap-2 cursor-pointer transition-all shrink-0"
            >
              <Plus className="h-4 w-4" />
              Register AI Agent
            </button>
          </div>

          {/* REGISTER AGENT INLINE FORM */}
          {showRegisterForm && (
            <form onSubmit={handleRegisterAgent} className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">Register New Ecosystem Agent</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Agent Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Escrow Dispute Solver" 
                    required 
                    value={newAgentName} 
                    onChange={(e) => setNewAgentName(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Responsible Owner Department</label>
                  <select 
                    value={newAgentDept} 
                    onChange={(e) => setNewAgentDept(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-indigo-500"
                  >
                    <option value="Operations">Operations</option>
                    <option value="Legal & Escrow">Legal & Escrow</option>
                    <option value="Security & Compliance">Security & Compliance</option>
                    <option value="Logistics & Fleets">Logistics & Fleets</option>
                    <option value="Customer Success">Customer Success</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Risk Classification</label>
                  <select 
                    value={newAgentRisk} 
                    onChange={(e) => setNewAgentRisk(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-indigo-500 font-bold"
                  >
                    <option value="Low">Low Risk</option>
                    <option value="Medium">Medium Risk</option>
                    <option value="High">High Risk</option>
                    <option value="Critical">Critical Risk</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Underlying AI LLM Backbone</label>
                  <select 
                    value={newAgentModel} 
                    onChange={(e) => setNewAgentModel(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-indigo-500"
                  >
                    <option value="gemini-2.5-flash">gemini-2.5-flash (Fast, dynamic, low cost)</option>
                    <option value="gemini-2.5-pro">gemini-2.5-pro (Highly analytical, code parsing)</option>
                    <option value="gpt-4o">gpt-4o (Legacy general purpose)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Purpose & Boundary Guidelines</label>
                  <input 
                    type="text" 
                    placeholder="Detail the operational capabilities of the model..." 
                    required 
                    value={newAgentPurpose} 
                    onChange={(e) => setNewAgentPurpose(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-indigo-500"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowRegisterForm(false)} 
                  className="px-4 py-1.5 text-xs text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="bg-indigo-600 text-white font-bold text-xs py-1.5 px-4 rounded-lg hover:bg-indigo-700 cursor-pointer"
                >
                  Register Agent
                </button>
              </div>
            </form>
          )}

          {/* AGENTS LISTING */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dbState.agaodip_ai_agents
              .filter(a => {
                const matchesSearch = a.agent_name.toLowerCase().includes(agentSearch.toLowerCase()) || 
                                      a.owner_department.toLowerCase().includes(agentSearch.toLowerCase());
                const matchesRisk = selectedAgentRisk === 'All' || a.risk_classification === selectedAgentRisk;
                return matchesSearch && matchesRisk;
              })
              .map((agent) => {
                // Find versions & capabilities
                const versions = dbState.agaodip_ai_agent_versions.filter(v => v.agent_id === agent.id);
                const capabilities = dbState.agaodip_ai_agent_capabilities.filter(c => c.agent_id === agent.id);

                let riskBadge = "bg-slate-100 text-slate-800";
                if (agent.risk_classification === 'Critical') riskBadge = "bg-red-100 text-red-800 border border-red-200";
                if (agent.risk_classification === 'High') riskBadge = "bg-amber-100 text-amber-800 border border-amber-200";
                if (agent.risk_classification === 'Medium') riskBadge = "bg-indigo-100 text-indigo-800";

                return (
                  <div key={agent.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] uppercase font-mono font-bold text-slate-400">{agent.owner_department}</span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${riskBadge}`}>
                          {agent.risk_classification} Risk
                        </span>
                      </div>

                      <h3 className="font-extrabold text-slate-900 text-base mt-2">{agent.agent_name}</h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{agent.purpose}</p>

                      {/* Technical specifications */}
                      <div className="bg-slate-50 rounded-lg p-3 mt-4 space-y-1.5 font-sans">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-400">Backbone LLM:</span>
                          <span className="font-mono font-bold text-slate-700">{agent.model_name}</span>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-400">Release Version:</span>
                          <span className="font-mono text-slate-700">{agent.version_code}</span>
                        </div>
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-400">Active status:</span>
                          <span className="text-emerald-600 font-bold flex items-center gap-1">
                            <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full" />
                            {agent.status}
                          </span>
                        </div>
                      </div>

                      {/* Capabilities mapping */}
                      {capabilities.length > 0 && (
                        <div className="mt-4 space-y-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Agent Capabilities:</span>
                          <div className="flex flex-wrap gap-1">
                            {capabilities.map(cap => (
                              <span key={cap.id} className="bg-indigo-50 text-indigo-700 text-[10px] font-semibold px-2 py-0.5 rounded">
                                {cap.capability_name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
                      <button 
                        onClick={() => {
                          setSimAgentId(agent.id);
                          // select appropriate scenario based on agent purpose keywords
                          if (agent.id.includes('escrow')) setSimScenario('escrow_dispute_cargo');
                          else if (agent.id.includes('fraud')) setSimScenario('impossible_velocity_payout');
                          else if (agent.id.includes('route')) setSimScenario('lpms_dispatch_failure');
                          else if (agent.id.includes('customer')) setSimScenario('customer_ticket_escalation');
                          setSubTab('simulator');
                        }}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                      >
                        <Play className="h-3 w-3" />
                        Trigger Live Simulator
                      </button>

                      <span className="text-[10px] font-mono text-slate-300">ID: {agent.id}</span>
                    </div>
                  </div>
                );
              })}
          </div>

        </div>
      )}

      {/* ======================================= */}
      {/* SUBTAB 3: LIVE AGENT EXECUTION SIMULATOR */}
      {/* ======================================= */}
      {subTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="agaodip_simulator">
          
          {/* Left panel: Trigger Parameter Inputs */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-5">
            <div>
              <h3 className="font-bold text-slate-900 text-sm mb-1">Decision Intelligence Simulation</h3>
              <p className="text-xs text-slate-400">Trigger standard multi-step agent actions and verify prompt metrics in real-time.</p>
            </div>

            {/* Step 1: Select AI Agent */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Select Active AI Agent</label>
              <select 
                value={simAgentId} 
                onChange={(e) => setSimAgentId(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-indigo-500 bg-slate-50 font-medium"
              >
                {dbState.agaodip_ai_agents.map(a => (
                  <option key={a.id} value={a.id}>{a.agent_name} ({a.version_code} - {a.risk_classification} risk)</option>
                ))}
              </select>
            </div>

            {/* Step 2: Select Scenario Template */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Select Scenario Template Context</label>
              <div className="space-y-1.5">
                {Object.entries(scenarios).map(([key, details]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setSimScenario(key);
                      setCustomUserPrompt('');
                    }}
                    className={`w-full text-left text-xs p-2.5 rounded-lg border transition-all flex items-center justify-between cursor-pointer ${
                      simScenario === key 
                        ? 'bg-indigo-50/50 border-indigo-200 text-indigo-900 font-semibold' 
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{details.label}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Raw Input Prompt View/Edit */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-bold text-slate-700">Inbound Prompt / Event Context Payload</label>
                <button 
                  onClick={() => setCustomUserPrompt(scenarios[simScenario].prompt)}
                  className="text-[10px] text-indigo-600 font-bold hover:underline"
                >
                  Reset to Template
                </button>
              </div>
              <textarea 
                rows={4}
                value={customUserPrompt || scenarios[simScenario].prompt}
                onChange={(e) => setCustomUserPrompt(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2.5 text-xs font-sans focus:outline-indigo-500 bg-slate-50"
              />
            </div>

            {/* Trigger Button */}
            <button
              onClick={handleTriggerSimulation}
              disabled={isSimulating}
              className={`w-full font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
                isSimulating 
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              {isSimulating ? 'Processing Multi-Step AI Inference...' : 'Trigger Decision Inference'}
            </button>
          </div>

          {/* Right panel: Simulation Pipeline Trace & Output Results */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Simulation pipeline stepper */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <h3 className="font-bold text-slate-900 text-sm mb-4">Pipeline Execution Trace</h3>
              
              <div className="space-y-4">
                {simSteps.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="mt-1">
                      {step.status === 'success' ? (
                        <div className="h-5 w-5 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center font-bold text-xs">
                          <Check className="h-3 w-3" />
                        </div>
                      ) : step.status === 'failed' ? (
                        <div className="h-5 w-5 bg-red-100 text-red-800 rounded-full flex items-center justify-center font-bold text-xs">
                          <X className="h-3 w-3" />
                        </div>
                      ) : (
                        <div className="h-5 w-5 bg-indigo-50 rounded-full flex items-center justify-center">
                          <div className="h-2 w-2 bg-indigo-600 rounded-full animate-ping" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 text-xs">
                      <div className="flex justify-between font-semibold">
                        <span className={step.status === 'success' ? 'text-slate-800' : 'text-slate-400'}>{step.name}</span>
                        <span className="font-mono text-slate-400">{step.time}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {idx === 0 && "Parsing parameters against system version ID constraints..."}
                        {idx === 1 && "Verifying RLS context and validating digital hashes parameters."}
                        {idx === 2 && "Generative completion dispatched to underlying backbone cluster."}
                        {idx === 3 && "Persisting structured output logs to immutable auditable database."}
                      </p>
                    </div>
                  </div>
                ))}

                {simSteps.length === 0 && (
                  <div className="text-center py-6 text-xs text-slate-400 flex flex-col items-center justify-center gap-2">
                    <Info className="h-8 w-8 text-slate-300" />
                    Awaiting trigger. Click 'Trigger Decision Inference' to launch simulated process.
                  </div>
                )}
              </div>
            </div>

            {/* Simulation results output card */}
            {simulationResult && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4 animate-fade-in">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Success Outcome
                    </div>
                    <span className="font-mono text-xs text-slate-400">Execution Reference: {simulationResult.execution.id}</span>
                  </div>
                  {simulationResult.decision.requires_human_review && (
                    <span className="bg-red-50 text-red-800 border border-red-200 text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                      🚨 Requires Human Review
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Confidence block */}
                  <div className="bg-slate-50 rounded-lg p-3 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Alignment Score</span>
                    <div className="text-3xl font-black text-indigo-600">{simulationResult.decision.confidence_score}%</div>
                    <span className="text-[9px] text-slate-400 font-mono mt-0.5 block">Confidence Threshold Met</span>
                  </div>
                  {/* Cost block */}
                  <div className="bg-slate-50 rounded-lg p-3 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Inference Token Cost</span>
                    <div className="text-xl font-bold text-slate-800">${simulationResult.prompt.calculated_cost_usd.toFixed(5)}</div>
                    <span className="text-[9px] text-slate-400 font-mono mt-0.5 block">550 total tokens</span>
                  </div>
                  {/* Rules matched */}
                  <div className="bg-slate-50 rounded-lg p-3 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Ecosystem Guardrail</span>
                    <div className="text-xs font-mono text-slate-700 truncate mt-1.5 font-bold">
                      {simulationResult.decision.business_rule_references.split(',')[0]}
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono mt-1 block">Full policy aligned</span>
                  </div>
                </div>

                {/* Structured recommendation text */}
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Agent Recommendation Outcome</span>
                  <div className="bg-indigo-50/50 border border-indigo-100 rounded-lg p-3.5 text-xs text-indigo-900 font-bold leading-relaxed">
                    {simulationResult.decision.decision_outcome}
                  </div>
                </div>

                {/* Plain reasoning summary */}
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Decision Explainability Analysis (Auditable)</span>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                    {simulationResult.decision.reasoning_summary}
                  </p>
                </div>

                {/* Workflow warning notice */}
                {simulationResult.decision.requires_human_review && (
                  <div className="bg-amber-50/80 border border-amber-100 rounded-lg p-3 text-xs text-amber-800 flex items-start gap-2.5">
                    <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-bold">Compliance Override Queue Activated:</span> Since this recommendation is categorized as High/Critical Risk, the ecosystem has frozen active release nodes. You must approve or override this decision in the <button onClick={() => setSubTab('reviews')} className="underline font-bold text-amber-900 hover:text-amber-950">Human Overrides Board</button> before funds execute.
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* SUBTAB 4: HUMAN REVIEW & OVERRIDES BOARD */}
      {/* ======================================= */}
      {subTab === 'reviews' && (
        <div className="space-y-6" id="agaodip_reviews">
          
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <h3 className="font-bold text-slate-900 text-sm mb-1">Human-In-The-Loop (HITL) Queue</h3>
            <p className="text-xs text-slate-400">Review high-risk decisions, evaluate reasoning logs, and submit overrides. Every single manual alteration is appended to the immutable system audit trail.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left: Pending / Historical reviews list */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs lg:col-span-2 space-y-4">
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider block">Decision Reviews Feed</h4>

              <div className="space-y-3">
                {dbState.agaodip_ai_decisions.map((dec) => {
                  const exec = dbState.agaodip_ai_executions.find(e => e.id === dec.execution_id);
                  const agent = dbState.agaodip_ai_agents.find(a => a.id === (exec?.agent_id || ''));

                  // Status Badges
                  let statusBadge = "bg-slate-100 text-slate-500";
                  if (dec.human_review_status === 'Pending') statusBadge = "bg-amber-100 text-amber-800 border border-amber-200 font-bold animate-pulse";
                  if (dec.human_review_status === 'Approved') statusBadge = "bg-emerald-100 text-emerald-800";
                  if (dec.human_review_status === 'Rejected') statusBadge = "bg-red-100 text-red-800";
                  if (dec.human_review_status === 'Modified') statusBadge = "bg-indigo-100 text-indigo-800";

                  return (
                    <div 
                      key={dec.id} 
                      onClick={() => {
                        if (dec.human_review_status === 'Pending') {
                          setSelectedReviewDecisionId(dec.id);
                        }
                      }}
                      className={`p-4 rounded-xl border transition-all text-xs space-y-3 ${
                        dec.human_review_status === 'Pending' ? 'cursor-pointer hover:border-amber-400' : 'opacity-80'
                      } ${
                        selectedReviewDecisionId === dec.id ? 'border-amber-400 bg-amber-50/10' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-slate-400 font-bold">Decision {dec.id}</span>
                          <span className="text-slate-300">|</span>
                          <span className="text-slate-500 font-semibold">{agent?.agent_name}</span>
                        </div>
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${statusBadge}`}>
                          Review: {dec.human_review_status}
                        </span>
                      </div>

                      <div className="space-y-1 bg-slate-50/50 p-2.5 rounded-lg border border-slate-100">
                        <span className="text-[9px] uppercase font-mono font-bold text-slate-400 block">Model Recommendation</span>
                        <p className="text-slate-800 font-bold">{dec.decision_outcome}</p>
                      </div>

                      <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1">
                        <span>Risk Rating: <strong className="text-slate-600">{dec.risk_assessment}</strong></span>
                        <span>Confidence: <strong className="text-slate-600">{dec.confidence_score}%</strong></span>
                        <span>Related Module: <strong className="text-slate-600 uppercase">{exec?.related_module}</strong></span>
                      </div>

                      {/* Display human review results if already reviewed */}
                      {dec.human_review_status !== 'Pending' && dec.human_review_status !== 'N/A' && (
                        <div className="border-t border-slate-100 pt-2.5 space-y-1.5 font-sans">
                          {dbState.agaodip_ai_human_reviews
                            .filter(rev => rev.decision_id === dec.id)
                            .map(rev => (
                              <div key={rev.id} className="text-[11px] text-slate-600 bg-indigo-50/30 p-2.5 rounded border border-indigo-100">
                                <div className="flex justify-between text-[9px] font-bold text-indigo-700 uppercase tracking-wider mb-1">
                                  <span>Human Decision: {rev.review_action}</span>
                                  <span>Reviewed At: {new Date(rev.reviewed_at).toLocaleDateString()}</span>
                                </div>
                                <p className="italic text-slate-700">"Override Rationale: {rev.override_reason}"</p>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Submit manual override form */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs h-fit space-y-4">
              <h4 className="font-bold text-slate-900 text-sm">Action Decision Override</h4>
              
              {selectedReviewDecisionId ? (
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div className="p-3 bg-indigo-50 text-indigo-800 rounded-lg text-xs font-semibold leading-relaxed">
                    You are overriding decision ID <strong className="font-mono">{selectedReviewDecisionId}</strong>. Be conscious that this audit is immutable.
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs text-slate-600 font-bold">Select Human Decision</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Approve', 'Reject', 'Modify'].map((act) => (
                        <button
                          key={act}
                          type="button"
                          onClick={() => setReviewAction(act as any)}
                          className={`py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                            reviewAction === act 
                              ? 'bg-indigo-600 border-indigo-600 text-white' 
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {act}
                        </button>
                      ))}
                    </div>
                  </div>

                  {reviewAction === 'Modify' && (
                    <div className="space-y-1.5">
                      <label className="block text-xs text-slate-600 font-bold">Write Modified Outcome / Directive</label>
                      <textarea
                        rows={3}
                        required
                        value={modifiedOutcome}
                        onChange={(e) => setModifiedOutcome(e.target.value)}
                        placeholder="State the final modified payout details, holds, or customer messaging parameters..."
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-indigo-500"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block text-xs text-slate-600 font-bold">Reviewer Rationale & Audit Explanation</label>
                    <textarea
                      rows={4}
                      required
                      value={overrideReason}
                      onChange={(e) => setOverrideReason(e.target.value)}
                      placeholder="Specify the exact rationale, references to external verification, and policy grounds justifying this action..."
                      className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-indigo-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-black text-white font-bold text-xs py-2 rounded-lg cursor-pointer"
                  >
                    Submit Immutable Override Record
                  </button>
                </form>
              ) : (
                <div className="text-center py-8 text-xs text-slate-400 flex flex-col items-center justify-center gap-2">
                  <Sliders className="h-8 w-8 text-slate-300" />
                  Select a pending high-risk decision from the list to evaluate and trigger manual compliance action.
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* ======================================= */}
      {/* SUBTAB 5: SYSTEM LLM MODEL REGISTRY */}
      {/* ======================================= */}
      {subTab === 'models' && (
        <div className="space-y-6 animate-fade-in" id="agaodip_models">
          
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <h3 className="font-bold text-slate-900 text-sm mb-1">Model Lineage & Deployment Registry</h3>
            <p className="text-xs text-slate-400">Lists authorized AI model providers and precise release statuses, guaranteeing historic reproducibility of agent operations.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {dbState.agaodip_ai_models.map((model) => (
              <div key={model.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase font-bold text-indigo-600">{model.provider_name}</span>
                  <span className={`h-2.5 w-2.5 rounded-full ${model.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                </div>

                <h4 className="font-black text-slate-800 text-base">{model.model_name}</h4>
                
                <div className="space-y-1 font-mono text-[10px] text-slate-500">
                  <div className="flex justify-between">
                    <span>Deploy Version:</span>
                    <span className="text-slate-800 font-bold">{model.version_code}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Release Date:</span>
                    <span>{new Date(model.release_date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Retire Target:</span>
                    <span>{model.retirement_date ? new Date(model.retirement_date).toLocaleDateString() : 'Active Rollout'}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-[10px]">
                  <span className="text-slate-400">Provider Cluster Secure</span>
                  <span className="font-bold text-emerald-600">Active Pipeline</span>
                </div>
              </div>
            ))}
          </div>

          {/* Performance stats graph mock or grid */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <h3 className="font-bold text-slate-900 text-sm mb-4">Historical Performance Benchmarks</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-100">
                    <th className="p-2.5">Agent Name</th>
                    <th className="p-2.5">Accuracy Rate</th>
                    <th className="p-2.5">Precision</th>
                    <th className="p-2.5">Recall</th>
                    <th className="p-2.5">Hallucination Delta</th>
                    <th className="p-2.5">Average Latency</th>
                    <th className="p-2.5">Human Intervention</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600 font-mono text-[11px]">
                  {dbState.agaodip_ai_performance_metrics.map((perf) => {
                    const agent = dbState.agaodip_ai_agents.find(a => a.id === perf.agent_id);
                    return (
                      <tr key={perf.id} className="hover:bg-slate-50/50">
                        <td className="p-2.5 text-slate-800 font-sans font-semibold">{agent?.agent_name || perf.agent_id}</td>
                        <td className="p-2.5 text-emerald-600 font-bold">{perf.accuracy_rate}%</td>
                        <td className="p-2.5">{perf.precision_rate}%</td>
                        <td className="p-2.5">{perf.recall_rate}%</td>
                        <td className="p-2.5 text-red-500 font-bold">{perf.hallucination_rate}%</td>
                        <td className="p-2.5">{perf.average_latency_ms}ms</td>
                        <td className="p-2.5">{perf.human_override_rate}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ======================================= */}
      {/* SUBTAB 6: SAFETY & INCIDENTS DESK */}
      {/* ======================================= */}
      {subTab === 'incidents' && (
        <div className="space-y-6" id="agaodip_incidents">
          
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">AI Safety & Bias Incident Watchdog</h3>
              <p className="text-xs text-slate-400">Track model failures, hallucinations, policy violations, and manage swift corrective mitigation rollouts.</p>
            </div>

            <button
              onClick={() => setShowIncidentForm(!showIncidentForm)}
              className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2 px-4 rounded-lg flex items-center gap-2 cursor-pointer transition-all"
            >
              <AlertTriangle className="h-4 w-4" />
              Lodge Incident / Bias Report
            </button>
          </div>

          {showIncidentForm && (
            <form onSubmit={handleLodgeIncident} className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
              <h4 className="font-bold text-slate-900 text-sm text-red-600 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Lodge Incident Log Form
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Impacted AI Agent</label>
                  <select 
                    value={incAgentId} 
                    onChange={(e) => setIncAgentId(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-indigo-500"
                  >
                    {dbState.agaodip_ai_agents.map(a => (
                      <option key={a.id} value={a.id}>{a.agent_name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Incident Classification</label>
                  <select 
                    value={incType} 
                    onChange={(e) => setIncType(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-indigo-500 font-bold"
                  >
                    <option value="Hallucination">Hallucination (Ungrounded text output)</option>
                    <option value="Policy_Violation">Policy Violation (Guardrail bypass)</option>
                    <option value="Security_Event">Security Event (PII leak risk)</option>
                    <option value="Incorrect_Decision">Incorrect Decision (Defect output)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Severity Level</label>
                  <select 
                    value={incSeverity} 
                    onChange={(e) => setIncSeverity(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-indigo-500 font-bold text-red-600"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical (Immediate pipeline block)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 mb-1">Detailed Description & Evidence Log</label>
                <textarea
                  rows={4}
                  required
                  value={incDesc}
                  onChange={(e) => setIncDesc(e.target.value)}
                  placeholder="Detail the defect behavior, trigger prompt if known, and the customer or ecosystem impacts..."
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowIncidentForm(false)} 
                  className="px-4 py-1.5 text-xs text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="bg-red-600 text-white font-bold text-xs py-1.5 px-4 rounded-lg hover:bg-red-700 cursor-pointer"
                >
                  Lodge Incident
                </button>
              </div>
            </form>
          )}

          {/* INCIDENTS FEED GRID */}
          <div className="space-y-4">
            {dbState.agaodip_ai_incidents.map((inc) => {
              const agent = dbState.agaodip_ai_agents.find(a => a.id === inc.agent_id);
              
              let severityBadge = "bg-slate-100 text-slate-800";
              if (inc.severity_level === 'Critical') severityBadge = "bg-red-100 text-red-800 border border-red-200 font-black";
              if (inc.severity_level === 'High') severityBadge = "bg-amber-100 text-amber-800 border border-amber-200";

              return (
                <div key={inc.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400 font-bold">ID: {inc.id}</span>
                      <span className="text-slate-300">|</span>
                      <span className="font-bold text-slate-800">{inc.incident_type}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${severityBadge}`}>
                        {inc.severity_level} Severity
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        inc.status === 'Open' ? 'bg-red-100 text-red-800 animate-pulse' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {inc.status}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Impacted Agent</span>
                    <p className="text-slate-900 font-extrabold text-sm">{agent?.agent_name || inc.agent_id}</p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Description</span>
                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                      {inc.description}
                    </p>
                  </div>

                  {inc.action_taken ? (
                    <div className="space-y-1 bg-emerald-50/50 border border-emerald-100 p-3 rounded-lg">
                      <span className="text-[10px] text-emerald-800 font-bold uppercase tracking-wider block">Mitigation Resolution Action</span>
                      <p className="text-xs text-emerald-900">{inc.action_taken}</p>
                    </div>
                  ) : (
                    <div className="pt-2 flex justify-end">
                      <button 
                        onClick={() => handleMitigateIncident(inc.id)}
                        className="bg-slate-900 hover:bg-black text-white font-bold text-xs py-1.5 px-4 rounded-lg flex items-center gap-1.5 cursor-pointer"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Execute Prompt-Fix Mitigation
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* ======================================= */}
      {/* SUBTAB 7: POSTGRESQL SCHEMA & POLICIES */}
      {/* ======================================= */}
      {subTab === 'schema' && (
        <div className="space-y-6" id="agaodip_schema">
          
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <h3 className="font-bold text-slate-900 text-sm mb-1">PostgreSQL & Supabase Migration Blueprint</h3>
            <p className="text-xs text-slate-400">Complete, production-grade schema blueprint covering Module 18 requirements. Includes RLS policies and stored procedure triggers.</p>
          </div>

          <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 text-slate-100 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileCode className="h-5 w-5 text-indigo-400" />
                <span className="font-mono text-xs font-bold text-indigo-400">agaodip_supabase_migration.sql</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Target: Postgres 15+ / Supabase</span>
            </div>

            <pre className="text-xs font-mono overflow-x-auto max-h-[500px] text-indigo-200 p-2 leading-relaxed bg-slate-950/45 rounded-lg border border-slate-800">
{`-- ==========================================
-- MODULE 18: AI GOVERNANCE, AGENT ORCHESTRATION & DECISION INTELLIGENCE (AGAODIP)
-- ==========================================

-- 18.1 AI MODELS REGISTRY
CREATE TABLE IF NOT EXISTS agaodip_ai_models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_name VARCHAR(100) NOT NULL,
  model_name VARCHAR(100) NOT NULL UNIQUE,
  version_code VARCHAR(50) NOT NULL,
  release_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  retirement_date TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 18.2 AI AGENTS DEFINITIONS
CREATE TABLE IF NOT EXISTS agaodip_ai_agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_name VARCHAR(255) NOT NULL UNIQUE,
  version_code VARCHAR(50) NOT NULL DEFAULT 'v1.0.0',
  provider VARCHAR(100) NOT NULL,
  model_name VARCHAR(100) NOT NULL REFERENCES agaodip_ai_models(model_name),
  owner_department VARCHAR(255) NOT NULL,
  purpose TEXT NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Maintenance', 'Deprecated')),
  risk_classification VARCHAR(50) NOT NULL DEFAULT 'Low' CHECK (risk_classification IN ('Low', 'Medium', 'High', 'Critical')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18.3 AGENT CAPABILITIES
CREATE TABLE IF NOT EXISTS agaodip_ai_agent_capabilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES agaodip_ai_agents(id) ON DELETE CASCADE,
  capability_name VARCHAR(128) NOT NULL,
  description TEXT,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE(agent_id, capability_name)
);

-- 18.4 EXECUTION THREADS LOG
CREATE TABLE IF NOT EXISTS agaodip_ai_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES agaodip_ai_agents(id),
  user_id UUID REFERENCES users(id),
  session_id VARCHAR(100),
  related_module VARCHAR(100) NOT NULL,
  trigger_event VARCHAR(255) NOT NULL,
  start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  end_time TIMESTAMPTZ,
  duration_ms INT,
  status VARCHAR(50) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Success', 'Failed', 'Suspended'))
);

-- 18.5 DECISION INTELLIGENCE RECOMMENDATIONS
CREATE TABLE IF NOT EXISTS agaodip_ai_decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  execution_id UUID NOT NULL UNIQUE REFERENCES agaodip_ai_executions(id) ON DELETE CASCADE,
  decision_outcome TEXT NOT NULL,
  reasoning_summary TEXT NOT NULL,
  confidence_score NUMERIC(5,2) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 100),
  alternative_recommendations JSONB,
  final_recommendation TEXT NOT NULL,
  business_rule_references TEXT,
  risk_assessment VARCHAR(50) NOT NULL,
  requires_human_review BOOLEAN NOT NULL DEFAULT FALSE,
  human_review_status VARCHAR(50) NOT NULL DEFAULT 'N/A' CHECK (human_review_status IN ('Pending', 'Approved', 'Rejected', 'Modified', 'N/A'))
);

-- 18.6 PROMPTS AUDITING
CREATE TABLE IF NOT EXISTS agaodip_ai_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  execution_id UUID NOT NULL REFERENCES agaodip_ai_executions(id) ON DELETE CASCADE,
  system_prompt_version_id VARCHAR(100) NOT NULL,
  system_prompt_template TEXT NOT NULL,
  user_prompt_content TEXT NOT NULL,
  response_content TEXT NOT NULL,
  token_usage_prompt INT NOT NULL DEFAULT 0,
  token_usage_completion INT NOT NULL DEFAULT 0,
  calculated_cost_usd NUMERIC(10,6) NOT NULL DEFAULT 0.000000,
  latency_ms INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18.7 HUMAN IN THE LOOP OVERRIDES
CREATE TABLE IF NOT EXISTS agaodip_ai_human_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  decision_id UUID NOT NULL UNIQUE REFERENCES agaodip_ai_decisions(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES users(id),
  review_action VARCHAR(50) NOT NULL CHECK (review_action IN ('Approve', 'Reject', 'Modify', 'Escalate')),
  override_reason TEXT NOT NULL,
  modified_outcome TEXT,
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18.8 SAFETY INCIDENTS LOG
CREATE TABLE IF NOT EXISTS agaodip_ai_incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES agaodip_ai_agents(id),
  execution_id UUID REFERENCES agaodip_ai_executions(id),
  incident_type VARCHAR(100) NOT NULL CHECK (incident_type IN ('Hallucination', 'Policy_Violation', 'Security_Event', 'Incorrect_Decision', 'Data_Leak', 'API_Failure')),
  severity_level VARCHAR(50) NOT NULL CHECK (severity_level IN ('Low', 'Medium', 'High', 'Critical')),
  description TEXT NOT NULL,
  reported_by VARCHAR(255) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Investigating', 'Mitigated', 'Resolved', 'Closed')),
  action_taken TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18.9 SUPABASE ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE agaodip_ai_agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE agaodip_ai_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE agaodip_ai_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE agaodip_ai_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE agaodip_ai_human_reviews ENABLE ROW LEVEL SECURITY;

-- Compliance Officers can read all decisions, executions, and audits
CREATE POLICY compliance_officer_full_read ON agaodip_ai_decisions
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      JOIN roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() AND r.code IN ('SYS_ADMIN', 'COMPLIANCE_OFFICER', 'SECURITY_ADMIN')
    )
  );

-- Standard Users can read only AI decisions associated with their own user ID
CREATE POLICY user_read_own_ai ON agaodip_ai_executions
  FOR SELECT
  USING (user_id = auth.uid());`}
            </pre>
          </div>
        </div>
      )}

    </div>
  );
}
