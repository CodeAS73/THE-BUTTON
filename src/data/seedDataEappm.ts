import { DbState, Permission, RolePermission } from '../types';
import { generateId } from './seedData';

export const enrichDbStateWithEappm = (dbState: DbState): DbState => {
  // 1. Permission Categories
  const categories = [
    { id: generateId(), name: 'System Security & Directory', description: 'Central governance over user directory, login, and authorization configurations.', created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), name: 'Finance & Escrow', description: 'Escrow release, fee configuration, and ledger adjustments permissions.', created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), name: 'Compliance & Safety', description: 'AI review audits, case processing, and investigations access control.', created_at: '2026-07-01T00:00:00Z' }
  ];

  // 2. Permission Groups
  const groups = [
    { id: generateId(), name: 'Platform Super Admins Group', description: 'All-inclusive root-level access permissions.', created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), name: 'Finance Administrators Group', description: 'Specialized ledger control and financial configuration rights.', created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), name: 'Auditor & Compliance Group', description: 'Read-only and investigative rights for internal compliance.', created_at: '2026-07-01T00:00:00Z' }
  ];

  // 3. Central Permission Catalog (Extends/replaces permissions in DB state with fully structured properties)
  const basePermissions: Permission[] = [
    {
      id: generateId(),
      code: 'users.view',
      name: 'View Core Directory Users',
      description: 'Allows listing, reading, and filtering system user directory accounts.',
      module: 'Directory',
      resource: 'users',
      action: 'view',
      risk_classification: 'Low',
      status: 'Active',
      effective_date: '2026-07-01T00:00:00Z',
      expiry_date: null,
      created_at: '2026-07-01T00:00:00Z'
    },
    {
      id: generateId(),
      code: 'users.create',
      name: 'Create Directory User',
      description: 'Allows provisioning new system profiles and standard login accounts.',
      module: 'Directory',
      resource: 'users',
      action: 'create',
      risk_classification: 'Medium',
      status: 'Active',
      effective_date: '2026-07-01T00:00:00Z',
      expiry_date: null,
      created_at: '2026-07-01T00:00:00Z'
    },
    {
      id: generateId(),
      code: 'users.update',
      name: 'Update Directory User',
      description: 'Allows editing personal details, billing preferences, and directory statuses.',
      module: 'Directory',
      resource: 'users',
      action: 'update',
      risk_classification: 'Medium',
      status: 'Active',
      effective_date: '2026-07-01T00:00:00Z',
      expiry_date: null,
      created_at: '2026-07-01T00:00:00Z'
    },
    {
      id: generateId(),
      code: 'users.delete',
      name: 'Hard Delete System User',
      description: 'Allows permanent erasure of user records under GDPR/Privacy compliance.',
      module: 'Directory',
      resource: 'users',
      action: 'delete',
      risk_classification: 'Critical',
      status: 'Active',
      effective_date: '2026-07-01T00:00:00Z',
      expiry_date: null,
      created_at: '2026-07-01T00:00:00Z'
    },
    {
      id: 'perm-escrow-release',
      code: 'escrow.release',
      name: 'Manual Escrow Release',
      description: 'Authorize standard release of locked trade escrow funds to merchant balances.',
      module: 'Escrow',
      resource: 'escrow_records',
      action: 'release',
      risk_classification: 'High',
      status: 'Active',
      effective_date: '2026-07-01T00:00:00Z',
      expiry_date: null,
      created_at: '2026-07-01T00:00:00Z'
    },
    {
      id: 'perm-escrow-override',
      code: 'escrow.override',
      name: 'Force Escrow Override Hold',
      description: 'Allows holding, changing, or returning funds back to buyers during escrow deadlocks.',
      module: 'Escrow',
      resource: 'escrow_records',
      action: 'override',
      risk_classification: 'Critical',
      status: 'Active',
      effective_date: '2026-07-01T00:00:00Z',
      expiry_date: null,
      created_at: '2026-07-01T00:00:00Z'
    },
    {
      id: generateId(),
      code: 'wallet.adjust',
      name: 'Adjust Ledger Wallets Balance',
      description: 'Allows manual credit adjustments or debt write-offs on buyer and merchant ledger wallets.',
      module: 'Wallet',
      resource: 'wallets',
      action: 'adjust',
      risk_classification: 'Critical',
      status: 'Active',
      effective_date: '2026-07-01T00:00:00Z',
      expiry_date: null,
      created_at: '2026-07-01T00:00:00Z'
    },
    {
      id: generateId(),
      code: 'fees.configure',
      name: 'Configure Dynamic Fees Schedule',
      description: 'Configure and update global commission rates, fixed pricing tiers, and static payout fees.',
      module: 'Fees',
      resource: 'fee_schedules',
      action: 'configure',
      risk_classification: 'High',
      status: 'Active',
      effective_date: '2026-07-01T00:00:00Z',
      expiry_date: null,
      created_at: '2026-07-01T00:00:00Z'
    },
    {
      id: generateId(),
      code: 'fraud.investigate',
      name: 'Fraud Case Investigation & Block',
      description: 'Access full tracking metrics, flag high-risk device fingerprints, and execute IP blocking actions.',
      module: 'Fraud',
      resource: 'fraud_cases',
      action: 'investigate',
      risk_classification: 'High',
      status: 'Active',
      effective_date: '2026-07-01T00:00:00Z',
      expiry_date: null,
      created_at: '2026-07-01T00:00:00Z'
    },
    {
      id: generateId(),
      code: 'ai.approve',
      name: 'Approve AI Model Deployment Policy',
      description: 'Govern and override automated safety decisions, approve fine-tuned risk model promotions.',
      module: 'AI',
      resource: 'ai_decisions',
      action: 'approve',
      risk_classification: 'High',
      status: 'Active',
      effective_date: '2026-07-01T00:00:00Z',
      expiry_date: null,
      created_at: '2026-07-01T00:00:00Z'
    },
    {
      id: generateId(),
      code: 'reports.export',
      name: 'Export Executive Audit Reports',
      description: 'Compile and download full administrative history, ledger audits, and compliance records.',
      module: 'Reports',
      resource: 'audit_logs',
      action: 'export',
      risk_classification: 'Medium',
      status: 'Active',
      effective_date: '2026-07-01T00:00:00Z',
      expiry_date: null,
      created_at: '2026-07-01T00:00:00Z'
    }
  ];

  // We enrich existing permissions in dbState
  const finalPermissions = [...dbState.permissions];
  basePermissions.forEach(bp => {
    if (!finalPermissions.some(p => p.code === bp.code)) {
      finalPermissions.push(bp);
    }
  });

  // Find administrative roles in state
  const adminRole = dbState.roles.find(r => r.code === 'SYS_ADMIN' || r.code === 'role-sys-admin') || dbState.roles[0];
  const adminRoleId = adminRole ? adminRole.id : 'role-sys-admin';

  // 4. Role Permissions
  const seededRolePermissions: RolePermission[] = basePermissions.map(bp => ({
    id: generateId(),
    role_id: adminRoleId,
    permission_id: bp.id,
    access_type: 'Allow' as const,
    is_inherited: false,
    inherited_from_role_id: null,
    conditions: null,
    expires_at: null,
    created_at: '2026-07-01T00:00:00Z'
  }));

  const finalRolePermissions = [...dbState.role_permissions];
  seededRolePermissions.forEach(srp => {
    if (!finalRolePermissions.some(rp => rp.role_id === srp.role_id && rp.permission_id === srp.permission_id)) {
      finalRolePermissions.push(srp);
    }
  });

  // 5. Permission Status History
  const statusHistory = [
    {
      id: generateId(),
      permission_id: basePermissions[0].id,
      previous_status: 'Inactive' as const,
      new_status: 'Active' as const,
      changed_by: 'user-admin',
      reason: 'Onboarded core directory scope as primary system catalog.',
      changed_at: '2026-07-01T09:00:00Z'
    }
  ];

  // 6. Role Permission History
  const rolePermHistory = [
    {
      id: generateId(),
      role_id: adminRoleId,
      permission_id: basePermissions[0].id,
      action_type: 'Grant' as const,
      performed_by: 'user-admin',
      reason: 'Assigned system directory view to Super Admin group.',
      timestamp: '2026-07-01T09:30:00Z'
    }
  ];

  // 7. Role Permission Overrides
  const rolePermOverrides = [
    {
      id: generateId(),
      role_id: adminRoleId,
      permission_id: basePermissions[4].id, // escrow.release
      override_type: 'Allow' as const,
      conditions: null,
      created_by: 'user-admin',
      created_at: '2026-07-01T10:00:00Z'
    }
  ];

  // 8. User Permissions direct
  const userPermissions = [
    {
      id: generateId(),
      user_id: 'user-admin',
      permission_id: basePermissions[5].id, // escrow.override
      access_type: 'Allow' as const,
      is_temporary: false,
      expires_at: null,
      justification: 'Super Administrator core override authorization clearance.',
      assigned_by: 'user-admin',
      created_at: '2026-07-01T10:30:00Z'
    }
  ];

  // 9. User Permission Overrides
  const userPermissionOverrides = [
    {
      id: generateId(),
      user_id: 'user-admin',
      permission_id: basePermissions[6].id, // wallet.adjust
      override_type: 'Allow' as const,
      justification: 'Authorize immediate system administrative adjusting permission.',
      created_by: 'user-admin',
      created_at: '2026-07-01T11:00:00Z'
    }
  ];

  // 10. Temporary Permissions
  const tempPermissions = [
    {
      id: generateId(),
      user_id: 'user-admin',
      permission_id: basePermissions[7].id, // fees.configure
      granted_at: '2026-07-15T00:00:00Z',
      expires_at: '2026-07-16T00:00:00Z',
      justification: 'Temporary emergency system fee re-configuration authority.',
      granted_by: 'user-admin',
      status: 'Active' as const,
      revoked_at: null
    }
  ];

  // 11. Access Attributes
  const accessAttributes = [
    { id: generateId(), name: 'User.Department', category: 'User' as const, description: 'Core operational department index of system actor.', value_type: 'String' as const, created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), name: 'User.Region', category: 'User' as const, description: 'Jurisdiction locale of user node.', value_type: 'String' as const, created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), name: 'Resource.EscrowLimit', category: 'Resource' as const, description: 'Monetary cap of escrow transaction.', value_type: 'Number' as const, created_at: '2026-07-01T00:00:00Z' }
  ];

  // 12. Attribute Conditions
  const attributeConditions = [
    { id: generateId(), attribute_id: accessAttributes[0].id, operator: 'Equals' as const, value: 'Finance', created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), attribute_id: accessAttributes[2].id, operator: 'LessThan' as const, value: '50000', created_at: '2026-07-01T00:00:00Z' }
  ];

  // 13. Attribute Assignments
  const attributeAssignments = [
    { id: generateId(), user_id: 'user-admin', attribute_id: accessAttributes[0].id, value: 'Finance', assigned_at: '2026-07-01T09:00:00Z' },
    { id: generateId(), user_id: 'user-compliance', attribute_id: accessAttributes[0].id, value: 'Compliance', assigned_at: '2026-07-02T10:00:00Z' }
  ];

  // 14. Authorization Policies
  const policy1_id = generateId();
  const policy2_id = generateId();
  const authorizationPolicies = [
    {
      id: policy1_id,
      name: 'High-Risk Escrow Release Safeguard Policy',
      description: 'Enforces dual administrator authorization approval, risk validations, and context verification on manual release exceeding $10,000.',
      mode: 'PBAC' as const,
      status: 'Active' as const,
      created_by: 'user-admin',
      created_at: '2026-07-05T00:00:00Z',
      updated_at: '2026-07-05T00:00:00Z'
    },
    {
      id: policy2_id,
      name: 'Dynamic Regional Compliance Policy',
      description: 'Provides region-specific geo-fencing validations for system directory updates and operational payouts.',
      mode: 'ABAC' as const,
      status: 'Draft' as const,
      created_by: 'user-admin',
      created_at: '2026-07-06T00:00:00Z',
      updated_at: '2026-07-06T00:00:00Z'
    }
  ];

  // 15. Policy Rules
  const rule1_id = generateId();
  const policyRules = [
    {
      id: rule1_id,
      policy_id: policy1_id,
      rule_name: 'Require Two Approvers For High-Risk Escrow Release',
      effect: 'Allow' as const,
      description: 'Standard operational releases above threshold require direct second supervisor validation.',
      created_at: '2026-07-05T00:00:00Z'
    }
  ];

  // 16. Policy Conditions
  const policyConditions = [
    {
      id: generateId(),
      rule_id: rule1_id,
      attribute_name: 'Resource.EscrowLimit',
      operator: 'GreaterThan',
      value: '10000',
      created_at: '2026-07-05T00:00:00Z'
    }
  ];

  // 17. Policy Actions
  const policyActions = [
    {
      id: generateId(),
      rule_id: rule1_id,
      action_type: 'RequireApproval' as const,
      details: 'Generates double-consensus token in the permission request queue.',
      created_at: '2026-07-05T00:00:00Z'
    }
  ];

  // 18. Permission Requests
  const request1_id = generateId();
  const request2_id = generateId();
  const permissionRequests = [
    {
      id: request1_id,
      user_id: 'user-admin',
      permission_id: basePermissions[5].id, // escrow.override
      status: 'Approved' as const,
      justification: 'Need access to resolve deadlocked dispute escrow ticket #982.',
      requested_by: 'user-admin',
      requested_at: '2026-07-14T10:00:00Z',
      approved_by: 'user-compliance',
      approved_at: '2026-07-14T10:15:00Z',
      expires_at: '2026-07-21T10:00:00Z'
    },
    {
      id: request2_id,
      user_id: 'user-admin',
      permission_id: basePermissions[6].id, // wallet.adjust
      status: 'Requested' as const,
      justification: 'Correcting double merchant billing ledger wallet balances.',
      requested_by: 'user-admin',
      requested_at: '2026-07-15T12:00:00Z',
      approved_by: null,
      approved_at: null,
      expires_at: '2026-07-16T12:00:00Z'
    }
  ];

  // 19. Permission Approvals
  const permissionApprovals = [
    {
      id: generateId(),
      request_id: request1_id,
      approver_id: 'user-compliance',
      decision: 'Approved' as const,
      comments: 'Justification verified. Granted for temporary investigation period.',
      decided_at: '2026-07-14T10:15:00Z'
    }
  ];

  // 20. Permission Reviews
  const permissionReviews = [
    {
      id: generateId(),
      reviewer_id: 'user-compliance',
      reviewed_user_id: 'user-admin',
      status: 'Completed' as const,
      started_at: '2026-07-10T08:00:00Z',
      completed_at: '2026-07-10T12:00:00Z'
    }
  ];

  // 21. Authorization Decisions
  const decision1_id = generateId();
  const authorizationDecisions = [
    {
      id: decision1_id,
      decision_type: 'Granted' as const,
      evaluated_policy_id: policy1_id,
      user_id: 'user-admin',
      resource: 'escrow_records',
      action: 'release',
      decision_context: '{"escrow_id": "escrow-9012", "amount": 12500, "merchant_id": "merchant-501"}',
      ai_recommendation: 'Allow' as const,
      decision_explanation: 'Authorization processed through Policy-Based evaluation. Dual approval rule was fully satisfied and verified.',
      timestamp: '2026-07-15T13:40:00Z'
    }
  ];

  // 22. Authorization Logs
  const authorizationLogs = [
    {
      id: generateId(),
      user_id: 'user-admin',
      resource: 'escrow_records',
      action: 'release',
      decision: 'Allowed' as const,
      policy_id: policy1_id,
      ip_address: '192.168.1.104',
      timestamp: '2026-07-15T13:40:01Z'
    }
  ];

  // 23. Authorization Explanations
  const authorizationExplanations = [
    {
      id: generateId(),
      decision_id: decision1_id,
      reason_code: 'DUAL_AUTH_PASSED',
      explanation_text: 'Manual release requested by Admin A was secondary-signed by Admin B, meeting Policy requirements.',
      created_at: '2026-07-15T13:40:02Z'
    }
  ];

  // 24. Access Reviews
  const accessReview1_id = generateId();
  const accessReviews = [
    {
      id: accessReview1_id,
      reviewer_id: 'user-compliance',
      target_user_id: 'user-admin',
      review_status: 'Certified' as const,
      scheduled_date: '2026-07-01',
      completed_date: '2026-07-12T14:00:00Z',
      findings: 'Verified active overrides catalog list. Overrides represent standard high-tier emergency roles.'
    }
  ];

  // 25. Review Findings
  const reviewFindings = [
    {
      id: generateId(),
      review_id: accessReview1_id,
      permission_id: basePermissions[5].id, // escrow.override
      issue_type: 'None' as const,
      status: 'Cleared' as const,
      remediation_notes: 'Valid, required for infrastructure management role.',
      created_at: '2026-07-12T13:00:00Z'
    }
  ];

  // 26. Certification Results
  const certificationResults = [
    {
      id: generateId(),
      review_id: accessReview1_id,
      outcome: 'Certified' as const,
      audited_by: 'user-compliance',
      audited_at: '2026-07-12T14:00:00Z'
    }
  ];

  // 27. Segregation of Duties Violations
  const sodViolations = [
    {
      id: generateId(),
      user_id: 'user-admin',
      conflicting_role_id_1: 'role-finance',
      conflicting_role_id_2: 'role-compliance',
      description: 'Actor is listed with both Finance and Compliance authorization rules, violating central SoD policies.',
      status: 'Approved_Exception' as const,
      detected_at: '2026-07-15T11:00:00Z'
    }
  ];

  // 28. Privilege Escalations
  const privilegeEscalations = [
    {
      id: generateId(),
      user_id: 'user-admin',
      target_role_id: 'role-sys-admin',
      justification: 'System administrator elevation event detected during standard platform deployments.',
      detection_type: 'Auto' as const,
      status: 'Resolved' as const,
      detected_at: '2026-07-15T09:00:00Z'
    }
  ];

  // 29. Permission Audit Events
  const permissionAuditEvents = [
    {
      id: generateId(),
      event_type: 'Permission_Assigned' as const,
      performed_by: 'user-admin',
      details: 'Super administrator direct permission override assigned to user-admin catalog profile.',
      ip_address: '127.0.0.1',
      timestamp: '2026-07-15T14:00:00Z'
    }
  ];

  return {
    ...dbState,
    permissions: finalPermissions,
    role_permissions: finalRolePermissions,
    eappm_permission_groups: groups,
    eappm_permission_categories: categories,
    eappm_permission_status_history: statusHistory,
    eappm_role_permission_history: rolePermHistory,
    eappm_role_permission_overrides: rolePermOverrides,
    eappm_user_permissions: userPermissions,
    eappm_user_permission_overrides: userPermissionOverrides,
    eappm_temporary_permissions: tempPermissions,
    eappm_access_attributes: accessAttributes,
    eappm_attribute_conditions: attributeConditions,
    eappm_attribute_assignments: attributeAssignments,
    eappm_authorization_policies: authorizationPolicies,
    eappm_policy_rules: policyRules,
    eappm_policy_conditions: policyConditions,
    eappm_policy_actions: policyActions,
    eappm_permission_requests: permissionRequests,
    eappm_permission_approvals: permissionApprovals,
    eappm_permission_reviews: permissionReviews,
    eappm_authorization_decisions: authorizationDecisions,
    eappm_authorization_logs: authorizationLogs,
    eappm_authorization_explanations: authorizationExplanations,
    eappm_access_reviews: accessReviews,
    eappm_review_findings: reviewFindings,
    eappm_certification_results: certificationResults,
    eappm_permission_audit_events: permissionAuditEvents,
    eappm_privilege_escalations: privilegeEscalations,
    eappm_segregation_of_duties_violations: sodViolations
  };
};
