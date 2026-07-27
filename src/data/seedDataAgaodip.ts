import {
  DbState,
  AgaodipAiAgent,
  AgaodipAiAgentVersion,
  AgaodipAiAgentCapability,
  AgaodipAiExecution,
  AgaodipAiExecutionStep,
  AgaodipAiDecision,
  AgaodipAiPrompt,
  AgaodipAiHumanReview,
  AgaodipAiModel,
  AgaodipAiPerformanceMetric,
  AgaodipAiIncident,
  AgaodipAiFeedback
} from '../types';

export function enrichDbStateWithAgaodip(state: DbState): DbState {
  // 1. AI Models
  const agaodip_ai_models: AgaodipAiModel[] = [
    {
      id: 'model-gemini-2.5-flash',
      provider_name: 'Google GenAI',
      model_name: 'gemini-2.5-flash',
      version_code: 'v2.5.0',
      release_date: '2025-12-10T00:00:00Z',
      retirement_date: null,
      is_active: true
    },
    {
      id: 'model-gemini-2.5-pro',
      provider_name: 'Google GenAI',
      model_name: 'gemini-2.5-pro',
      version_code: 'v2.5.1',
      release_date: '2026-01-15T00:00:00Z',
      retirement_date: null,
      is_active: true
    },
    {
      id: 'model-openai-gpt-4o',
      provider_name: 'OpenAI',
      model_name: 'gpt-4o',
      version_code: '2024-11-20',
      release_date: '2024-11-20T00:00:00Z',
      retirement_date: '2026-12-31T00:00:00Z',
      is_active: true
    },
    {
      id: 'model-claude-3.5-sonnet',
      provider_name: 'Anthropic',
      model_name: 'claude-3-5-sonnet-v2',
      version_code: 'v2.0',
      release_date: '2024-10-22T00:00:00Z',
      retirement_date: null,
      is_active: true
    }
  ];

  // 2. AI Agents
  const agaodip_ai_agents: AgaodipAiAgent[] = [
    {
      id: 'agent-customer-service',
      agent_name: 'Customer Service Agent',
      version_code: 'v1.4.2',
      provider: 'Google GenAI',
      model_name: 'gemini-2.5-flash',
      owner_department: 'Customer Success & Support',
      purpose: 'Automate high-velocity user inquiry response, dispute routing, and delivery status updates.',
      status: 'Active',
      risk_classification: 'Low',
      created_at: '2026-02-10T08:00:00Z'
    },
    {
      id: 'agent-escrow-decision',
      agent_name: 'Escrow Decision Agent',
      version_code: 'v3.1.0',
      provider: 'Google GenAI',
      model_name: 'gemini-2.5-pro',
      owner_department: 'Legal, Escrow & Compliance',
      purpose: 'Evaluate multi-party evidence to recommend escrow release, partial refund, or formal arbitration.',
      status: 'Active',
      risk_classification: 'High',
      created_at: '2026-01-05T09:00:00Z'
    },
    {
      id: 'agent-fraud-detection',
      agent_name: 'Fraud Detection Agent',
      version_code: 'v2.0.4',
      provider: 'Google GenAI',
      model_name: 'gemini-2.5-pro',
      owner_department: 'Security & Anti-Fraud Team',
      purpose: 'Real-time analysis of transaction velocity, device fingerprints, and geolocation anomalies.',
      status: 'Active',
      risk_classification: 'Critical',
      created_at: '2026-03-01T12:00:00Z'
    },
    {
      id: 'agent-route-optimisation',
      agent_name: 'Route Optimisation Agent',
      version_code: 'v1.8.0',
      provider: 'Google GenAI',
      model_name: 'gemini-2.5-flash',
      owner_department: 'Logistics Operations',
      purpose: 'Generate dynamic route waypoints based on traffic density, rider status, and weather.',
      status: 'Active',
      risk_classification: 'Low',
      created_at: '2026-02-15T07:00:00Z'
    },
    {
      id: 'agent-pricing',
      agent_name: 'Pricing Agent',
      version_code: 'v2.1.2',
      provider: 'Google GenAI',
      model_name: 'gemini-2.5-flash',
      owner_department: 'Revenue & Growth',
      purpose: 'Determine dynamic delivery coefficients, merchant commissions, and seasonal buyer promotions.',
      status: 'Active',
      risk_classification: 'Medium',
      created_at: '2026-02-28T10:00:00Z'
    },
    {
      id: 'agent-supervisor',
      agent_name: 'AI Supervisor Agent',
      version_code: 'v1.0.1',
      provider: 'Google GenAI',
      model_name: 'gemini-2.5-pro',
      owner_department: 'AI Governance Board',
      purpose: 'Audit cross-agent workflows, detect alignment drift, flag potential hallucinations, and verify policy compliance.',
      status: 'Active',
      risk_classification: 'High',
      created_at: '2026-04-01T00:00:00Z'
    }
  ];

  // 3. AI Agent Versions
  const agaodip_ai_agent_versions: AgaodipAiAgentVersion[] = [
    {
      id: 'ver-cs-1',
      agent_id: 'agent-customer-service',
      version_code: 'v1.4.2',
      release_notes: 'Optimized response guidelines for regional logistics partners. Upgraded prompt rules.',
      deployed_by: 'user-admin',
      deployed_at: '2026-06-15T14:30:00Z',
      is_active: true
    },
    {
      id: 'ver-es-1',
      agent_id: 'agent-escrow-decision',
      version_code: 'v3.1.0',
      release_notes: 'Introduced strict inspection report parsing rules. Added support for SHA-256 evidence validation checks.',
      deployed_by: 'user-admin',
      deployed_at: '2026-07-01T10:00:00Z',
      is_active: true
    },
    {
      id: 'ver-fr-1',
      agent_id: 'agent-fraud-detection',
      version_code: 'v2.0.4',
      release_notes: 'Enhanced fingerprint weightings and velocity alert tolerances to prevent false positive transaction blocks.',
      deployed_by: 'user-admin',
      deployed_at: '2026-07-05T09:00:00Z',
      is_active: true
    }
  ];

  // 4. AI Agent Capabilities
  const agaodip_ai_agent_capabilities: AgaodipAiAgentCapability[] = [
    {
      id: 'cap-cs-1',
      agent_id: 'agent-customer-service',
      capability_name: 'Logistics Ingestion',
      description: 'Ingest courier updates and parse location logs to formulate client notification texts.',
      is_enabled: true
    },
    {
      id: 'cap-cs-2',
      agent_id: 'agent-customer-service',
      capability_name: 'Sentiment Analysis',
      description: 'Detect ticket anger severity levels and trigger manual intervention overrides instantly.',
      is_enabled: true
    },
    {
      id: 'cap-es-1',
      agent_id: 'agent-escrow-decision',
      capability_name: 'Evidence Verification',
      description: 'Evaluate physical damage photo hashes alongside inspector scoring matrices to identify liability.',
      is_enabled: true
    },
    {
      id: 'cap-fr-1',
      agent_id: 'agent-fraud-detection',
      capability_name: 'MFA Trigger Decision',
      description: 'Instruct the core session layer to prompt users for MFA on suspicious high-value payouts.',
      is_enabled: true
    }
  ];

  // 5. AI Executions
  const agaodip_ai_executions: AgaodipAiExecution[] = [
    {
      id: 'exec-101',
      agent_id: 'agent-escrow-decision',
      user_id: 'user-compliance',
      session_id: 'sess-abc123xyz',
      related_module: 'Escrow',
      trigger_event: 'escrow_dispute_review_requested',
      start_time: '2026-07-15T10:15:00Z',
      end_time: '2026-07-15T10:15:02Z',
      duration_ms: 1850,
      status: 'Success'
    },
    {
      id: 'exec-102',
      agent_id: 'agent-fraud-detection',
      user_id: 'user-buyer-404',
      session_id: 'sess-def456uvw',
      related_module: 'Wallets',
      trigger_event: 'high_value_wallet_payout',
      start_time: '2026-07-15T11:00:00Z',
      end_time: '2026-07-15T11:00:01Z',
      duration_ms: 920,
      status: 'Success'
    },
    {
      id: 'exec-103',
      agent_id: 'agent-customer-service',
      user_id: 'user-merchant-202',
      session_id: 'sess-ghi789rst',
      related_module: 'Complaints',
      trigger_event: 'client_complaint_intake',
      start_time: '2026-07-15T11:30:00Z',
      end_time: '2026-07-15T11:30:03Z',
      duration_ms: 2400,
      status: 'Success'
    },
    {
      id: 'exec-104',
      agent_id: 'agent-escrow-decision',
      user_id: 'user-buyer-404',
      session_id: 'sess-jkl012opq',
      related_module: 'Escrow',
      trigger_event: 'escrow_appeal_override',
      start_time: '2026-07-15T12:00:00Z',
      end_time: '2026-07-15T12:00:02Z',
      duration_ms: 2100,
      status: 'Success'
    },
    {
      id: 'exec-105',
      agent_id: 'agent-supervisor',
      user_id: 'system-root',
      session_id: null,
      related_module: 'Audit Logs',
      trigger_event: 'scheduled_alignment_drift_check',
      start_time: '2026-07-15T12:30:00Z',
      end_time: '2026-07-15T12:30:04Z',
      duration_ms: 3800,
      status: 'Success'
    }
  ];

  // 6. AI Execution Steps
  const agaodip_ai_execution_steps: AgaodipAiExecutionStep[] = [
    {
      id: 'step-101-1',
      execution_id: 'exec-101',
      step_name: 'Load Case Data & Evidence Hashing',
      status: 'Success',
      input_context: '{"dispute_id": "disp-701", "case_number": "CASE-20260715-08"}',
      output_context: '{"evidence_count": 3, "verified_hashes": ["sha256-dfa7a8f8e8", "sha256-91e812fa91"]}',
      duration_ms: 450,
      created_at: '2026-07-15T10:15:00.100Z'
    },
    {
      id: 'step-101-2',
      execution_id: 'exec-101',
      step_name: 'Invoke Decision Intelligence Inference',
      status: 'Success',
      input_context: '{"system_prompt_version": "sys-prompt-escrow-v3", "user_prompt": "Evaluate liability of damages for order-105"}',
      output_context: '{"payout_action": "90% Refund", "liability_assessment": "Merchant packaged improperly"}',
      duration_ms: 1200,
      created_at: '2026-07-15T10:15:00.550Z'
    },
    {
      id: 'step-101-3',
      execution_id: 'exec-101',
      step_name: 'Compile Decision Explanability Metadata',
      status: 'Success',
      input_context: '{"decision_outcome": "Refund Approved", "rule_reference": "ESCROW_RULE_4"}',
      output_context: '{"explainable_summary": "Refund recommended based on confirmed shipper cargo damage verification."}',
      duration_ms: 200,
      created_at: '2026-07-15T10:15:01.750Z'
    },
    {
      id: 'step-102-1',
      execution_id: 'exec-102',
      step_name: 'Evaluate Transaction Geolocation Velocity',
      status: 'Success',
      input_context: '{"last_payout_location": "Nairobi, KE", "current_location": "Mombasa, KE", "minutes_elapsed": 5}',
      output_context: '{"is_impossible_travel_velocity": true, "risk_multiplier": 4.5}',
      duration_ms: 310,
      created_at: '2026-07-15T11:00:00.100Z'
    },
    {
      id: 'step-102-2',
      execution_id: 'exec-102',
      step_name: 'Generate Security Risk Category Alert',
      status: 'Success',
      input_context: '{"risk_multiplier": 4.5, "account_age_days": 12}',
      output_context: '{"recommended_action": "Freeze Wallet & Force MFA Verification", "fraud_confidence": 92}',
      duration_ms: 610,
      created_at: '2026-07-15T11:00:00.410Z'
    }
  ];

  // 7. AI Decisions
  const agaodip_ai_decisions: AgaodipAiDecision[] = [
    {
      id: 'dec-101',
      execution_id: 'exec-101',
      decision_outcome: 'Approve 90% Refund to Buyer; Charge 10% processing administrative penalty to Merchant.',
      reasoning_summary: 'Photographic evidence with digital hash lock proves cargo was loaded with pre-existing ruptures. Merchant packaging did not meet section 4 safe-shipping threshold. Courier followed transit protocols perfectly.',
      confidence_score: 94,
      alternative_recommendations: '{"alt_1": "100% refund without penalty", "alt_2": "Force escrow hold extension"}',
      final_recommendation: 'Release KES 12,500 back to Buyer wallet buffers. Impose corrective warning flag on merchant.',
      business_rule_references: 'ESCROW_RULE_PACKAGING_v2, LOGISTICS_TRANSIT_SLA_4',
      risk_assessment: 'Medium',
      requires_human_review: true,
      human_review_status: 'Pending'
    },
    {
      id: 'dec-102',
      execution_id: 'exec-102',
      decision_outcome: 'Suspend wallet transaction and lock account pending Multi-Factor authentication trigger.',
      reasoning_summary: 'Device fingerprint indicates impossible travel velocity. Session moved 500km in under 5 minutes without prior registered backup browser headers.',
      confidence_score: 98,
      alternative_recommendations: '{"alt_1": "Allow transaction but dispatch urgent high-priority SMS advisory"}',
      final_recommendation: 'Dispatch immediate SMS authentication payload and suspend all transactional processing keys.',
      business_rule_references: 'SECURITY_VELOCITY_CHECK_302',
      risk_assessment: 'Critical',
      requires_human_review: false,
      human_review_status: 'N/A'
    },
    {
      id: 'dec-103',
      execution_id: 'exec-103',
      decision_outcome: 'Route complaint to Logistics Partner Management System (LPMS) for active driver review.',
      reasoning_summary: 'Buyer sentiment score of -0.92 indicates high anger. Text includes terms matching rider speeding and verbal misconduct.',
      confidence_score: 87,
      alternative_recommendations: '{"alt_1": "Standard automated CRM auto-response sequence"}',
      final_recommendation: 'Bypass conversational bot. Queue directly into Level 2 human investigation console.',
      business_rule_references: 'COMPLAINT_TRIAGE_ALERT_77',
      risk_assessment: 'Low',
      requires_human_review: false,
      human_review_status: 'N/A'
    },
    {
      id: 'dec-104',
      execution_id: 'exec-104',
      decision_outcome: 'Re-payout KES 4,500 to Merchant on appeal and release collateral.',
      reasoning_summary: 'Manual appeal documents indicate shipper completed drop-off signature verification which was initially missed during automated telemetry review.',
      confidence_score: 81,
      alternative_recommendations: '{"alt_1": "Reject merchant appeal", "alt_2": "Issue half compensation"}',
      final_recommendation: 'Overrule previous automated block. Transfer compensatory credit to merchant balance.',
      business_rule_references: 'ESCROW_APPEAL_OVERRULE_v12',
      risk_assessment: 'High',
      requires_human_review: true,
      human_review_status: 'Approved'
    }
  ];

  // 8. AI Prompts & Responses
  const agaodip_ai_prompts: AgaodipAiPrompt[] = [
    {
      id: 'prm-101',
      execution_id: 'exec-101',
      system_prompt_version_id: 'sys-escrow-v3.1',
      system_prompt_template: 'You are the Safe Buy Escrow Decision Agent. Evaluate the buyer dispute based on transaction timestamps, courier records, and digital photos hashes. Your decisions must output structured JSON outlining reasoning, liability code, and confidence percentage.',
      user_prompt_content: 'Review dispute disp-701. Buyer claims item arrived crushed. Merchant says they used standard envelope. Courier tracking shows "Delivered in transit box". Inspect photos hashes.',
      response_content: '{\n  "liability": "Merchant",\n  "payout": "Refund 90%",\n  "confidence": 94,\n  "reasoning": "Envelope packaging was not rigid. Cargo is crushed because of merchant packing structural failure.",\n  "rule": "ESCROW_RULE_PACKAGING_v2"\n}',
      token_usage_prompt: 450,
      token_usage_completion: 120,
      calculated_cost_usd: 0.00034,
      latency_ms: 1250,
      created_at: '2026-07-15T10:15:00.600Z'
    },
    {
      id: 'prm-102',
      execution_id: 'exec-102',
      system_prompt_version_id: 'sys-security-v2.0',
      system_prompt_template: 'Identify transaction fraud risks based on geolocation changes and login fingerprints.',
      user_prompt_content: 'Evaluate wallet payout of KES 50,000. Last seen IP: 197.136.2.1 (Nairobi), current IP: 196.201.218.4 (Mombasa). Time diff: 5 minutes. No MFA active.',
      response_content: '{\n  "action": "SUSPEND",\n  "risk_score": 98,\n  "reasoning": "Nairobi to Mombasa is 500km. Impossible velocity travel in 5 minutes.",\n  "rule": "SECURITY_VELOCITY_CHECK_302"\n}',
      token_usage_prompt: 320,
      token_usage_completion: 90,
      calculated_cost_usd: 0.00025,
      latency_ms: 610,
      created_at: '2026-07-15T11:00:00.200Z'
    }
  ];

  // 9. AI Human Reviews
  const agaodip_ai_human_reviews: AgaodipAiHumanReview[] = [
    {
      id: 'rev-104',
      decision_id: 'dec-104',
      reviewer_id: 'user-compliance',
      review_action: 'Approve',
      override_reason: 'I have verified the manual drop-off signature with the courier. Overrule is fully compliant with regional customer protection acts.',
      modified_outcome: null,
      reviewed_at: '2026-07-15T12:45:00Z'
    }
  ];

  // 10. AI Performance Metrics
  const agaodip_ai_performance_metrics: AgaodipAiPerformanceMetric[] = [
    {
      id: 'perf-1',
      agent_id: 'agent-escrow-decision',
      metric_date: '2026-07-14',
      accuracy_rate: 96.5,
      precision_rate: 95.8,
      recall_rate: 97.2,
      hallucination_rate: 0.4,
      average_latency_ms: 1920,
      total_cost_usd: 1.45,
      total_executions: 1200,
      human_override_rate: 2.1
    },
    {
      id: 'perf-2',
      agent_id: 'agent-fraud-detection',
      metric_date: '2026-07-14',
      accuracy_rate: 99.1,
      precision_rate: 98.9,
      recall_rate: 99.3,
      hallucination_rate: 0.1,
      average_latency_ms: 880,
      total_cost_usd: 0.62,
      total_executions: 24500,
      human_override_rate: 0.5
    },
    {
      id: 'perf-3',
      agent_id: 'agent-customer-service',
      metric_date: '2026-07-14',
      accuracy_rate: 92.4,
      precision_rate: 91.5,
      recall_rate: 93.1,
      hallucination_rate: 1.8,
      average_latency_ms: 2200,
      total_cost_usd: 2.80,
      total_executions: 8200,
      human_override_rate: 4.6
    }
  ];

  // 11. AI Incidents
  const agaodip_ai_incidents: AgaodipAiIncident[] = [
    {
      id: 'inc-101',
      agent_id: 'agent-customer-service',
      execution_id: 'exec-103',
      incident_type: 'Hallucination',
      severity_level: 'Medium',
      description: 'Agent erroneously suggested customer could redeem loyalty codes on expired merchant outlets during a heavy load window.',
      reported_by: 'user-merchant-202',
      status: 'Resolved',
      action_taken: 'Upgraded system prompt validation patterns and injected strict merchant active check constraint pipelines.',
      created_at: '2026-07-15T11:45:00Z'
    },
    {
      id: 'inc-102',
      agent_id: 'agent-escrow-decision',
      execution_id: null,
      incident_type: 'Policy_Violation',
      severity_level: 'High',
      description: 'Inference test output did not include required explainability token attributes for critical audit regulatory files.',
      reported_by: 'system-root',
      status: 'Investigating',
      action_taken: 'Engaged full supervisor audit check pipeline on current model deployments.',
      created_at: '2026-07-15T13:00:00Z'
    }
  ];

  // 12. AI Feedback
  const agaodip_ai_feedback: AgaodipAiFeedback[] = [
    {
      id: 'fdb-101',
      decision_id: 'dec-101',
      user_id: 'user-buyer-404',
      rating_score: 5,
      comments: 'Extremely quick resolution. Highly explainable payout reasoning, very transparent.',
      is_helpful: true,
      improvement_suggestions: null,
      created_at: '2026-07-15T10:45:00Z'
    },
    {
      id: 'fdb-102',
      decision_id: 'dec-103',
      user_id: 'user-merchant-202',
      rating_score: 3,
      comments: 'Routed correctly to support desk but the immediate conversational summary was slightly too wordy.',
      is_helpful: true,
      improvement_suggestions: 'Shorten conversational sentences to key bullets.',
      created_at: '2026-07-15T11:50:00Z'
    }
  ];

  return {
    ...state,
    agaodip_ai_agents,
    agaodip_ai_agent_versions,
    agaodip_ai_agent_capabilities,
    agaodip_ai_executions,
    agaodip_ai_execution_steps,
    agaodip_ai_decisions,
    agaodip_ai_prompts,
    agaodip_ai_human_reviews,
    agaodip_ai_models,
    agaodip_ai_performance_metrics,
    agaodip_ai_incidents,
    agaodip_ai_feedback
  };
}
