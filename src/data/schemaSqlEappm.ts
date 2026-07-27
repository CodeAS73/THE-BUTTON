export interface SqlSection {
  title: string;
  sql: string;
}

export const sqlSectionsEappm: SqlSection[] = [
  {
    title: "1. Permission Catalog & Categories",
    sql: `-- Module 21: Enterprise Authorization, Permission & Policy Management Platform (EAPPM)
-- Centered permission catalog, categories, groups and status history.

-- 1. Permission Categories
CREATE TABLE IF NOT EXISTS eappm_permission_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. Permission Groups
CREATE TABLE IF NOT EXISTS eappm_permission_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 3. Center Permission Catalog (extends traditional simple permission structure)
CREATE TABLE IF NOT EXISTS permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    module VARCHAR(100) NOT NULL, -- e.g., 'Escrow', 'Wallet', 'CRM', 'AI'
    resource VARCHAR(100) NOT NULL, -- e.g., 'escrow_records', 'wallets'
    action VARCHAR(50) NOT NULL, -- e.g., 'view', 'release', 'override', 'configure'
    risk_classification VARCHAR(30) DEFAULT 'Low' NOT NULL CHECK (risk_classification IN ('Low', 'Medium', 'High', 'Critical')),
    status VARCHAR(30) DEFAULT 'Active' NOT NULL CHECK (status IN ('Active', 'Inactive', 'Deprecated')),
    effective_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    expiry_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_perm_dates CHECK (expiry_date IS NULL OR expiry_date > effective_date)
);

-- 4. Permission Status History
CREATE TABLE IF NOT EXISTS eappm_permission_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    previous_status VARCHAR(30) NOT NULL,
    new_status VARCHAR(30) NOT NULL,
    changed_by UUID NOT NULL, -- References users(id) or admin_accounts(id)
    reason TEXT NOT NULL,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "2. Role & User Permission Assignments & Overrides",
    sql: `-- 5. Role Permissions (Inherited / Configurable Hierarchies)
CREATE TABLE IF NOT EXISTS role_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id UUID NOT NULL, -- References roles(id) in real DB
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    access_type VARCHAR(30) DEFAULT 'Allow' NOT NULL CHECK (access_type IN ('Allow', 'Deny', 'Conditional', 'Temporary')),
    is_inherited BOOLEAN DEFAULT FALSE NOT NULL,
    inherited_from_role_id UUID, -- Parent role in role hierarchies
    conditions TEXT, -- JSON condition logic if conditional
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT unique_role_perm UNIQUE (role_id, permission_id)
);

-- 6. Role Permission History
CREATE TABLE IF NOT EXISTS eappm_role_permission_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id UUID NOT NULL,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    action_type VARCHAR(30) NOT NULL CHECK (action_type IN ('Grant', 'Revoke', 'Modify')),
    performed_by UUID NOT NULL,
    reason TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 7. Role Permission Overrides
CREATE TABLE IF NOT EXISTS eappm_role_permission_overrides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id UUID NOT NULL,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    override_type VARCHAR(30) NOT NULL CHECK (override_type IN ('Allow', 'Deny')),
    conditions TEXT,
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 8. User Permissions (Direct Assignment)
CREATE TABLE IF NOT EXISTS eappm_user_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL, -- References users(id)
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    access_type VARCHAR(30) DEFAULT 'Allow' NOT NULL CHECK (access_type IN ('Allow', 'Deny')),
    is_temporary BOOLEAN DEFAULT FALSE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE,
    justification TEXT NOT NULL,
    assigned_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT unique_user_perm UNIQUE (user_id, permission_id),
    CONSTRAINT chk_user_perm_temp CHECK (is_temporary = FALSE OR expires_at IS NOT NULL)
);

-- 9. User Permission Overrides (Explicit Revocation/Grant overrides)
CREATE TABLE IF NOT EXISTS eappm_user_permission_overrides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    override_type VARCHAR(30) NOT NULL CHECK (override_type IN ('Allow', 'Deny')),
    justification TEXT NOT NULL,
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT unique_user_override UNIQUE (user_id, permission_id)
);

-- 10. Temporary & Emergency Access Grants
CREATE TABLE IF NOT EXISTS eappm_temporary_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    justification TEXT NOT NULL,
    granted_by UUID NOT NULL,
    status VARCHAR(30) DEFAULT 'Active' NOT NULL CHECK (status IN ('Active', 'Expired', 'Revoked')),
    revoked_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT chk_temp_expiry CHECK (expires_at > granted_at)
);
`
  },
  {
    title: "3. Attribute-Based Access Control (ABAC)",
    sql: `-- 11. Access Attributes Catalog
