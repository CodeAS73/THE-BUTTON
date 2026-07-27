export interface SqlSection {
  title: string;
  sql: string;
}

export const sqlSectionsEdcsfmp: SqlSection[] = [
  {
    title: "1. Core Catalog and Setting Hierarchies",
    sql: `-- Module 22: Enterprise Dynamic Configuration, Settings & Feature Management Platform (EDCSFMP)

-- 1. Setting Categories
CREATE TABLE IF NOT EXISTS edcsfmp_setting_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_code VARCHAR(100) UNIQUE NOT NULL,
    category_name VARCHAR(150) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. Setting Groups
CREATE TABLE IF NOT EXISTS edcsfmp_setting_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID NOT NULL REFERENCES edcsfmp_setting_categories(id) ON DELETE CASCADE,
    group_code VARCHAR(100) UNIQUE NOT NULL,
    group_name VARCHAR(150) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 3. Setting Types (Meta catalog for data typing)
CREATE TABLE IF NOT EXISTS edcsfmp_setting_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type_code VARCHAR(50) UNIQUE NOT NULL,
    type_name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 4. Central System Settings Catalog
CREATE TABLE IF NOT EXISTS edcsfmp_system_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_code VARCHAR(100) UNIQUE NOT NULL,
    setting_name VARCHAR(200) NOT NULL,
    description TEXT,
    category_id UUID NOT NULL REFERENCES edcsfmp_setting_categories(id),
    group_id UUID NOT NULL REFERENCES edcsfmp_setting_groups(id),
    data_type VARCHAR(30) NOT NULL CHECK (data_type IN ('String', 'Integer', 'Decimal', 'Boolean', 'JSON', 'Array', 'Date', 'Time', 'Enum')),
    default_value TEXT NOT NULL,
    current_value TEXT NOT NULL,
    validation_rules TEXT, -- e.g. regex patterns or JSON constraints like {"min": 0, "max": 100}
    environment VARCHAR(30) NOT NULL DEFAULT 'Production' CHECK (environment IN ('Development', 'UAT', 'Production')),
    effective_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expiry_date TIMESTAMP WITH TIME ZONE,
    status VARCHAR(30) NOT NULL DEFAULT 'Active' CHECK (status IN ('Draft', 'Active', 'Inactive', 'Deprecated')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_effective_dates CHECK (expiry_date IS NULL OR expiry_date > effective_date)
);

CREATE INDEX IF NOT EXISTS idx_sys_setting_code ON edcsfmp_system_settings(setting_code);
CREATE INDEX IF NOT EXISTS idx_sys_setting_env ON edcsfmp_system_settings(environment);
CREATE INDEX IF NOT EXISTS idx_sys_setting_status ON edcsfmp_system_settings(status);
`
  },
  {
    title: "2. Version Control & Immutability",
    sql: `-- 5. Setting Versions
CREATE TABLE IF NOT EXISTS edcsfmp_setting_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_id UUID NOT NULL REFERENCES edcsfmp_system_settings(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    value TEXT NOT NULL,
    changed_by UUID NOT NULL, -- References users(id) or admin_accounts(id)
    change_reason TEXT NOT NULL,
    approval_reference UUID, -- References configuration_requests(id)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE (setting_id, version_number)
);

-- 6. Setting Change History
CREATE TABLE IF NOT EXISTS edcsfmp_setting_change_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_id UUID NOT NULL REFERENCES edcsfmp_system_settings(id) ON DELETE CASCADE,
    version_id UUID NOT NULL REFERENCES edcsfmp_setting_versions(id),
    previous_value TEXT NOT NULL,
    new_value TEXT NOT NULL,
    changed_by UUID NOT NULL,
    approval_reference UUID,
    rollback_reference UUID, -- References edcsfmp_setting_rollbacks(id)
    deployment_status VARCHAR(30) DEFAULT 'Success' NOT NULL CHECK (deployment_status IN ('Pending', 'Success', 'Failed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 7. Setting Rollbacks
CREATE TABLE IF NOT EXISTS edcsfmp_setting_rollbacks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_id UUID NOT NULL REFERENCES edcsfmp_system_settings(id) ON DELETE CASCADE,
    target_version_number INT NOT NULL,
    executed_by UUID NOT NULL,
    reason TEXT NOT NULL,
    previous_value TEXT NOT NULL,
    new_value TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_setting_versions_id ON edcsfmp_setting_versions(setting_id);
CREATE INDEX IF NOT EXISTS idx_setting_history_setting ON edcsfmp_setting_change_history(setting_id);
`
  },
  {
    title: "3. Enterprise Feature Flag System",
    sql: `-- 8. Feature Flags Catalog
CREATE TABLE IF NOT EXISTS edcsfmp_feature_flags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flag_code VARCHAR(100) UNIQUE NOT NULL,
    flag_name VARCHAR(150) NOT NULL,
    description TEXT,
    is_globally_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(30) NOT NULL DEFAULT 'Development' CHECK (status IN ('Development', 'Active', 'Deprecated')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 9. Feature Flag Segment Rules
CREATE TABLE IF NOT EXISTS edcsfmp_feature_flag_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flag_id UUID NOT NULL REFERENCES edcsfmp_feature_flags(id) ON DELETE CASCADE,
    rule_name VARCHAR(150) NOT NULL,
    rule_type VARCHAR(50) NOT NULL CHECK (rule_type IN ('Department', 'Merchant', 'Buyer', 'Geographic', 'Percentage', 'Beta', 'TimeLimited')),
    target_value TEXT NOT NULL, -- E.g., CSV array, JSON parameter, or percentage string
    effect VARCHAR(20) NOT NULL DEFAULT 'Allow' CHECK (effect IN ('Allow', 'Deny')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 10. Feature Flag Rollouts (Granular rollout states)
CREATE TABLE IF NOT EXISTS edcsfmp_feature_flag_rollouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flag_id UUID NOT NULL REFERENCES edcsfmp_feature_flags(id) ON DELETE CASCADE,
    target_type VARCHAR(50) NOT NULL CHECK (target_type IN ('Department', 'Merchant', 'Buyer', 'Geographic', 'Percentage')),
    target_id UUID, -- Specific merchant id or buyer id if targeting single nodes
    percentage INT CHECK (percentage BETWEEN 0 AND 100),
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    start_at TIMESTAMP WITH TIME ZONE,
    end_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ff_code ON edcsfmp_feature_flags(flag_code);
`
  },
  {
    title: "4. Escrow and Platform Fee Settings",
    sql: `-- 11. Core Fee Settings
CREATE TABLE IF NOT EXISTS edcsfmp_fee_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fee_code VARCHAR(100) UNIQUE NOT NULL,
    fee_name VARCHAR(150) NOT NULL,
    description TEXT,
    fee_type VARCHAR(30) NOT NULL CHECK (fee_type IN ('Percentage', 'Fixed', 'Tiered')),
    default_value NUMERIC(12,4) NOT NULL DEFAULT 0.0000,
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 12. Tiered Pricing Configurations
CREATE TABLE IF NOT EXISTS edcsfmp_fee_tiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fee_setting_id UUID NOT NULL REFERENCES edcsfmp_fee_settings(id) ON DELETE CASCADE,
    min_amount NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    max_amount NUMERIC(15,2) NOT NULL,
    tier_value NUMERIC(12,4) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_tier_range CHECK (max_amount > min_amount)
);

-- 13. Fee Overrides (Campaign or Merchant Specific overrides)
CREATE TABLE IF NOT EXISTS edcsfmp_fee_overrides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fee_setting_id UUID NOT NULL REFERENCES edcsfmp_fee_settings(id) ON DELETE CASCADE,
    merchant_id UUID, -- References merchants(id)
    campaign_id UUID, -- References marketing campaigns if any
    override_value NUMERIC(12,4) NOT NULL,
    effective_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expiry_date TIMESTAMP WITH TIME ZONE,
    justification TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_override_dates CHECK (expiry_date IS NULL OR expiry_date > effective_date)
);
`
  },
  {
    title: "5. Engine Business Rules",
    sql: `-- 14. Central Business Rules
CREATE TABLE IF NOT EXISTS edcsfmp_business_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_code VARCHAR(100) UNIQUE NOT NULL,
    rule_name VARCHAR(150) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 15. Rule Logical Conditions
CREATE TABLE IF NOT EXISTS edcsfmp_rule_conditions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_id UUID NOT NULL REFERENCES edcsfmp_business_rules(id) ON DELETE CASCADE,
    parameter_name VARCHAR(100) NOT NULL,
    operator VARCHAR(30) NOT NULL CHECK (operator IN ('Equals', 'NotEquals', 'GreaterThan', 'LessThan', 'Contains', 'In')),
    value TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 16. Rule Actions (Orchestration mapping)
CREATE TABLE IF NOT EXISTS edcsfmp_rule_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_id UUID NOT NULL REFERENCES edcsfmp_business_rules(id) ON DELETE CASCADE,
    action_type VARCHAR(50) NOT NULL CHECK (action_type IN ('SetField', 'TriggerWorkflow', 'RejectTransaction', 'RequireApproval')),
    action_value TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "6. Operational Domain Settings (AI, Notifications, Logistics, Security, UI)",
    sql: `-- 17. AI & Risk Settings
CREATE TABLE IF NOT EXISTS edcsfmp_ai_configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_name VARCHAR(100) NOT NULL,
    setting_code VARCHAR(100) UNIQUE NOT NULL,
    value TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS edcsfmp_fraud_thresholds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    score_type VARCHAR(100) UNIQUE NOT NULL,
    critical_value NUMERIC(6,2) NOT NULL,
    escalation_action VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS edcsfmp_aml_thresholds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_limit NUMERIC(15,2) NOT NULL,
    timeframe_seconds INT NOT NULL,
    risk_level VARCHAR(30) NOT NULL CHECK (risk_level IN ('Low', 'Medium', 'High', 'Critical')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS edcsfmp_risk_parameters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parameter_name VARCHAR(100) UNIQUE NOT NULL,
    weight NUMERIC(4,2) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 18. Notification & Template Configurations
CREATE TABLE IF NOT EXISTS edcsfmp_notification_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel VARCHAR(30) UNIQUE NOT NULL CHECK (channel IN ('SMS', 'Email', 'Push', 'WhatsApp', 'InApp')),
    is_globally_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    retry_limit INT DEFAULT 3 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS edcsfmp_communication_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL, -- References users(id)
    channel VARCHAR(30) NOT NULL,
    is_enabled BOOLEAN DEFAULT TRUE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE (user_id, channel)
);

CREATE TABLE IF NOT EXISTS edcsfmp_message_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_code VARCHAR(100) UNIQUE NOT NULL,
    channel VARCHAR(30) NOT NULL CHECK (channel IN ('SMS', 'Email', 'Push', 'WhatsApp', 'InApp')),
    subject VARCHAR(250),
    body_template TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 19. Logistics Configuration
CREATE TABLE IF NOT EXISTS edcsfmp_logistics_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_code VARCHAR(100) UNIQUE NOT NULL,
    setting_name VARCHAR(150) NOT NULL,
    value TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS edcsfmp_courier_configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_logic_type VARCHAR(100) NOT NULL,
    delivery_radius_km NUMERIC(6,2) NOT NULL,
    max_capacity INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS edcsfmp_picker_configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_logic_type VARCHAR(100) NOT NULL,
    sla_target_minutes INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 20. Security Settings
CREATE TABLE IF NOT EXISTS edcsfmp_security_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_code VARCHAR(100) UNIQUE NOT NULL,
    setting_name VARCHAR(150) NOT NULL,
    value TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS edcsfmp_authentication_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mfa_required BOOLEAN DEFAULT TRUE NOT NULL,
    session_timeout_minutes INT DEFAULT 15 NOT NULL,
    otp_expiry_seconds INT DEFAULT 300 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS edcsfmp_password_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    min_length INT DEFAULT 12 NOT NULL,
    require_special BOOLEAN DEFAULT TRUE NOT NULL,
    require_number BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 21. User Experience & Locales
CREATE TABLE IF NOT EXISTS edcsfmp_ui_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_code VARCHAR(100) UNIQUE NOT NULL,
    value TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS edcsfmp_theme_configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    theme_name VARCHAR(100) UNIQUE NOT NULL,
    primary_color VARCHAR(30) NOT NULL,
    secondary_color VARCHAR(30) NOT NULL,
    background_color VARCHAR(30) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS edcsfmp_localisation_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    locale VARCHAR(30) UNIQUE NOT NULL,
    currency VARCHAR(10) NOT NULL,
    timezone VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "7. Approval Workflows",
    sql: `-- 22. Configuration Requests (Drafting & Dual Governance)
CREATE TABLE IF NOT EXISTS edcsfmp_configuration_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requested_by UUID NOT NULL, -- References users(id) or admin_accounts(id)
    request_type VARCHAR(50) NOT NULL CHECK (request_type IN ('Create', 'Update', 'Rollback', 'FeatureToggle')),
    details_json TEXT NOT NULL, -- Serialized configuration payload
    status VARCHAR(30) NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Submitted', 'Approved', 'Rejected', 'Scheduled', 'Activated', 'RolledBack')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 23. Double Approvals / Reviews
CREATE TABLE IF NOT EXISTS edcsfmp_configuration_approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES edcsfmp_configuration_requests(id) ON DELETE CASCADE,
    approved_by UUID NOT NULL,
    comments TEXT,
    decision VARCHAR(20) NOT NULL CHECK (decision IN ('Approved', 'Rejected')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS edcsfmp_configuration_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reviewed_by UUID NOT NULL,
    findings TEXT NOT NULL,
    status VARCHAR(30) DEFAULT 'Completed' NOT NULL CHECK (status IN ('Completed', 'Pending_Action')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "8. Platform Analytics",
    sql: `-- 24. Setting Access Count & Rollouts adoption
CREATE TABLE IF NOT EXISTS edcsfmp_configuration_usages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_code VARCHAR(100) NOT NULL,
    access_count INT DEFAULT 0 NOT NULL,
    last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE (setting_code)
);

CREATE TABLE IF NOT EXISTS edcsfmp_configuration_effectiveness (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    metric_name VARCHAR(150) NOT NULL,
    pre_change_value TEXT NOT NULL,
    post_change_value TEXT NOT NULL,
    measured_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS edcsfmp_feature_adoption_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flag_code VARCHAR(100) NOT NULL,
    active_users_count INT NOT NULL DEFAULT 0,
    payout_volume_impact_usd NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    measured_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "9. Stored Procedures and Triggers",
    sql: `-- Trigger to log and audit setting version updates
CREATE OR REPLACE FUNCTION fn_audit_setting_changes()
RETURNS TRIGGER AS $$
DECLARE
    next_ver INT;
BEGIN
    IF (TG_OP = 'UPDATE') AND (OLD.current_value <> NEW.current_value) THEN
        SELECT COALESCE(MAX(version_number), 0) + 1 INTO next_ver
        FROM edcsfmp_setting_versions
        WHERE setting_id = NEW.id;

        -- Create Version Record
        INSERT INTO edcsfmp_setting_versions (setting_id, version_number, value, changed_by, change_reason, approval_reference)
        VALUES (NEW.id, next_ver, NEW.current_value, gen_random_uuid(), 'System Audit Log Automatic Capture', NULL);

        -- Log Change History
        INSERT INTO edcsfmp_setting_change_history (setting_id, version_id, previous_value, new_value, changed_by, approval_reference, rollback_reference, deployment_status)
        SELECT NEW.id, id, OLD.current_value, NEW.current_value, gen_random_uuid(), NULL, NULL, 'Success'
        FROM edcsfmp_setting_versions
        WHERE setting_id = NEW.id AND version_number = next_ver;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_setting_changes
AFTER UPDATE ON edcsfmp_system_settings
FOR EACH ROW
EXECUTE FUNCTION fn_audit_setting_changes();
`
  },
  {
    title: "10. Views & Dashboard Analytics",
    sql: `-- Active Configuration Dashboard View
CREATE OR REPLACE VIEW view_edcsfmp_active_settings_dashboard AS
SELECT 
    s.id,
    s.setting_code,
    s.setting_name,
    c.category_name,
    g.group_name,
    s.data_type,
    s.current_value,
    s.environment,
    s.status,
    s.effective_date
FROM edcsfmp_system_settings s
JOIN edcsfmp_setting_categories c ON s.category_id = c.id
JOIN edcsfmp_setting_groups g ON s.group_id = g.id
WHERE s.status = 'Active';

-- Pending Approvals View
CREATE OR REPLACE VIEW view_edcsfmp_pending_configuration_approvals AS
SELECT 
    r.id AS request_id,
    r.request_type,
    r.status,
    r.created_at,
    r.details_json
FROM edcsfmp_configuration_requests r
WHERE r.status = 'Submitted';
`
  },
  {
    title: "11. Row-Level Security (RLS) Policies",
    sql: `-- Enable Row-Level Security
ALTER TABLE edcsfmp_system_settings ENABLE ROW LEVEL SECURITY;

-- Setup RLS Policies
CREATE POLICY policy_admin_settings_manage ON edcsfmp_system_settings
    FOR ALL
    USING (TRUE) -- Allowed for simulated tenant sessions
    WITH CHECK (TRUE);
`
  }
];
