/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const sqlSectionsTmos = [
  {
    title: '1. Master Transactions & Status History',
    sql: `-- MASTER TRANSACTIONS & STATUS HISTORY
CREATE TABLE tmos_transaction_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL CHECK (category IN ('Escrow', 'Wallet', 'Settlement', 'Refund_Chargeback', 'Logistics_Operations', 'Insurance', 'Marketing_Referrals', 'Fees_Adjustments')),
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE tmos_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_number VARCHAR(100) UNIQUE NOT NULL,
    order_reference VARCHAR(100),
    escrow_reference VARCHAR(100),
    wallet_reference_source VARCHAR(100),
    wallet_reference_dest VARCHAR(100),
    payment_reference VARCHAR(100),
    psp_reference VARCHAR(100),
    transaction_type_id UUID NOT NULL REFERENCES tmos_transaction_types(id),
    transaction_status VARCHAR(50) DEFAULT 'Created' NOT NULL CHECK (transaction_status IN ('Created', 'Pending', 'Authorized', 'Funded', 'Held', 'Released', 'Settled', 'Refunded', 'Reversed', 'Failed', 'Cancelled')),
    initiating_party_id VARCHAR(100) NOT NULL,
    initiating_party_type VARCHAR(50) NOT NULL CHECK (initiating_party_type IN ('Buyer', 'Merchant', 'Courier', 'Picker', 'Insurance_Provider', 'Referral_Partner', 'Platform', 'PSP_Bank', 'System')),
    counterparty_id VARCHAR(100) NOT NULL,
    counterparty_type VARCHAR(50) NOT NULL CHECK (counterparty_type IN ('Buyer', 'Merchant', 'Courier', 'Picker', 'Insurance_Provider', 'Referral_Partner', 'Platform', 'PSP_Bank', 'System')),
    currency VARCHAR(10) DEFAULT 'KES' NOT NULL,
    gross_amount DECIMAL(15,2) DEFAULT 0.00 NOT NULL CHECK (gross_amount >= 0),
    net_amount DECIMAL(15,2) DEFAULT 0.00 NOT NULL CHECK (net_amount >= 0),
    fee_amount DECIMAL(15,2) DEFAULT 0.00 NOT NULL CHECK (fee_amount >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_by VARCHAR(100) DEFAULT 'system' NOT NULL,
    updated_by VARCHAR(100) DEFAULT 'system' NOT NULL
);

CREATE TABLE tmos_transaction_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES tmos_transactions(id) ON DELETE CASCADE,
    previous_status VARCHAR(50) NOT NULL,
    new_status VARCHAR(50) NOT NULL,
    reason TEXT NOT NULL,
    changed_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);`
  },
  {
    title: '2. Payment Transactions & Retries',
    sql: `-- PAYMENT FLOW & INTEGATION TABLES
CREATE TABLE tmos_payment_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES tmos_transactions(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL CHECK (provider IN ('M-Pesa', 'Airtel_Money', 'T-Cash', 'Bank_Transfer', 'Card')),
    external_reference VARCHAR(100) UNIQUE NOT NULL,
    response_code VARCHAR(50),
    response_message TEXT,
    retry_count INT DEFAULT 0 NOT NULL CHECK (retry_count >= 0),
    max_retries INT DEFAULT 3 NOT NULL,
    final_status VARCHAR(50) DEFAULT 'Pending' NOT NULL CHECK (final_status IN ('Pending', 'Success', 'Failed')),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE tmos_payment_confirmations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_transaction_id UUID NOT NULL REFERENCES tmos_payment_transactions(id) ON DELETE CASCADE,
    gateway_signature TEXT NOT NULL,
    payload JSONB NOT NULL,
    processed_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE tmos_payment_failures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_transaction_id UUID NOT NULL REFERENCES tmos_payment_transactions(id) ON DELETE CASCADE,
    error_code VARCHAR(100) NOT NULL,
    error_description TEXT NOT NULL,
    occurred_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);`
  },
  {
    title: '3. Settlement Batches & Exceptions',
    sql: `-- DISBURSEMENT & SETTLEMENT ENGINE
CREATE TABLE tmos_settlement_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_number VARCHAR(100) UNIQUE NOT NULL,
    status VARCHAR(50) DEFAULT 'Open' NOT NULL CHECK (status IN ('Open', 'Processing', 'Closed', 'Reconciled', 'Failed')),
    total_amount DECIMAL(15,2) DEFAULT 0.00 NOT NULL,
    total_records INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    closed_at TIMESTAMPTZ,
    reconciled_at TIMESTAMPTZ
);

CREATE TABLE tmos_settlement_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    settlement_batch_id UUID REFERENCES tmos_settlement_batches(id) ON DELETE SET NULL,
    recipient_id VARCHAR(100) NOT NULL,
    recipient_type VARCHAR(50) NOT NULL CHECK (recipient_type IN ('Merchant', 'Courier', 'Picker', 'Insurance_Provider', 'Referral_Partner', 'PSP')),
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    status VARCHAR(50) DEFAULT 'Pending' NOT NULL CHECK (status IN ('Pending', 'Processing', 'Settled', 'Failed')),
    bank_reference VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    settled_at TIMESTAMPTZ
);

CREATE TABLE tmos_settlement_exceptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    settlement_transaction_id UUID NOT NULL REFERENCES tmos_settlement_transactions(id) ON DELETE CASCADE,
    severity VARCHAR(50) NOT NULL CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    error_code VARCHAR(100) NOT NULL,
    exception_description TEXT NOT NULL,
    resolution_status VARCHAR(50) DEFAULT 'Open' NOT NULL CHECK (resolution_status IN ('Open', 'Investigating', 'Resolved', 'Escalated')),
    resolved_at TIMESTAMPTZ,
    resolved_by VARCHAR(100)
);`
  },
  {
    title: '4. Refunds, Reversals & Chargebacks',
    sql: `-- REFUNDS & REVERSALS MAPPING
CREATE TABLE tmos_refund_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_transaction_id UUID NOT NULL REFERENCES tmos_transactions(id) ON DELETE CASCADE,
    refund_number VARCHAR(100) UNIQUE NOT NULL,
    refund_type VARCHAR(50) NOT NULL CHECK (refund_type IN ('Full', 'Partial')),
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    reason TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending' NOT NULL CHECK (status IN ('Pending', 'Approved', 'Disbursed', 'Failed')),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE tmos_reversal_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_transaction_id UUID NOT NULL REFERENCES tmos_transactions(id) ON DELETE CASCADE,
    reversal_number VARCHAR(100) UNIQUE NOT NULL,
    reversal_amount DECIMAL(15,2) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'Completed' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_by VARCHAR(100) NOT NULL
);

CREATE TABLE tmos_chargeback_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES tmos_transactions(id) ON DELETE CASCADE,
    chargeback_reference VARCHAR(100) UNIQUE NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    dispute_status VARCHAR(50) NOT NULL CHECK (dispute_status IN ('Open', 'Represented', 'Accepted', 'Under_Review', 'Resolved_In_Platform_Favor', 'Resolved_In_Buyer_Favor')),
    acquirer_fee DECIMAL(15,2) DEFAULT 0.00 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);`
  },
  {
    title: '5. Reconciliation & Verification',
    sql: `-- AUTOMATED RECONCILIATION REGISTRY
CREATE TABLE tmos_reconciliations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES tmos_transactions(id) ON DELETE CASCADE,
    external_reference VARCHAR(100) NOT NULL,
    internal_amount DECIMAL(15,2) NOT NULL,
    external_amount DECIMAL(15,2) NOT NULL,
    discrepancy_amount DECIMAL(15,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'Matched' NOT NULL CHECK (status IN ('Matched', 'Exception', 'Resolved')),
    variance_reason TEXT,
    reconciled_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    reconciled_by VARCHAR(100) DEFAULT 'auto_matcher' NOT NULL
);`
  },
  {
    title: '6. Risk & AML Scoring',
    sql: `-- COMPLIANCE, FRAUD, & VELOCITY ENGINE
CREATE TABLE tmos_risk_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID UNIQUE NOT NULL REFERENCES tmos_transactions(id) ON DELETE CASCADE,
    risk_score INT DEFAULT 0 NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
    fraud_flagged BOOLEAN DEFAULT FALSE NOT NULL,
    aml_status VARCHAR(50) DEFAULT 'Pass' NOT NULL CHECK (aml_status IN ('Pass', 'Fail', 'Under_Review')),
    velocity_score INT DEFAULT 0 NOT NULL,
    duplicate_detected BOOLEAN DEFAULT FALSE NOT NULL,
    high_value_flag BOOLEAN DEFAULT FALSE NOT NULL,
    suspicious_activity_indicators TEXT[] NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);`
  },
  {
    title: '7. Stored Procedures & Triggers',
    sql: `-- PROCEDURES & REUSABLE TRIGGERS
-- 7.1 Idempotency check procedure to prevent double debit
CREATE OR REPLACE FUNCTION tmos_verify_idempotency(p_tx_number VARCHAR)
RETURNS BOOLEAN AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM tmos_transactions WHERE transaction_number = p_tx_number) THEN
        RETURN FALSE; -- Duplicate found
    END IF;
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- 7.2 Trigger for automatic status history logging
CREATE OR REPLACE FUNCTION tmos_log_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.transaction_status IS DISTINCT FROM NEW.transaction_status THEN
        INSERT INTO tmos_transaction_status_history (
            transaction_id,
            previous_status,
            new_status,
            reason,
            changed_by
        ) VALUES (
            NEW.id,
            OLD.transaction_status,
            NEW.transaction_status,
            'Status updated via API workflow orchestrator',
            NEW.updated_by
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_tmos_status_history
AFTER UPDATE ON tmos_transactions
FOR EACH ROW
EXECUTE FUNCTION tmos_log_status_change();`
  },
  {
    title: '8. Reporting Views & Analytics',
    sql: `-- HIGH-VOLUME REPORTING VIEWS
CREATE OR REPLACE VIEW view_tmos_active_transactions AS
SELECT t.*, type.name as type_name, type.category as type_category
FROM tmos_transactions t
JOIN tmos_transaction_types type ON t.transaction_type_id = type.id
WHERE t.transaction_status IN ('Created', 'Pending', 'Authorized', 'Funded', 'Held');

CREATE OR REPLACE VIEW view_tmos_reconciliation_dashboard AS
SELECT 
    status,
    COUNT(*) as total_count,
    SUM(internal_amount) as total_internal,
    SUM(external_amount) as total_external,
    SUM(discrepancy_amount) as total_discrepancy
FROM tmos_reconciliations
GROUP BY status;

CREATE OR REPLACE VIEW view_tmos_fraud_dashboard AS
SELECT 
    t.transaction_number,
    t.gross_amount,
    r.risk_score,
    r.fraud_flagged,
    r.aml_status,
    r.high_value_flag,
    r.suspicious_activity_indicators
FROM tmos_transactions t
JOIN tmos_risk_scores r ON t.id = r.transaction_id
WHERE r.fraud_flagged = TRUE OR r.risk_score > 50;`
  },
  {
    title: '9. Row-Level Security Policies',
    sql: `-- ROW-LEVEL SECURITY (RLS) FOR MULTI-TENANCY REGULATION
ALTER TABLE tmos_transactions ENABLE ROW LEVEL SECURITY;

-- 9.1 Buyer Access Policy
CREATE POLICY select_tmos_buyer ON tmos_transactions
    FOR SELECT
    USING (
        (initiating_party_type = 'Buyer' AND initiating_party_id = auth.uid()::text) OR
        (counterparty_type = 'Buyer' AND counterparty_id = auth.uid()::text)
    );

-- 9.2 Merchant Access Policy
CREATE POLICY select_tmos_merchant ON tmos_transactions
    FOR SELECT
    USING (
        (initiating_party_type = 'Merchant' AND initiating_party_id = auth.uid()::text) OR
        (counterparty_type = 'Merchant' AND counterparty_id = auth.uid()::text)
    );

-- 9.3 Finance/Compliance Role-Based Policy
CREATE POLICY admin_all_tmos ON tmos_transactions
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM user_roles ur 
            JOIN roles r ON ur.role_id = r.id 
            WHERE ur.user_id = auth.uid() AND r.code IN ('SYS_ADMIN', 'FINANCE_MANAGER', 'COMPLIANCE_OFFICER')
        )
    );`
  }
];

export const getFullTmosMigrationScript = (): string => {
  return sqlSectionsTmos.map(section => `-- ${section.title}\n\n${section.sql}`).join('\n\n-- ' + '='.repeat(60) + '\n\n');
};