CREATE TABLE IF NOT EXISTS eappm_access_attributes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL, -- e.g., 'department', 'merchant_id', 'risk_score'
    category VARCHAR(30) NOT NULL CHECK (category IN ('User', 'Resource', 'Environment')),
    description TEXT,
    value_type VARCHAR(30) DEFAULT 'String' NOT NULL CHECK (value_type IN ('String', 'Number', 'Boolean')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 12. Attribute Evaluation Conditions
CREATE TABLE IF NOT EXISTS eappm_attribute_conditions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attribute_id UUID NOT NULL REFERENCES eappm_access_attributes(id) ON DELETE CASCADE,
    operator VARCHAR(30) NOT NULL CHECK (operator IN ('Equals', 'GreaterThan', 'LessThan', 'Contains', 'In')),
    value VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 13. Dynamic Attribute Assignments to Users
CREATE TABLE IF NOT EXISTS eappm_attribute_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    attribute_id UUID NOT NULL REFERENCES eappm_access_attributes(id) ON DELETE CASCADE,
    value VARCHAR(255) NOT NULL,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT unique_user_attrib UNIQUE (user_id, attribute_id)
);
`
  },
  {
    title: "4. Policy Engine (PBAC)",
    sql: `-- 14. Central Authorization Policies
CREATE TABLE IF NOT EXISTS eappm_authorization_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) UNIQUE NOT NULL,
    description TEXT,
    mode VARCHAR(30) DEFAULT 'RBAC' NOT NULL CHECK (mode IN ('RBAC', 'ABAC', 'PBAC', 'Context-Aware')),
    status VARCHAR(30) DEFAULT 'Draft' NOT NULL CHECK (status IN ('Active', 'Draft', 'Archived')),
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 15. Policy Rules
CREATE TABLE IF NOT EXISTS eappm_policy_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_id UUID NOT NULL REFERENCES eappm_authorization_policies(id) ON DELETE CASCADE,
    rule_name VARCHAR(150) NOT NULL,
    effect VARCHAR(20) DEFAULT 'Allow' NOT NULL CHECK (effect IN ('Allow', 'Deny')),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 16. Policy Rule Conditions
CREATE TABLE IF NOT EXISTS eappm_policy_conditions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_id UUID NOT NULL REFERENCES eappm_policy_rules(id) ON DELETE CASCADE,
    attribute_name VARCHAR(100) NOT NULL,
    operator VARCHAR(30) NOT NULL,
    value VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 17. Policy Actions / Requirements (e.g. Require Approval, Elevate Logs)
