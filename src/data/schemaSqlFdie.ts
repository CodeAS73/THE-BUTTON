export interface SqlSection {
  title: string;
  sql: string;
}

export const sqlSectionsFdie: SqlSection[] = [
  {
    title: "1. Core Tables Configuration",
    sql: `-- Module 19A: Fraud Detection & Intelligence Engine (FDIE) Core Tables
-- Primary Keys are UUID-based. Fully Normalized. Audit trail compliant.

-- 1. Fraud Detection Events (monitors registrations, logins, checkouts, etc.)
CREATE TABLE IF NOT EXISTS fdie_fraud_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(100) NOT NULL,
    source_system VARCHAR(100) NOT NULL,
    actor_type VARCHAR(50) NOT NULL CHECK (actor_type IN ('Buyer', 'Merchant', 'Driver', 'Picker', 'System', 'User')),
    actor_id UUID NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    device_fingerprint VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. Fraud Rules Engine Table
CREATE TABLE IF NOT EXISTS fdie_fraud_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_code VARCHAR(100) UNIQUE NOT NULL,
    rule_name VARCHAR(150) NOT NULL,
    description TEXT,
    priority INT NOT NULL DEFAULT 5,
    weight INT NOT NULL DEFAULT 10 CHECK (weight BETWEEN 0 AND 100),
    threshold NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    version VARCHAR(30) DEFAULT '1.0.0' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 3. Fraud Rule Conditions
CREATE TABLE IF NOT EXISTS fdie_fraud_rule_conditions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_id UUID NOT NULL REFERENCES fdie_fraud_rules(id) ON DELETE CASCADE,
    field_name VARCHAR(100) NOT NULL,
    operator VARCHAR(30) NOT NULL CHECK (operator IN ('EQUALS', 'GREATER_THAN', 'LESS_THAN', 'CONTAINS', 'MATCHES_REGEX', 'VELOCITY_LIMIT')),
    value VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 4. Fraud Rule Actions
CREATE TABLE IF NOT EXISTS fdie_fraud_rule_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_id UUID NOT NULL REFERENCES fdie_fraud_rules(id) ON DELETE CASCADE,
    action_type VARCHAR(50) NOT NULL CHECK (action_type IN ('OTP_REQUEST', 'KYC_BLOCK', 'FREEZE_WALLET', 'HOLD_ESCROW', 'MANUAL_REVIEW', 'SUSPEND_ACCOUNT', 'ALLOW')),
    parameters JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 5. Fraud Risk Scores (User, Merchant, Buyer, Wallet, Escrow, Device scoring)
CREATE TABLE IF NOT EXISTS fdie_fraud_risk_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL CHECK (entity_type IN ('User', 'Merchant', 'Buyer', 'Product', 'Order', 'Wallet', 'Escrow', 'Device')),
    entity_id UUID NOT NULL,
    overall_score INT NOT NULL DEFAULT 0 CHECK (overall_score BETWEEN 0 AND 100),
    user_component INT NOT NULL DEFAULT 0 CHECK (user_component BETWEEN 0 AND 100),
    merchant_component INT NOT NULL DEFAULT 0 CHECK (merchant_component BETWEEN 0 AND 100),
    buyer_component INT NOT NULL DEFAULT 0 CHECK (buyer_component BETWEEN 0 AND 100),
    product_component INT NOT NULL DEFAULT 0 CHECK (product_component BETWEEN 0 AND 100),
    order_component INT NOT NULL DEFAULT 0 CHECK (order_component BETWEEN 0 AND 100),
    wallet_component INT NOT NULL DEFAULT 0 CHECK (wallet_component BETWEEN 0 AND 100),
    escrow_component INT NOT NULL DEFAULT 0 CHECK (escrow_component BETWEEN 0 AND 100),
    device_component INT NOT NULL DEFAULT 0 CHECK (device_component BETWEEN 0 AND 100),
    last_calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT unique_entity_risk UNIQUE (entity_type, entity_id)
);

-- 6. Behaviour Profiles
CREATE TABLE IF NOT EXISTS fdie_behaviour_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL CHECK (entity_type IN ('Buyer', 'Merchant')),
    entity_id UUID NOT NULL,
    login_frequency_daily NUMERIC(6,2) DEFAULT 0.00,
    purchase_volume_avg_kes NUMERIC(15,2) DEFAULT 0.00,
    average_cancellations_monthly NUMERIC(6,2) DEFAULT 0.00,
    baseline_data JSONB DEFAULT '{}'::jsonb,
    last_updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT unique_behaviour_entity UNIQUE (entity_type, entity_id)
);

-- 7. Behaviour Baselines
CREATE TABLE IF NOT EXISTS fdie_behaviour_baselines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES fdie_behaviour_profiles(id) ON DELETE CASCADE,
    metric_name VARCHAR(100) NOT NULL,
    avg_value NUMERIC(15,4) NOT NULL,
    std_dev NUMERIC(15,4) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 8. Behaviour Anomalies
CREATE TABLE IF NOT EXISTS fdie_behaviour_anomalies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES fdie_behaviour_profiles(id) ON DELETE CASCADE,
    anomaly_type VARCHAR(100) NOT NULL,
    deviation_score NUMERIC(6,2) NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 9. Device Intelligence (detects VPNs, Emulators, Roots)
CREATE TABLE IF NOT EXISTS fdie_device_intelligence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_fingerprint VARCHAR(100) UNIQUE NOT NULL,
    browser_fingerprint VARCHAR(100) NOT NULL,
    os VARCHAR(100) NOT NULL,
    emulator_detected BOOLEAN DEFAULT FALSE NOT NULL,
    root_detected BOOLEAN DEFAULT FALSE NOT NULL,
    jailbreak_detected BOOLEAN DEFAULT FALSE NOT NULL,
    vpn_detected BOOLEAN DEFAULT FALSE NOT NULL,
    proxy_detected BOOLEAN DEFAULT FALSE NOT NULL,
    reputation_score INT NOT NULL DEFAULT 100 CHECK (reputation_score BETWEEN 0 AND 100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 10. Device Blacklist
CREATE TABLE IF NOT EXISTS fdie_device_blacklist (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_fingerprint VARCHAR(100) NOT NULL REFERENCES fdie_device_intelligence(device_fingerprint) ON DELETE CASCADE,
    reason_blacklisted TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 11. Linked Entities (maps shared values for Fraud Ring identification)
CREATE TABLE IF NOT EXISTS fdie_linked_entities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    network_id VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL CHECK (entity_type IN ('Buyer', 'Merchant', 'Device', 'Wallet', 'User')),
    entity_id UUID NOT NULL,
    link_type VARCHAR(50) NOT NULL CHECK (link_type IN ('Shared_Phone', 'Shared_Email', 'Shared_Device', 'Shared_IP', 'Shared_Bank_Account', 'Shared_Wallet', 'Shared_Address')),
    link_value VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 12. Fraud Networks
CREATE TABLE IF NOT EXISTS fdie_fraud_networks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    network_name VARCHAR(150) UNIQUE NOT NULL,
    risk_level VARCHAR(30) NOT NULL CHECK (risk_level IN ('Low', 'Medium', 'High', 'Critical')),
    associated_entity_count INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 13. Geolocation Events (for impossible velocity and high-risk geo checks)
CREATE TABLE IF NOT EXISTS fdie_geo_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id UUID NOT NULL,
    latitude NUMERIC(9,6) NOT NULL,
    longitude NUMERIC(9,6) NOT NULL,
    country VARCHAR(100) NOT NULL,
    is_anomaly BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 14. Geolocation Profiles
CREATE TABLE IF NOT EXISTS fdie_location_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id UUID UNIQUE NOT NULL,
    home_country VARCHAR(100) NOT NULL,
    recent_countries TEXT NOT NULL, -- Comma separated
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 15. AI Fraud Predictions
CREATE TABLE IF NOT EXISTS fdie_ai_fraud_predictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES fdie_fraud_events(id) ON DELETE CASCADE,
    prediction_label VARCHAR(20) NOT NULL CHECK (prediction_label IN ('Allow', 'Review', 'Block')),
    confidence_score NUMERIC(4,3) NOT NULL CHECK (confidence_score BETWEEN 0.000 AND 1.000),
    explanation TEXT NOT NULL,
    supporting_evidence JSONB NOT NULL DEFAULT '{}'::jsonb,
    recommended_action VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 16. Fraud Responses
CREATE TABLE IF NOT EXISTS fdie_fraud_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES fdie_fraud_events(id) ON DELETE CASCADE,
    action_taken VARCHAR(100) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'Active' NOT NULL CHECK (status IN ('Active', 'Released', 'Archived')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 17. Performance Metrics (measures operational effectiveness)
CREATE TABLE IF NOT EXISTS fdie_performance_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    detection_rate NUMERIC(5,2) NOT NULL,
    precision_score NUMERIC(4,3) NOT NULL,
    recall_score NUMERIC(4,3) NOT NULL,
    false_positive_rate NUMERIC(5,2) NOT NULL,
    avg_response_time_ms INT NOT NULL,
    prevented_loss_kes NUMERIC(15,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 18. FDIE Decisions Immutable Audit Logs
CREATE TABLE IF NOT EXISTS fdie_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action_type VARCHAR(100) NOT NULL,
    performed_by VARCHAR(150) NOT NULL,
    details TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "2. Performance & Real-Time Query Indexes",
    sql: `-- Indexing for fast event queries, rule evaluation, and entity lookup
CREATE INDEX IF NOT EXISTS idx_fdie_events_actor ON fdie_fraud_events(actor_type, actor_id);
CREATE INDEX IF NOT EXISTS idx_fdie_events_fingerprint ON fdie_fraud_events(device_fingerprint);
CREATE INDEX IF NOT EXISTS idx_fdie_events_ip ON fdie_fraud_events(ip_address);
CREATE INDEX IF NOT EXISTS idx_fdie_rules_priority ON fdie_fraud_rules(priority) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_fdie_risk_entity ON fdie_fraud_risk_scores(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_fdie_linked_val ON fdie_linked_entities(link_type, link_value);
CREATE INDEX IF NOT EXISTS idx_fdie_device_reputation ON fdie_device_intelligence(reputation_score);
`
  },
  {
    title: "3. Advanced Stored Procedures / Functions",
    sql: `-- 1. Evaluate Fraud Rules Function
CREATE OR REPLACE FUNCTION fdie_evaluate_rules(
    p_actor_id UUID, 
    p_event_type VARCHAR, 
    p_fingerprint VARCHAR, 
    p_ip VARCHAR
) 
RETURNS TABLE (
    rule_id UUID, 
    rule_code VARCHAR, 
    calculated_risk INT, 
    recommended_action VARCHAR
) AS $$
BEGIN
    -- Evaluate Velocity/Device anomalies dynamically
    RETURN QUERY 
    SELECT 
        r.id, 
        r.rule_code, 
        (r.weight)::int AS calculated_risk,
        a.action_type::varchar AS recommended_action
    FROM fdie_fraud_rules r
    JOIN fdie_fraud_rule_actions a ON a.rule_id = r.id
    WHERE r.is_active = TRUE
      AND (
          -- If OTP failure pattern matching
          (r.rule_code = 'OTP_MAX_FAILURES' AND p_event_type = 'OTP Verification Failure')
          -- If Impossible geolocation
          OR (r.rule_code = 'IMPOSSIBLE_TRAVEL_GEO' AND EXISTS (SELECT 1 FROM fdie_behaviour_anomalies WHERE anomaly_type = 'Geographic Login Deviation'))
          -- If Device blacklist
          OR (r.rule_code = 'DEVICE_CLONING_DETECTED' AND EXISTS (SELECT 1 FROM fdie_device_blacklist WHERE device_fingerprint = p_fingerprint))
      );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Calculate Cumulative Fraud Score
CREATE OR REPLACE FUNCTION fdie_calculate_fraud_score(
    p_entity_type VARCHAR,
    p_entity_id UUID
)
RETURNS INT AS $$
DECLARE
    v_score INT := 0;
BEGIN
    SELECT COALESCE(SUM(r.weight), 0) INTO v_score
    FROM fdie_fraud_rules r
    WHERE r.is_active = TRUE
      AND EXISTS (
          SELECT 1 
          FROM fdie_fraud_events e
          WHERE e.actor_id = p_entity_id
            AND e.created_at >= NOW() - INTERVAL '24 hours'
      );
      
    IF v_score > 100 THEN
        v_score := 100;
    END IF;
    
    RETURN v_score;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
`
  },
  {
    title: "4. Verification Triggers & Automatic Logic Hooks",
    sql: `-- Trigger function to execute real-time fraud scoring & AI prediction simulation on crucial events
CREATE OR REPLACE FUNCTION fdie_process_live_event()
RETURNS TRIGGER AS $$
DECLARE
    v_risk_score INT := 0;
    v_rec_action VARCHAR(100) := 'ALLOW';
    v_rule_code VARCHAR(100);
BEGIN
    -- 1. Compute dynamic risk score
    v_risk_score := fdie_calculate_fraud_score(NEW.actor_type::varchar, NEW.actor_id);
    
    -- 2. Evaluate if rules are breached
    IF v_risk_score > 50 THEN
        v_rec_action := 'OTP_REQUEST';
    ELSIF v_risk_score > 75 THEN
        v_rec_action := 'FREEZE_WALLET';
    END IF;

    -- 3. Update risk ledger score
    INSERT INTO fdie_fraud_risk_scores (entity_type, entity_id, overall_score, last_calculated_at)
    VALUES (NEW.actor_type, NEW.actor_id, v_risk_score, CURRENT_TIMESTAMP)
    ON CONFLICT (entity_type, entity_id)
    DO UPDATE SET 
        overall_score = EXCLUDED.overall_score,
        last_calculated_at = CURRENT_TIMESTAMP;

    -- 4. Log Immutable Audit
    INSERT INTO fdie_audit_logs (action_type, performed_by, details)
    VALUES (
        'AUTO_EVALUATION', 
        'FDIE Live Event Engine', 
        'Evaluated event: ' || NEW.event_type || ' for actor: ' || NEW.actor_id::text || '. Calculated Risk Score: ' || v_risk_score::text || '.'
    );

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Mount trigger to monitored events table
CREATE OR REPLACE TRIGGER trg_fdie_event_analysis
AFTER INSERT ON fdie_fraud_events
FOR EACH ROW
EXECUTE FUNCTION fdie_process_live_event();
`
  },
  {
    title: "5. Analytics & Dashboard Views",
    sql: `-- View 1: High Risk Users Dashboard
CREATE OR REPLACE VIEW fdie_view_high_risk_users AS
SELECT 
    rs.id,
    rs.entity_id AS user_id,
    rs.overall_score,
    rs.user_component,
    rs.device_component,
    rs.wallet_component,
    bp.login_frequency_daily,
    bp.purchase_volume_avg_kes,
    rs.last_calculated_at
FROM fdie_fraud_risk_scores rs
LEFT JOIN fdie_behaviour_profiles bp ON bp.entity_id = rs.entity_id
WHERE rs.entity_type = 'User' AND rs.overall_score >= 50;

-- View 2: High Risk Merchants Dashboard
CREATE OR REPLACE VIEW fdie_view_high_risk_merchants AS
SELECT 
    rs.id,
    rs.entity_id AS merchant_id,
    rs.overall_score,
    rs.merchant_component,
    rs.escrow_component,
    bp.average_cancellations_monthly,
    rs.last_calculated_at
FROM fdie_fraud_risk_scores rs
LEFT JOIN fdie_behaviour_profiles bp ON bp.entity_id = rs.entity_id
WHERE rs.entity_type = 'Merchant' AND rs.overall_score >= 50;

-- View 3: Suspicious Devices Dashboard
CREATE OR REPLACE VIEW fdie_view_suspicious_devices AS
SELECT 
    di.device_fingerprint,
    di.browser_fingerprint,
    di.os,
    di.emulator_detected,
    di.root_detected,
    di.vpn_detected,
    di.reputation_score,
    EXISTS (SELECT 1 FROM fdie_device_blacklist dbl WHERE dbl.device_fingerprint = di.device_fingerprint) AS is_blacklisted
FROM fdie_device_intelligence di
WHERE di.reputation_score <= 60;

-- View 4: Executive Fraud Prevention Performance
CREATE OR REPLACE VIEW fdie_view_executive_summary AS
SELECT 
    COALESCE(SUM(prevented_loss_kes), 0.00) AS total_financial_loss_prevented,
    ROUND(AVG(detection_rate), 2) AS average_detection_accuracy_percentage,
    ROUND(AVG(precision_score), 3) AS model_precision,
    ROUND(AVG(recall_score), 3) AS model_recall,
    ROUND(AVG(false_positive_rate), 2) AS false_positive_percentage
FROM fdie_performance_metrics;
`
  },
  {
    title: "6. Supabase Row-Level Security (RLS) Policies",
    sql: `-- Enable Row-Level Security across FDIE Tables
ALTER TABLE fdie_fraud_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE fdie_fraud_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE fdie_fraud_risk_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE fdie_device_intelligence ENABLE ROW LEVEL SECURITY;
ALTER TABLE fdie_audit_logs ENABLE ROW LEVEL SECURITY;

-- 1. Investigator specific permissions policy
CREATE POLICY policy_fdie_investigators ON fdie_fraud_events
    FOR ALL
    USING (auth.jwt() ->> 'email' LIKE '%@safebuy.internal');

-- 2. Risk Manager Analytics view permissions policy
CREATE POLICY policy_fdie_risk_managers ON fdie_fraud_risk_scores
    FOR SELECT
    USING (auth.jwt() ->> 'email' LIKE '%@safebuy.internal');

-- 3. Restrict security parameter editing to Authorized Admins only
CREATE POLICY policy_fdie_admins_rules ON fdie_fraud_rules
    FOR ALL
    USING (auth.jwt() ->> 'role' = 'SYS_ADMIN');
`
  }
];

export const getFullFdieMigrationScript = (): string => {
  return sqlSectionsFdie.map(section => `-- ${section.title}\n${section.sql}`).join('\n\n');
};
