import { SqlSection } from './schemaSql';

export const sqlSectionsCmoe: SqlSection[] = [
  {
    id: 'cmoe_message_master',
    title: '14.1 Message Master',
    description: 'Central registry of all communications, tracking recipient, sender, event source, module, channel, priority, status, scheduling, and delivery timestamps.',
    code: `-- ============================================================================
-- CMOE SECTION 1: MESSAGE MASTER & CONFIGURATIONS
-- ============================================================================

-- 1.1 MESSAGE PRIORITIES
CREATE TABLE IF NOT EXISTS cmoe_message_priorities (
    priority_code VARCHAR(20) PRIMARY KEY,
    priority_name VARCHAR(50) NOT NULL,
    dispatch_sla_seconds INTEGER NOT NULL,
    bypass_queue BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.2 MESSAGE CATEGORIES
CREATE TABLE IF NOT EXISTS cmoe_message_categories (
    category_code VARCHAR(30) PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL,
    description TEXT,
    is_opt_outable BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.3 CENTRAL MESSAGES MASTER Registry
CREATE TABLE IF NOT EXISTS cmoe_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_number VARCHAR(50) UNIQUE NOT NULL,
    recipient_id UUID NOT NULL, -- references users(id) or contacts
    recipient_type VARCHAR(30) NOT NULL CHECK (recipient_type IN ('Buyer', 'Merchant', 'Courier', 'Picker', 'Staff', 'System')),
    sender_id UUID, -- NULL if system-generated
    event_source VARCHAR(100) NOT NULL, -- e.g. 'order.placed', 'escrow.funded', 'mfa.otp'
    related_module VARCHAR(50) NOT NULL CHECK (related_module IN ('Users_Identity', 'Merchant_Management', 'Buyer_Management', 'PIM', 'OMS', 'ETOE', 'Wallet_Management', 'Transaction_Management', 'Revenue_Fee', 'LPMS', 'DRMS', 'IIPMS', 'OTP_Auth', 'CRM', 'Finance', 'BI_Analytics', 'Fraud_AML')),
    related_record_id VARCHAR(100), -- e.g. order_id, escrow_id, wallet_id
    channel VARCHAR(30) NOT NULL CHECK (channel IN ('SMS', 'Platform_Notification', 'Email', 'Push_Notification', 'WhatsApp', 'Voice_Call')),
    priority VARCHAR(20) NOT NULL REFERENCES cmoe_message_priorities(priority_code),
    status VARCHAR(30) NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Queued', 'In_Transit', 'Sent', 'Delivered', 'Read', 'Failed', 'Expired', 'Cancelled', 'Retrying', 'Dead_Letter')),
    scheduled_time TIMESTAMPTZ, -- NULL if immediate
    delivery_time TIMESTAMPTZ,
    retry_count INTEGER NOT NULL DEFAULT 0 CHECK (retry_count >= 0),
    max_retries INTEGER NOT NULL DEFAULT 3,
    correlation_id UUID,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.4 MESSAGE STATUS HISTORY LOG
CREATE TABLE IF NOT EXISTS cmoe_message_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id UUID NOT NULL REFERENCES cmoe_messages(id) ON DELETE CASCADE,
    previous_status VARCHAR(30),
    new_status VARCHAR(30) NOT NULL,
    changed_by VARCHAR(100) NOT NULL DEFAULT 'System',
    reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'cmoe_message_templates',
    title: '14.2 Message Templates & Localisations',
    description: 'Implements reusable structures for Registration, OTP, Order confirmations, Escrow actions, Flash Sales, and Refunds across multiple languages.',
    code: `-- ============================================================================
-- CMOE SECTION 2: TEMPLATE ENGINE & LOCALISATIONS
-- ============================================================================

-- 2.1 TEMPLATES REGISTER
CREATE TABLE IF NOT EXISTS cmoe_message_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_code VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'OTP_SMS', 'ORDER_CONFIRM_EMAIL'
    category_code VARCHAR(30) NOT NULL REFERENCES cmoe_message_categories(category_code),
    name VARCHAR(150) NOT NULL,
    description TEXT,
    default_language VARCHAR(10) NOT NULL DEFAULT 'en',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.2 TEMPLATE VERSIONS
CREATE TABLE IF NOT EXISTS cmoe_template_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id UUID NOT NULL REFERENCES cmoe_message_templates(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL CHECK (version_number > 0),
    subject_template TEXT, -- Only for email/push, NULL for SMS
    body_template TEXT NOT NULL,
    compiled_ast JSONB, -- Pre-compiled template structure if needed
    created_by VARCHAR(100) NOT NULL,
    is_live BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_template_version UNIQUE (template_id, version_number)
);

-- 2.3 TEMPLATE LOCALISATIONS
CREATE TABLE IF NOT EXISTS cmoe_template_localisations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_version_id UUID NOT NULL REFERENCES cmoe_template_versions(id) ON DELETE CASCADE,
    language_code VARCHAR(10) NOT NULL, -- 'en', 'sw', 'fr', etc.
    localised_subject TEXT,
    localised_body TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_version_lang UNIQUE (template_version_id, language_code)
);

-- 2.4 TEMPLATE VARIABLES DEFAULTS
CREATE TABLE IF NOT EXISTS cmoe_template_variables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id UUID NOT NULL REFERENCES cmoe_message_templates(id) ON DELETE CASCADE,
    variable_name VARCHAR(50) NOT NULL, -- e.g. '{{OTP_CODE}}', '{{BUYER_NAME}}'
    description TEXT,
    is_required BOOLEAN NOT NULL DEFAULT true,
    default_value TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_template_var UNIQUE (template_id, variable_name)
);`
  },
  {
    id: 'cmoe_sms_management',
    title: '14.3 SMS Management',
    description: 'Manages SMS delivery gateways, costs, latency, retry structures, and supports providers like Onfon, Africa’s Talking, Twilio, and Infobip.',
    code: `-- ============================================================================
