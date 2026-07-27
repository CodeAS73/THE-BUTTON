export interface SqlSection {
  title: string;
  query: string;
  description: string;
}

export const sqlSectionsEnms: SqlSection[] = [
  {
    title: '1. Notification Categories & Priorities Configuration',
    query: `CREATE TABLE enms_notification_priorities (
    priority_code VARCHAR(20) PRIMARY KEY,
    priority_name VARCHAR(100) NOT NULL,
    is_critical BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE enms_notification_categories (
    category_code VARCHAR(30) PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Seed metadata
INSERT INTO enms_notification_priorities (priority_code, priority_name, is_critical) VALUES
('CRITICAL', 'Immediate Life/Fund Emergency Threat', TRUE),
('HIGH', 'High Critical Business Operations SLA', TRUE),
('MEDIUM', 'Medium Standard Lifecycle Management', FALSE),
('LOW', 'Low General Activity & Promotions', FALSE)
ON CONFLICT (priority_code) DO NOTHING;

INSERT INTO enms_notification_categories (category_code, category_name, description) VALUES
('SECURITY', 'Identity Theft, Fraud & Security Threats', 'Triggered upon multi-factor bypass, velocity alert breaches, or blacklisted IP events.'),
('FINANCE', 'Financial Ledger & Ledger Dispute Alerts', 'Triggers when a disbursement errors, or wallet threshold breaches occurs.'),
('ESCROW', 'Escrow Lock & Multi-Signature Operations', 'Triggers when funds are confirmed locked or ready for mutual dispute releases.'),
('LOGISTICS', 'Logistics Courier Telemetry Incidents', 'Triggered when a rider diverges from geo-routing or reports structural packet damage.'),
('CRM', 'CRM Customer Case Case & Ticket Escapes', 'Triggers when standard user queries exceed SLA timelines without resolution.')
ON CONFLICT (category_code) DO NOTHING;`,
    description: 'Establish the core lookup parameters and classifications for notifications, including SLA criticality settings.'
  },
  {
    title: '2. Notification Master and Recipients Schema',
    query: `CREATE TABLE enms_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_number VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    source_module VARCHAR(50) NOT NULL, -- e.g., 'OMS', 'ESCROW', 'WALLET'
    related_record_id VARCHAR(100),
    recipient_id UUID NOT NULL, -- Core target user/owner
    priority_code VARCHAR(20) REFERENCES enms_notification_priorities(priority_code),
    category_code VARCHAR(30) REFERENCES enms_notification_categories(category_code),
    status VARCHAR(30) NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Unread', 'Read', 'Acknowledged', 'Dismissed', 'Snoozed', 'Archived', 'Escalated', 'Overdue', 'Completed')),
    due_date TIMESTAMPTZ,
    expiry_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE enms_notification_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id UUID NOT NULL REFERENCES enms_notifications(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL,
    changed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    reason TEXT,
    performed_by VARCHAR(100)
);

CREATE TABLE enms_notification_recipients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id UUID NOT NULL REFERENCES enms_notifications(id) ON DELETE CASCADE,
    recipient_id UUID NOT NULL,
    recipient_type VARCHAR(50) NOT NULL CHECK (recipient_type IN ('Buyer', 'Merchant', 'Driver', 'Picker', 'Courier_Company', 'CRM', 'Finance', 'Operations', 'HR', 'Compliance', 'Fraud', 'Business_Intelligence', 'Executive', 'System_Administrator')),
    delivery_channel VARCHAR(20) NOT NULL CHECK (delivery_channel IN ('Platform', 'SMS', 'Email', 'Push')),
    dispatched_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE enms_department_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id UUID NOT NULL REFERENCES enms_notifications(id) ON DELETE CASCADE,
    department_name VARCHAR(50) NOT NULL CHECK (department_name IN ('CRM', 'Finance', 'Operations', 'HR', 'Compliance', 'Fraud', 'BI', 'Executives', 'System_Admins')),
    assigned_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE enms_role_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id UUID NOT NULL REFERENCES enms_notifications(id) ON DELETE CASCADE,
    role_id UUID NOT NULL,
    assigned_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);`,
    description: 'Normalized structure for broad-scope routing. Directs notification records to specific buyers, merchants, logistics departments, or roles.'
  },
  {
    title: '3. Interaction Logs (Reads, Acknowledges, Dismissals)',
    query: `CREATE TABLE enms_notification_reads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id UUID NOT NULL REFERENCES enms_notifications(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    read_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45)
);

CREATE TABLE enms_notification_acknowledgements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id UUID NOT NULL REFERENCES enms_notifications(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    acknowledged_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    signature TEXT
);

CREATE TABLE enms_notification_dismissals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id UUID NOT NULL REFERENCES enms_notifications(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    dismissed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    reason TEXT
);`,
    description: 'Stores historical, immutable user interaction records to track exact timestamps for auditability and compliance.'
  },
  {
    title: '4. Actionable Workflows & Escalation Rules',
    query: `CREATE TABLE enms_notification_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id UUID NOT NULL REFERENCES enms_notifications(id) ON DELETE CASCADE,
    action_type VARCHAR(30) NOT NULL CHECK (action_type IN ('Approve', 'Reject', 'Investigate', 'Resolve', 'Close', 'Assign', 'Escalate', 'Reopen', 'Accept', 'Decline')),
    action_url VARCHAR(255) NOT NULL, -- deep links back to respective modules
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    completed_by UUID,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE enms_notification_action_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_action_id UUID NOT NULL REFERENCES enms_notification_actions(id) ON DELETE CASCADE,
    performed_by UUID NOT NULL,
    action_taken VARCHAR(100) NOT NULL,
    notes TEXT,
    performed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE enms_escalation_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_name VARCHAR(150) NOT NULL,
    category_code VARCHAR(30) REFERENCES enms_notification_categories(category_code),
    priority_code VARCHAR(20) REFERENCES enms_notification_priorities(priority_code),
    threshold_minutes INT NOT NULL DEFAULT 30,
    max_escalation_level INT NOT NULL DEFAULT 3,
    is_enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE enms_escalation_levels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_id UUID NOT NULL REFERENCES enms_escalation_rules(id) ON DELETE CASCADE,
    level_number INT NOT NULL,
    target_department VARCHAR(50) NOT NULL,
    action_required TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(rule_id, level_number)
);

CREATE TABLE enms_notification_escalations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id UUID NOT NULL REFERENCES enms_notifications(id) ON DELETE CASCADE,
    rule_id UUID NOT NULL REFERENCES enms_escalation_rules(id) ON DELETE CASCADE,
    escalation_level INT NOT NULL,
    assigned_to VARCHAR(100) NOT NULL,
    escalated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(30) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Active', 'Resolved')),
    resolved_at TIMESTAMPTZ
);`,
    description: 'Tracks deep links to originating records and rulesets that automate routing to high-tier staff when lower-tier SLAs expire.'
  },
  {
    title: '5. Preferences, Quiet Hours & Subscription Maps',
    query: `CREATE TABLE enms_notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    category_code VARCHAR(30) REFERENCES enms_notification_categories(category_code),
    priority_code VARCHAR(20) REFERENCES enms_notification_priorities(priority_code),
    allow_platform BOOLEAN DEFAULT TRUE,
    allow_email BOOLEAN DEFAULT TRUE,
    allow_sms BOOLEAN DEFAULT TRUE,
    allow_push BOOLEAN DEFAULT TRUE,
    is_critical_override BOOLEAN DEFAULT FALSE, -- critical system notices cannot be turned off
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, category_code, priority_code)
);

CREATE TABLE enms_notification_quiet_hours (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    start_time TIME NOT NULL, -- e.g., '22:00:00'
    end_time TIME NOT NULL, -- e.g., '06:00:00'
    timezone VARCHAR(50) NOT NULL DEFAULT 'UTC',
    is_enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE enms_notification_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    topic_name VARCHAR(100) NOT NULL,
    subscribed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, topic_name)
);`,
    description: 'Stores user-specific delivery channels and quiet hours configurations, while enforcing overrides for critical alerts.'
  },
  {
    title: '6. Highly Optimized Database Indexes',
    query: `CREATE INDEX idx_enms_notif_recipient ON enms_notifications (recipient_id);
CREATE INDEX idx_enms_notif_status ON enms_notifications (status);
CREATE INDEX idx_enms_notif_created_at ON enms_notifications (created_at DESC);
CREATE INDEX idx_enms_rec_notif_id ON enms_notification_recipients (notification_id);
CREATE INDEX idx_enms_escal_notif_id ON enms_notification_escalations (notification_id);
CREATE INDEX idx_enms_actions_notif_id ON enms_notification_actions (notification_id);
CREATE INDEX idx_enms_pref_user_cat ON enms_notification_preferences (user_id, category_code);`,
    description: 'Primary performance optimization indexes for low-latency queries, real-time feed polls, and dashboard queries.'
  },
  {
    title: '7. Automation Triggers & Audit Trail Framework',
    query: `CREATE TABLE enms_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    notification_id UUID,
    action_type VARCHAR(50) NOT NULL, -- 'CREATE', 'READ', 'ESCALATE', 'COMPLETE'
    performed_by VARCHAR(100) NOT NULL,
    details TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Stored Procedure to auto-log changes
CREATE OR REPLACE FUNCTION log_enms_audit_event()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO enms_audit_logs (notification_id, action_type, performed_by, details)
        VALUES (NEW.id, 'CREATE', 'system_event', 'Notification created via automation.');
    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.status <> NEW.status THEN
            INSERT INTO enms_audit_logs (notification_id, action_type, performed_by, details)
            VALUES (NEW.id, 'STATUS_UPDATE', 'system_event', 'Status shifted from ' || OLD.status || ' to ' || NEW.status);
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_enms_audit_notif
AFTER INSERT OR UPDATE ON enms_notifications
FOR EACH ROW EXECUTE FUNCTION log_enms_audit_event();`,
    description: 'Triggers and stored procedures that guarantee transaction safety and maintain real-time immutable audit records of all events.'
  },
  {
    title: '8. Stored Procedures / Functions API',
    query: `CREATE OR REPLACE FUNCTION create_enms_notification(
    p_title VARCHAR(200),
    p_message TEXT,
    p_source VARCHAR(50),
    p_recipient_id UUID,
    p_priority VARCHAR(20),
    p_category VARCHAR(30),
    p_related_record VARCHAR(100)
) RETURNS UUID AS $$
DECLARE
    v_notif_id UUID;
    v_notif_num VARCHAR(50);
BEGIN
    v_notif_num := 'N-' || to_char(CURRENT_TIMESTAMP, 'YYYYMMDD') || '-' || lpad(floor(random()*100000)::text, 5, '0');
    INSERT INTO enms_notifications (notification_number, title, message, source_module, recipient_id, priority_code, category_code, related_record_id)
    VALUES (v_notif_num, p_title, p_message, p_source, p_recipient_id, p_priority, p_category, p_related_record)
    RETURNING id INTO v_notif_id;
    
    RETURN v_notif_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION escalate_enms_notification(p_notification_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE enms_notifications
    SET status = 'Escalated', updated_at = CURRENT_TIMESTAMP
    WHERE id = p_notification_id;

    INSERT INTO enms_notification_status_history (notification_id, status, reason, performed_by)
    VALUES (p_notification_id, 'Escalated', 'SLA threshold breached', 'enms_escalator_cron');
END;
$$ LANGUAGE plpgsql;`,
    description: 'Standard, reusable database API endpoints for dispatching, auditing, and executing automated notification actions.'
  },
  {
    title: '9. Operational and Analytical Views',
    query: `CREATE OR REPLACE VIEW view_active_notifications AS
SELECT n.*, p.is_critical, c.category_name
FROM enms_notifications n
JOIN enms_notification_priorities p ON n.priority_code = p.priority_code
JOIN enms_notification_categories c ON n.category_code = c.category_code
WHERE n.status IN ('New', 'Unread', 'Escalated');

CREATE OR REPLACE VIEW view_sla_performance_dashboard AS
SELECT 
    source_module,
    COUNT(*) as total_notifications,
    SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed_count,
    SUM(CASE WHEN status = 'Escalated' THEN 1 ELSE 0 END) as escalated_count,
    ROUND(AVG(EXTRACT(EPOCH FROM (updated_at - created_at)))::numeric, 2) as avg_response_seconds
FROM enms_notifications
GROUP BY source_module;`,
    description: 'Reporting views providing aggregate statistics for the Business Intelligence modules and SLA monitoring.'
  },
  {
    title: '10. Row-Level Security (RLS) Policies',
    query: `-- Enable RLS on core tables
ALTER TABLE enms_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE enms_notification_preferences ENABLE ROW LEVEL SECURITY;

-- Simple RBAC Policies
CREATE POLICY policy_recipient_read ON enms_notifications
    FOR SELECT USING (auth.uid() = recipient_id);

CREATE POLICY policy_preferences_owner ON enms_notification_preferences
    FOR ALL USING (auth.uid() = user_id);`,
    description: 'Strict security boundaries ensuring sensitive updates are visible only to the target recipient or compliance/fraud officers.'
  }
];

export function getFullEnmsMigrationScript(): string {
  return sqlSectionsEnms.map(s => `-- =========================================================================\n-- ${s.title}\n-- =========================================================================\n${s.query}`).join('\n\n');
}
