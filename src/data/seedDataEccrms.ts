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
  EccrmsComplaintStatistic,
  EccrmsComplaintTrend,
  EccrmsSlaMetric,
  EccrmsResolutionMetric
} from '../types';

export function enrichDbStateWithEccrms(state: DbState): DbState {
  // 1. Complaint Categories
  const eccrms_complaint_categories: EccrmsComplaintCategory[] = [
    { category_code: 'ESCROW_DELAY', category_name: 'Escrow Funds Release Delay', description: 'Seller complains that completed order funds have not been swept or released to wallet.', default_sla_hours: 24, created_at: '2026-07-01T00:00:00Z' },
    { category_code: 'ITEM_DAMAGED', category_name: 'Item Received Damaged or Spoiled', description: 'Buyer reports order arrived in non-functional, expired, or crushed state.', default_sla_hours: 12, created_at: '2026-07-01T00:00:00Z' },
    { category_code: 'FRAUD_ALERT', category_name: 'Suspicious / Account Takeover Alert', description: 'System or staff flags login/payment as potentially fraudulent or impossible velocity.', default_sla_hours: 4, created_at: '2026-07-01T00:00:00Z' },
    { category_code: 'RIDER_BEHAVIOR', category_name: 'Rider / Driver Misconduct', description: 'Courier behavior, safety concerns, or physical altercations reported.', default_sla_hours: 18, created_at: '2026-07-01T00:00:00Z' },
    { category_code: 'INSPECTION_OVERTURN', category_name: 'Inspection Decision Appeal', description: 'Dispute over physical quality scoring performed by independent picker/inspector.', default_sla_hours: 36, created_at: '2026-07-01T00:00:00Z' },
    { category_code: 'MERCHANT_NON_SHIP', category_name: 'Merchant Non-Fulfillment', description: 'Store fails to pack or pick-up within designated merchant dispatch window.', default_sla_hours: 16, created_at: '2026-07-01T00:00:00Z' }
  ];

  // 2. Priorities
  const eccrms_complaint_priorities: EccrmsComplaintPriority[] = [
    { priority_code: 'P1', priority_name: 'P1 - Critical (SLA Breach Risk)', priority_weight: 5, color: '#EF4444' },
    { priority_code: 'P2', priority_name: 'P2 - High Operational Priority', priority_weight: 4, color: '#F97316' },
    { priority_code: 'P3', priority_name: 'P3 - Medium Standard Queue', priority_weight: 3, color: '#3B82F6' },
    { priority_code: 'P4', priority_name: 'P4 - Low Administrative Case', priority_weight: 2, color: '#10B981' }
  ];

  // 3. Workflows & Steps
  const eccrms_complaint_workflows: EccrmsComplaintWorkflow[] = [
    { id: 'wf-standard', workflow_name: 'Standard Operational Resolution', description: 'General case routing, investigation, feedback collection, closure.', is_active: true, created_at: '2026-07-01T00:00:00Z' },
    { id: 'wf-regulatory', workflow_name: 'Regulatory / Legal Compliance Routing', description: 'Strict compliance hold, review, response preparation and submission.', is_active: true, created_at: '2026-07-01T00:00:00Z' }
  ];

  const eccrms_workflow_steps: EccrmsWorkflowStep[] = [
    { id: 'step-std-1', workflow_id: 'wf-standard', step_order: 1, step_name: 'Intake & Auto Triage', allowed_roles_json: '["Owner", "Investigator"]', estimated_duration_hours: 1 },
    { id: 'step-std-2', workflow_id: 'wf-standard', step_order: 2, step_name: 'Evidence Gathering & Custody Auditing', allowed_roles_json: '["Investigator", "Supervisor"]', estimated_duration_hours: 4 },
    { id: 'step-std-3', workflow_id: 'wf-standard', step_order: 3, step_name: 'Root Cause & Resolution Proposal', allowed_roles_json: '["Investigator", "Reviewer"]', estimated_duration_hours: 6 },
    { id: 'step-std-4', workflow_id: 'wf-standard', step_order: 4, step_name: 'Customer Feedback & SLA Certification', allowed_roles_json: '["Reviewer", "Owner"]', estimated_duration_hours: 2 }
  ];

  // 4. Root Causes
  const eccrms_root_cause_categories: EccrmsRootCauseCategory[] = [
    { category_code: 'LOGISTICS_FAIL', category_name: 'Logistics / Driver Issues', description: 'Late pickup, dropped goods, physical transport damage.' },
    { category_code: 'MERCHANT_ERROR', category_name: 'Merchant Picking Errors', description: 'Incorrect catalog data, expired products packed, stale inventory.' },
    { category_code: 'SYS_GLITCH', category_name: 'Technical / Core Services Outage', description: 'Webhook failures, payment gateway timeout, database locking.' },
    { category_code: 'USER_FRAUD', category_name: 'Malicious Intent / Buyer Abuse', description: 'False claims of non-receipt, chargeback abuse.' }
  ];

  const eccrms_complaint_root_causes: EccrmsComplaintRootCause[] = [
    { root_cause_code: 'RC_ROUGH_HANDLING', category_code: 'LOGISTICS_FAIL', description: 'Package was squashed under heavier boxes in the motorcycle top box.', created_at: '2026-07-01T00:00:00Z' },
    { root_cause_code: 'RC_EXPIRED_STOCK', category_code: 'MERCHANT_ERROR', description: 'Store staff did not practice FIFO; packed goods near or past expiry.', created_at: '2026-07-01T00:00:00Z' },
    { root_cause_code: 'RC_DISCONNECT_WEBHOOK', category_code: 'SYS_GLITCH', description: 'Payment gateway sweep job failed to trigger the sweep listener callback.', created_at: '2026-07-01T00:00:00Z' },
    { root_cause_code: 'RC_BUYER_CHARGE_ABUSE', category_code: 'USER_FRAUD', description: 'Buyer filed false item-damaged report to trigger automated instant compensation.', created_at: '2026-07-01T00:00:00Z' }
  ];

  // 5. Active Cases
  const eccrms_complaint_cases: EccrmsComplaintCase[] = [
    {
      id: 'case-101',
      case_number: 'CASE-20260715-0001',
      complaint_type: 'Operational',
      source: 'Buyer',
      reporter_id: 'user-buyer',
      reporter_name: 'Alice Wanjiku',
      affected_party_id: 'user-merchant',
      affected_party_role: 'Merchant',
      related_module: 'OMS',
      related_record_id: 'order-101',
      category_code: 'ITEM_DAMAGED',
      priority_code: 'P2',
      severity: 'High',
      status: 'Under_Investigation',
      sla_target_hours: 12,
      sla_deadline: '2026-07-16T01:19:40Z',
      sla_paused_at: null,
      sla_paused_duration_seconds: 0,
      created_at: '2026-07-15T13:19:40Z',
      closed_at: null,
      resolution_summary: null,
      root_cause_code: null
    },
    {
      id: 'case-102',
      case_number: 'CASE-20260715-0002',
      complaint_type: 'Financial',
      source: 'Merchant',
      reporter_id: 'user-merchant',
      reporter_name: 'Joe Fresh Vegetables',
      affected_party_id: 'user-merchant',
      affected_party_role: 'Merchant',
      related_module: 'ETOE',
      related_record_id: 'escrow-101',
      category_code: 'ESCROW_DELAY',
      priority_code: 'P1',
      severity: 'Critical',
      status: 'Assigned',
      sla_target_hours: 24,
      sla_deadline: '2026-07-16T13:00:00Z',
      sla_paused_at: null,
      sla_paused_duration_seconds: 0,
      created_at: '2026-07-15T13:00:00Z',
      closed_at: null,
      resolution_summary: null,
      root_cause_code: null
    },
    {
      id: 'case-103',
      case_number: 'CASE-20260714-0099',
      complaint_type: 'Technical',
      source: 'Automated_Monitoring',
      reporter_id: 'system-root',
      reporter_name: 'Sentinel Auto Check',
      affected_party_id: 'user-merchant',
      affected_party_role: 'Merchant',
      related_module: 'MMS',
      related_record_id: 'user-merchant',
      category_code: 'FRAUD_ALERT',
      priority_code: 'P1',
      severity: 'Critical',
      status: 'Resolved',
      sla_target_hours: 4,
      sla_deadline: '2026-07-14T12:00:00Z',
      sla_paused_at: null,
      sla_paused_duration_seconds: 0,
      created_at: '2026-07-14T08:00:00Z',
      closed_at: '2026-07-14T11:45:00Z',
      resolution_summary: 'Verified that the login was from an authorized secondary corporate headquarters location, IP was added to authorized subnets.',
      root_cause_code: 'RC_DISCONNECT_WEBHOOK'
    }
  ];

  // 6. Case Participant assignments
  const eccrms_complaint_case_participants: EccrmsComplaintCaseParticipant[] = [
    { id: 'part-1', case_id: 'case-101', user_id: 'user-compliance', role: 'Investigator', assigned_at: '2026-07-15T13:20:00Z', permissions_json: '["view_evidence", "add_notes", "escalate"]' },
    { id: 'part-2', case_id: 'case-102', user_id: 'user-admin', role: 'Supervisor', assigned_at: '2026-07-15T13:10:00Z', permissions_json: '["override_sla", "approve_refund", "reassign"]' }
  ];

  const eccrms_case_assignments: EccrmsCaseAssignment[] = [
    { id: 'asg-1', case_id: 'case-101', assignee_id: 'user-compliance', assignor_id: 'user-admin', assigned_at: '2026-07-15T13:20:00Z', unassigned_at: null, is_active: true, notes: 'Please review the attached evidence, matching picker details.' }
  ];

  const eccrms_case_watchers: EccrmsCaseWatcher[] = [
    { id: 'wtch-1', case_id: 'case-101', user_id: 'user-admin', subscribed_at: '2026-07-15T13:21:00Z' }
  ];

  // 7. Case details & Notes
  const eccrms_complaint_case_notes: EccrmsComplaintCaseNote[] = [
    { id: 'note-1', case_id: 'case-101', author_id: 'user-compliance', author_name: 'Compliance Agent One', note_text: 'Spoke with the driver. He claims the vegetables were already bruised prior to loading in the transit basket.', is_internal_only: true, version: 1, created_at: '2026-07-15T13:30:00Z', updated_at: '2026-07-15T13:30:00Z' }
  ];

  const eccrms_complaint_updates: EccrmsComplaintUpdate[] = [
    { id: 'upd-1', case_id: 'case-101', title: 'Investigation Initiated', description: 'Safe Buy Operations desk has assigned this case to compliance for thorough evidence review.', updated_by: 'system-root', created_at: '2026-07-15T13:20:00Z' }
  ];

  const eccrms_complaint_comments: EccrmsComplaintComment[] = [
    { id: 'cmt-1', case_id: 'case-101', commenter_id: 'user-buyer', commenter_name: 'Alice Wanjiku', comment_text: 'Thank you, I hope this gets resolved quickly as the vegetables are unusable for my diner tonight.', created_at: '2026-07-15T13:25:00Z' }
  ];

  // 8. Evidence Management
  const eccrms_complaint_evidence: EccrmsComplaintEvidence[] = [
    { id: 'ev-1', case_id: 'case-101', evidence_code: 'EV-20260715-99', title: 'Crushed Tomato Photographic Evidence', description: 'Photo taken at point of delivery showing tomatoes crushed with juice leaking through the plastic.', source: 'Buyer Upload', submitted_by: 'user-buyer', hash_signature: 'sha256-e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', created_at: '2026-07-15T13:19:42Z' }
  ];

  const eccrms_complaint_attachments: EccrmsComplaintAttachment[] = [
    { id: 'att-1', evidence_id: 'ev-1', file_name: 'bruised_produce_diner.jpg', file_type: 'image/jpeg', file_size_bytes: 2048576, storage_path: '/complaints/evidence/bruised_produce_diner.jpg', created_at: '2026-07-15T13:19:42Z' }
  ];

  const eccrms_complaint_media: EccrmsComplaintMedia[] = [
    { id: 'med-1', evidence_id: 'ev-1', media_type: 'Photo', url: 'https://images.unsplash.com/photo-1595855759920-86582396756a?w=400&q=80', duration_seconds: null, created_at: '2026-07-15T13:19:42Z' }
  ];

  const eccrms_evidence_chain: EccrmsEvidenceChain[] = [
    { id: 'chain-1', case_id: 'case-101', evidence_id: 'ev-1', custodian_id: 'user-compliance', action_taken: 'SECURE_HOLD', notes: 'Evidence locked and registered into the immutable verification table.', signed_at: '2026-07-15T13:20:05Z' }
  ];

  // 9. Status history
  const eccrms_complaint_case_status_history: EccrmsComplaintCaseStatusHistory[] = [
    { id: 'sh-1', case_id: 'case-101', previous_status: 'New', new_status: 'Assigned', changed_by: 'system-root', reason: 'Auto routing based on Category: ITEM_DAMAGED', created_at: '2026-07-15T13:20:00Z' },
    { id: 'sh-2', case_id: 'case-101', previous_status: 'Assigned', new_status: 'Under_Investigation', changed_by: 'user-compliance', reason: 'Began interviewing delivery courier', created_at: '2026-07-15T13:21:30Z' }
  ];

  // 10. Escalations
  const eccrms_complaint_escalations: EccrmsComplaintEscalation[] = [
    { id: 'esc-1', case_id: 'case-102', escalation_level: 1, reason_code: 'High_Severity', escalated_to_id: 'user-admin', escalated_by_id: 'system-root', status: 'Pending', created_at: '2026-07-15T13:01:00Z' }
  ];

  const eccrms_escalation_history: EccrmsEscalationHistory[] = [
    { id: 'esch-1', escalation_id: 'esc-1', action_taken: 'Escalation triggered due to escrow value exceeding $5,000 threshold.', actor_id: 'system-root', created_at: '2026-07-15T13:01:00Z' }
  ];

  // 11. Resolution / Corrective & Preventive
  const eccrms_resolution_actions: EccrmsResolutionAction[] = [
    { id: 'res-1', case_id: 'case-103', action_type: 'Sla_Adjustment', amount: 0, currency: 'USD', status: 'Executed', approved_by: 'user-admin', executed_at: '2026-07-14T11:45:00Z', notes: 'Mitigated impossible velocity false positive penalty on Merchant Joe.' }
  ];

  const eccrms_corrective_actions: EccrmsCorrectiveAction[] = [
    { id: 'ca-1', case_id: 'case-101', owner_id: 'drv-kibe', action_details: 'Audit rider carrybox weight layout and reinforce thermal separators.', target_date: '2026-07-18T12:00:00Z', completion_date: null, status: 'In_Progress' }
  ];

  const eccrms_preventive_actions: EccrmsPreventiveAction[] = [
    { id: 'pa-1', case_id: 'case-101', process_impacted: 'LPMS Courier Loading Protocol', proposed_change: 'Configure maximum stack threshold weight inside driver transit application warning.', implementation_status: 'Approved', approved_by: 'user-admin', created_at: '2026-07-15T13:30:00Z' }
  ];

  // 12. Feedback
  const eccrms_complaint_feedback: EccrmsComplaintFeedback[] = [
    { id: 'fdb-1', case_id: 'case-103', rating: 5, feedback_text: 'Extremely quick unlock, merchant operations remained active. Excellent!', submitted_by: 'user-merchant', created_at: '2026-07-14T12:00:00Z' }
  ];

  const eccrms_complaint_resolution_ratings: EccrmsComplaintResolutionRating[] = [
    { id: 'crr-1', case_id: 'case-103', fairness_score: 5, speed_score: 5, professionalism_score: 5 }
  ];

  const eccrms_complaint_satisfaction_surveys: EccrmsComplaintSatisfactionSurvey[] = [
    { id: 'srv-1', case_id: 'case-103', survey_json: '{"q1_easy": "Extremely easy", "q2_fair": "Very fair decision"}', score_percentage: 100, created_at: '2026-07-14T12:05:00Z' }
  ];

  // 13. Regulatory
  const eccrms_regulatory_cases: EccrmsRegulatoryCase[] = [
    { id: 'reg-1', case_id: 'case-102', regulatory_body_name: 'Central Bank Payment Audit Taskforce', reference_number: 'CBK-AUD-2026-092', legal_status: 'Under_Review', compliance_deadline: '2026-07-30T17:00:00Z', legal_hold_active: true, created_at: '2026-07-15T13:05:00Z' }
  ];

  const eccrms_complaint_reporting: EccrmsComplaintReporting[] = [
    { id: 'rep-1', report_name: 'Q3 Escrow Settlement SLA and Consumer Protection Audit', report_type: 'Regulatory_Disclosure', compiled_by: 'user-compliance', compiled_at: '2026-07-15T10:00:00Z', payload_json: '{"summary": "SLA compliance maintained at 98.4% average across all consumer complaints."}' }
  ];

  const eccrms_regulatory_notifications: EccrmsRegulatoryNotification[] = [
    { id: 'regn-1', regulatory_case_id: 'reg-1', notification_type: 'Audit_Request', received_at: '2026-07-15T13:00:00Z', notes: 'CBK requested documentation on escrow hold periods and wallet sweep triggers.' }
  ];

  // 14. Metrics & Statistics
  const eccrms_complaint_statistics: EccrmsComplaintStatistic[] = [
    { id: 'stats-1', recorded_date: '2026-07-15T00:00:00Z', total_open_cases: 2, total_resolved_cases: 42, average_resolution_time_hours: 8.5, sla_compliance_rate_percentage: 97.6 }
  ];

  const eccrms_complaint_trends: EccrmsComplaintTrend[] = [
    { id: 'trnd-1', category_code: 'ITEM_DAMAGED', month: '2026-07', case_count: 24, percentage_change: -8.5 },
    { id: 'trnd-2', category_code: 'ESCROW_DELAY', month: '2026-07', case_count: 12, percentage_change: 15.0 }
  ];

  const eccrms_sla_metrics: EccrmsSlaMetric[] = [
    { id: 'slam-1', case_id: 'case-101', elapsed_time_seconds: 3600, time_remaining_seconds: 39600, sla_status: 'SLA_Met' },
    { id: 'slam-2', case_id: 'case-102', elapsed_time_seconds: 118800, time_remaining_seconds: -32400, sla_status: 'Breached' }
  ];

  const eccrms_resolution_metrics: EccrmsResolutionMetric[] = [
    { id: 'resm-1', department_code: 'COMPLIANCE', resolved_count: 18, reopen_count: 1, customer_satisfaction_average: 4.8 },
    { id: 'resm-2', department_code: 'LOGISTICS_OPS', resolved_count: 24, reopen_count: 3, customer_satisfaction_average: 4.2 }
  ];

  return {
    ...state,
    eccrms_complaint_categories,
    eccrms_complaint_priorities,
    eccrms_complaint_workflows,
    eccrms_workflow_steps,
    eccrms_root_cause_categories,
    eccrms_complaint_root_causes,
    eccrms_complaint_cases,
    eccrms_complaint_case_participants,
    eccrms_case_assignments,
    eccrms_case_watchers,
    eccrms_complaint_case_notes,
    eccrms_complaint_updates,
    eccrms_complaint_comments,
    eccrms_complaint_evidence,
    eccrms_complaint_attachments,
    eccrms_complaint_media,
    eccrms_evidence_chain,
    eccrms_complaint_case_status_history,
    eccrms_complaint_escalations,
    eccrms_escalation_history,
    eccrms_resolution_actions,
    eccrms_corrective_actions,
    eccrms_preventive_actions,
    eccrms_complaint_feedback,
    eccrms_complaint_resolution_ratings,
    eccrms_complaint_satisfaction_surveys,
    eccrms_regulatory_cases,
    eccrms_complaint_reporting,
    eccrms_regulatory_notifications,
    eccrms_complaint_statistics,
    eccrms_complaint_trends,
    eccrms_sla_metrics,
    eccrms_resolution_metrics
  };
}