-- CMOE SECTION 3: SMS GATEWAY & MESSAGE REGISTRY
-- ============================================================================

-- 3.1 SMS GATEWAY PROVIDERS
CREATE TABLE IF NOT EXISTS cmoe_sms_gateway_providers (
    provider_id VARCHAR(30) PRIMARY KEY, -- 'Onfon', 'AfricasTalking', 'Twilio', 'Infobip'
    provider_name VARCHAR(100) NOT NULL,
    api_endpoint VARCHAR(255) NOT NULL,
    backup_endpoint VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.2 SMS GATEWAY CONFIGURATION
CREATE TABLE IF NOT EXISTS cmoe_sms_gateway_configurations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id VARCHAR(30) NOT NULL REFERENCES cmoe_sms_gateway_providers(provider_id),
    country_code VARCHAR(5) NOT NULL DEFAULT '+254', -- Country code priority
    cost_per_sms NUMERIC(10,4) NOT NULL CHECK (cost_per_sms >= 0.0),
    avg_latency_seconds NUMERIC(5,2) NOT NULL DEFAULT 1.5,
    success_rate_percent NUMERIC(5,2) NOT NULL DEFAULT 100.0,
    priority_weight INTEGER NOT NULL DEFAULT 1 CHECK (priority_weight >= 1),
    max_payload_length_chars INTEGER NOT NULL DEFAULT 160,
    sender_id_alphanumeric VARCHAR(20) NOT NULL DEFAULT 'SAFEBUY',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.3 SMS MESSAGES Registry
CREATE TABLE IF NOT EXISTS cmoe_sms_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id UUID NOT NULL UNIQUE REFERENCES cmoe_messages(id) ON DELETE CASCADE,
    recipient_mobile VARCHAR(25) NOT NULL,
    sms_body VARCHAR(1000) NOT NULL,
    provider_id VARCHAR(30) NOT NULL REFERENCES cmoe_sms_gateway_providers(provider_id),
    provider_reference_id VARCHAR(100),
    delivery_status VARCHAR(30) NOT NULL DEFAULT 'Pending' CHECK (delivery_status IN ('Pending', 'Sent_To_Gateway', 'Delivered_To_Handset', 'Undelivered', 'Bounced', 'Failed_Retry')),
    cost_charged NUMERIC(10,4) NOT NULL DEFAULT 0.0,
    latency_ms INTEGER,
    error_code VARCHAR(30),
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.4 SMS DELIVERY LOGS
CREATE TABLE IF NOT EXISTS cmoe_sms_delivery_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sms_message_id UUID NOT NULL REFERENCES cmoe_sms_messages(id) ON DELETE CASCADE,
    attempt_number INTEGER NOT NULL CHECK (attempt_number > 0),
    provider_id VARCHAR(30) NOT NULL REFERENCES cmoe_sms_gateway_providers(provider_id),
    gateway_response TEXT,
    status_reported VARCHAR(50) NOT NULL,
    latency_ms INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'cmoe_platform_notifications',
    title: '14.4 Platform & In-App Notifications',
    description: 'Powers platform notifications for Merchants, Couriers, Pickers, Buyers, and Staff with user preferences, notifications reads, and groups.',
    code: `-- ============================================================================
-- CMOE SECTION 4: PLATFORM NOTIFICATIONS
-- ============================================================================

-- 4.1 NOTIFICATION GROUPS
CREATE TABLE IF NOT EXISTS cmoe_notification_groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    group_name VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'MERCHANT_DISPATCH', 'BUYER_ESCROW'
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.2 USER NOTIFICATION PREFERENCES
CREATE TABLE IF NOT EXISTS cmoe_notification_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_code VARCHAR(30) NOT NULL REFERENCES cmoe_message_categories(category_code),
    enable_sms BOOLEAN NOT NULL DEFAULT true,
    enable_email BOOLEAN NOT NULL DEFAULT true,
    enable_push BOOLEAN NOT NULL DEFAULT true,
    enable_platform BOOLEAN NOT NULL DEFAULT true,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_user_notification_preference UNIQUE (user_id, category_code)
);

-- 4.3 PLATFORM NOTIFICATIONS REGISTRY
CREATE TABLE IF NOT EXISTS cmoe_platform_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id UUID UNIQUE REFERENCES cmoe_messages(id) ON DELETE CASCADE,
    recipient_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    action_url VARCHAR(255), -- Deep link inside platform
    is_read BOOLEAN NOT NULL DEFAULT false,
    read_at TIMESTAMPTZ,
    is_archived BOOLEAN NOT NULL DEFAULT false,
    archived_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.4 NOTIFICATION READS & ACKNOWLEDGEMENTS
CREATE TABLE IF NOT EXISTS cmoe_notification_reads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    notification_id UUID NOT NULL REFERENCES cmoe_platform_notifications(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ip_address VARCHAR(50),
    user_agent VARCHAR(255),
    acknowledged_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'cmoe_email_management',
    title: '14.5 Email Management',
    description: 'Registry for tracking transactional, support, and marketing emails. Tracks attachments, delivery status, bounces, and opens.',
    code: `-- ============================================================================
-- CMOE SECTION 5: EMAIL MANAGEMENT
-- ============================================================================

-- 5.1 EMAIL MESSAGES LOG
CREATE TABLE IF NOT EXISTS cmoe_email_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id UUID NOT NULL UNIQUE REFERENCES cmoe_messages(id) ON DELETE CASCADE,
    recipient_email VARCHAR(255) NOT NULL,
    sender_email VARCHAR(255) NOT NULL DEFAULT 'no-reply@safebuy.internal',
    subject VARCHAR(255) NOT NULL,
    html_body TEXT NOT NULL,
    text_body TEXT,
    email_type VARCHAR(30) NOT NULL CHECK (email_type IN ('Transactional', 'Marketing', 'Operational', 'Support')),
    delivery_status VARCHAR(30) NOT NULL DEFAULT 'Pending' CHECK (delivery_status IN ('Pending', 'Processing', 'Sent', 'Delivered', 'Bounced', 'Rejected_Spam_Complaint', 'Failed')),
    provider_id VARCHAR(50) NOT NULL DEFAULT 'SendGrid', -- e.g. SendGrid, Mailgun, Postmark
    provider_message_id VARCHAR(100),
    bounced_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.2 EMAIL ATTACHMENTS
CREATE TABLE IF NOT EXISTS cmoe_email_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email_message_id UUID NOT NULL REFERENCES cmoe_email_messages(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_size_bytes INTEGER NOT NULL CHECK (file_size_bytes > 0),
    content_type VARCHAR(100) NOT NULL, -- e.g. 'application/pdf'
    storage_path VARCHAR(255) NOT NULL, -- cloud storage uri
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.3 EMAIL DELIVERY LOGS (Tethers to SMTP hooks/webhooks)
CREATE TABLE IF NOT EXISTS cmoe_email_delivery_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email_message_id UUID NOT NULL REFERENCES cmoe_email_messages(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('processed', 'dropped', 'delivered', 'deferred', 'bounce', 'open', 'click', 'spamreport', 'unsubscribe')),
    ip_address VARCHAR(50),
    user_agent VARCHAR(255),
    payload JSONB, -- raw gateway webhook payload
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'cmoe_queues_and_policies',
    title: '14.6 Message Queues & Delivery Rules',
    description: 'Implements routing rules, delivery policies, escalation setups, and active message queuing structures.',
    code: `-- ============================================================================
-- CMOE SECTION 6: QUEUES, POLICIES & ESCLATIONS
-- ============================================================================

-- 6.1 COMMUNICATION RULES CATALOGUE
CREATE TABLE IF NOT EXISTS cmoe_communication_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_role VARCHAR(30) NOT NULL CHECK (recipient_role IN ('Buyer', 'Merchant', 'Courier', 'Picker', 'Staff', 'Finance', 'CRM', 'Admin')),
    event_source VARCHAR(100) NOT NULL, -- e.g. 'order.placed', 'mfa.otp'
    primary_channel VARCHAR(30) NOT NULL CHECK (primary_channel IN ('SMS', 'Platform_Notification', 'Email', 'Push_Notification')),
    fallback_channel VARCHAR(30) CHECK (fallback_channel IN ('SMS', 'Platform_Notification', 'Email', 'Push_Notification')),
    retry_policy_hours INTEGER DEFAULT 24,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.2 DELIVERIES POLICIES
CREATE TABLE IF NOT EXISTS cmoe_delivery_policies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    policy_name VARCHAR(100) UNIQUE NOT NULL,
    max_retries INTEGER NOT NULL DEFAULT 3,
    retry_interval_seconds INTEGER NOT NULL DEFAULT 300,
    failover_on_gateway_error BOOLEAN NOT NULL DEFAULT true,
    quiet_hours_start TIME, -- For marketing/non-essential
    quiet_hours_end TIME,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.3 ACTIVE MESSAGE QUEUE
CREATE TABLE IF NOT EXISTS cmoe_message_queue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id UUID NOT NULL UNIQUE REFERENCES cmoe_messages(id) ON DELETE CASCADE,
    next_attempt_at TIMESTAMPTZ NOT NULL,
    current_attempt_count INTEGER NOT NULL DEFAULT 0,
    locked_by_worker VARCHAR(100),
    locked_until TIMESTAMPTZ,
    queue_priority INTEGER NOT NULL DEFAULT 5 CHECK (queue_priority BETWEEN 1 AND 10), -- 1 highest, 10 lowest
    payload_json JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.4 RETRY QUEUE
CREATE TABLE IF NOT EXISTS cmoe_retry_queue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id UUID NOT NULL REFERENCES cmoe_messages(id) ON DELETE CASCADE,
    last_error_message TEXT,
    backoff_factor_seconds INTEGER NOT NULL DEFAULT 120,
    retry_scheduled_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.5 DEAD LETTER QUEUE (Non-recoverable processing errors)
CREATE TABLE IF NOT EXISTS cmoe_dead_letter_queue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id UUID NOT NULL UNIQUE REFERENCES cmoe_messages(id) ON DELETE CASCADE,
    failure_reason_code VARCHAR(50) NOT NULL,
    detailed_error TEXT,
    discarded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_manually_inspected BOOLEAN NOT NULL DEFAULT false,
    inspected_by VARCHAR(100),
    inspected_at TIMESTAMPTZ
);`
  },
  {
    id: 'cmoe_telemetry_analytics_rls',
    title: '14.7 Stored Procedures, Views, & Security Rules (RLS)',
    description: 'Maintains immutable communication telemetry trails, audit logging hooks, views for operations dashboards, and RLS policies.',
    code: `-- ============================================================================
-- CMOE SECTION 7: PROCEDURES, TRIGGERS & POLICIES
-- ============================================================================

-- 7.1 COMMUNICATION EVENTS TELEMETRY
CREATE TABLE IF NOT EXISTS cmoe_communication_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id UUID NOT NULL REFERENCES cmoe_messages(id) ON DELETE CASCADE,
    event_type VARCHAR(30) NOT NULL CHECK (event_type IN ('Queued', 'Sent', 'Delivered', 'Read', 'Failed', 'Expired', 'Cancelled', 'Retried')),
    ip_address VARCHAR(50),
    user_agent VARCHAR(255),
    additional_data JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7.2 REPORTING VIEW: Pending & Failed Message Queues
CREATE OR REPLACE VIEW cmoe_vw_queue_status AS
SELECT 
    m.id AS message_id,
    m.message_number,
    m.recipient_type,
    m.channel,
    m.status,
    m.priority,
    mq.next_attempt_at,
    mq.current_attempt_count,
    rq.retry_scheduled_at,
    dlq.failure_reason_code,
    m.created_at
FROM cmoe_messages m
LEFT JOIN cmoe_message_queue mq ON m.id = mq.message_id
LEFT JOIN cmoe_retry_queue rq ON m.id = rq.message_id
LEFT JOIN cmoe_dead_letter_queue dlq ON m.id = dlq.message_id;

-- 7.3 REPORTING VIEW: Gateway Performance Metrics
CREATE OR REPLACE VIEW cmoe_vw_gateway_slas AS
SELECT 
    provider_id,
    COUNT(id) AS total_dispatched,
    SUM(CASE WHEN delivery_status = 'Delivered_To_Handset' THEN 1 ELSE 0 END) AS total_delivered,
    AVG(latency_ms) AS avg_latency_ms,
    SUM(cost_charged) AS total_spent
FROM cmoe_sms_messages
GROUP BY provider_id;

-- 7.4 REUSABLE PROCEDURE: CREATE MESSAGE ENGINE
CREATE OR REPLACE FUNCTION cmoe_create_message(
    p_recipient_id UUID,
    p_recipient_type VARCHAR(30),
    p_sender_id UUID,
    p_event_source VARCHAR(100),
    p_module VARCHAR(50),
    p_record_id VARCHAR(100),
    p_priority_code VARCHAR(20),
    p_payload JSONB
) RETURNS UUID AS $$
DECLARE
    v_msg_id UUID;
    v_channel VARCHAR(30);
    v_msg_num VARCHAR(50);
BEGIN
    -- Determine delivery channel dynamically based on delivery policies and user preference
    SELECT primary_channel INTO v_channel 
    FROM cmoe_communication_rules 
    WHERE recipient_role = p_recipient_type::VARCHAR AND event_source = p_event_source AND is_active = true
    LIMIT 1;
    
    -- Default fallback if no custom routing exists
    IF v_channel IS NULL THEN
        IF p_recipient_type = 'Buyer' THEN
            v_channel := 'SMS';
        ELSE
            v_channel := 'Platform_Notification';
        END IF;
    END IF;

    -- Generate human-readable message number
    v_msg_num := 'MSG-' || to_char(CURRENT_TIMESTAMP, 'YYYYMMDD') || '-' || LPAD((FLOOR(RANDOM() * 900000) + 100000)::TEXT, 6, '0');
    v_msg_id := uuid_generate_v4();

    -- Insert message
    INSERT INTO cmoe_messages (id, message_number, recipient_id, recipient_type, sender_id, event_source, related_module, related_record_id, channel, priority, status)
    VALUES (v_msg_id, v_msg_num, p_recipient_id, p_recipient_type, p_sender_id, p_event_source, p_module, p_record_id, v_channel, p_priority_code, 'Queued');

    -- Insert into active processing queue
    INSERT INTO cmoe_message_queue (message_id, next_attempt_at, queue_priority, payload_json)
    VALUES (v_msg_id, CURRENT_TIMESTAMP, 5, p_payload);

    -- Log Queue Event
    INSERT INTO cmoe_communication_events (message_id, event_type, additional_data)
    VALUES (v_msg_id, 'Queued', p_payload);

    RETURN v_msg_id;
END;
$$ LANGUAGE plpgsql;

-- 7.5 ROW LEVEL SECURITY POLICIES
ALTER TABLE cmoe_messages ENABLE ROW_LEVEL SECURITY;
ALTER TABLE cmoe_platform_notifications ENABLE ROW_LEVEL SECURITY;

-- 7.5.1 Buyers can see messages only addressed to them
CREATE POLICY buyer_messages_policy ON cmoe_messages
    FOR SELECT USING (recipient_id = auth.uid() AND recipient_type = 'Buyer');

-- 7.5.2 Staff / CRM / System Administrators have wider read but limited writes
CREATE POLICY system_staff_policy ON cmoe_messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users u 
            WHERE u.id = auth.uid() AND u.user_type IN ('Staff', 'Admin')
        )
    );`
  }
];

export const getFullCmoeMigrationScript = (): string => {
  return sqlSectionsCmoe.map(section => `-- ${section.title}\n-- ${section.description}\n\n${section.code}`).join('\n\n-- ' + '='.repeat(60) + '\n\n');
};
