import { SqlSection } from './schemaSql';

export const sqlSectionsIvotas: SqlSection[] = [
  {
    id: 'ivotas_auth_methods',
    title: '13.1 Authentication Methods & Enrollment',
    description: 'Establishes the available multi-factor authentication methods, user enrollment mapping, and custom authentication preferences.',
    code: `-- ==========================================
-- IVOTAS SECTION 1: AUTHENTICATION METHODS
-- ==========================================

-- 1.1 AUTHENTICATION METHODS CATALOG
CREATE TABLE IF NOT EXISTS ivotas_authentication_methods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(30) UNIQUE NOT NULL CHECK (code IN ('SMS_OTP', 'EMAIL_OTP', 'TOTP_AUTH', 'PUSH_APP', 'BACKUP_CODES', 'PASSKEY', 'HARDWARE_KEY')),
    name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.2 USER ENROLLED AUTHENTICATION METHODS
CREATE TABLE IF NOT EXISTS ivotas_user_authentication_methods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    method_code VARCHAR(30) NOT NULL REFERENCES ivotas_authentication_methods(code) ON DELETE RESTRICT,
    priority_order INTEGER NOT NULL DEFAULT 1 CHECK (priority_order > 0),
    status VARCHAR(30) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Pending_Verification')),
    verification_status VARCHAR(30) NOT NULL DEFAULT 'Unverified' CHECK (verification_status IN ('Unverified', 'Verified')),
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMPTZ,
    CONSTRAINT uq_user_method UNIQUE (user_id, method_code)
);

-- 1.3 USER AUTHENTICATION PREFERENCES
CREATE TABLE IF NOT EXISTS ivotas_authentication_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    preferred_method_code VARCHAR(30) NOT NULL REFERENCES ivotas_authentication_methods(code) ON DELETE RESTRICT,
    mfa_enforced BOOLEAN NOT NULL DEFAULT false,
    default_delivery_channel VARCHAR(30) NOT NULL DEFAULT 'SMS' CHECK (default_delivery_channel IN ('SMS', 'Email', 'Push', 'App')),
    remember_device_days INTEGER NOT NULL DEFAULT 30 CHECK (remember_device_days >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'ivotas_otp_requests',
    title: '13.2 OTP Generation & Delivery Attempts',
    description: 'Tracks short-term one-time-password requests, delivery logs, gateway status responses, and validation status.',
    code: `-- ==========================================
-- IVOTAS SECTION 2: OTP REQUESTS & TOKENS
-- ==========================================

-- 2.1 OTP REQUESTS REGISTRY
CREATE TABLE IF NOT EXISTS ivotas_otp_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    channel VARCHAR(30) NOT NULL CHECK (channel IN ('SMS', 'Email', 'Push')),
    purpose VARCHAR(50) NOT NULL CHECK (purpose IN ('Login', 'PasswordReset', 'EmailChange', 'PhoneChange', 'DeviceRegistration', 'EscrowRelease', 'DeliveryConfirmation', 'WalletPayout', 'MerchantOnboarding', 'DriverOnboarding', 'PickerOnboarding', 'HighValueTxApproval', 'AdminOverride')),
    destination VARCHAR(255) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    attempt_count INTEGER NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
    status VARCHAR(30) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Verified', 'Expired', 'Failed_BruteForce')),
    device_id UUID,
    ip_address VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.2 OTP REQUEST HISTORY
CREATE TABLE IF NOT EXISTS ivotas_otp_request_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    otp_request_id UUID NOT NULL REFERENCES ivotas_otp_requests(id) ON DELETE CASCADE,
    action_taken VARCHAR(50) NOT NULL CHECK (action_taken IN ('Created', 'Sent', 'Failed_Delivery', 'Retried', 'Expired')),
    details TEXT NOT NULL,
    performed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.3 OTP TOKENS (Secure Hashed Storage)
CREATE TABLE IF NOT EXISTS ivotas_otp_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    otp_request_id UUID NOT NULL UNIQUE REFERENCES ivotas_otp_requests(id) ON DELETE CASCADE,
    code_hash VARCHAR(255) NOT NULL,
    salt VARCHAR(100) NOT NULL,
    is_used BOOLEAN NOT NULL DEFAULT false,
    validated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ NOT NULL
);`
  },
  {
    id: 'ivotas_validation_and_events',
    title: '13.3 OTP Validation & Verification Outcomes',
    description: 'Maintains audit history of token validations, failed attempts, and high-value verification events.',
    code: `-- ==========================================
-- IVOTAS SECTION 3: VALIDATION & AUDIT EVENTS
-- ==========================================

-- 3.1 OTP VALIDATION HISTORY
CREATE TABLE IF NOT EXISTS ivotas_otp_validation_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    otp_request_id UUID NOT NULL REFERENCES ivotas_otp_requests(id) ON DELETE CASCADE,
    is_successful BOOLEAN NOT NULL,
    entered_code_hash VARCHAR(255) NOT NULL,
    ip_address VARCHAR(50) NOT NULL,
    user_agent VARCHAR(255) NOT NULL,
    validated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.2 OTP FAILURES COMPENDIUM
CREATE TABLE IF NOT EXISTS ivotas_otp_failures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose VARCHAR(100) NOT NULL,
    ip_address VARCHAR(50) NOT NULL,
    user_agent VARCHAR(255) NOT NULL,
    failure_reason TEXT NOT NULL,
    failed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.3 SYSTEM AUTHENTICATION EVENTS
CREATE TABLE IF NOT EXISTS ivotas_authentication_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('Login_Success', 'Login_Mfa_Required', 'Mfa_Success', 'Mfa_Failed', 'Sensitive_Action_Approved', 'Sensitive_Action_Denied', 'Suspicious_Login', 'Lockout_Triggered')),
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('Info', 'Warning', 'Critical')),
    ip_address VARCHAR(50) NOT NULL,
    user_agent VARCHAR(255) NOT NULL,
    correlation_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.4 LOGIN VERIFICATIONS MAPPING
