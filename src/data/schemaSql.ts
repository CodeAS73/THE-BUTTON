/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Production-ready, enterprise-grade PostgreSQL & Supabase Migration Schema
// This file serves as the Single Source of Truth for all database objects.

export interface SqlSection {
  id: string;
  title: string;
  description: string;
  code: string;
}

export const sqlSections: SqlSection[] = [
  {
    id: 'setup',
    title: '0. Environment Setup',
    description: 'Enables necessary PostgreSQL extensions and setups custom schemas if needed.',
    code: `-- SAFE BUY PLATFORM - IDENTITY & AUDIT MIGRATION
-- Target Database: PostgreSQL 15+ / Supabase
-- Version: 1.0.0
-- Author: Safe Buy Platform Engineering Team

-- Enable Core Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";      -- For UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";       -- For hashing functions (bcrypt/sha256)

-- Create Custom Schema (Optional - Defaults to public for Supabase integration compatibility)
-- CREATE SCHEMA IF NOT EXISTS identity;
-- SET search_path TO identity, public;
`
  },
  {
    id: 'core_tables',
    title: '1. Core Identity Tables',
    description: 'Defines the primary user entities, user profiles, status histories, preferences, devices, and sessions.',
    code: `-- ==========================================
-- SECTION 1: CORE USER IDENTITY & PROFILES
-- ==========================================

-- 1.1 USERS TABLE (The Master Identity)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    mobile_number VARCHAR(50) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    account_status VARCHAR(50) NOT NULL DEFAULT 'Pending'
        CONSTRAINT chk_users_status CHECK (account_status IN ('Pending', 'Active', 'Suspended', 'Locked', 'Disabled', 'Closed', 'Deleted')),
    verification_status VARCHAR(50) NOT NULL DEFAULT 'Unverified'
        CONSTRAINT chk_users_verification CHECK (verification_status IN ('Unverified', 'Pending', 'Verified', 'Rejected')),
    user_type VARCHAR(50) NOT NULL
        CONSTRAINT chk_users_type CHECK (user_type IN ('Buyer', 'Merchant', 'Courier', 'Staff', 'Admin')),
    registration_method VARCHAR(50) NOT NULL DEFAULT 'Email'
        CONSTRAINT chk_users_reg_method CHECK (registration_method IN ('Email', 'Phone', 'Google', 'OAuth')),
    last_login_at TIMESTAMPTZ,
    preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
    timezone VARCHAR(100) NOT NULL DEFAULT 'UTC',
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    failed_login_count INT NOT NULL DEFAULT 0,
    lockout_until TIMESTAMPTZ,
    
    -- Audit fields
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ, -- Soft delete support
    created_by UUID,
    updated_by UUID
);

-- Comments for documentation
COMMENT ON TABLE users IS 'The primary single source of truth for user authentication and status.';
COMMENT ON COLUMN users.password_hash IS 'Secure cryptographically hashed password (using bcrypt).';

-- 1.2 USER PROFILES TABLE
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    company_name VARCHAR(255),
    tax_id VARCHAR(100),
    avatar_url TEXT,
    birth_date DATE,
    business_address TEXT,
    billing_address TEXT,
    contact_email VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_profile_names CHECK (length(trim(first_name)) > 0 AND length(trim(last_name)) > 0)
);

-- 1.3 USER STATUS HISTORY (Immutability Track)
CREATE TABLE IF NOT EXISTS user_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    previous_status VARCHAR(50) NOT NULL,
    new_status VARCHAR(50) NOT NULL,
    reason TEXT NOT NULL,
    changed_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.4 USER PREFERENCES
CREATE TABLE IF NOT EXISTS user_preferences (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    language VARCHAR(10) NOT NULL DEFAULT 'en',
    currency VARCHAR(10) NOT NULL DEFAULT 'USD',
    theme VARCHAR(20) NOT NULL DEFAULT 'light' CONSTRAINT chk_pref_theme CHECK (theme IN ('light', 'dark', 'system')),
    timezone VARCHAR(100) NOT NULL DEFAULT 'UTC',
    notification_email BOOLEAN NOT NULL DEFAULT TRUE,
    notification_sms BOOLEAN NOT NULL DEFAULT TRUE,
    notification_push BOOLEAN NOT NULL DEFAULT TRUE,
    accessibility_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.5 USER DEVICES
CREATE TABLE IF NOT EXISTS user_devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_type VARCHAR(100) NOT NULL,
    operating_system VARCHAR(100) NOT NULL,
    browser VARCHAR(100) NOT NULL,
    ip_address VARCHAR(45) NOT NULL, -- Supports IPv4 and IPv6
    device_fingerprint VARCHAR(255) NOT NULL,
    push_token VARCHAR(255),
    last_seen_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_trusted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT uq_user_device_fingerprint UNIQUE (user_id, device_fingerprint)
);

-- 1.6 USER SESSIONS (Token / State Management)
CREATE TABLE IF NOT EXISTS user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id UUID REFERENCES user_devices(id) ON DELETE SET NULL,
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT NOT NULL,
    access_token_hash VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    last_activity_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_session_expiry CHECK (expires_at > created_at)
);

-- ==========================================
-- INDEXING FOR CORE TABLES
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_users_mobile ON users(mobile_number) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_users_status_type ON users(account_status, user_type);
CREATE INDEX IF NOT EXISTS idx_user_status_history_user ON user_status_history(user_id);
CREATE INDEX IF NOT EXISTS idx_user_devices_fingerprint ON user_devices(user_id, device_fingerprint);
CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(access_token_hash);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_active ON user_sessions(user_id) WHERE revoked_at IS NULL AND expires_at > CURRENT_TIMESTAMP;
`
  },
  {
    id: 'auth_tables',
    title: '2. Authentication & Security Tables',
    description: 'Manages passwords, MFA, One-Time Passwords (OTPs), login failures, refresh tokens, and lockout rules.',
    code: `-- ==========================================
-- SECTION 2: AUTHENTICATION & SECURITY
-- ==========================================

-- 2.1 PASSWORD HISTORY (Prevents reuse of last 5 passwords)
CREATE TABLE IF NOT EXISTS password_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.2 USER MFA METHODS
CREATE TABLE IF NOT EXISTS user_mfa_methods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mfa_type VARCHAR(50) NOT NULL CONSTRAINT chk_mfa_type CHECK (mfa_type IN ('TOTP', 'SMS', 'Email')),
    secret VARCHAR(255) NOT NULL,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT uq_user_mfa_type UNIQUE (user_id, mfa_type)
);

-- 2.3 OTP REQUESTS (One Time Password Verification Tracking)
CREATE TABLE IF NOT EXISTS otp_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose VARCHAR(50) NOT NULL CONSTRAINT chk_otp_purpose CHECK (purpose IN ('Login', 'PasswordReset', 'MfaSetup', 'Verification')),
    code_hash VARCHAR(255) NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    is_used BOOLEAN NOT NULL DEFAULT FALSE,
    attempts_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_otp_expiry CHECK (expires_at > created_at),
    CONSTRAINT chk_otp_attempts CHECK (attempts_count <= 3)
);

-- 2.4 LOGIN ATTEMPTS (For Brute-Force lockout detection)
CREATE TABLE IF NOT EXISTS login_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    username_attempted VARCHAR(255) NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT NOT NULL,
    is_successful BOOLEAN NOT NULL,
    failure_reason TEXT,
    correlation_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.5 REFRESH TOKENS (With Token Rotation)
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES user_sessions(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    replaced_by_token_id UUID REFERENCES refresh_tokens(id) ON DELETE SET NULL,
    
    CONSTRAINT chk_refresh_expiry CHECK (expires_at > created_at)
);

-- ==========================================
-- INDEXING FOR SECURITY TABLES
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_password_history_user ON password_history(user_id);
CREATE INDEX IF NOT EXISTS idx_otp_requests_user_active ON otp_requests(user_id) WHERE is_used = FALSE AND expires_at > CURRENT_TIMESTAMP;
CREATE INDEX IF NOT EXISTS idx_login_attempts_ip_recent ON login_attempts(ip_address, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_login_attempts_user_recent ON login_attempts(user_id, created_at DESC) WHERE is_successful = FALSE;
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_hash ON refresh_tokens(token_hash);
`
  },
  {
    id: 'rbac_tables',
    title: '3. Role-Based Access Control (RBAC)',
    description: 'Sets up granular permission structures, custom roles, departments, user roles, and permission inheritance.',
    code: `-- ==========================================
-- SECTION 3: ROLE & PERMISSION MANAGEMENT (RBAC)
-- ==========================================

-- 3.1 ROLES TABLE
CREATE TABLE IF NOT EXISTS roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL, -- e.g. 'BUYER', 'MERCHANT_ADMIN', 'SYS_ADMIN'
    name VARCHAR(100) NOT NULL,
    description TEXT,
    department VARCHAR(100) NOT NULL DEFAULT 'Core',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.2 PERMISSIONS TABLE
CREATE TABLE IF NOT EXISTS permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'user:create', 'escrow:disburse', 'finance:refund'
    name VARCHAR(155) NOT NULL,
    description TEXT,
    module VARCHAR(100) NOT NULL, -- Logical group (e.g. 'Users', 'Escrow', 'Logistics')
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.3 ROLE_PERMISSIONS JOIN (Granular mappings)
CREATE TABLE IF NOT EXISTS role_permissions (
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (role_id, permission_id)
);

-- 3.4 USER_ROLES JOIN (Multiple roles per user enabled)
CREATE TABLE IF NOT EXISTS user_roles (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    assigned_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id)
);

-- 3.5 DEPARTMENT_ROLES (Map company departments to system roles automatically)
CREATE TABLE IF NOT EXISTS department_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    department_name VARCHAR(100) NOT NULL,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_department_role UNIQUE (department_name, role_id)
);

-- ==========================================
-- INDEXING FOR RBAC TABLES
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_roles_code ON roles(code) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_permissions_code ON permissions(code);
CREATE INDEX IF NOT EXISTS idx_user_roles_user ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_role_permissions_role ON role_permissions(role_id);
`
  },
  {
    id: 'compliance_tables',
    title: '4. KYC & Compliance Tables',
    description: 'Tracks National ID, Passport, Pin, Business Registration, and Selfie verifications.',
    code: `-- ==========================================
-- SECTION 4: COMPLIANCE & KYC
-- ==========================================

-- 4.1 KYC RECORDS (Core compliance tracking)
CREATE TABLE IF NOT EXISTS kyc_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    document_type VARCHAR(100) NOT NULL CONSTRAINT chk_kyc_doc_type CHECK (
        document_type IN ('NationalID', 'Passport', 'BusinessRegistration', 'PINCertificate', 'AddressVerification', 'SelfieVerification', 'ProofOfOwnership')
    ),
    document_number VARCHAR(100) NOT NULL,
    verification_status VARCHAR(50) NOT NULL DEFAULT 'Pending' CONSTRAINT chk_kyc_status CHECK (
        verification_status IN ('Pending', 'Verified', 'Rejected')
    ),
    comments TEXT,
    verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
    verified_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT uq_user_document_type UNIQUE (user_id, document_type),
    CONSTRAINT chk_kyc_dates CHECK (expires_at IS NULL OR expires_at > created_at)
);

-- 4.2 USER DOCUMENTS (File pointers to S3/Cloud Storage)
CREATE TABLE IF NOT EXISTS user_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    kyc_record_id UUID NOT NULL REFERENCES kyc_records(id) ON DELETE CASCADE,
    document_name VARCHAR(255) NOT NULL,
    document_type VARCHAR(100) NOT NULL,
    storage_path TEXT NOT NULL, -- e.g. 'kyc/users/123/passport.pdf'
    file_size_bytes BIGINT NOT NULL CONSTRAINT chk_doc_file_size CHECK (file_size_bytes > 0),
    mime_type VARCHAR(100) NOT NULL,
    file_hash VARCHAR(64) NOT NULL, -- SHA256 integrity checksum
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.3 DOCUMENT VERIFICATIONS (Step-by-step verification sub-tasks)
CREATE TABLE IF NOT EXISTS document_verifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID NOT NULL REFERENCES user_documents(id) ON DELETE CASCADE,
    step_name VARCHAR(100) NOT NULL, -- e.g. 'OCR_Read', 'Facial_Matching', 'Sanctions_Check'
    status VARCHAR(50) NOT NULL DEFAULT 'Passed' CONSTRAINT chk_doc_ver_status CHECK (status IN ('Passed', 'Failed', 'Warning')),
    score NUMERIC(5,2) NOT NULL DEFAULT 100.00 CONSTRAINT chk_doc_ver_score CHECK (score >= 0.00 AND score <= 100.00),
    notes TEXT,
    performed_by VARCHAR(100) NOT NULL, -- Machine (AI Vendor) or Human (staff name)
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- INDEXING FOR COMPLIANCE TABLES
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_kyc_records_user ON kyc_records(user_id);
CREATE INDEX IF NOT EXISTS idx_kyc_records_status ON kyc_records(verification_status);
CREATE INDEX IF NOT EXISTS idx_user_documents_kyc ON user_documents(kyc_record_id);
CREATE INDEX IF NOT EXISTS idx_doc_verifications_doc ON document_verifications(document_id);
`
  },
  {
    id: 'audit_tables',
    title: '5. Auditing Tables',
    description: 'Implements database-level triggers to record system transactions, data alterations, session logs, and locks.',
    code: `-- ==========================================
-- SECTION 5: AUDITING & TRANSFERS
-- ==========================================

-- 5.1 AUDIT LOGS (Master change-data-capture log)
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL, -- Who did it
    event_type VARCHAR(100) NOT NULL,                    -- What type of event (e.g. 'USER_LOCKOUT', 'KYC_APPROVED')
    table_name VARCHAR(100) NOT NULL,                     -- Affected table
    record_id UUID NOT NULL,                              -- Affected PK UUID
    action_type VARCHAR(20) NOT NULL CONSTRAINT chk_audit_action CHECK (action_type IN ('INSERT', 'UPDATE', 'DELETE', 'SOFT_DELETE')),
    old_values JSONB,                                     -- Column values before
    new_values JSONB,                                     -- Column values after
    ip_address VARCHAR(45) NOT NULL,                      -- Source IP
    user_agent TEXT NOT NULL,                             -- Client User Agent
    correlation_id UUID NOT NULL,                         -- Group related operations together
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.2 USER ACTIVITY LOGS (Fine-grained business-level actions)
CREATE TABLE IF NOT EXISTS user_activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    session_id UUID REFERENCES user_sessions(id) ON DELETE SET NULL,
    action_code VARCHAR(100) NOT NULL, -- e.g. 'AUTHENTICATED_WITH_MFA', 'UPDATED_SHIPPING_PREFERENCE'
    description TEXT NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT NOT NULL,
    correlation_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- INDEXING FOR AUDIT TABLES
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_record ON audit_logs(table_name, record_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_created ON audit_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_correlation ON audit_logs(correlation_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_logs_user ON user_activity_logs(user_id, created_at DESC);
`
  },
  {
    id: 'stored_procedures',
    title: '6. Stored Procedures & Functions',
    description: 'Implements PL/pgSQL transaction-safe operations, user onboarding, locks, MFA triggers, and session controllers.',
    code: `-- ==========================================
-- SECTION 6: STORED PROCEDURES & PL/pgSQL FUNCTIONS
-- ==========================================

-- 6.1 RECORD AUDIT EVENT FUNCTION (Utility)
CREATE OR REPLACE FUNCTION log_audit_event(
    p_user_id UUID,
    p_event_type VARCHAR,
    p_table_name VARCHAR,
    p_record_id UUID,
    p_action_type VARCHAR,
    p_old_values JSONB,
    p_new_values JSONB,
    p_ip_address VARCHAR,
    p_user_agent TEXT,
    p_correlation_id UUID
) RETURNS UUID AS $$
DECLARE
    v_log_id UUID;
    v_corr_id UUID := COALESCE(p_correlation_id, uuid_generate_v4());
BEGIN
    INSERT INTO audit_logs (
        user_id, event_type, table_name, record_id, action_type, old_values, new_values, ip_address, user_agent, correlation_id
    ) VALUES (
        p_user_id, p_event_type, p_table_name, p_record_id, p_action_type, p_old_values, p_new_values, p_ip_address, p_user_agent, v_corr_id
    ) RETURNING id INTO v_log_id;
    
    RETURN v_log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 6.2 CREATE USER TRANSACTIONAL ONBOARDING
CREATE OR REPLACE FUNCTION create_new_user(
    p_email VARCHAR,
    p_mobile_number VARCHAR,
    p_username VARCHAR,
    p_password_hash VARCHAR,
    p_user_type VARCHAR,
    p_first_name VARCHAR,
    p_last_name VARCHAR,
    p_ip_address VARCHAR,
    p_user_agent TEXT
) RETURNS UUID AS $$
DECLARE
    v_user_id UUID;
    v_corr_id UUID := uuid_generate_v4();
BEGIN
    -- 1. Insert master identity
    INSERT INTO users (
        email, mobile_number, username, password_hash, account_status, verification_status, user_type
    ) VALUES (
        LOWER(TRIM(p_email)), TRIM(p_mobile_number), LOWER(TRIM(p_username)), p_password_hash, 'Pending', 'Unverified', p_user_type
    ) RETURNING id INTO v_user_id;

    -- 2. Insert user profile
    INSERT INTO user_profiles (
        user_id, first_name, last_name, is_active
    ) VALUES (
        v_user_id, p_first_name, p_last_name, TRUE
    );

    -- 3. Initialize default preferences
    INSERT INTO user_preferences (
        user_id, language, currency, theme, timezone
    ) VALUES (
        v_user_id, 'en', 'USD', 'light', 'UTC'
    );

    -- 4. Set Password History
    INSERT INTO password_history (
        user_id, password_hash
    ) VALUES (
        v_user_id, p_password_hash
    );

    -- 5. Record Initial status in history
    INSERT INTO user_status_history (
        user_id, previous_status, new_status, reason, changed_by
    ) VALUES (
        v_user_id, 'None', 'Pending', 'Initial Registration Onboarding Completed', v_user_id
    );

    -- 6. Record in Audit log
    PERFORM log_audit_event(
        v_user_id, 'USER_REGISTERED', 'users', v_user_id, 'INSERT', 
        NULL, json_build_object('email', p_email, 'username', p_username, 'user_type', p_user_type)::jsonb, 
        p_ip_address, p_user_agent, v_corr_id
    );

    RETURN v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 6.3 ASSIGN ROLE TO USER WITH INTEGRITY CHECK
CREATE OR REPLACE FUNCTION assign_user_role(
    p_user_id UUID,
    p_role_code VARCHAR,
    p_assigned_by UUID
) RETURNS BOOLEAN AS $$
DECLARE
    v_role_id UUID;
BEGIN
    -- Get role ID
    SELECT id INTO v_role_id FROM roles WHERE code = UPPER(p_role_code) AND is_active = TRUE;
    
    IF v_role_id IS NULL THEN
        RAISE EXCEPTION 'Active role with code % not found', p_role_code;
    END IF;

    -- Check if already assigned
    IF EXISTS (SELECT 1 FROM user_roles WHERE user_id = p_user_id AND role_id = v_role_id) THEN
        RETURN FALSE;
    END IF;

    -- Insert assignment
    INSERT INTO user_roles (user_id, role_id, assigned_by) 
    VALUES (p_user_id, v_role_id, p_assigned_by);

    -- Audit Assignment
    PERFORM log_audit_event(
        p_assigned_by, 'ROLE_ASSIGNED', 'user_roles', p_user_id, 'INSERT',
        NULL, json_build_object('role_code', p_role_code, 'user_id', p_user_id)::jsonb,
        '0.0.0.0', 'System Action', uuid_generate_v4()
    );

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 6.4 FAILED LOGIN AND LOCKOUT ENGINE
CREATE OR REPLACE FUNCTION record_failed_login(
    p_username VARCHAR,
    p_ip_address VARCHAR,
    p_user_agent TEXT
) RETURNS BOOLEAN AS $$
DECLARE
    v_user_id UUID;
    v_failed_count INT;
    v_corr_id UUID := uuid_generate_v4();
BEGIN
    -- Find user by email, username, or phone
    SELECT id, failed_login_count INTO v_user_id, v_failed_count 
    FROM users 
    WHERE (username = LOWER(p_username) OR email = LOWER(p_username) OR mobile_number = p_username) 
      AND deleted_at IS NULL;

    IF v_user_id IS NULL THEN
        -- Log attempt against non-existing username
        INSERT INTO login_attempts (
            user_id, username_attempted, ip_address, user_agent, is_successful, failure_reason, correlation_id
        ) VALUES (
            NULL, p_username, p_ip_address, p_user_agent, FALSE, 'User not found', v_corr_id
        );
        RETURN FALSE;
    END IF;

    -- Update failure logs
    v_failed_count := v_failed_count + 1;
    
    IF v_failed_count >= 5 THEN
        -- Lock account
        UPDATE users 
        SET failed_login_count = v_failed_count,
            is_locked = TRUE,
            account_status = 'Locked',
            lockout_until = CURRENT_TIMESTAMP + INTERVAL '15 minutes',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = v_user_id;

        -- Create Status History
        INSERT INTO user_status_history (user_id, previous_status, new_status, reason, changed_by)
        VALUES (v_user_id, 'Active', 'Locked', 'Brute force prevention - 5 consecutive failed logins', v_user_id);

        -- Audit Lockout
        PERFORM log_audit_event(
            v_user_id, 'USER_LOCKOUT', 'users', v_user_id, 'UPDATE',
            json_build_object('is_locked', FALSE, 'status', 'Active')::jsonb,
            json_build_object('is_locked', TRUE, 'status', 'Locked', 'lockout_until', CURRENT_TIMESTAMP + INTERVAL '15 minutes')::jsonb,
            p_ip_address, p_user_agent, v_corr_id
        );
    ELSE
        -- Just increment count
        UPDATE users 
        SET failed_login_count = v_failed_count,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = v_user_id;
    END IF;

    -- Record login attempt record
    INSERT INTO login_attempts (
        user_id, username_attempted, ip_address, user_agent, is_successful, failure_reason, correlation_id
    ) VALUES (
        v_user_id, p_username, p_ip_address, p_user_agent, FALSE, 'Invalid credentials', v_corr_id
    );

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 6.5 SUCCESSFUL LOGIN SESSION GENERATOR
CREATE OR REPLACE FUNCTION start_user_session(
    p_user_id UUID,
    p_device_type VARCHAR,
    p_os VARCHAR,
    p_browser VARCHAR,
    p_ip_address VARCHAR,
    p_fingerprint VARCHAR,
    p_token_hash VARCHAR,
    p_user_agent TEXT,
    p_duration_hours INT
) RETURNS UUID AS $$
DECLARE
    v_device_id UUID;
    v_session_id UUID;
    v_corr_id UUID := uuid_generate_v4();
BEGIN
    -- 1. Upsert Device
    INSERT INTO user_devices (
        user_id, device_type, operating_system, browser, ip_address, device_fingerprint, last_seen_at
    ) VALUES (
        p_user_id, p_device_type, p_os, p_browser, p_ip_address, p_fingerprint, CURRENT_TIMESTAMP
    ) ON CONFLICT (user_id, device_fingerprint) DO UPDATE SET 
        last_seen_at = CURRENT_TIMESTAMP,
        ip_address = p_ip_address
    RETURNING id INTO v_device_id;

    -- 2. Terminate previous concurrent active sessions of same device to prevent session hijacking
    UPDATE user_sessions 
    SET revoked_at = CURRENT_TIMESTAMP 
    WHERE user_id = p_user_id AND device_id = v_device_id AND revoked_at IS NULL;

    -- 3. Create Session
    INSERT INTO user_sessions (
        user_id, device_id, ip_address, user_agent, access_token_hash, expires_at
    ) VALUES (
        p_user_id, v_device_id, p_ip_address, p_user_agent, p_token_hash, CURRENT_TIMESTAMP + (p_duration_hours || ' hours')::INTERVAL
    ) RETURNING id INTO v_session_id;

    -- 4. Reset User Fail counts
    UPDATE users 
    SET failed_login_count = 0,
        is_locked = FALSE,
        lockout_until = NULL,
        last_login_at = CURRENT_TIMESTAMP
    WHERE id = p_user_id;

    -- 5. Record successful login attempt
    INSERT INTO login_attempts (
        user_id, username_attempted, ip_address, user_agent, is_successful, failure_reason, correlation_id
    ) VALUES (
        p_user_id, p_user_id::VARCHAR, p_ip_address, p_user_agent, TRUE, NULL, v_corr_id
    );

    -- 6. Record user activity
    INSERT INTO user_activity_logs (user_id, session_id, action_code, description, ip_address, user_agent, correlation_id)
    VALUES (p_user_id, v_session_id, 'USER_LOGIN', 'User successfully authenticated and established active session', p_ip_address, p_user_agent, v_corr_id);

    RETURN v_session_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 6.6 COMPLIANCE VERIFIER FUNCTION
CREATE OR REPLACE FUNCTION verify_kyc_record(
    p_kyc_record_id UUID,
    p_status VARCHAR,
    p_verifier_id UUID,
    p_notes TEXT
) RETURNS BOOLEAN AS $$
DECLARE
    v_user_id UUID;
    v_old_status VARCHAR;
BEGIN
    -- Validate status
    IF p_status NOT IN ('Verified', 'Rejected') THEN
        RAISE EXCEPTION 'Invalid status. Must be Verified or Rejected';
    END IF;

    -- Get record info
    SELECT user_id, verification_status INTO v_user_id, v_old_status
    FROM kyc_records WHERE id = p_kyc_record_id;

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'KYC Record % not found', p_kyc_record_id;
    END IF;

    -- Update record
    UPDATE kyc_records 
    SET verification_status = p_status,
        comments = p_notes,
        verified_by = p_verifier_id,
        verified_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_kyc_record_id;

    -- Mirror to main users table if verified or rejected
    UPDATE users 
    SET verification_status = p_status,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = v_user_id;

    -- Audit Compliance Review
    PERFORM log_audit_event(
        p_verifier_id, 'KYC_VERIFICATION_REVIEW', 'kyc_records', p_kyc_record_id, 'UPDATE',
        json_build_object('verification_status', v_old_status)::jsonb,
        json_build_object('verification_status', p_status, 'verified_by', p_verifier_id)::jsonb,
        '0.0.0.0', 'Compliance Admin Portal', uuid_generate_v4()
    );

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
`
  },
  {
    id: 'triggers',
    title: '7. Triggers & Automations',
    description: 'Binds created_at / updated_at handlers and registers automated data capture hooks to ensure maximum data integrity.',
    code: `-- ==========================================
-- SECTION 7: AUTOMATIC DB TRIGGERS
-- ==========================================

-- 7.1 UNIVERSAL UPDATE_TIMESTAMP FUNCTION
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to tables
CREATE TRIGGER set_timestamp_users BEFORE UPDATE ON users FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_profiles BEFORE UPDATE ON user_profiles FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_preferences BEFORE UPDATE ON user_preferences FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_mfa BEFORE UPDATE ON user_mfa_methods FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_kyc BEFORE UPDATE ON kyc_records FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();


-- 7.2 PASSWORD ROTATION VALIDATION TRIGGER
CREATE OR REPLACE FUNCTION trigger_validate_password_history()
RETURNS TRIGGER AS $$
BEGIN
    -- Check if new password hash exists in last 5 password histories
    IF EXISTS (
        SELECT 1 FROM (
            SELECT password_hash FROM password_history 
            WHERE user_id = NEW.id 
            ORDER BY created_at DESC 
            LIMIT 5
        ) AS recent_pws 
        WHERE recent_pws.password_hash = NEW.password_hash
    ) THEN
        RAISE EXCEPTION 'Password cannot be reused. Please select a password that is different from your last 5 passwords.';
    END IF;
    
    -- Insert new history
    INSERT INTO password_history (user_id, password_hash) 
    VALUES (NEW.id, NEW.password_hash);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_password_history 
    BEFORE UPDATE OF password_hash ON users 
    FOR EACH ROW 
    EXECUTE PROCEDURE trigger_validate_password_history();


-- 7.3 AUTOMATIC AUDIT-LOGGING DATA-CAPTURE ENGINE
CREATE OR REPLACE FUNCTION trigger_audit_capture()
RETURNS TRIGGER AS $$
DECLARE
    v_user_id UUID;
    v_record_id UUID;
    v_action_type VARCHAR;
    v_old_data JSONB := NULL;
    v_new_data JSONB := NULL;
BEGIN
    -- Determine action
    IF (TG_OP = 'INSERT') THEN
        v_action_type := 'INSERT';
        v_new_data := to_jsonb(NEW);
        v_record_id := NEW.id;
        v_user_id := COALESCE(NEW.created_by, NEW.id);
    ELSIF (TG_OP = 'UPDATE') THEN
        v_action_type := 'UPDATE';
        v_old_data := to_jsonb(OLD);
        v_new_data := to_jsonb(NEW);
        v_record_id := NEW.id;
        v_user_id := COALESCE(NEW.updated_by, NEW.id);
    ELSIF (TG_OP = 'DELETE') THEN
        v_action_type := 'DELETE';
        v_old_data := to_jsonb(OLD);
        v_record_id := OLD.id;
        v_user_id := OLD.id;
    END IF;

    -- Insert into Audit logs
    INSERT INTO audit_logs (
        user_id, event_type, table_name, record_id, action_type, old_values, new_values, ip_address, user_agent, correlation_id
    ) VALUES (
        v_user_id, TG_TABLE_NAME || '_' || v_action_type, TG_TABLE_NAME, v_record_id, v_action_type, v_old_data, v_new_data, '0.0.0.0', 'DB_TRIGGER', uuid_generate_v4()
    );

    IF (TG_OP = 'DELETE') THEN
        RETURN OLD;
    ELSE
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Apply change capture trigger to profiles and KYC (Exclude heavy logging tables)
CREATE TRIGGER audit_profile_changes AFTER INSERT OR UPDATE OR DELETE ON user_profiles FOR EACH ROW EXECUTE PROCEDURE trigger_audit_capture();
CREATE TRIGGER audit_kyc_changes AFTER INSERT OR UPDATE OR DELETE ON kyc_records FOR EACH ROW EXECUTE PROCEDURE trigger_audit_capture();
`
  },
  {
    id: 'views',
    title: '8. Comprehensive Views & Analytics',
    description: 'Compiles complex multi-table joins into high-performance views for administrative and security dashboards.',
    code: `-- ==========================================
-- SECTION 8: REPORTING VIEWS
-- ==========================================

-- 8.1 ACTIVE USERS VIEW
CREATE OR REPLACE VIEW view_active_users AS
SELECT 
    u.id as user_id,
    u.email,
    u.username,
    u.user_type,
    p.first_name,
    p.last_name,
    u.last_login_at,
    u.created_at
FROM users u
JOIN user_profiles p ON u.id = p.user_id
WHERE u.account_status = 'Active' AND u.deleted_at IS NULL;


-- 8.2 PENDING KYC VERIFICATION AUDIT
CREATE OR REPLACE VIEW view_pending_kyc AS
SELECT 
    k.id as kyc_record_id,
    u.id as user_id,
    u.email,
    u.username,
    k.document_type,
    k.document_number,
    k.created_at as submitted_at
FROM kyc_records k
JOIN users u ON k.user_id = u.id
WHERE k.verification_status = 'Pending';


-- 8.3 FAILED LOGINS RATE DETECTION
CREATE OR REPLACE VIEW view_security_brute_force_alerts AS
SELECT 
    ip_address,
    COUNT(*) as consecutive_failures,
    MIN(created_at) as first_attempt,
    MAX(created_at) as last_attempt,
    array_agg(DISTINCT username_attempted) as attempted_usernames
FROM login_attempts
WHERE is_successful = FALSE AND created_at > (CURRENT_TIMESTAMP - INTERVAL '30 minutes')
GROUP BY ip_address
HAVING COUNT(*) >= 5;


-- 8.4 USER ROLE ASSIGNMENTS MAPPING
CREATE OR REPLACE VIEW view_user_roles_detailed AS
SELECT 
    u.id as user_id,
    u.username,
    u.email,
    r.code as role_code,
    r.name as role_name,
    r.department,
    ur.assigned_at
FROM users u
JOIN user_roles ur ON u.id = ur.user_id
JOIN roles r ON ur.role_id = r.id;


-- 8.5 ACTIVE SESSIONS MONITOR
CREATE OR REPLACE VIEW view_active_sessions_report AS
SELECT 
    s.id as session_id,
    u.id as user_id,
    u.email,
    u.user_type,
    d.device_type,
    d.operating_system,
    s.ip_address,
    s.created_at as session_started_at,
    s.expires_at
FROM user_sessions s
JOIN users u ON s.user_id = u.id
LEFT JOIN user_devices d ON s.device_id = d.id
WHERE s.revoked_at IS NULL AND s.expires_at > CURRENT_TIMESTAMP;
`
  },
  {
    id: 'rls',
    title: '9. Row-Level Security (RLS) Policies',
    description: 'Secures individual tables so that users can only read and write their authorized data.',
    code: `-- ==========================================
-- SECTION 9: ROW LEVEL SECURITY (RLS)
-- ==========================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- 9.1 USERS RLS POLICIES
-- Users can view their own identity record
CREATE POLICY user_read_own ON users
    FOR SELECT
    USING (auth.uid() = id);

-- Super Admin/Compliance can select all users
CREATE POLICY admin_read_all_users ON users
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM user_roles ur 
            JOIN roles r ON ur.role_id = r.id 
            WHERE ur.user_id = auth.uid() AND r.code IN ('SYS_ADMIN', 'SECURITY_ADMIN', 'COMPLIANCE_OFFICER')
        )
    );

-- 9.2 USER PROFILES RLS POLICIES
-- Read: Everyone can read active profiles (needed for merchant catalog / transaction references)
CREATE POLICY profiles_read_active ON user_profiles
    FOR SELECT
    USING (is_active = TRUE);

-- Write: Users can only update their own profile
CREATE POLICY profiles_update_own ON user_profiles
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- 9.3 COMPLIANCE KYC POLICIES
-- Users can view and upload their own KYC records
CREATE POLICY kyc_read_own ON kyc_records
    FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY kyc_insert_own ON kyc_records
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Only compliance officers can verify / update KYC statuses
CREATE POLICY compliance_update_kyc ON kyc_records
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM user_roles ur 
            JOIN roles r ON ur.role_id = r.id 
            WHERE ur.user_id = auth.uid() AND r.code IN ('SYS_ADMIN', 'COMPLIANCE_OFFICER')
        )
    );

-- 9.4 AUDIT LOGS RLS POLICIES
-- Users can NEVER write audit logs directly (handled exclusively by DB triggers and stored procedures)
-- Only System Security Administrators can view audit logs
CREATE POLICY security_read_audit ON audit_logs
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM user_roles ur 
            JOIN roles r ON ur.role_id = r.id 
            WHERE ur.user_id = auth.uid() AND r.code IN ('SYS_ADMIN', 'SECURITY_ADMIN')
        )
    );
`
  },
  {
    id: 'seed',
    title: '10. Initial Seed Data',
    description: 'Seeds system roles, default administrative users, and foundational system permissions.',
    code: `-- ==========================================
-- SECTION 10: INITIAL SEED DATA
-- ==========================================

-- 10.1 SEED ROLES
INSERT INTO roles (code, name, description, department) VALUES
('SYS_ADMIN', 'System Administrator', 'Maintains system-wide components and configurations.', 'Infrastructure'),
('SECURITY_ADMIN', 'Security Administrator', 'Manages cryptographic keys, firewall boundaries, and audits authentication compliance.', 'Security'),
('COMPLIANCE_OFFICER', 'Compliance Officer', 'Handles regulatory compliance, KYC submissions, and audit review gates.', 'Compliance'),
('FINANCE_MANAGER', 'Finance Manager', 'Approves escrow disbursements, handles refunds, and exports corporate ledgers.', 'Finance'),
('MERCHANT', 'Merchant Representative', 'Manages catalog items, verifies inbound orders, and sets up shipping schedules.', 'Operations'),
('BUYER', 'Standard Buyer', 'Purchases products, starts escrow lockouts, and opens disputes.', 'Retail'),
('COURIER', 'Field Courier Partner', 'Claims delivery nodes, logs real-time geocoordinates, and completes deliveries.', 'Logistics')
ON CONFLICT (code) DO NOTHING;

-- 10.2 SEED SYSTEM PERMISSIONS
INSERT INTO permissions (code, name, description, module) VALUES
('user:create', 'Create User Profiles', 'Allows registration of sub-staff and onboarding of manual buyers.', 'Users'),
('user:lock', 'Lock Accounts', 'Temporarily suspends session tokens and blocks log in actions.', 'Users'),
('kyc:verify', 'Review KYC Document', 'Approves or rejects legal national documents.', 'Compliance'),
('escrow:disburse', 'Disburse Funds', 'Releases financial escrow vaults to merchants.', 'Finance'),
('escrow:hold', 'Hold Escrow', 'Locks funds in dispute resolution scenarios.', 'Finance'),
('logistics:claim_route', 'Claim Shipping Routes', 'Enables couriers to lock cargo transit schedules.', 'Logistics'),
('audit:read', 'Browse System Audit Trails', 'Provides global read access to audit logs tables.', 'Security')
ON CONFLICT (code) DO NOTHING;

-- 10.3 SEED RELATIONSHIPS (Assign permissions to SYS_ADMIN and COMPLIANCE_OFFICER)
-- Assumes Postgres script run dynamically where we query existing IDs. Below is illustrative:
-- INSERT INTO role_permissions (role_id, permission_id)
-- SELECT r.id, p.id FROM roles r, permissions p
-- WHERE r.code = 'SYS_ADMIN';
`
  }
];

export const getFullMigrationScript = (): string => {
  return sqlSections.map(section => `-- ${section.title}\n-- ${section.description}\n\n${section.code}`).join('\n\n-- ' + '='.repeat(60) + '\n\n');
};
