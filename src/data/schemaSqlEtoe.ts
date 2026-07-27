/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const sqlSectionsEtoe = [
  {
    title: '1. Escrow Master Schema',
    sql: `-- ESCROW MASTER SCHEMA
CREATE TABLE etoe_escrows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_number VARCHAR(100) UNIQUE NOT NULL,
    order_id UUID NOT NULL REFERENCES oms_orders(id),
    buyer_id VARCHAR(100) NOT NULL,
    merchant_id VARCHAR(100) NOT NULL,
    psp_provider VARCHAR(50) NOT NULL,
    escrow_type VARCHAR(50) CHECK (escrow_type IN ('Standard', 'Reservation', 'Flash_Sale')),
    is_reservation BOOLEAN DEFAULT FALSE,
    is_insured BOOLEAN DEFAULT FALSE,
    overall_status VARCHAR(50) CHECK (overall_status IN ('Awaiting_Funding', 'Funded', 'Released', 'Disputed_Hold', 'Refunded', 'Cancelled', 'Closed')),
    funding_status VARCHAR(50) CHECK (funding_status IN ('Unfunded', 'Partially_Funded', 'Fully_Funded')),
    settlement_status VARCHAR(50) CHECK (settlement_status IN ('Pending', 'Settled', 'Partially_Settled')),
    dispute_status VARCHAR(50) CHECK (dispute_status IN ('No_Dispute', 'Disputed', 'Under_Review', 'Resolved_Refunded', 'Resolved_Released')),
    closure_status VARCHAR(50) CHECK (closure_status IN ('Open', 'Closed')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by VARCHAR(100) DEFAULT 'system',
    updated_by VARCHAR(100) DEFAULT 'system'
);

CREATE TABLE etoe_escrow_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID NOT NULL REFERENCES etoe_escrows(id) ON DELETE CASCADE,
    previous_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    changed_at TIMESTAMPTZ DEFAULT NOW(),
    changed_by VARCHAR(100) NOT NULL,
    reason TEXT NOT NULL
);

CREATE TABLE etoe_escrow_timelines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID NOT NULL REFERENCES etoe_escrows(id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);`
  },
  {
    title: '2. Escrow Funding Schema',
    sql: `-- ESCROW FUNDING & PAYMENT ATTEMPTS
CREATE TABLE etoe_escrow_fundings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID NOT NULL REFERENCES etoe_escrows(id) ON DELETE CASCADE,
    funding_source VARCHAR(50) CHECK (funding_source IN ('M-Pesa', 'Airtel_Money', 'T-Cash', 'Card', 'Bank_Transfer', 'Wallet')),
    payment_reference VARCHAR(100) UNIQUE NOT NULL,
    psp_reference VARCHAR(100) NOT NULL,
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    fees DECIMAL(15,2) DEFAULT 0.00,
    funding_time TIMESTAMPTZ DEFAULT NOW(),
    confirmation_status VARCHAR(50) CHECK (confirmation_status IN ('Pending', 'Confirmed', 'Failed'))
);

CREATE TABLE etoe_escrow_payment_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID NOT NULL REFERENCES etoe_escrows(id) ON DELETE CASCADE,
    payment_method VARCHAR(50) NOT NULL,
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    status VARCHAR(50) CHECK (status IN ('Initiated', 'Processing', 'Success', 'Failed')),
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);`
  },
  {
    title: '3. Immutable Double-Entry Ledger Schema',
    sql: `-- IMMUTABLE ESCROW LEDGER & BALANCES
CREATE TABLE etoe_escrow_ledger_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID NOT NULL REFERENCES etoe_escrows(id) ON DELETE CASCADE,
    entry_type VARCHAR(100) CHECK (entry_type IN (
        'Buyer_Payment', 'Merchant_Receivable', 'Escrow_Trust_Fee', 
        'Platform_Service_Fee', 'Merchant_Success_Fee', 'Courier_Allocation', 
        'Picker_Allocation', 'Insurance_Premium', 'Psp_Charges', 'Refund', 
        'Chargeback', 'Write_Off'
    )),
    debit_amount DECIMAL(15,2) DEFAULT 0.00 CHECK (debit_amount >= 0),
    credit_amount DECIMAL(15,2) DEFAULT 0.00 CHECK (credit_amount >= 0),
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by VARCHAR(100) DEFAULT 'system_ledger'
);

CREATE TABLE etoe_escrow_balances (
    escrow_id UUID PRIMARY KEY REFERENCES etoe_escrows(id) ON DELETE CASCADE,
    holding_balance DECIMAL(15,2) DEFAULT 0.00 CHECK (holding_balance >= 0),
    released_balance DECIMAL(15,2) DEFAULT 0.00 CHECK (released_balance >= 0),
    refunded_balance DECIMAL(15,2) DEFAULT 0.00 CHECK (refunded_balance >= 0),
    disputed_balance DECIMAL(15,2) DEFAULT 0.00 CHECK (disputed_balance >= 0),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);`
  },
  {
    title: '4. Dynamic Escrow Fees Schema',
    sql: `-- DYNAMIC FEES & SLA CONTRACT MATRIX
CREATE TABLE etoe_escrow_fee_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_name VARCHAR(150) NOT NULL,
    fee_type VARCHAR(50) CHECK (fee_type IN ('Fixed', 'Percentage', 'Tiered')),
    fee_percentage DECIMAL(5,2) DEFAULT 0.00 CHECK (fee_percentage >= 0),
    fixed_fee_amount DECIMAL(15,2) DEFAULT 0.00 CHECK (fixed_fee_amount >= 0),
    min_fee DECIMAL(15,2) DEFAULT 0.00,
    max_fee DECIMAL(15,2) DEFAULT 0.00,
    target_role VARCHAR(50) CHECK (target_role IN ('Buyer', 'Merchant', 'PSP')),
    is_active BOOLEAN DEFAULT TRUE,
    effective_date TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);`
  },
  {
    title: '5. Automated Multi-Entity Allocations',
    sql: `-- MULTI-ENTITY ESCROW ALLOCATIONS
CREATE TABLE etoe_escrow_allocations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID NOT NULL REFERENCES etoe_escrows(id) ON DELETE CASCADE,
    target_entity VARCHAR(100) CHECK (target_entity IN (
        'Merchant', 'Courier', 'Picker', 'Insurance_Provider', 'PSP', 'Safe_Buy_Revenue', 'Refund_Reserve'
    )),
    allocated_amount DECIMAL(15,2) NOT NULL CHECK (allocated_amount >= 0),
    settlement_status VARCHAR(50) CHECK (settlement_status IN ('Pending', 'Settled', 'Held', 'Cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    settled_at TIMESTAMPTZ
);`
  },
  {
    title: '6. Escrow Release Control Schema',
    sql: `-- MULTI-FACTOR ESCROW RELEASES
CREATE TABLE etoe_escrow_releases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID NOT NULL REFERENCES etoe_escrows(id) ON DELETE CASCADE,
    request_type VARCHAR(100) CHECK (request_type IN (
        'Auto_Release_On_Delivery', 'Buyer_Confirmation', 'OTP_Confirmation', 'Inspection_Approval', 'Manual_Finance_Approval'
    )),
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    status VARCHAR(50) CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    authorized_by VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);`
  },
  {
    title: '7. Reservation Installment Escrow Schema',
    sql: `-- RESERVATION TIMEOUT & STOCK RESERVATION
CREATE TABLE etoe_reservation_escrows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID UNIQUE NOT NULL REFERENCES etoe_escrows(id) ON DELETE CASCADE,
    deposit_amount DECIMAL(15,2) NOT NULL CHECK (deposit_amount > 0),
    balance_amount DECIMAL(15,2) NOT NULL CHECK (balance_amount >= 0),
    reservation_status VARCHAR(50) CHECK (reservation_status IN ('Pending_Deposit', 'Deposit_Held_Escrow', 'Balance_Due', 'Paid_In_Full', 'Expired')),
    expires_at TIMESTAMPTZ NOT NULL,
    extended_until TIMESTAMPTZ,
    merchant_approved_at TIMESTAMPTZ,
    auto_cancelled_at TIMESTAMPTZ
);`
  },
  {
    title: '8. Dispute & Multi-Factor Holds',
    sql: `-- SECURE COMPLIANCE DISPUTE HOLDS
CREATE TABLE etoe_escrow_holds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID NOT NULL REFERENCES etoe_escrows(id) ON DELETE CASCADE,
    hold_reason VARCHAR(100) CHECK (hold_reason IN ('Fraud_Risk', 'AML_Alert', 'Buyer_Dispute', 'Compliance_Audit', 'Court_Order', 'Chargeback_Hold')),
    hold_status VARCHAR(50) CHECK (hold_status IN ('Active', 'Released', 'Partially_Released')),
    description TEXT NOT NULL,
    created_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    released_at TIMESTAMPTZ
);`
  },
  {
    title: '9. Escrow Refunds Schema',
    sql: `-- COMPREHENSIVE REFUNDS
CREATE TABLE etoe_escrow_refunds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID NOT NULL REFERENCES etoe_escrows(id) ON DELETE CASCADE,
    refund_type VARCHAR(100) CHECK (refund_type IN ('Full', 'Partial', 'Merchant_Initiated', 'System_Expiry')),
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    status VARCHAR(50) CHECK (status IN ('Requested', 'Approved', 'Disbursed', 'Failed')),
    reason TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);`
  },
  {
    title: '10. Escrow Transit Insurance Integration',
    sql: `-- CARGO & TRANSIT ESCROW INSURANCE
CREATE TABLE etoe_escrow_insurances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    escrow_id UUID NOT NULL REFERENCES etoe_escrows(id) ON DELETE CASCADE,
    policy_number VARCHAR(100) UNIQUE NOT NULL,
    premium_amount DECIMAL(15,2) NOT NULL CHECK (premium_amount >= 0),
    coverage_amount DECIMAL(15,2) NOT NULL CHECK (coverage_amount > 0),
    insurer VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    claim_status VARCHAR(100) CHECK (claim_status IN ('No_Claim', 'Claim_Filed', 'Claim_Under_Investigation', 'Claim_Approved', 'Claim_Denied'))
);`
  },
  {
    title: '11. Behavior & Smart Trust Scores',
    sql: `-- BEHAVIOR & TRUST RATING LOGS
CREATE TABLE etoe_trust_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    event_type VARCHAR(100) CHECK (event_type IN (
        'Successful_Escrow', 'Failed_Delivery', 'Fraud_Attempt', 'Dispute_Incident', 'Inspection_Pass', 'Inspection_Fail', 'Merchant_SLA_Violation'
    )),
    score_impact INT NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE etoe_trust_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) UNIQUE NOT NULL,
    user_role VARCHAR(50) CHECK (user_role IN ('Buyer', 'Merchant', 'Courier')),
    current_score INT NOT NULL CHECK (current_score BETWEEN 0 AND 100),
    trust_grade VARCHAR(50) CHECK (trust_grade IN ('Excellent', 'Good', 'Average', 'Risky', 'Suspended')),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);`
  },
  {
    title: '12. Stored Procedures, Triggers & PL/pgSQL Orchestrators',
    sql: `-- REUSABLE ORCHESTRATION PL/PGSQL FUNCTIONS

-- Automated Ledger Double-Entry Poster
CREATE OR REPLACE FUNCTION post_escrow_ledger_entry(
    p_escrow_id UUID,
    p_entry_type VARCHAR(100),
    p_debit DECIMAL(15,2),
    p_credit DECIMAL(15,2),
    p_desc TEXT
) RETURNS VOID AS $$
BEGIN
    INSERT INTO etoe_escrow_ledger_entries (escrow_id, entry_type, debit_amount, credit_amount, description, created_by)
    VALUES (p_escrow_id, p_entry_type, p_debit, p_credit, p_desc, 'ledger_trigger_srv');

    -- Auto-adjust global balance sheets
    INSERT INTO etoe_escrow_balances (escrow_id, holding_balance, released_balance, refunded_balance, disputed_balance, updated_at)
    VALUES (
        p_escrow_id, 
        p_credit - p_debit, 
        CASE WHEN p_entry_type = 'Merchant_Receivable' THEN p_debit ELSE 0.00 END,
        CASE WHEN p_entry_type = 'Refund' THEN p_debit ELSE 0.00 END,
        0.00,
        NOW()
    )
    ON CONFLICT (escrow_id) DO UPDATE SET
        holding_balance = etoe_escrow_balances.holding_balance + (p_credit - p_debit),
        released_balance = etoe_escrow_balances.released_balance + (CASE WHEN p_entry_type = 'Merchant_Receivable' THEN p_debit ELSE 0.00 END),
        refunded_balance = etoe_escrow_balances.refunded_balance + (CASE WHEN p_entry_type = 'Refund' THEN p_debit ELSE 0.00 END),
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Automate Trust score adjustments on compliance violations
CREATE OR REPLACE FUNCTION trigger_trust_score_update()
RETURNS TRIGGER AS $$
DECLARE
    v_current INT;
    v_grade VARCHAR(50);
BEGIN
    SELECT current_score INTO v_current FROM etoe_trust_scores WHERE user_id = NEW.user_id;
    IF NOT FOUND THEN
        v_current := 80; -- default trust score
        INSERT INTO etoe_trust_scores (user_id, user_role, current_score, trust_grade, updated_at)
        VALUES (NEW.user_id, 'Buyer', v_current, 'Good', NOW());
    END IF;

    v_current := GREATEST(0, LEAST(100, v_current + NEW.score_impact));
    
    v_grade := CASE 
        WHEN v_current >= 90 THEN 'Excellent'
        WHEN v_current >= 75 THEN 'Good'
        WHEN v_current >= 50 THEN 'Average'
        WHEN v_current >= 30 THEN 'Risky'
        ELSE 'Suspended'
    END;

    UPDATE etoe_trust_scores 
    SET current_score = v_current, trust_grade = v_grade, updated_at = NOW()
    WHERE user_id = NEW.user_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_trust_events_adjust_scores
AFTER INSERT ON etoe_trust_events
FOR EACH ROW EXECUTE FUNCTION trigger_trust_score_update();`
  },
  {
    title: '13. Compliance reporting Views',
    sql: `-- REPORTING COMPLIANCE VIEWS

CREATE OR REPLACE VIEW view_active_escrows AS
SELECT e.*, eb.holding_balance 
FROM etoe_escrows e
JOIN etoe_escrow_balances eb ON e.id = eb.escrow_id
WHERE e.overall_status IN ('Awaiting_Funding', 'Funded', 'Disputed_Hold');

CREATE OR REPLACE VIEW view_escrow_revenue AS
SELECT 
    escrow_id,
    SUM(debit_amount) as total_platform_earnings
FROM etoe_escrow_ledger_entries
WHERE entry_type IN ('Escrow_Trust_Fee', 'Platform_Service_Fee', 'Merchant_Success_Fee')
GROUP BY escrow_id;`
  },
  {
    title: '14. Row-Level Security (RLS) Policies',
    sql: `-- SUPABASE ROW-LEVEL SECURITY (RLS) POLICIES
ALTER TABLE etoe_escrows ENABLE ROW LEVEL SECURITY;

CREATE POLICY policy_buyers_read_own ON etoe_escrows
    FOR SELECT USING (auth.uid()::text = buyer_id);

CREATE POLICY policy_merchants_read_own ON etoe_escrows
    FOR SELECT USING (auth.uid()::text = merchant_id);

CREATE POLICY policy_finance_full_access ON etoe_escrows
    FOR ALL USING (auth.jwt() ->> 'role' = 'finance_manager');`
  }
];

export function getFullEtoeMigrationScript(): string {
  return sqlSectionsEtoe.map(s => `-- ==========================================\n-- ${s.title}\n-- ==========================================\n${s.sql}`).join('\n\n');
}