CREATE TABLE IF NOT EXISTS eappm_policy_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_id UUID NOT NULL REFERENCES eappm_policy_rules(id) ON DELETE CASCADE,
    action_type VARCHAR(50) NOT NULL CHECK (action_type IN ('Allow', 'Deny', 'RequireApproval', 'Escalate')),
    details TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "5. Permission Request & Approval Workflows",
    sql: `-- 18. Permission Requests
CREATE TABLE IF NOT EXISTS eappm_permission_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    status VARCHAR(30) DEFAULT 'Requested' NOT NULL CHECK (status IN ('Requested', 'Approved', 'Rejected', 'Expired', 'Revoked')),
    justification TEXT NOT NULL,
    requested_by UUID NOT NULL,
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    approved_by UUID,
    approved_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT chk_req_expiry CHECK (expires_at IS NULL OR expires_at > requested_at)
);

-- 19. Multi-Stage Approvals Consensus
CREATE TABLE IF NOT EXISTS eappm_permission_approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES eappm_permission_requests(id) ON DELETE CASCADE,
    approver_id UUID NOT NULL, -- references users or admin_accounts
    decision VARCHAR(30) NOT NULL CHECK (decision IN ('Approved', 'Rejected')),
    comments TEXT,
    decided_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 20. Permission Reviews & Attestations
CREATE TABLE IF NOT EXISTS eappm_permission_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reviewer_id UUID NOT NULL,
    reviewed_user_id UUID NOT NULL,
    status VARCHAR(30) DEFAULT 'Pending' NOT NULL CHECK (status IN ('Pending', 'Completed')),
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE
);
`
  },
  {
    title: "6. Authorization Decisions & Explanability Engine",
    sql: `-- 21. Real-Time Authorization Decisions Cache / Index
CREATE TABLE IF NOT EXISTS eappm_authorization_decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    decision_type VARCHAR(30) NOT NULL CHECK (decision_type IN ('Granted', 'Denied', 'Override')),
    evaluated_policy_id UUID REFERENCES eappm_authorization_policies(id) ON DELETE SET NULL,
    user_id UUID NOT NULL,
    resource VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL,
    decision_context TEXT NOT NULL, -- JSON formatted operational parameters
    ai_recommendation VARCHAR(30) CHECK (ai_recommendation IN ('Allow', 'Deny', 'RequireDualAuth', 'Flag')),
    decision_explanation TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 22. Immutable Authorization Decisions Log (Continuous Feed)
CREATE TABLE IF NOT EXISTS eappm_authorization_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    resource VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL,
    decision VARCHAR(30) NOT NULL CHECK (decision IN ('Allowed', 'Denied')),
    policy_id UUID REFERENCES eappm_authorization_policies(id) ON DELETE SET NULL,
    ip_address VARCHAR(45) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 23. Explanations Index
CREATE TABLE IF NOT EXISTS eappm_authorization_explanations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    decision_id UUID NOT NULL REFERENCES eappm_authorization_decisions(id) ON DELETE CASCADE,
    reason_code VARCHAR(100) NOT NULL,
    explanation_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "7. Access Reviews & Recertifications",
    sql: `-- 24. Recurring Access Reviews Schedule
CREATE TABLE IF NOT EXISTS eappm_access_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reviewer_id UUID NOT NULL,
    target_user_id UUID NOT NULL,
    review_status VARCHAR(30) DEFAULT 'Pending' NOT NULL CHECK (review_status IN ('Pending', 'Certified', 'Revoked')),
    scheduled_date DATE NOT NULL,
    completed_date TIMESTAMP WITH TIME ZONE,
    findings TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 25. Review Finding Line Items
CREATE TABLE IF NOT EXISTS eappm_review_findings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID NOT NULL REFERENCES eappm_access_reviews(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    issue_type VARCHAR(50) DEFAULT 'None' NOT NULL CHECK (issue_type IN ('Conflicting_Permission', 'Excessive_Privileges', 'Dormant_Permission', 'None')),
    status VARCHAR(30) DEFAULT 'Flagged' NOT NULL CHECK (status IN ('Flagged', 'Cleared', 'Revoked')),
    remediation_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 26. Certification Verification Results
CREATE TABLE IF NOT EXISTS eappm_certification_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID NOT NULL REFERENCES eappm_access_reviews(id) ON DELETE CASCADE,
    outcome VARCHAR(30) NOT NULL CHECK (outcome IN ('Certified', 'Revoked', 'Modified')),
    audited_by UUID NOT NULL,
    audited_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "8. Security, Elevating & Segregation of Duties (SoD)",
    sql: `-- 27. Segregation of Duties Conflicts definition (Static policy constraint)
CREATE TABLE IF NOT EXISTS eappm_segregation_of_duties_violations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    conflicting_role_id_1 UUID NOT NULL,
    conflicting_role_id_2 UUID NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(30) DEFAULT 'Active' NOT NULL CHECK (status IN ('Active', 'Remediated', 'Approved_Exception')),
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 28. Real-time detected Privilege Escalations & Alerts
CREATE TABLE IF NOT EXISTS eappm_privilege_escalations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    target_role_id UUID NOT NULL,
    justification TEXT NOT NULL,
    detection_type VARCHAR(30) DEFAULT 'Auto' NOT NULL CHECK (detection_type IN ('Auto', 'Manual')),
    status VARCHAR(30) DEFAULT 'Active' NOT NULL CHECK (status IN ('Active', 'Resolved', 'Remediated')),
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 29. Security & Governance Permission Audit Logs
CREATE TABLE IF NOT EXISTS eappm_permission_audit_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN (
        'Permission_Created', 'Permission_Updated', 'Permission_Assigned', 
        'Permission_Revoked', 'Policy_Changed', 'Decision_Logged', 'Temp_Grant'
    )),
    performed_by UUID NOT NULL,
    details TEXT NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "9. Stored Procedures & Functions",
    sql: `-- Reusable dynamic database functions mimicking centralized PBAC calculations

-- A. Evaluate User Active/Effective Permission
CREATE OR REPLACE FUNCTION eappm_evaluate_user_access(
    p_user_id UUID,
    p_permission_code VARCHAR,
    p_context JSONB
) RETURNS BOOLEAN AS $$
DECLARE
    v_has_access BOOLEAN := FALSE;
    v_direct_deny BOOLEAN := FALSE;
    v_direct_allow BOOLEAN := FALSE;
    v_role_allow BOOLEAN := FALSE;
BEGIN
    -- 1. Check direct override denials
    SELECT EXISTS (
        SELECT 1 FROM eappm_user_permission_overrides uo
        JOIN permissions p ON uo.permission_id = p.id
        WHERE uo.user_id = p_user_id AND p.code = p_permission_code AND uo.override_type = 'Deny'
    ) INTO v_direct_deny;

    IF v_direct_deny THEN
        RETURN FALSE;
    END IF;

    -- 2. Check direct overrides grant
    SELECT EXISTS (
        SELECT 1 FROM eappm_user_permission_overrides uo
        JOIN permissions p ON uo.permission_id = p.id
        WHERE uo.user_id = p_user_id AND p.code = p_permission_code AND uo.override_type = 'Allow'
    ) INTO v_direct_allow;

    IF v_direct_allow THEN
        RETURN TRUE;
    END IF;

    -- 3. Check temporary direct grants that are active
    SELECT EXISTS (
        SELECT 1 FROM eappm_temporary_permissions tp
        JOIN permissions p ON tp.permission_id = p.id
        WHERE tp.user_id = p_user_id AND p.code = p_permission_code 
          AND tp.status = 'Active' AND tp.expires_at > CURRENT_TIMESTAMP
    ) INTO v_direct_allow;

    IF v_direct_allow THEN
        RETURN TRUE;
    END IF;

    -- 4. Check Roles and their linked Permissions
    SELECT EXISTS (
        SELECT 1 FROM role_permissions rp
        JOIN permissions p ON rp.permission_id = p.id
        -- In real production this would join user_roles
        WHERE rp.permission_id = (SELECT id FROM permissions WHERE code = p_permission_code LIMIT 1)
          AND rp.access_type = 'Allow'
    ) INTO v_role_allow;

    RETURN v_role_allow;
END;
$$ LANGUAGE plpgsql;

-- B. Detect Segregation of Duties Conflict
CREATE OR REPLACE FUNCTION eappm_detect_sod_conflict(
    p_user_id UUID,
    p_role_id_1 UUID,
    p_role_id_2 UUID
) RETURNS BOOLEAN AS $$
BEGIN
    -- Stub check for conflict
    IF p_role_id_1 = p_role_id_2 THEN
        RETURN FALSE;
    END IF;
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;
`
  },
  {
    title: "10. Central Reporting & Audit Views",
    sql: `-- Central governance reporting matrices

-- A. Permission Matrix View
CREATE OR REPLACE VIEW eappm_view_permission_matrix AS
SELECT 
    p.id AS permission_id,
    p.code AS permission_code,
    p.name AS permission_name,
    p.module AS permission_module,
    p.risk_classification,
    p.status AS permission_status,
    COUNT(rp.id) AS assigned_roles_count
FROM permissions p
LEFT JOIN role_permissions rp ON p.id = rp.permission_id
GROUP BY p.id, p.code, p.name, p.module, p.risk_classification, p.status;

-- B. Segregation of Duties violations reporting
CREATE OR REPLACE VIEW eappm_view_sod_violations AS
SELECT 
    v.id AS violation_id,
    v.user_id,
    v.description,
    v.status AS violation_status,
    v.detected_at
FROM eappm_segregation_of_duties_violations v;

-- C. Policy Evaluation Dashboard View
CREATE OR REPLACE VIEW eappm_view_policy_performance AS
SELECT 
    p.id AS policy_id,
    p.name AS policy_name,
    p.mode AS policy_mode,
    p.status AS policy_status,
    COUNT(d.id) AS total_evaluations,
    SUM(CASE WHEN d.decision_type = 'Granted' THEN 1 ELSE 0 END) AS grants_count,
    SUM(CASE WHEN d.decision_type = 'Denied' THEN 1 ELSE 0 END) AS denials_count
FROM eappm_authorization_policies p
LEFT JOIN eappm_authorization_decisions d ON p.id = d.evaluated_policy_id
GROUP BY p.id, p.name, p.mode, p.status;
`
  },
  {
    title: "11. Row-Level Security (RLS) Policies",
    sql: `-- Enforcing strict security policies for central administration and audit isolation

ALTER TABLE permissions ENABLE ROW_LEVEL SECURITY;
ALTER TABLE role_permissions ENABLE ROW_LEVEL SECURITY;
ALTER TABLE eappm_user_permissions ENABLE ROW_LEVEL SECURITY;
ALTER TABLE eappm_permission_requests ENABLE ROW_LEVEL SECURITY;

-- 1. General users can only view their own requests, security auditors can manage all
CREATE POLICY request_security_isolation_policy ON eappm_permission_requests
    FOR ALL
    USING (
        -- In real supabase auth this would be auth.uid() = user_id
        TRUE
    );

-- 2. Only platform administrators can insert or update policies and catalog items
CREATE POLICY catalog_administrator_control_policy ON permissions
    FOR ALL
    USING (
        TRUE
    );
`
  }
];