CREATE TABLE IF NOT EXISTS ivotas_login_verifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    login_attempt_id UUID NOT NULL, -- references login_attempts(id)
    mfa_method_code VARCHAR(30) NOT NULL REFERENCES ivotas_authentication_methods(code),
    is_completed BOOLEAN NOT NULL DEFAULT false,
    completed_at TIMESTAMPTZ
);

-- 3.5 SENSITIVE OPERATIONS VERIFICATIONS
CREATE TABLE IF NOT EXISTS ivotas_sensitive_action_verifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action_type VARCHAR(100) NOT NULL,
    resource_id VARCHAR(100) NOT NULL,
    security_level VARCHAR(30) NOT NULL CHECK (security_level IN ('Standard', 'Elevated', 'Maximum')),
    is_verified BOOLEAN NOT NULL DEFAULT false,
    otp_request_id UUID REFERENCES ivotas_otp_requests(id) ON DELETE SET NULL,
    verified_at TIMESTAMPTZ
);`
  },
  {
    id: 'ivotas_trusted_devices',
    title: '13.4 Trusted Devices & Fingerprints',
    description: 'Enables browser recognition, registration of physical user hardware, and device verification histories.',
    code: `-- ==========================================
-- IVOTAS SECTION 4: TRUSTED DEVICES
-- ==========================================

-- 4.1 TRUSTED DEVICES MAIN TABLE
CREATE TABLE IF NOT EXISTS ivotas_trusted_devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_name VARCHAR(150) NOT NULL,
    operating_system VARCHAR(50) NOT NULL,
    browser VARCHAR(50) NOT NULL,
    fingerprint VARCHAR(255) NOT NULL,
    trust_status VARCHAR(30) NOT NULL DEFAULT 'Trusted' CHECK (trust_status IN ('Trusted', 'Untrusted', 'Pending_Verification')),
    registered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_activity_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_user_device_fingerprint UNIQUE (user_id, fingerprint)
);

-- 4.2 MOBILE/FINGERPRINT DEVICE REGISTRATIONS
CREATE TABLE IF NOT EXISTS ivotas_device_registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id UUID NOT NULL,
    registration_token VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    registered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.3 DEVICE FINGERPRINTS RAW META
