export interface SqlSection {
  title: string;
  sql: string;
}

export const sqlSectionsEagpam: SqlSection[] = [
  {
    title: "1. Core Administration Master & Privilege Tables",
    sql: `-- Module 20: Enterprise Administrative Governance & Privileged Access Management Platform (EAGPAM)
-- Designed for PostgreSQL / Supabase, fully normalized (3NF), UUID-based.

-- 1. Admin Account Types reference
CREATE TABLE IF NOT EXISTS eagpam_admin_account_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type_code VARCHAR(100) UNIQUE NOT NULL,
    type_name VARCHAR(150) NOT NULL,
    description TEXT,
    risk_level VARCHAR(30) DEFAULT 'Medium' NOT NULL CHECK (risk_level IN ('Low', 'Medium', 'High', 'Critical'))
);

-- 2. Privileged Admin Accounts (extends users with elevated administrative governance)
CREATE TABLE IF NOT EXISTS eagpam_admin_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_number VARCHAR(100) UNIQUE NOT NULL,
    user_id UUID NOT NULL, -- References users(id) in real DB
    role_id UUID NOT NULL, -- References user_roles(id) or roles(id) in real DB
    department VARCHAR(100) NOT NULL,
    admin_level VARCHAR(50) NOT NULL CHECK (admin_level IN (
        'Platform', 'Operations', 'Finance', 'Compliance', 'Fraud', 'CRM', 'HR', 
        'Merchant Operations', 'Logistics', 'Technical', 'Business Intelligence', 'Security', 'Executive'
    )),
    employment_status VARCHAR(50) DEFAULT 'Full-Time' NOT NULL CHECK (employment_status IN ('Full-Time', 'Part-Time', 'Contractor', 'Consultant')),
    effective_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    expiry_date TIMESTAMP WITH TIME ZONE,
    current_status VARCHAR(50) DEFAULT 'Active' NOT NULL CHECK (current_status IN ('Active', 'Suspended', 'Dormant', 'Pending_Verification', 'Deactivated')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_admin_dates CHECK (expiry_date IS NULL OR expiry_date > effective_date)
);

-- 3. Admin Account Status transition history
CREATE TABLE IF NOT EXISTS eagpam_admin_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    previous_status VARCHAR(50) NOT NULL,
    new_status VARCHAR(50) NOT NULL,
    changed_by UUID NOT NULL,
    reason TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 4. Admin Privileges Registry
CREATE TABLE IF NOT EXISTS eagpam_admin_privileges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    privilege_code VARCHAR(100) UNIQUE NOT NULL,
    privilege_name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT
);

-- 5. Time-bound or permanent Privilege Assignments
CREATE TABLE IF NOT EXISTS eagpam_admin_privilege_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    privilege_id UUID NOT NULL REFERENCES eagpam_admin_privileges(id) ON DELETE CASCADE,
    assigned_by UUID NOT NULL,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    is_temporary BOOLEAN DEFAULT FALSE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE,
    reason TEXT NOT NULL,
    CONSTRAINT unique_admin_privilege UNIQUE (admin_id, privilege_id),
    CONSTRAINT chk_privilege_expiry CHECK (is_temporary = FALSE OR expires_at IS NOT NULL)
);

-- 6. Privileged Delegations (Delegated authority index)
CREATE TABLE IF NOT EXISTS eagpam_admin_delegations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    delegator_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    delegatee_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    privilege_id UUID NOT NULL REFERENCES eagpam_admin_privileges(id) ON DELETE CASCADE,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(50) DEFAULT 'Active' NOT NULL CHECK (status IN ('Active', 'Expired', 'Revoked', 'Pending')),
    approved_by UUID,
    revocation_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_delegation_dates CHECK (end_date > start_date),
    CONSTRAINT chk_self_delegation CHECK (delegator_id != delegatee_id)
);
`
  },
  {
    title: "2. Approval Authorities & Dual Authorization Thresholds",
    sql: `-- 7. Approval Authorities Config (Sets security tiers)
CREATE TABLE IF NOT EXISTS eagpam_approval_authorities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    level_code VARCHAR(50) NOT NULL, -- e.g. LEVEL_1, LEVEL_2, BOARD_LEVEL
    description TEXT,
    active_from TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    active_to TIMESTAMP WITH TIME ZONE
);

-- 8. Configurable approval thresholds for high-risk system operations
CREATE TABLE IF NOT EXISTS eagpam_approval_limits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    activity_type VARCHAR(100) NOT NULL CHECK (activity_type IN (
        'Escrow_Release_Override', 'Refund_Approval', 'Wallet_Adjustment', 
        'Merchant_Onboarding_Exception', 'Fee_Configuration_Change', 
        'Fraud_Enforcement_Action', 'Complaint_Escalation', 'User_Suspension'
    )),
    single_transaction_limit_kes NUMERIC(15,2) DEFAULT 0.00 NOT NULL,
    daily_cumulative_limit_kes NUMERIC(15,2) DEFAULT 0.00 NOT NULL,
    requires_dual_authorization BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT unique_admin_activity_limit UNIQUE (admin_id, activity_type)
);

-- 9. Delegated Approval Limits
CREATE TABLE IF NOT EXISTS eagpam_approval_delegations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    delegator_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    delegatee_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    activity_type VARCHAR(100) NOT NULL,
    limit_percentage NUMERIC(5,2) DEFAULT 100.00 NOT NULL CHECK (limit_percentage BETWEEN 0.00 AND 100.00),
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(50) DEFAULT 'Active' NOT NULL CHECK (status IN ('Active', 'Inactive', 'Revoked')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "3. Privileged Session Tracking & Admin Audit Logging",
    sql: `-- 10. Active Admin Sessions (with continuous geolocation monitoring)
CREATE TABLE IF NOT EXISTS eagpam_admin_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    login_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    logout_time TIMESTAMP WITH TIME ZONE,
    device TEXT NOT NULL,
    browser TEXT NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    mfa_status VARCHAR(50) DEFAULT 'Verified' NOT NULL CHECK (mfa_status IN ('Verified', 'Skipped', 'Failed')),
    session_duration_seconds INT,
    geographic_location VARCHAR(150) NOT NULL,
    session_status VARCHAR(50) DEFAULT 'Active' NOT NULL CHECK (session_status IN ('Active', 'Logged_Out', 'Forced_Terminated', 'Expired'))
);

-- 11. Command/Query execution history inside a privileged session
CREATE TABLE IF NOT EXISTS eagpam_privileged_session_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES eagpam_admin_sessions(id) ON DELETE CASCADE,
    query_command TEXT NOT NULL,
    impact_level VARCHAR(30) DEFAULT 'Low' NOT NULL CHECK (impact_level IN ('None', 'Low', 'Medium', 'High', 'Critical')),
    affected_row_count INT DEFAULT 0 NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 12. Admin authentication logs
CREATE TABLE IF NOT EXISTS eagpam_admin_login_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    ip_address VARCHAR(45) NOT NULL,
    device TEXT NOT NULL,
    status VARCHAR(50) NOT NULL CHECK (status IN ('Success', 'Failure')),
    failure_reason TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 13. Admin Actions Record (traces changes to real business objects)
CREATE TABLE IF NOT EXISTS eagpam_admin_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    session_id UUID NOT NULL REFERENCES eagpam_admin_sessions(id) ON DELETE CASCADE,
    action_type VARCHAR(100) NOT NULL, -- e.g. 'FEE_SCHEDULE_UPDATE', 'ESCROW_OVERRIDE_RELEASE'
    business_object_type VARCHAR(100) NOT NULL, -- e.g. 'wallets', 'merchants', 'escrows'
    business_object_id UUID NOT NULL, -- UUID reference to target row
    description TEXT NOT NULL,
    before_state TEXT, -- JSON or text representation
    after_state TEXT, -- JSON or text representation
    requires_approval BOOLEAN DEFAULT FALSE NOT NULL,
    approval_status VARCHAR(50) DEFAULT 'Auto_Approved' NOT NULL CHECK (approval_status IN ('Approved', 'Rejected', 'Pending', 'Auto_Approved')),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 14. Action sequence histories
CREATE TABLE IF NOT EXISTS eagpam_admin_action_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action_id UUID NOT NULL REFERENCES eagpam_admin_actions(id) ON DELETE CASCADE,
    state_index INT DEFAULT 1 NOT NULL,
    description TEXT NOT NULL,
    updated_by UUID NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 15. Dual-authorization requests queue
CREATE TABLE IF NOT EXISTS eagpam_admin_action_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action_type VARCHAR(100) NOT NULL,
    requesting_admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    target_object_type VARCHAR(100) NOT NULL,
    target_object_id UUID NOT NULL,
    proposed_changes TEXT NOT NULL, -- JSON formatted changes
    status VARCHAR(50) DEFAULT 'Pending' NOT NULL CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    approver_admin_id UUID REFERENCES eagpam_admin_accounts(id),
    comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    evaluated_at TIMESTAMP WITH TIME ZONE
);
`
  },
  {
    title: "4. Change Management, Configurations & Policies",
    sql: `-- 16. Platform Configuration Changes (Supports complete rollback parameters)
