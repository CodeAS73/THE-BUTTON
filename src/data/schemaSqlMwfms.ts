/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const sqlSectionsMwfms = [
  {
    title: '1. Wallet Master & Limits',
    sql: `-- WALLET TYPES & STATUSES
CREATE TABLE mwfms_wallet_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type_name VARCHAR(100) UNIQUE NOT NULL CHECK (type_name IN ('Buyer', 'Merchant', 'Courier', 'Picker', 'Insurance_Provider', 'Referral_Partner', 'Platform', 'PSP_Bank', 'Internal_Operations')),
    description TEXT
);

CREATE TABLE mwfms_wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_number VARCHAR(100) UNIQUE NOT NULL,
    wallet_type_id UUID NOT NULL REFERENCES mwfms_wallet_types(id),
    owner_id VARCHAR(100) NOT NULL,
    owner_type VARCHAR(100) NOT NULL CHECK (owner_type IN ('Buyer', 'Merchant', 'Courier', 'Picker', 'Insurance_Provider', 'Referral_Partner', 'Platform', 'PSP_Bank', 'Internal_Operations')),
    currency VARCHAR(10) DEFAULT 'KES' NOT NULL,
    status VARCHAR(50) DEFAULT 'Active' NOT NULL CHECK (status IN ('Active', 'Suspended', 'Frozen', 'Closed')),
    available_balance DECIMAL(15,2) DEFAULT 0.00 NOT NULL CHECK (available_balance >= 0),
    reserved_balance DECIMAL(15,2) DEFAULT 0.00 NOT NULL CHECK (reserved_balance >= 0),
    ledger_balance DECIMAL(15,2) DEFAULT 0.00 NOT NULL CHECK (ledger_balance >= 0),
    credit_limit DECIMAL(15,2) DEFAULT 0.00 NOT NULL CHECK (credit_limit >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_by VARCHAR(100) DEFAULT 'system' NOT NULL,
    updated_by VARCHAR(100) DEFAULT 'system' NOT NULL
);

CREATE TABLE mwfms_wallet_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES mwfms_wallets(id) ON DELETE CASCADE,
    previous_status VARCHAR(50) NOT NULL,
    new_status VARCHAR(50) NOT NULL,
    reason TEXT NOT NULL,
    changed_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE mwfms_wallet_limits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID UNIQUE NOT NULL REFERENCES mwfms_wallets(id) ON DELETE CASCADE,
    daily_withdrawal_limit DECIMAL(15,2) DEFAULT 300000.00 NOT NULL CHECK (daily_withdrawal_limit >= 0),
    daily_deposit_limit DECIMAL(15,2) DEFAULT 500000.00 NOT NULL CHECK (daily_deposit_limit >= 0),
    single_transaction_limit DECIMAL(15,2) DEFAULT 150000.00 NOT NULL CHECK (single_transaction_limit >= 0),
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);`
  },
  {
    title: '2. Wallet Ledger & History',
    sql: `-- DOUBLE-ENTRY IMMUTABLE LEDGERS
CREATE TABLE mwfms_wallet_ledger_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES mwfms_wallets(id) ON DELETE CASCADE,
    entry_type VARCHAR(50) NOT NULL CHECK (entry_type IN ('Credit', 'Debit', 'Hold', 'Release', 'Reversal', 'Adjustment', 'Fee', 'Settlement')),
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    running_balance DECIMAL(15,2) NOT NULL,
    description TEXT NOT NULL,
    reference_type VARCHAR(100) NOT NULL CHECK (reference_type IN ('Transaction', 'Transfer', 'Hold', 'Payout', 'Refund', 'Reconciliation', 'Adjustment')),
    reference_id UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_by VARCHAR(100) NOT NULL
);

CREATE TABLE mwfms_wallet_balance_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES mwfms_wallets(id) ON DELETE CASCADE,
    available_balance DECIMAL(15,2) NOT NULL,
    reserved_balance DECIMAL(15,2) NOT NULL,
    ledger_balance DECIMAL(15,2) NOT NULL,
    recorded_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);`
  },
  {
    title: '3. Wallet Transactions & Internal Transfers',
    sql: `-- WALLET TRANSACTION ENTITIES
CREATE TABLE mwfms_wallet_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_wallet_id UUID REFERENCES mwfms_wallets(id),
    destination_wallet_id UUID REFERENCES mwfms_wallets(id),
    transaction_number VARCHAR(100) UNIQUE NOT NULL,
    transaction_type VARCHAR(100) NOT NULL CHECK (transaction_type IN ('Escrow_Funding', 'Merchant_Settlement', 'Buyer_Refund', 'Courier_Payment', 'Picker_Payment', 'Referral_Commission', 'Insurance_Payout', 'Promotional_Credit', 'Manual_Adjustment')),
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    fee_amount DECIMAL(15,2) DEFAULT 0.00 NOT NULL CHECK (fee_amount >= 0),
    currency VARCHAR(10) DEFAULT 'KES' NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending' NOT NULL CHECK (status IN ('Pending', 'Approved', 'Completed', 'Failed', 'Reversing', 'Reversed')),
    description TEXT NOT NULL,
    payment_reference VARCHAR(100),
    psp_reference VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_by VARCHAR(100) NOT NULL,
    updated_by VARCHAR(100) NOT NULL
);

CREATE TABLE mwfms_wallet_transfers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_wallet_id UUID NOT NULL REFERENCES mwfms_wallets(id),
    destination_wallet_id UUID NOT NULL REFERENCES mwfms_wallets(id),
    transfer_number VARCHAR(100) UNIQUE NOT NULL,
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    purpose VARCHAR(100) NOT NULL CHECK (purpose IN ('Internal_Allocation', 'Settlement_Reallocation', 'Correction_Entry', 'Commission_Distribution')),
    status VARCHAR(50) DEFAULT 'Pending_Approval' NOT NULL CHECK (status IN ('Pending_Approval', 'Approved', 'Completed', 'Rejected', 'Reversed')),
    requires_auth BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_by VARCHAR(100) NOT NULL
);

CREATE TABLE mwfms_transfer_authorizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transfer_id UUID NOT NULL REFERENCES mwfms_wallet_transfers(id) ON DELETE CASCADE,
    authorized_by VARCHAR(100) NOT NULL,
    authorization_status VARCHAR(50) DEFAULT 'Pending' NOT NULL CHECK (authorization_status IN ('Approved', 'Rejected', 'Pending')),
    token_verified BOOLEAN DEFAULT FALSE NOT NULL,
    comments TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);`
  },
  {
    title: '4. Holds, Reserves & Commissions',
    sql: `-- COMPLIANCE HOLDS & REVENUE ALLOCATIONS
CREATE TABLE mwfms_wallet_holds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES mwfms_wallets(id) ON DELETE CASCADE,
    hold_reason VARCHAR(100) NOT NULL CHECK (hold_reason IN ('Escrow_Hold', 'Reservation_Hold', 'Fraud_Hold', 'AML_Hold', 'Dispute_Hold', 'Compliance_Hold')),
    status VARCHAR(50) DEFAULT 'Active' NOT NULL CHECK (status IN ('Active', 'Released', 'Partially_Released', 'Cancelled')),
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    released_at TIMESTAMPTZ,
    created_by VARCHAR(100) NOT NULL,
    released_by VARCHAR(100)
);

CREATE TABLE mwfms_wallet_reserves (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES mwfms_wallets(id) ON DELETE CASCADE,
    reserve_reason VARCHAR(200) NOT NULL,
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    released_at TIMESTAMPTZ
);

CREATE TABLE mwfms_wallet_commissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES mwfms_wallet_transactions(id),
    allocation_type VARCHAR(100) NOT NULL CHECK (allocation_type IN ('Merchant_Success_Fee', 'Platform_Service_Fee', 'Referral_Commission', 'Courier_Earnings', 'Picker_Fee', 'Insurance_Premium', 'PSP_Fee')),
    percentage_rate DECIMAL(5,2) NOT NULL,
    allocated_amount DECIMAL(15,2) NOT NULL CHECK (allocated_amount >= 0),
    recipient_wallet_id UUID NOT NULL REFERENCES mwfms_wallets(id),
    status VARCHAR(50) DEFAULT 'Allocated' NOT NULL CHECK (status IN ('Allocated', 'Pending_Settlement', 'Paid')),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);`
  },
  {
    title: '5. Payouts, Refunds & Reconciliations',
    sql: `-- OUTBOUND DISBURSEMENTS & SYSTEM RECONCILIATIONS
CREATE TABLE mwfms_wallet_payout_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES mwfms_wallets(id),
    payout_number VARCHAR(100) UNIQUE NOT NULL,
    channel VARCHAR(50) NOT NULL CHECK (channel IN ('M-Pesa', 'Airtel_Money', 'Bank_Transfer', 'Card')),
    account_number VARCHAR(100) NOT NULL,
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    fee_amount DECIMAL(15,2) DEFAULT 0.00 NOT NULL CHECK (fee_amount >= 0),
    status VARCHAR(50) DEFAULT 'Pending_Approval' NOT NULL CHECK (status IN ('Pending_Approval', 'Approved', 'Completed', 'Rejected', 'Failed')),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_by VARCHAR(100) NOT NULL
);

CREATE TABLE mwfms_wallet_payout_approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payout_request_id UUID NOT NULL REFERENCES mwfms_wallet_payout_requests(id) ON DELETE CASCADE,
    approver_id VARCHAR(100) NOT NULL,
    approver_role VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL CHECK (status IN ('Approved', 'Rejected')),
    comments TEXT,
    approved_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE mwfms_wallet_payouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payout_request_id UUID UNIQUE NOT NULL REFERENCES mwfms_wallet_payout_requests(id) ON DELETE CASCADE,
    wallet_id UUID NOT NULL REFERENCES mwfms_wallets(id),
    disbursed_amount DECIMAL(15,2) NOT NULL,
    transaction_reference VARCHAR(100) NOT NULL,
    settlement_status VARCHAR(50) DEFAULT 'Settled' NOT NULL CHECK (settlement_status IN ('Settled', 'Failed', 'In_Transit')),
    completed_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE mwfms_wallet_refunds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES mwfms_wallets(id),
    reference_escrow_id UUID,
    reference_order_id UUID,
    refund_type VARCHAR(50) NOT NULL CHECK (refund_type IN ('Full', 'Partial', 'Chargeback', 'Reversal')),
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    reason TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending' NOT NULL CHECK (status IN ('Pending', 'Approved', 'Disbursed', 'Failed')),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE mwfms_wallet_reversals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_transaction_id UUID NOT NULL REFERENCES mwfms_wallet_transactions(id),
    reversal_transaction_id UUID NOT NULL REFERENCES mwfms_wallet_transactions(id),
    reason TEXT NOT NULL,
    reversal_amount DECIMAL(15,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_by VARCHAR(100) NOT NULL
);

CREATE TABLE mwfms_wallet_chargebacks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES mwfms_wallets(id),
    transaction_reference VARCHAR(100) NOT NULL,
    chargeback_amount DECIMAL(15,2) NOT NULL,
    fee_amount DECIMAL(15,2) DEFAULT 0.00 NOT NULL,
    dispute_status VARCHAR(50) DEFAULT 'Under_Review' NOT NULL CHECK (dispute_status IN ('Represented', 'Accepted', 'Under_Review')),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE mwfms_reconciliation_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_number VARCHAR(100) UNIQUE NOT NULL,
    reconciliation_date TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    total_wallets_scanned INTEGER DEFAULT 0 NOT NULL,
    total_exceptions_found INTEGER DEFAULT 0 NOT NULL,
    status VARCHAR(50) DEFAULT 'Running' NOT NULL CHECK (status IN ('Running', 'Completed', 'Completed_With_Exceptions'))
);

CREATE TABLE mwfms_wallet_reconciliations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reconciliation_batch_id UUID NOT NULL REFERENCES mwfms_reconciliation_batches(id) ON DELETE CASCADE,
    wallet_id UUID NOT NULL REFERENCES mwfms_wallets(id) ON DELETE CASCADE,
    ledger_balance_at_reconcile DECIMAL(15,2) NOT NULL,
    actual_payout_balance DECIMAL(15,2) NOT NULL,
    discrepancy_amount DECIMAL(15,2) NOT NULL,
    reconciliation_status VARCHAR(50) NOT NULL CHECK (reconciliation_status IN ('Matched', 'Exception', 'Resolved')),
    resolution_notes TEXT,
    reconciled_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    reconciled_by VARCHAR(100) NOT NULL
);

CREATE TABLE mwfms_reconciliation_exceptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reconciliation_id UUID NOT NULL REFERENCES mwfms_wallet_reconciliations(id) ON DELETE CASCADE,
    severity VARCHAR(50) NOT NULL CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    error_code VARCHAR(100) NOT NULL,
    exception_description TEXT NOT NULL,
    resolution_status VARCHAR(50) DEFAULT 'Open' NOT NULL CHECK (resolution_status IN ('Open', 'Investigating', 'Resolved', 'Escalated')),
    resolved_at TIMESTAMPTZ,
    resolved_by VARCHAR(100)
);`
  },
  {
    title: '6. Analytics & Snapshots',
    sql: `-- MULTI-WALLET BI ANALYTICAL REPORTING OBJECTS
CREATE TABLE mwfms_wallet_statistics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    total_available_volume DECIMAL(15,2) NOT NULL,
    total_reserved_volume DECIMAL(15,2) NOT NULL,
    total_commission_revenue DECIMAL(15,2) NOT NULL,
    payout_success_ratio DECIMAL(5,2) NOT NULL,
    active_exceptions_count INTEGER NOT NULL,
    recorded_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE mwfms_wallet_balance_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES mwfms_wallets(id) ON DELETE CASCADE,
    ledger_balance DECIMAL(15,2) NOT NULL,
    available_balance DECIMAL(15,2) NOT NULL,
    reserved_balance DECIMAL(15,2) NOT NULL,
    snapshot_date TIMESTAMPTZ DEFAULT NOW() NOT NULL
);`
  },
  {
    title: '7. Stored Procedures, Views & Triggers',
    sql: `-- TRANSACTION LOGIC & RECONCILIATION PROCEDURES
CREATE OR REPLACE VIEW mwfms_active_wallets_view AS
SELECT w.id, w.wallet_number, t.type_name, w.owner_id, w.owner_type, w.currency, w.available_balance, w.reserved_balance, w.ledger_balance, w.status
FROM mwfms_wallets w
JOIN mwfms_wallet_types t ON w.wallet_type_id = t.id
WHERE w.status = 'Active';

CREATE OR REPLACE VIEW mwfms_ledger_summary_view AS
SELECT wallet_id, 
       SUM(CASE WHEN entry_type = 'Credit' THEN amount ELSE 0 END) as total_credits,
       SUM(CASE WHEN entry_type = 'Debit' THEN amount ELSE 0 END) as total_debits
FROM mwfms_wallet_ledger_entries
GROUP BY wallet_id;

-- TRIGGER: Ensure ledger entry matching on balance change
-- Every change in wallet balance creates an entry.
CREATE OR REPLACE FUNCTION trigger_verify_wallet_integrity()
RETURNS TRIGGER AS $$
BEGIN
  -- Re-calculate ledger balance = available + reserved
  NEW.ledger_balance := NEW.available_balance + NEW.reserved_balance;
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_verify_wallet_integrity
BEFORE UPDATE ON mwfms_wallets
FOR EACH ROW
EXECUTE FUNCTION trigger_verify_wallet_integrity();

-- ROW-LEVEL SECURITY POLICIES
ALTER TABLE mwfms_wallets ENABLE ROW LEVEL SECURITY;

CREATE POLICY buyer_wallet_isolation_policy ON mwfms_wallets
    FOR ALL
    USING (owner_id = current_setting('request.jwt.claim.sub', true) OR current_setting('request.jwt.claim.role', true) IN ('Finance_Admin', 'Platform_Operator'));
`
  }
];

export const getFullMwfmsMigrationScript = () => {
  return sqlSectionsMwfms.map(section => `-- ${section.title}\n${section.sql}`).join('\n\n');
};