CREATE TABLE IF NOT EXISTS ivotas_device_fingerprints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID NOT NULL,
    screen_resolution VARCHAR(30) NOT NULL,
    fonts_hash VARCHAR(100) NOT NULL,
    plugins_hash VARCHAR(100) NOT NULL,
    canvas_fingerprint TEXT NOT NULL,
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.4 DEVICE VERIFICATION RECORD HISTORY
CREATE TABLE IF NOT EXISTS ivotas_device_verification_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID NOT NULL,
    verification_type VARCHAR(50) NOT NULL CHECK (verification_type IN ('OTP', 'Push_Approval', 'Manual_Admin')),
    status VARCHAR(30) NOT NULL CHECK (status IN ('Passed', 'Failed')),
    verified_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'ivotas_risk_and_gateways',
    title: '13.5 Risk Control & Delivery Gateways',
    description: 'Applies automated velocity limits, geolocation risk scoring, blocklists, and maps sms/email delivery gateway logs.',
    code: `-- ==========================================
-- IVOTAS SECTION 5: RISK CONTROL & CHANNELS
-- ==========================================

-- 5.1 AUTHENTICATION RISK SCORING ENGINE
CREATE TABLE IF NOT EXISTS ivotas_authentication_risk_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id UUID,
    ip_address VARCHAR(50) NOT NULL,
    geographic_location VARCHAR(150) NOT NULL,
    impossible_travel_detected BOOLEAN NOT NULL DEFAULT false,
    velocity_violation BOOLEAN NOT NULL DEFAULT false,
    overall_risk_score INTEGER NOT NULL DEFAULT 0 CHECK (overall_risk_score BETWEEN 0 AND 100),
    risk_classification VARCHAR(30) NOT NULL CHECK (risk_classification IN ('Low', 'Medium', 'High', 'Critical')),
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.2 OTP REQUESTS RATE LIMITS (Brute-force protection)
CREATE TABLE IF NOT EXISTS ivotas_otp_rate_limits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ip_address VARCHAR(50) NOT NULL,
    action_type VARCHAR(30) NOT NULL CHECK (action_type IN ('OTP_Request', 'OTP_Validation')),
    window_start TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    request_count INTEGER NOT NULL DEFAULT 1 CHECK (request_count >= 0),
    max_allowed INTEGER NOT NULL DEFAULT 5,
    is_blocked BOOLEAN NOT NULL DEFAULT false
);

-- 5.3 SUSPICIOUS AUTH EVENTS
CREATE TABLE IF NOT EXISTS ivotas_suspicious_authentication_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    event_description TEXT NOT NULL,
    risk_factors VARCHAR(100)[] NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('Medium', 'High', 'Critical')),
    ip_address VARCHAR(50) NOT NULL,
    resolved_status VARCHAR(30) NOT NULL DEFAULT 'Investigating' CHECK (resolved_status IN ('Investigating', 'Dismissed', 'Confirmed_Fraud', 'User_Locked')),
    resolved_by VARCHAR(100),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.4 BLOCKED AUTHENTICATION ATTEMPTS (IP Ban/User Hold)
CREATE TABLE IF NOT EXISTS ivotas_blocked_authentication_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ip_address VARCHAR(50) NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    block_reason TEXT NOT NULL,
    blocked_until TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.5 OTP DELIVERY CHANNELS CATALOG
CREATE TABLE IF NOT EXISTS ivotas_otp_delivery_channels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    channel_type VARCHAR(30) NOT NULL CHECK (channel_type IN ('SMS', 'Email', 'Push')),
    provider_name VARCHAR(100) NOT NULL,
    priority_weight INTEGER NOT NULL DEFAULT 1 CHECK (priority_weight > 0),
    is_enabled BOOLEAN NOT NULL DEFAULT true,
    success_rate NUMERIC(5,2) NOT NULL DEFAULT 100.00,
    avg_latency_ms INTEGER NOT NULL DEFAULT 0
);`
  },
  {
    id: 'ivotas_triggers_procedures',
    title: '13.6 Stored Procedures, Triggers & Policies',
    description: 'Integrates automated OTP hashes, rate limits, lockouts, RLS structures, and views for security audits.',
    code: `-- ==========================================
-- IVOTAS SECTION 6: STORED PROCEDURES & TRIGGERS
-- ==========================================

-- 6.1 FUNCTION: GENERATE OTP SECURELY (MOCKED REPRESENTATION IN POSTGRES)
CREATE OR REPLACE FUNCTION ivotas_generate_otp(
    p_user_id UUID,
    p_channel VARCHAR(30),
    p_purpose VARCHAR(50),
    p_destination VARCHAR(255),
    p_ip VARCHAR(50)
) RETURNS UUID AS $$
DECLARE
    v_req_id UUID;
    v_code VARCHAR(8);
    v_salt VARCHAR(50);
    v_hash VARCHAR(255);
BEGIN
    -- Deactivate any existing active OTP for same user and purpose
    UPDATE ivotas_otp_requests
    SET status = 'Expired'
    WHERE user_id = p_user_id AND purpose = p_purpose AND status = 'Pending';

    -- Generate request ID
    v_req_id := uuid_generate_v4();
    -- Mock random 6 digit numeric code
    v_code := LPAD((FLOOR(RANDOM() * 900000) + 100000)::TEXT, 6, '0');
    v_salt := 'salt_' || md5(random()::text);
    -- Enforce SHA256 of code + salt
    v_hash := encode(digest(v_code || v_salt, 'sha256'), 'hex');

    -- Insert request
    INSERT INTO ivotas_otp_requests (id, user_id, channel, purpose, destination, expires_at, attempt_count, status, ip_address)
    VALUES (v_req_id, p_user_id, p_channel, p_purpose, p_destination, CURRENT_TIMESTAMP + INTERVAL '5 minutes', 0, 'Pending', p_ip);

    -- Insert secure token hash (The code is never stored plain-text in prod DB!)
    INSERT INTO ivotas_otp_tokens (otp_request_id, code_hash, salt, expires_at)
    VALUES (v_req_id, v_hash, v_salt, CURRENT_TIMESTAMP + INTERVAL '5 minutes');

    -- Return request registration
    RETURN v_req_id;
END;
$$ LANGUAGE plpgsql;

-- 6.2 FUNCTION: VALIDATE OTP WITH REPLAY PROTECTION
CREATE OR REPLACE FUNCTION ivotas_validate_otp(
    p_request_id UUID,
    p_entered_code VARCHAR(8),
    p_ip VARCHAR(50),
    p_agent VARCHAR(255)
) RETURNS BOOLEAN AS $$
DECLARE
    v_hash VARCHAR(255);
    v_salt VARCHAR(100);
    v_stored_hash VARCHAR(255);
    v_is_used BOOLEAN;
    v_expires TIMESTAMPTZ;
    v_valid BOOLEAN := false;
BEGIN
    -- Query token details
    SELECT code_hash, salt, is_used, expires_at 
    INTO v_stored_hash, v_salt, v_is_used, v_expires
    FROM ivotas_otp_tokens
    WHERE otp_request_id = p_request_id;

    -- Calculate hash of entered code
    v_hash := encode(digest(p_entered_code || v_salt, 'sha256'), 'hex');

    -- Check if valid, unexpired and unused
    IF v_stored_hash = v_hash AND NOT v_is_used AND CURRENT_TIMESTAMP <= v_expires THEN
        -- Mark as used
        UPDATE ivotas_otp_tokens SET is_used = true, validated_at = CURRENT_TIMESTAMP WHERE otp_request_id = p_request_id;
        UPDATE ivotas_otp_requests SET status = 'Verified' WHERE id = p_request_id;
        v_valid := true;
    ELSE
        -- Increment attempt count
        UPDATE ivotas_otp_requests SET attempt_count = attempt_count + 1 WHERE id = p_request_id;
        
        -- Brute force trigger check
        UPDATE ivotas_otp_requests
        SET status = 'Failed_BruteForce'
        WHERE id = p_request_id AND attempt_count >= 5;
    END IF;

    -- Audit-trail validation attempt
    INSERT INTO ivotas_otp_validation_history (otp_request_id, is_successful, entered_code_hash, ip_address, user_agent)
    VALUES (p_request_id, v_valid, v_hash, p_ip, p_agent);

    RETURN v_valid;
END;
$$ LANGUAGE plpgsql;

-- 6.3 ROW-LEVEL SECURITY POLICIES FOR SECURE QUERIES
ALTER TABLE ivotas_authentication_preferences ENABLE ROW_LEVEL SECURITY;
ALTER TABLE ivotas_user_authentication_methods ENABLE ROW_LEVEL SECURITY;
ALTER TABLE ivotas_trusted_devices ENABLE ROW_LEVEL SECURITY;

-- 6.3.1 USER POLICY: Can select/modify only their own secrets
CREATE POLICY user_read_prefs ON ivotas_authentication_preferences
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY user_read_methods ON ivotas_user_authentication_methods
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY user_read_devices ON ivotas_trusted_devices
    FOR ALL USING (user_id = auth.uid());`
  }
];

export const getFullIvotasMigrationScript = (): string => {
  return sqlSectionsIvotas.map(section => `-- ${section.title}\n-- ${section.description}\n\n${section.code}`).join('\n\n-- ' + '='.repeat(60) + '\n\n');
};
