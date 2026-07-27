import { DbState } from '../types';
import { generateId } from './seedData';

export const enrichDbStateWithEagpam = (dbState: DbState): DbState => {
  // 1. Admin Account Types
  const accountTypes = [
    { id: generateId(), type_code: 'PLATFORM_ADMIN', type_name: 'Platform Administrator', description: 'Governs core system architectures, environments, and deployments.', risk_level: 'Critical' as const },
    { id: generateId(), type_code: 'OPERATIONS_ADMIN', type_name: 'Operations Administrator', description: 'Handles merchant flows, physical assets, and inventory tracks.', risk_level: 'High' as const },
    { id: generateId(), type_code: 'FINANCE_ADMIN', type_name: 'Finance Administrator', description: 'Controls financial accounting, fee setups, and wallet overrides.', risk_level: 'Critical' as const },
    { id: generateId(), type_code: 'COMPLIANCE_ADMIN', type_name: 'Compliance Administrator', description: 'Reviews case audits, legal exceptions, and compliance triggers.', risk_level: 'High' as const },
    { id: generateId(), type_code: 'FRAUD_ADMIN', type_name: 'Fraud Administrator', description: 'Manages fraud risk models, blocklists, and immediate locking gates.', risk_level: 'Critical' as const },
    { id: generateId(), type_code: 'CRM_ADMIN', type_name: 'CRM Administrator', description: 'Customer relationship manager and complaint resolutions lead.', risk_level: 'Medium' as const },
    { id: generateId(), type_code: 'HR_ADMIN', type_name: 'HR Administrator', description: 'Manages employee accounts, workloads, and team assignments.', risk_level: 'Medium' as const },
    { id: generateId(), type_code: 'MERCHANT_OPS_ADMIN', type_name: 'Merchant Operations Administrator', description: 'Governs merchant payouts, logistics binds, and physical audits.', risk_level: 'High' as const },
    { id: generateId(), type_code: 'LOGISTICS_ADMIN', type_name: 'Logistics Administrator', description: 'Manages couriers, shipment schedules, and delivery pipelines.', risk_level: 'Medium' as const },
    { id: generateId(), type_code: 'TECHNICAL_ADMIN', type_name: 'Technical Administrator', description: 'Resolves server debug tickets, API integrations, and support logs.', risk_level: 'High' as const },
    { id: generateId(), type_code: 'BI_ADMIN', type_name: 'Business Intelligence Administrator', description: 'Maintains reports, analytics dashboards, and telemetry databases.', risk_level: 'Low' as const },
    { id: generateId(), type_code: 'SECURITY_ADMIN', type_name: 'Security Administrator', description: 'Performs risk recertifications, mfa configurations, and access audits.', risk_level: 'Critical' as const },
    { id: generateId(), type_code: 'EXECUTIVE_ADMIN', type_name: 'Executive Administrator', description: 'Maintains organizational summary reviews, and final policy signoffs.', risk_level: 'Critical' as const }
  ];

  // 2. Admin Accounts
  const admin1_id = generateId();
  const admin2_id = generateId();
  const admin3_id = generateId();

  const adminAccounts = [
    {
      id: admin1_id,
      admin_number: 'ADM-001-KSM',
      user_id: 'user-admin', // Matches sysadmin user
      role_id: 'role-sys-admin',
      department: 'Infrastructure',
      admin_level: 'Platform' as const,
      employment_status: 'Full-Time' as const,
      effective_date: '2026-07-01T00:00:00Z',
      expiry_date: null,
      current_status: 'Active' as const,
      created_at: '2026-07-01T00:00:00Z'
    },
    {
      id: admin2_id,
      admin_number: 'ADM-002-NBI',
      user_id: 'user-compliance', // Matches compliance_lead user
      role_id: 'role-compliance',
      department: 'Compliance',
      admin_level: 'Compliance' as const,
      employment_status: 'Full-Time' as const,
      effective_date: '2026-07-02T00:00:00Z',
      expiry_date: null,
      current_status: 'Active' as const,
      created_at: '2026-07-02T00:00:00Z'
    },
    {
      id: admin3_id,
      admin_number: 'ADM-003-ELD',
      user_id: 'user-finance', // Temporary or new finance admin id
      role_id: 'role-finance',
      department: 'Finance',
      admin_level: 'Finance' as const,
      employment_status: 'Contractor' as const,
      effective_date: '2026-07-03T00:00:00Z',
      expiry_date: '2027-07-03T00:00:00Z',
      current_status: 'Active' as const,
      created_at: '2026-07-03T00:00:00Z'
    }
  ];

  // 3. Status History
  const statusHistory = [
    {
      id: generateId(),
      admin_id: admin1_id,
      previous_status: 'Pending_Verification',
      new_status: 'Active',
      changed_by: admin1_id,
      reason: 'Verified through HR system auto-integration.',
      timestamp: '2026-07-01T08:30:00Z'
    },
    {
      id: generateId(),
      admin_id: admin2_id,
      previous_status: 'Pending_Verification',
      new_status: 'Active',
      changed_by: admin1_id,
      reason: 'Onboarded as Compliance officer.',
      timestamp: '2026-07-02T10:15:00Z'
    }
  ];

  // 4. Admin Privileges
  const privilege1_id = generateId();
  const privilege2_id = generateId();
  const privilege3_id = generateId();
  const privilege4_id = generateId();

  const privileges = [
    { id: privilege1_id, privilege_code: 'ESCROW_RELEASE_OVERRIDE', privilege_name: 'Escrow Release Override', category: 'Finance', description: 'Force release of escrow balances during deadlocked trade arbitrations.' },
    { id: privilege2_id, privilege_code: 'FEE_SCHEDULE_UPDATE', privilege_name: 'Fee Schedule Update', category: 'Revenue', description: 'Configure platform fee percentages and static service charge amounts.' },
    { id: privilege3_id, privilege_code: 'FRAUD_RULE_BYPASS', privilege_name: 'Fraud Risk Check Bypass', category: 'Fraud', description: 'Allow specific VIP merchants to bypass real-time transaction limits.' },
    { id: privilege4_id, privilege_code: 'BREAK_GLASS_ACCESS', privilege_name: 'Emergency Production Database Access', category: 'Security', description: 'Initiate break-glass procedures for direct recovery.' }
  ];

  // 5. Privilege Assignments
  const privilegeAssignments = [
    {
      id: generateId(),
      admin_id: admin1_id,
      privilege_id: privilege4_id,
      assigned_by: admin1_id,
      assigned_at: '2026-07-01T09:00:00Z',
      is_temporary: false,
      expires_at: null,
      reason: 'Default Platform Administrator security authority.'
    },
    {
      id: generateId(),
      admin_id: admin3_id,
      privilege_id: privilege1_id,
      assigned_by: admin1_id,
      assigned_at: '2026-07-03T11:00:00Z',
      is_temporary: true,
      expires_at: '2026-10-03T00:00:00Z',
      reason: 'Covering active escrow release pipeline requests.'
    }
  ];

  // 6. Admin Delegations
  const delegations = [
    {
      id: generateId(),
      delegator_id: admin1_id,
      delegatee_id: admin2_id,
      privilege_id: privilege3_id,
      start_date: '2026-07-05T08:00:00Z',
      end_date: '2026-07-20T17:00:00Z',
      status: 'Active' as const,
      approved_by: admin1_id,
      revocation_reason: null,
      created_at: '2026-07-05T08:00:00Z'
    }
  ];

  // 7. Approval Authorities
  const approvalAuthorities = [
    { id: generateId(), admin_id: admin1_id, level_code: 'BOARD_LEVEL', description: 'Unrestricted dual-auth executive signoff.', active_from: '2026-07-01T00:00:00Z', active_to: null },
    { id: generateId(), admin_id: admin2_id, level_code: 'LEVEL_2', description: 'Regional operations supervisor verification.', active_from: '2026-07-02T00:00:00Z', active_to: null },
    { id: generateId(), admin_id: admin3_id, level_code: 'LEVEL_1', description: 'Base finance adjustments validation.', active_from: '2026-07-03T00:00:00Z', active_to: null }
  ];

  // 8. Approval Limits
  const approvalLimits = [
    {
      id: generateId(),
      admin_id: admin1_id,
      activity_type: 'Escrow_Release_Override' as const,
      single_transaction_limit_kes: 5000000.00,
      daily_cumulative_limit_kes: 25000000.00,
      requires_dual_authorization: true,
      created_at: '2026-07-01T09:00:00Z'
    },
    {
      id: generateId(),
      admin_id: admin3_id,
      activity_type: 'Wallet_Adjustment' as const,
      single_transaction_limit_kes: 150000.00,
      daily_cumulative_limit_kes: 500000.00,
      requires_dual_authorization: false,
      created_at: '2026-07-03T11:15:00Z'
    }
  ];

  // 9. Approval Delegations
  const approvalDelegations = [
    {
      id: generateId(),
      delegator_id: admin1_id,
      delegatee_id: admin3_id,
      activity_type: 'Escrow_Release_Override',
      limit_percentage: 50.00,
      start_time: '2026-07-06T00:00:00Z',
      end_time: '2026-07-16T00:00:00Z',
      status: 'Active' as const,
      created_at: '2026-07-06T00:00:00Z'
    }
  ];

  // 10. Sessions
  const session1_id = generateId();
  const session2_id = generateId();

  const sessions = [
    {
      id: session1_id,
      admin_id: admin1_id,
      login_time: '2026-07-15T08:00:00Z',
      logout_time: null,
      device: 'MacBook Pro 16',
      browser: 'Chrome Enterprise v126',
      ip_address: '197.248.33.151',
      mfa_status: 'Verified' as const,
      session_duration_seconds: null,
      geographic_location: 'Nairobi, Kenya',
      session_status: 'Active' as const
    },
    {
      id: session2_id,
      admin_id: admin2_id,
      login_time: '2026-07-15T09:15:00Z',
      logout_time: '2026-07-15T11:45:00Z',
      device: 'ThinkPad T14',
      browser: 'Firefox ESR v115',
      ip_address: '41.89.22.45',
      mfa_status: 'Verified' as const,
      session_duration_seconds: 9000,
      geographic_location: 'Mombasa, Kenya',
      session_status: 'Logged_Out' as const
    }
  ];

  // 11. Privileged Session History
  const sessionHistory = [
    {
      id: generateId(),
      session_id: session1_id,
      query_command: 'SELECT * FROM wallet_transactions WHERE value_kes > 1000000;',
      impact_level: 'Low' as const,
      affected_row_count: 14,
      timestamp: '2026-07-15T08:12:00Z'
    },
    {
      id: generateId(),
      session_id: session1_id,
      query_command: 'UPDATE system_configurations SET maintenance_mode = true WHERE key = "DEPLOY";',
      impact_level: 'Critical' as const,
      affected_row_count: 1,
      timestamp: '2026-07-15T08:45:00Z'
    }
  ];

  // 12. Login History
  const loginHistory = [
    { id: generateId(), admin_id: admin1_id, ip_address: '197.248.33.151', device: 'MacBook Pro 16', status: 'Success' as const, failure_reason: null, timestamp: '2026-07-15T08:00:00Z' },
    { id: generateId(), admin_id: admin2_id, ip_address: '41.89.22.45', device: 'ThinkPad T14', status: 'Success' as const, failure_reason: null, timestamp: '2026-07-15T09:15:00Z' },
    { id: generateId(), admin_id: admin3_id, ip_address: '41.90.111.12', device: 'HP EliteBook', status: 'Failure' as const, failure_reason: 'Incorrect MFA TOTP Token.', timestamp: '2026-07-15T10:05:00Z' }
  ];

  // 13. Admin Actions
  const action1_id = generateId();
  const actions = [
    {
      id: action1_id,
      admin_id: admin1_id,
      session_id: session1_id,
      action_type: 'FEE_SCHEDULE_UPDATE',
      business_object_type: 'revenue_fee_rules',
      business_object_id: 'rule-fee-standard',
      description: 'Modified standard platform commission rate from 2.5% to 2.8%.',
      before_state: '{"rate": 0.025, "active": true}',
      after_state: '{"rate": 0.028, "active": true}',
      requires_approval: true,
      approval_status: 'Approved' as const,
      timestamp: '2026-07-15T08:50:00Z'
    }
  ];

  // 14. Action History
  const actionHistory = [
    {
      id: generateId(),
      action_id: action1_id,
      state_index: 1,
      description: 'Fee update initial proposal registered.',
      updated_by: admin1_id,
      timestamp: '2026-07-15T08:48:00Z'
    },
    {
      id: generateId(),
      action_id: action1_id,
      state_index: 2,
      description: 'Double signed and committed by Executive admin reviewer.',
      updated_by: admin2_id,
      timestamp: '2026-07-15T08:50:00Z'
    }
  ];

  // 15. Action Requests (Dual auth queue)
  const actionRequests = [
    {
      id: generateId(),
      action_type: 'Wallet_Adjustment',
      requesting_admin_id: admin3_id,
      target_object_type: 'user_wallets',
      target_object_id: 'wallet-buyer-standard',
      proposed_changes: '{"adjust_amount_kes": +50000.00, "reason": "System error refund override"}',
      status: 'Pending' as const,
      approver_admin_id: null,
      comments: null,
      created_at: '2026-07-15T12:00:00Z',
      evaluated_at: null
    },
    {
      id: generateId(),
      action_type: 'Escrow_Release_Override',
      requesting_admin_id: admin3_id,
      target_object_type: 'escrow_transactions',
      target_object_id: 'escrow-order-1',
      proposed_changes: '{"force_status": "Released", "override_notes": "Court order compliance"}',
      status: 'Approved' as const,
      approver_admin_id: admin1_id,
      comments: 'Approved. Validated against the provided legal attachment dossier.',
      created_at: '2026-07-14T11:00:00Z',
      evaluated_at: '2026-07-14T14:30:00Z'
    }
  ];

  // 16. Configuration Changes
  const configChanges = [
    {
      id: generateId(),
      admin_id: admin1_id,
      setting_key: 'PLATFORM_COMMISSION_PERCENTAGE',
      previous_value: '2.50',
      new_value: '2.80',
      approval_request_id: null,
      rollback_reference_id: null,
      is_rolled_back: false,
      created_at: '2026-07-15T08:50:00Z'
    }
  ];

  // 17. Feature Flags Toggles
  const featureFlagChanges = [
    {
      id: generateId(),
      admin_id: admin1_id,
      flag_name: 'DYNAMIC_ESCROW_SMART_ARBITRATION',
      is_enabled: true,
      scope_rules: '{"target_departments": ["Compliance"], "min_escrow_value_kes": 200000}',
      created_at: '2026-07-10T10:00:00Z'
    }
  ];

  // 18. Policy Changes
  const policyChanges = [
    {
      id: generateId(),
      admin_id: admin2_id,
      policy_name: 'Escrow Release Under Duress Mitigation Standard',
      version: 'v4.2',
      policy_document_url: 'https://safebuy.com/internal/governance/escrow_duress_v4_2.pdf',
      impact_analysis: 'Forces dual auth review on all escrow overrides exceeding 150k KES under suspicious client patterns.',
      created_at: '2026-07-12T16:30:00Z'
    }
  ];

  // 19. Release Approvals
  const releaseApprovals = [
    {
      id: generateId(),
      release_version: 'release-2026.07.2A',
      qa_signoff_date: '2026-07-13T12:00:00Z',
      approved_by_admin_id: admin1_id,
      deployment_window_start: '2026-07-16T01:00:00Z',
      deployment_window_end: '2026-07-16T04:00:00Z',
      status: 'Scheduled' as const,
      created_at: '2026-07-13T15:00:00Z'
    }
  ];

  // 20. Security Events
  const securityEvents = [
    {
      id: generateId(),
      event_category: 'Unusual_Login_Pattern' as const,
      admin_id: admin3_id,
      severity: 'High' as const,
      description: 'Admin attempted login from suspicious ISP outside the standard whitelist country bounds.',
      is_resolved: true,
      resolved_by: admin1_id,
      resolution_notes: 'Administrator verified they were traveling for corporate conference. IP range cleared.',
      created_at: '2026-07-15T11:00:00Z'
    },
    {
      id: generateId(),
      event_category: 'Dormant_Account_Flag' as const,
      admin_id: admin2_id,
      severity: 'Low' as const,
      description: 'Account flagged for 45 days of read-only access with zero write transitions.',
      is_resolved: false,
      resolved_by: null,
      resolution_notes: null,
      created_at: '2026-07-15T13:30:00Z'
    }
  ];

  // 21. Privileged Access Reviews
  const accessReviews = [
    {
      id: generateId(),
      reviewer_admin_id: admin1_id,
      target_admin_id: admin3_id,
      target_privilege_id: privilege1_id,
      review_date: '2026-07-14T10:00:00Z',
      decision: 'Certify' as const,
      notes: 'Privilege certified valid for current trade dispute surge resolution period.',
      next_review_due: '2026-10-14T10:00:00Z'
    }
  ];

  // 22. Emergency Access Events
  const emergencyEvents = [
    {
      id: generateId(),
      admin_id: admin1_id,
      purpose: 'Platform hotfix deployment for transaction queue race hazard.',
      activated_at: '2026-07-11T02:15:00Z',
      deactivated_at: '2026-07-11T03:30:00Z',
      justification_document_url: 'https://safebuy.com/internal/incidents/INC-88912-justification.pdf',
      audited_by: admin2_id,
      audit_status: 'Passed' as const
    }
  ];

  // 23. Admin Workloads
  const workloads = [
    { id: generateId(), admin_id: admin1_id, active_tasks_count: 2, completed_tasks_today: 18, pending_approvals_assigned: 1, last_activity_at: '2026-07-15T13:45:00Z' },
    { id: generateId(), admin_id: admin2_id, active_tasks_count: 5, completed_tasks_today: 11, pending_approvals_assigned: 3, last_activity_at: '2026-07-15T13:50:00Z' },
    { id: generateId(), admin_id: admin3_id, active_tasks_count: 8, completed_tasks_today: 4, pending_approvals_assigned: 0, last_activity_at: '2026-07-15T13:52:00Z' }
  ];

  // 24. Admin Performance Metrics
  const performanceMetrics = [
    {
      id: generateId(),
      admin_id: admin1_id,
      metric_period: '2026-Q2',
      avg_approval_time_seconds: 45,
      accuracy_rate: 99.85,
      rejections_count: 4,
      total_actions_performed: 412,
      created_at: '2026-07-01T00:05:00Z'
    },
    {
      id: generateId(),
      admin_id: admin2_id,
      metric_period: '2026-Q2',
      avg_approval_time_seconds: 120,
      accuracy_rate: 99.20,
      rejections_count: 18,
      total_actions_performed: 215,
      created_at: '2026-07-01T00:05:00Z'
    }
  ];

  // 25. Activity Summary (Executive Dashboard Stats)
  const activitySummaries = [
    {
      id: generateId(),
      summary_period: 'Weekly Review (W28)',
      total_privileged_users: 3,
      active_sessions: 1,
      pending_high_risk_approvals: 1,
      security_events_count: 2,
      emergency_access_triggers: 1,
      created_at: '2026-07-15T12:00:00Z'
    }
  ];

  // 26. Audit Logs
  const auditLogs = [
    {
      id: generateId(),
      action_type: 'ADMIN_ACCOUNT_CREATED',
      performed_by_admin_id: admin1_id,
      target_object: 'eagpam_admin_accounts(ADM-003-ELD)',
      before_value: null,
      after_value: 'Created Active Contract Administrator in Finance.',
      ip_address: '197.248.33.151',
      timestamp: '2026-07-03T11:00:00Z'
    },
    {
      id: generateId(),
      action_type: 'APPROVAL_LIMIT_ASSIGNED',
      performed_by_admin_id: admin1_id,
      target_object: 'eagpam_approval_limits(ADM-003-ELD)',
      before_value: null,
      after_value: 'Assigned Wallet_Adjustment single transaction cap of 150k KES.',
      ip_address: '197.248.33.151',
      timestamp: '2026-07-03T11:15:00Z'
    },
    {
      id: generateId(),
      action_type: 'MFA_BYPASS_ATTEMPT_BLOCKED',
      performed_by_admin_id: admin1_id,
      target_object: 'eagpam_admin_sessions(ADM-003-ELD)',
      before_value: null,
      after_value: 'System security gate successfully intercepted login attempt with failed TOTP code verification.',
      ip_address: '41.90.111.12',
      timestamp: '2026-07-15T10:05:00Z'
    }
  ];

  // Update State object
  return {
    ...dbState,
    eagpam_admin_accounts: adminAccounts,
    eagpam_admin_status_history: statusHistory,
    eagpam_admin_account_types: accountTypes,
    eagpam_admin_privileges: privileges,
    eagpam_admin_privilege_assignments: privilegeAssignments,
    eagpam_admin_delegations: delegations,
    eagpam_approval_authorities: approvalAuthorities,
    eagpam_approval_limits: approvalLimits,
    eagpam_approval_delegations: approvalDelegations,
    eagpam_admin_sessions: sessions,
    eagpam_privileged_session_history: sessionHistory,
    eagpam_admin_login_history: loginHistory,
    eagpam_admin_actions: actions,
    eagpam_admin_action_history: actionHistory,
    eagpam_admin_action_requests: actionRequests,
    eagpam_configuration_changes: configChanges,
    eagpam_feature_flag_changes: featureFlagChanges,
    eagpam_policy_changes: policyChanges,
    eagpam_release_approvals: releaseApprovals,
    eagpam_admin_security_events: securityEvents,
    eagpam_privileged_access_reviews: accessReviews,
    eagpam_emergency_access_events: emergencyEvents,
    eagpam_admin_workloads: workloads,
    eagpam_admin_performance_metrics: performanceMetrics,
    eagpam_admin_activity_summary: activitySummaries,
    eagpam_audit_logs: auditLogs
  };
};