CREATE TABLE IF NOT EXISTS eagpam_configuration_changes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    setting_key VARCHAR(150) NOT NULL,
    previous_value TEXT NOT NULL,
    new_value TEXT NOT NULL,
    approval_request_id UUID REFERENCES eagpam_admin_action_requests(id) ON DELETE SET NULL,
    rollback_reference_id UUID, -- References previous configuration_changes row
    is_rolled_back BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 17. Feature Flags Toggle Audit
CREATE TABLE IF NOT EXISTS eagpam_feature_flag_changes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    flag_name VARCHAR(150) NOT NULL,
    is_enabled BOOLEAN NOT NULL,
    scope_rules TEXT NOT NULL DEFAULT '{}', -- JSON configuration
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 18. Strategic Business Policies Change Tracker
CREATE TABLE IF NOT EXISTS eagpam_policy_changes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    policy_name VARCHAR(150) NOT NULL,
    version VARCHAR(30) NOT NULL,
    policy_document_url TEXT NOT NULL,
    impact_analysis TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 19. Deployment / Production Releases Approvals
CREATE TABLE IF NOT EXISTS eagpam_release_approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    release_version VARCHAR(50) NOT NULL,
    qa_signoff_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    approved_by_admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    deployment_window_start TIMESTAMP WITH TIME ZONE NOT NULL,
    deployment_window_end TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(50) DEFAULT 'Scheduled' NOT NULL CHECK (status IN ('Scheduled', 'Completed', 'Rolled_Back', 'Aborted')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "5. Security Controls & Emergency Access Loggers",
    sql: `-- 20. Privileged Access Security Events (detects bypass attempts, dormant flag triggers)
CREATE TABLE IF NOT EXISTS eagpam_admin_security_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_category VARCHAR(100) NOT NULL CHECK (event_category IN (
        'Dormant_Account_Flag', 'Privilege_Abuse_Suspicion', 'Unusual_Login_Pattern', 
        'MFA_Bypass_Attempt', 'Unauthorized_Action_Block', 'Manual_Intervention'
    )),
    admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    severity VARCHAR(30) DEFAULT 'Medium' NOT NULL CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    description TEXT NOT NULL,
    is_resolved BOOLEAN DEFAULT FALSE NOT NULL,
    resolved_by UUID, -- References evaluating security officer
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 21. Privileged Access Recertification Reviews
CREATE TABLE IF NOT EXISTS eagpam_privileged_access_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reviewer_admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    target_admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    target_privilege_id UUID NOT NULL REFERENCES eagpam_admin_privileges(id) ON DELETE CASCADE,
    review_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    decision VARCHAR(50) NOT NULL CHECK (decision IN ('Certify', 'Revoke', 'Modify')),
    notes TEXT NOT NULL,
    next_review_due TIMESTAMP WITH TIME ZONE NOT NULL
);

-- 22. Break-Glass (Emergency) Administrative Actions
CREATE TABLE IF NOT EXISTS eagpam_emergency_access_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    purpose TEXT NOT NULL, -- Break glass explanation
    activated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deactivated_at TIMESTAMP WITH TIME ZONE,
    justification_document_url TEXT,
    audited_by UUID,
    audit_status VARCHAR(50) DEFAULT 'Pending' NOT NULL CHECK (audit_status IN ('Pending', 'Passed', 'Violation_Found'))
);
`
  },
  {
    title: "6. Operational Oversight & Real-Time KPIs",
    sql: `-- 23. Active Admin Live Workloads
CREATE TABLE IF NOT EXISTS eagpam_admin_workloads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID UNIQUE NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    active_tasks_count INT DEFAULT 0 NOT NULL,
    completed_tasks_today INT DEFAULT 0 NOT NULL,
    pending_approvals_assigned INT DEFAULT 0 NOT NULL,
    last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 24. Average SLA & Performance metrics per Administrator
CREATE TABLE IF NOT EXISTS eagpam_admin_performance_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id) ON DELETE CASCADE,
    metric_period VARCHAR(30) NOT NULL, -- e.g. '2026-Q2', '2026-W28'
    avg_approval_time_seconds INT DEFAULT 0 NOT NULL,
    accuracy_rate NUMERIC(5,2) DEFAULT 100.00 NOT NULL,
    rejections_count INT DEFAULT 0 NOT NULL,
    total_actions_performed INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT unique_admin_period UNIQUE (admin_id, metric_period)
);

-- 25. High Level Executive Activity Summary
CREATE TABLE IF NOT EXISTS eagpam_admin_activity_summary (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    summary_period VARCHAR(30) NOT NULL,
    total_privileged_users INT DEFAULT 0 NOT NULL,
    active_sessions INT DEFAULT 0 NOT NULL,
    pending_high_risk_approvals INT DEFAULT 0 NOT NULL,
    security_events_count INT DEFAULT 0 NOT NULL,
    emergency_access_triggers INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 26. Immutable System Audit Logs for EAGPAM module
CREATE TABLE IF NOT EXISTS eagpam_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action_type VARCHAR(100) NOT NULL,
    performed_by_admin_id UUID NOT NULL REFERENCES eagpam_admin_accounts(id),
    target_object VARCHAR(150) NOT NULL,
    before_value TEXT,
    after_value TEXT,
    ip_address VARCHAR(45) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "7. Performance & Safety Evaluation Indexes",
    sql: `-- Optimal Indexing for rapid audit retrieves, approvals, and incident diagnostics
CREATE INDEX IF NOT EXISTS idx_eagpam_admin_user ON eagpam_admin_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_eagpam_sessions_active ON eagpam_admin_sessions(admin_id, session_status) WHERE session_status = 'Active';
CREATE INDEX IF NOT EXISTS idx_eagpam_actions_target ON eagpam_admin_actions(business_object_type, business_object_id);
CREATE INDEX IF NOT EXISTS idx_eagpam_approval_limits_type ON eagpam_approval_limits(admin_id, activity_type);
CREATE INDEX IF NOT EXISTS idx_eagpam_requests_status ON eagpam_admin_action_requests(status) WHERE status = 'Pending';
CREATE INDEX IF NOT EXISTS idx_eagpam_security_severity ON eagpam_admin_security_events(severity, is_resolved);
CREATE INDEX IF NOT EXISTS idx_eagpam_break_glass_active ON eagpam_emergency_access_events(admin_id) WHERE deactivated_at IS NULL;
`
  },
  {
    title: "8. Immutable Integrity & Verification Triggers",
    sql: `-- Trigger 1: Erase privilege delegation checks when deleted or expired
CREATE OR REPLACE FUNCTION eagpam_process_delegation_audit()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO eagpam_audit_logs (action_type, performed_by_admin_id, target_object, before_value, after_value, ip_address)
    VALUES (
        'DELEGATION_REGISTERED', 
        NEW.delegator_id, 
        'eagpam_admin_delegations', 
        NULL, 
        'Delegator: ' || NEW.delegator_id::text || ' -> Delegatee: ' || NEW.delegatee_id::text || '. Status: ' || NEW.status, 
        '127.0.0.1'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER trg_eagpam_delegation_audit
AFTER INSERT ON eagpam_admin_delegations
FOR EACH ROW
EXECUTE FUNCTION eagpam_process_delegation_audit();

-- Trigger 2: Prevent manual edits or deletes of the immutable Audit Logs
CREATE OR REPLACE FUNCTION eagpam_lock_immutable_audit()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXPLICIT_ERROR USING 
        ERRCODE = 'RESTRICTED_OPERATION', 
        MESSAGE = 'Administrative Security Protocol: modification or deletion of privileged audit records is strictly prohibited!';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER trg_eagpam_lock_audits
BEFORE UPDATE OR DELETE ON eagpam_audit_logs
FOR EACH ROW
EXECUTE FUNCTION eagpam_lock_immutable_audit();
`
  },
  {
    title: "9. Stored Procedures & Advanced Operations",
    sql: `-- 1. Create Administrative Account Function
CREATE OR REPLACE FUNCTION eagpam_create_admin_account(
    p_user_id UUID,
    p_role_id UUID,
    p_dept VARCHAR,
    p_level VARCHAR,
    p_emp_status VARCHAR,
    p_admin_num VARCHAR
)
RETURNS UUID AS $$
DECLARE
    v_admin_id UUID;
BEGIN
    INSERT INTO eagpam_admin_accounts (admin_number, user_id, role_id, department, admin_level, employment_status, current_status)
    VALUES (p_admin_num, p_user_id, p_role_id, p_dept, p_level, p_emp_status, 'Active')
    RETURNING id INTO v_admin_id;

    -- Initialize Workload record
    INSERT INTO eagpam_admin_workloads (admin_id, active_tasks_count, completed_tasks_today)
    VALUES (v_admin_id, 0, 0);

    RETURN v_admin_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Process / Approve Elevated Approval Action
CREATE OR REPLACE FUNCTION eagpam_approve_action(
    p_request_id UUID,
    p_approver_id UUID,
    p_comments TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
    v_req_status VARCHAR;
BEGIN
    SELECT status INTO v_req_status FROM eagpam_admin_action_requests WHERE id = p_request_id;
    
    IF v_req_status != 'Pending' THEN
        RETURN FALSE;
    END IF;

    UPDATE eagpam_admin_action_requests
    SET status = 'Approved',
        approver_admin_id = p_approver_id,
        comments = p_comments,
        evaluated_at = CURRENT_TIMESTAMP
    WHERE id = p_request_id;

    -- Log action complete
    INSERT INTO eagpam_audit_logs (action_type, performed_by_admin_id, target_object, before_value, after_value, ip_address)
    VALUES (
        'ACTION_DUAL_AUTHORIZED', 
        p_approver_id, 
        'eagpam_admin_action_requests', 
        'Request: ' || p_request_id::text || ' Status: Pending', 
        'Request: ' || p_request_id::text || ' Status: Approved. Comments: ' || p_comments, 
        '127.0.0.1'
    );

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
`
  },
  {
    title: "10. Row-Level Security (RLS) & Governance Policies",
    sql: `-- Enable RLS on core administration ledger tables
ALTER TABLE eagpam_admin_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE eagpam_admin_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE eagpam_approval_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE eagpam_audit_logs ENABLE ROW LEVEL SECURITY;

-- 1. Security & Compliance Officers can retrieve all auditing records
CREATE POLICY policy_eagpam_security_read ON eagpam_audit_logs
    FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM eagpam_admin_accounts a 
        WHERE a.user_id = auth.uid() 
          AND a.admin_level IN ('Security', 'Compliance', 'Executive')
          AND a.current_status = 'Active'
    ));

-- 2. Admins can view their own limits & approval credentials
CREATE POLICY policy_eagpam_self_limits ON eagpam_approval_limits
    FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM eagpam_admin_accounts a 
        WHERE a.id = eagpam_approval_limits.admin_id 
          AND a.user_id = auth.uid()
    ));

-- 3. Strict restriction prohibiting ANY direct deletes of session logs
CREATE POLICY policy_eagpam_restrict_deletes ON eagpam_admin_sessions
    FOR DELETE
    USING (FALSE);
`
  }
];

export const getFullEagpamMigrationScript = (): string => {
  return sqlSectionsEagpam.map(section => `-- ${section.title}\n${section.sql}`).join('\n\n');
};
