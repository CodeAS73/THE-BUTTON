import { SqlSection } from './schemaSql';

export const sqlSectionsRpfme: SqlSection[] = [
  {
    id: 'rpfme_fee_catalog',
    title: '1. Fee Catalogue & Rule Versioning',
    description: 'Establishes fee types, categories, status histories, and rules with version controls.',
    code: `-- ==========================================
-- RPFME SECTION 1: FEE CATALOGUE & RULE VERSIONING
-- ==========================================

-- 1.1 FEE CATEGORIES
CREATE TABLE IF NOT EXISTS rpfme_fee_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.2 FEE TYPES
CREATE TABLE IF NOT EXISTS rpfme_fee_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    category_id UUID NOT NULL REFERENCES rpfme_fee_categories(id) ON DELETE RESTRICT,
    payer VARCHAR(50) NOT NULL CHECK (payer IN ('Buyer', 'Merchant', 'Courier', 'Picker', 'Insurance_Provider', 'Platform', 'Referral_Partner')),
    payee VARCHAR(50) NOT NULL CHECK (payee IN ('Platform', 'PSP_Bank', 'Courier', 'Picker', 'Insurance_Provider', 'Referral_Partner', 'Merchant')),
    status VARCHAR(20) NOT NULL DEFAULT 'Draft' CHECK (status IN ('Active', 'Inactive', 'Draft')),
    
    -- Audit fields
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50) NOT NULL,
    updated_by VARCHAR(50) NOT NULL
);

-- 1.3 FEE RULES
CREATE TABLE IF NOT EXISTS rpfme_fee_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_type_id UUID NOT NULL REFERENCES rpfme_fee_types(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    precedence INTEGER NOT NULL DEFAULT 100,
    status VARCHAR(20) NOT NULL DEFAULT 'Draft' CHECK (status IN ('Active', 'Draft', 'Deprecated')),
    effective_from TIMESTAMPTZ NOT NULL,
    effective_to TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50) NOT NULL,
    updated_by VARCHAR(50) NOT NULL,
    
    CONSTRAINT chk_effective_dates CHECK (effective_to IS NULL OR effective_from < effective_to)
);

-- 1.4 FEE RULE VERSIONS
CREATE TABLE IF NOT EXISTS rpfme_fee_rule_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_rule_id UUID NOT NULL REFERENCES rpfme_fee_rules(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    changes_summary TEXT NOT NULL,
    rule_definition_json JSONB NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Inactive' CHECK (status IN ('Active', 'Inactive', 'Archived')),
    approved_by VARCHAR(100),
    approved_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50) NOT NULL,
    
    CONSTRAINT uq_rule_version UNIQUE (fee_rule_id, version_number)
);

-- 1.5 FEE STATUS HISTORY
CREATE TABLE IF NOT EXISTS rpfme_fee_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_rule_id UUID NOT NULL REFERENCES rpfme_fee_rules(id) ON DELETE CASCADE,
    previous_status VARCHAR(20) NOT NULL,
    new_status VARCHAR(20) NOT NULL,
    changed_by VARCHAR(100) NOT NULL,
    reason TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'rpfme_calculation_rules',
    title: '2. Calculation Rules, Conditions, & Overrides',
    description: 'Handles tiered rules, min/max caps, boundary conditions, thresholds, and custom overrides.',
    code: `-- ==========================================
-- RPFME SECTION 2: CALCULATION RULES, CONDITIONS & OVERRIDES
-- ==========================================

-- 2.1 FEE CALCULATION RULES
CREATE TABLE IF NOT EXISTS rpfme_fee_calculation_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_rule_id UUID NOT NULL REFERENCES rpfme_fee_rules(id) ON DELETE CASCADE,
    calculation_method VARCHAR(30) NOT NULL CHECK (calculation_method IN ('Fixed', 'Percentage', 'Tiered', 'Min_Max_Cap')),
    fixed_amount DECIMAL(15,4),
    percentage_rate DECIMAL(6,4), -- e.g. 2.5000 for 2.5%
    min_fee_applied DECIMAL(15,4),
    max_fee_applied DECIMAL(15,4),
    currency VARCHAR(3) NOT NULL DEFAULT 'KES',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.2 FEE CONDITIONS
CREATE TABLE IF NOT EXISTS rpfme_fee_conditions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_rule_id UUID NOT NULL REFERENCES rpfme_fee_rules(id) ON DELETE CASCADE,
    field_name VARCHAR(100) NOT NULL, -- e.g. 'transaction_value', 'merchant_category_id'
    operator VARCHAR(20) NOT NULL CHECK (operator IN ('Equals', 'GreaterThan', 'LessThan', 'In_List', 'Between')),
    value_string TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.3 FEE THRESHOLDS
CREATE TABLE IF NOT EXISTS rpfme_fee_thresholds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_rule_id UUID NOT NULL REFERENCES rpfme_fee_rules(id) ON DELETE CASCADE,
    min_value DECIMAL(15,4) NOT NULL,
    max_value DECIMAL(15,4),
    fee_amount DECIMAL(15,4) NOT NULL DEFAULT 0.0000,
    fee_percentage DECIMAL(6,4),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.4 FEE TIERS
CREATE TABLE IF NOT EXISTS rpfme_fee_tiers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_rule_id UUID NOT NULL REFERENCES rpfme_fee_rules(id) ON DELETE CASCADE,
    tier_number INTEGER NOT NULL,
    lower_limit DECIMAL(15,4) NOT NULL,
    upper_limit DECIMAL(15,4),
    rate DECIMAL(15,4) NOT NULL, -- Can be fixed rate or percentage rate based on rate_type
    rate_type VARCHAR(20) NOT NULL CHECK (rate_type IN ('Fixed', 'Percentage')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_rule_tier UNIQUE (fee_rule_id, tier_number)
);

-- 2.5 FEE OVERRIDES
CREATE TABLE IF NOT EXISTS rpfme_fee_overrides (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_rule_id UUID NOT NULL REFERENCES rpfme_fee_rules(id) ON DELETE CASCADE,
    merchant_id UUID,
    buyer_id UUID,
    order_id UUID,
    override_amount DECIMAL(15,4),
    override_percentage DECIMAL(6,4),
    reason TEXT NOT NULL,
    approved_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'rpfme_agreements',
    title: '3. Commercial Agreements',
    description: 'Manages customized enterprise fee agreements, courier cuts, referral rates, and insurance premiums.',
    code: `-- ==========================================
-- RPFME SECTION 3: COMMERCIAL AGREEMENTS
-- ==========================================

-- 3.1 MERCHANT FEE AGREEMENTS
CREATE TABLE IF NOT EXISTS rpfme_merchant_fee_agreements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL,
    agreement_number VARCHAR(50) UNIQUE NOT NULL,
    negotiated_escrow_fee_rate DECIMAL(6,4),
    negotiated_merchant_success_rate DECIMAL(6,4),
    negotiated_fixed_payout_fee DECIMAL(15,4),
    effective_from TIMESTAMPTZ NOT NULL,
    effective_to TIMESTAMPTZ NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Approved', 'Expired')),
    version INTEGER NOT NULL DEFAULT 1,
    approved_by VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NOT NULL
);

-- 3.2 PSP/BANK FEE AGREEMENTS
CREATE TABLE IF NOT EXISTS rpfme_psp_fee_agreements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    psp_provider_name VARCHAR(100) NOT NULL,
    agreement_number VARCHAR(50) UNIQUE NOT NULL,
    flat_fee DECIMAL(15,4) NOT NULL DEFAULT 0.0000,
    percentage_fee DECIMAL(6,4) NOT NULL DEFAULT 0.0000,
    effective_from TIMESTAMPTZ NOT NULL,
    effective_to TIMESTAMPTZ NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('Approved', 'Expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.3 COURIER COMMISSION AGREEMENTS
CREATE TABLE IF NOT EXISTS rpfme_courier_fee_agreements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    courier_id UUID NOT NULL,
    commission_percentage DECIMAL(6,4) NOT NULL DEFAULT 0.0000,
    flat_fee_per_delivery DECIMAL(15,4) NOT NULL DEFAULT 0.0000,
    effective_from TIMESTAMPTZ NOT NULL,
    effective_to TIMESTAMPTZ NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('Approved', 'Expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.4 INSURANCE PREMIUM AGREEMENTS
CREATE TABLE IF NOT EXISTS rpfme_insurance_fee_agreements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id UUID NOT NULL,
    premium_rate DECIMAL(6,4) NOT NULL DEFAULT 0.0000,
    min_premium DECIMAL(15,4) NOT NULL DEFAULT 0.0000,
    effective_from TIMESTAMPTZ NOT NULL,
    effective_to TIMESTAMPTZ NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('Approved', 'Expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.5 REFERRAL FEE AGREEMENTS
CREATE TABLE IF NOT EXISTS rpfme_referral_fee_agreements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL,
    commission_rate DECIMAL(6,4) NOT NULL DEFAULT 0.0000,
    effective_from TIMESTAMPTZ NOT NULL,
    effective_to TIMESTAMPTZ NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('Approved', 'Expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'rpfme_calculation_results',
    title: '4. Calculation Results & Revenue Allocation',
    description: 'Audit logs of executed fee calculations and breakdown percentages allocated to stakeholders.',
    code: `-- ==========================================
-- RPFME SECTION 4: CALCULATION RESULTS & REVENUE ALLOCATION
-- ==========================================

-- 4.1 FEE CALCULATIONS
CREATE TABLE IF NOT EXISTS rpfme_fee_calculations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_id UUID NOT NULL,
    source_module VARCHAR(50) NOT NULL, -- e.g. 'OMS', 'ETOE', 'MWFMS'
    total_base_amount DECIMAL(15,4) NOT NULL,
    total_fees_calculated DECIMAL(15,4) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'KES',
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    calculated_by VARCHAR(100) NOT NULL
);

-- 4.2 FEE CALCULATION ITEMS
CREATE TABLE IF NOT EXISTS rpfme_fee_calculation_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_calculation_id UUID NOT NULL REFERENCES rpfme_fee_calculations(id) ON DELETE CASCADE,
    fee_type_id UUID NOT NULL REFERENCES rpfme_fee_types(id) ON DELETE RESTRICT,
    fee_rule_id UUID REFERENCES rpfme_fee_rules(id) ON DELETE SET NULL,
    base_amount DECIMAL(15,4) NOT NULL,
    applied_rate DECIMAL(15,4) NOT NULL, -- Flat or percentage rate used
    min_applied BOOLEAN NOT NULL DEFAULT FALSE,
    max_applied BOOLEAN NOT NULL DEFAULT FALSE,
    final_fee DECIMAL(15,4) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'KES',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.3 FEE BREAKDOWNS
CREATE TABLE IF NOT EXISTS rpfme_fee_breakdowns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_calculation_id UUID NOT NULL REFERENCES rpfme_fee_calculations(id) ON DELETE CASCADE,
    breakdown_details_json JSONB NOT NULL,
    payer_id VARCHAR(100) NOT NULL,
    payer_type VARCHAR(50) NOT NULL,
    payee_id VARCHAR(100) NOT NULL,
    payee_type VARCHAR(50) NOT NULL
);

-- 4.4 REVENUE ALLOCATIONS
CREATE TABLE IF NOT EXISTS rpfme_revenue_allocations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_calculation_item_id UUID NOT NULL REFERENCES rpfme_fee_calculation_items(id) ON DELETE CASCADE,
    allocation_target VARCHAR(50) NOT NULL CHECK (allocation_target IN ('Platform', 'PSP_Bank', 'Merchant', 'Courier', 'Picker', 'Insurance_Provider', 'Referral_Partner')),
    target_id VARCHAR(100) NOT NULL, -- Unique identifier of the target
    amount_allocated DECIMAL(15,4) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'KES',
    status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Distributed', 'Failed')),
    allocated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.5 REVENUE DISTRIBUTION RULES
CREATE TABLE IF NOT EXISTS rpfme_revenue_distribution_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_type_id UUID NOT NULL REFERENCES rpfme_fee_types(id) ON DELETE CASCADE,
    target_entity VARCHAR(50) NOT NULL CHECK (target_entity IN ('Platform', 'PSP_Bank', 'Merchant', 'Courier', 'Picker', 'Insurance_Provider', 'Referral_Partner')),
    distribution_percentage DECIMAL(6,4) NOT NULL DEFAULT 100.0000,
    priority INTEGER NOT NULL DEFAULT 1,
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_fee_target UNIQUE (fee_type_id, target_entity)
);

-- 4.6 REVENUE DISTRIBUTION HISTORY
CREATE TABLE IF NOT EXISTS rpfme_revenue_distribution_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    revenue_allocation_id UUID NOT NULL REFERENCES rpfme_revenue_allocations(id) ON DELETE RESTRICT,
    wallet_ledger_entry_id UUID,
    disbursed_amount DECIMAL(15,4) NOT NULL,
    disbursed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'Success' CHECK (status IN ('Success', 'Failed'))
);`
  },
  {
    id: 'rpfme_discounts_settings',
    title: '5. Discounts, Setting Parameters, & Audit Logging',
    description: 'Declares waiver categories,rounding metrics, execution priorities, and full auditable trails.',
    code: `-- ==========================================
-- RPFME SECTION 5: DISCOUNTS, SETTINGS & AUDIT LOGS
-- ==========================================

-- 5.1 DISCOUNT RULES
CREATE TABLE IF NOT EXISTS rpfme_discount_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('Percentage', 'Fixed')),
    discount_value DECIMAL(15,4) NOT NULL,
    max_discount_limit DECIMAL(15,4),
    min_order_value DECIMAL(15,4),
    campaign_id UUID,
    effective_from TIMESTAMPTZ NOT NULL,
    effective_to TIMESTAMPTZ NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.2 PROMOTIONAL WAIVERS
CREATE TABLE IF NOT EXISTS rpfme_promotional_waivers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_type_id UUID NOT NULL REFERENCES rpfme_fee_types(id) ON DELETE CASCADE,
    merchant_id UUID,
    buyer_id UUID,
    waiver_type VARCHAR(20) NOT NULL CHECK (waiver_type IN ('Full', 'Partial')),
    waiver_percentage DECIMAL(6,4) NOT NULL DEFAULT 100.0000,
    approved_by VARCHAR(100) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.3 FEE EXEMPTIONS
CREATE TABLE IF NOT EXISTS rpfme_fee_exemptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_id UUID NOT NULL,
    entity_type VARCHAR(20) NOT NULL CHECK (entity_type IN ('Merchant', 'Buyer')),
    fee_type_id UUID NOT NULL REFERENCES rpfme_fee_types(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    effective_from TIMESTAMPTZ NOT NULL,
    effective_to TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_entity_fee_exempt UNIQUE (entity_id, fee_type_id)
);

-- 5.4 CAMPAIGN DISCOUNTS
CREATE TABLE IF NOT EXISTS rpfme_campaign_discounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_name VARCHAR(150) NOT NULL,
    promo_code VARCHAR(50) UNIQUE NOT NULL,
    discount_rate DECIMAL(6,4) NOT NULL,
    total_budget DECIMAL(15,4) NOT NULL,
    used_amount DECIMAL(15,4) NOT NULL DEFAULT 0.0000,
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Paused', 'Ended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.5 FEE ENGINE SETTINGS
CREATE TABLE IF NOT EXISTS rpfme_fee_engine_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_by VARCHAR(100) NOT NULL
);

-- 5.6 CALCULATION PRIORITIES
CREATE TABLE IF NOT EXISTS rpfme_calculation_priorities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_type_id UUID UNIQUE NOT NULL REFERENCES rpfme_fee_types(id) ON DELETE CASCADE,
    execution_order INTEGER NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 5.7 FEE ROUNDING RULES
CREATE TABLE IF NOT EXISTS rpfme_fee_rounding_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    currency VARCHAR(3) UNIQUE NOT NULL,
    rounding_method VARCHAR(30) NOT NULL CHECK (rounding_method IN ('Half_Up', 'Half_Down', 'Round_Up', 'Round_Down', 'Nearest_Five_Cents')),
    decimal_places INTEGER NOT NULL DEFAULT 2,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.8 CURRENCY CONVERSION RULES
CREATE TABLE IF NOT EXISTS rpfme_currency_conversion_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_currency VARCHAR(3) NOT NULL,
    target_currency VARCHAR(3) NOT NULL,
    conversion_rate DECIMAL(15,6) NOT NULL,
    markup_percentage DECIMAL(6,4) NOT NULL DEFAULT 0.0000,
    last_updated TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_src_tgt UNIQUE (source_currency, target_currency)
);

-- 5.9 FEE RULE AUDIT
CREATE TABLE IF NOT EXISTS rpfme_fee_rule_audit (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_rule_id UUID NOT NULL REFERENCES rpfme_fee_rules(id) ON DELETE CASCADE,
    action_type VARCHAR(20) NOT NULL CHECK (action_type IN ('Create', 'Modify', 'Activate', 'Deactivate', 'Approve')),
    changed_by VARCHAR(100) NOT NULL,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    change_detail JSONB NOT NULL
);

-- 5.10 CALCULATION AUDIT LOGS
CREATE TABLE IF NOT EXISTS rpfme_calculation_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_calculation_id UUID NOT NULL REFERENCES rpfme_fee_calculations(id) ON DELETE CASCADE,
    execution_time_ms INTEGER NOT NULL,
    is_success BOOLEAN NOT NULL DEFAULT TRUE,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.11 BI METRICS AND STATISTICS
CREATE TABLE IF NOT EXISTS rpfme_fee_statistics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_type_id UUID NOT NULL REFERENCES rpfme_fee_types(id) ON DELETE CASCADE,
    total_collected DECIMAL(15,4) NOT NULL DEFAULT 0.0000,
    total_waived DECIMAL(15,4) NOT NULL DEFAULT 0.0000,
    transaction_count INTEGER NOT NULL DEFAULT 0,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rpfme_revenue_statistics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    allocation_target VARCHAR(50) NOT NULL,
    gross_revenue DECIMAL(15,4) NOT NULL DEFAULT 0.0000,
    net_revenue DECIMAL(15,4) NOT NULL DEFAULT 0.0000,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rpfme_fee_usage_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fee_type_id UUID NOT NULL REFERENCES rpfme_fee_types(id) ON DELETE CASCADE,
    average_calculation_time_ms DECIMAL(8,2) NOT NULL DEFAULT 0.00,
    total_invocations INTEGER NOT NULL DEFAULT 0,
    last_used_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rpfme_agreement_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agreement_id UUID NOT NULL,
    agreement_type VARCHAR(20) NOT NULL CHECK (agreement_type IN ('Merchant', 'PSP', 'Courier', 'Insurance', 'Referral')),
    total_transactions_processed INTEGER NOT NULL DEFAULT 0,
    total_fees_generated DECIMAL(15,4) NOT NULL DEFAULT 0.0000,
    last_analyzed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'rpfme_triggers_functions',
    title: '6. Database Functions, Triggers, & Stored Procedures',
    description: 'Encapsulates stored procedures for calculations, automatic audits, rules validation, and RLS guidelines.',
    code: `-- ==========================================
-- RPFME SECTION 6: PROCEDURES, FUNCTIONS & RLS
-- ==========================================

-- 6.1 FUNCTION TO CREATE AND LOG FEE RULES
CREATE OR REPLACE FUNCTION rpfme_create_fee_rule(
    p_fee_type_id UUID,
    p_name VARCHAR,
    p_description TEXT,
    p_precedence INTEGER,
    p_effective_from TIMESTAMPTZ,
    p_effective_to TIMESTAMPTZ,
    p_created_by VARCHAR
) RETURNS UUID AS $$
DECLARE
    v_rule_id UUID;
BEGIN
    INSERT INTO rpfme_fee_rules (fee_type_id, name, description, precedence, status, effective_from, effective_to, created_by, updated_by)
    VALUES (p_fee_type_id, p_name, p_description, p_precedence, 'Draft', p_effective_from, p_effective_to, p_created_by, p_created_by)
    RETURNING id INTO v_rule_id;
    
    INSERT INTO rpfme_fee_rule_audit (fee_rule_id, action_type, changed_by, change_detail)
    VALUES (v_rule_id, 'Create', p_created_by, json_build_object('name', p_name, 'precedence', p_precedence, 'effective_from', p_effective_from));
    
    RETURN v_rule_id;
END;
$$ LANGUAGE plpgsql;

-- 6.2 TRIGGER FUNCTION TO ENFORCE IMMUTABLE VERSION CREATION ON RULES CHANGE
CREATE OR REPLACE FUNCTION rpfme_audit_fee_rule_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'UPDATE') THEN
        INSERT INTO rpfme_fee_rule_audit (fee_rule_id, action_type, changed_by, change_detail)
        VALUES (NEW.id, 'Modify', NEW.updated_by, json_build_object('old', row_to_json(OLD), 'new', row_to_json(NEW)));
        
        IF (OLD.status <> NEW.status) THEN
            INSERT INTO rpfme_fee_status_history (fee_rule_id, previous_status, new_status, changed_by, reason)
            VALUES (NEW.id, OLD.status, NEW.status, NEW.updated_by, 'Status changed via platform admin operation');
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_fee_rules
AFTER UPDATE ON rpfme_fee_rules
FOR EACH ROW EXECUTE FUNCTION rpfme_audit_fee_rule_changes();

-- 6.3 CORE FEE CALCULATION FUNCTION
CREATE OR REPLACE FUNCTION rpfme_calculate_fee(
    p_fee_type_code VARCHAR,
    p_base_amount DECIMAL,
    p_merchant_id UUID DEFAULT NULL,
    p_buyer_id UUID DEFAULT NULL,
    p_order_id UUID DEFAULT NULL
) RETURNS DECIMAL AS $$
DECLARE
    v_fee_type_id UUID;
    v_rule_id UUID;
    v_method VARCHAR;
    v_fixed DECIMAL;
    v_pct DECIMAL;
    v_min DECIMAL;
    v_max DECIMAL;
    v_calculated DECIMAL;
    v_override_fixed DECIMAL;
    v_override_pct DECIMAL;
BEGIN
    -- Resolve Fee Type
    SELECT id INTO v_fee_type_id FROM rpfme_fee_types WHERE code = p_fee_type_code;
    IF v_fee_type_id IS NULL THEN
        RAISE EXCEPTION 'Fee Type Code % does not exist', p_fee_type_code;
    END IF;

    -- Look for overrides
    SELECT override_amount, override_percentage INTO v_override_fixed, v_override_pct
    FROM rpfme_fee_overrides
    WHERE merchant_id = p_merchant_id OR buyer_id = p_buyer_id OR order_id = p_order_id
    LIMIT 1;

    IF v_override_fixed IS NOT NULL THEN
        RETURN v_override_fixed;
    ELSIF v_override_pct IS NOT NULL THEN
        RETURN (p_base_amount * v_override_pct / 100.0);
    END IF;

    -- Resolve highest precedence Rule
    SELECT r.id, cr.calculation_method, cr.fixed_amount, cr.percentage_rate, cr.min_fee_applied, cr.max_fee_applied
    INTO v_rule_id, v_method, v_fixed, v_pct, v_min, v_max
    FROM rpfme_fee_rules r
    JOIN rpfme_fee_calculation_rules cr ON cr.fee_rule_id = r.id
    WHERE r.fee_type_id = v_fee_type_id AND r.status = 'Active'
      AND r.effective_from <= CURRENT_TIMESTAMP AND (r.effective_to IS NULL OR r.effective_to >= CURRENT_TIMESTAMP)
    ORDER BY r.precedence ASC
    LIMIT 1;

    IF v_rule_id IS NULL THEN
        -- Default Fallback
        RETURN 0.00;
    END IF;

    -- Execute Calculation Method
    IF v_method = 'Fixed' THEN
        v_calculated := COALESCE(v_fixed, 0.00);
    ELSIF v_method = 'Percentage' THEN
        v_calculated := (p_base_amount * COALESCE(v_pct, 0.00) / 100.0);
    ELSIF v_method = 'Min_Max_Cap' THEN
        v_calculated := (p_base_amount * COALESCE(v_pct, 0.00) / 100.0);
        IF v_min IS NOT NULL AND v_calculated < v_min THEN
            v_calculated := v_min;
        END IF;
        IF v_max IS NOT NULL AND v_calculated > v_max THEN
            v_calculated := v_max;
        END IF;
    ELSE
        v_calculated := 0.00;
    END IF;

    RETURN v_calculated;
END;
$$ LANGUAGE plpgsql;

-- 6.4 ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE rpfme_fee_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE rpfme_fee_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE rpfme_merchant_fee_agreements ENABLE ROW LEVEL SECURITY;

-- 6.4.1 Finance team full rule management
CREATE POLICY policy_finance_manage_rules ON rpfme_fee_rules
    FOR ALL
    USING (auth.jwt() ->> 'role' = 'finance_admin');

-- 6.4.2 Merchants only view relevant calculations
CREATE POLICY policy_merchant_view_calculations ON rpfme_fee_calculations
    FOR SELECT
    USING (calculated_by = auth.uid()::text OR EXISTS (
        SELECT 1 FROM rpfme_fee_breakdowns b 
        WHERE b.fee_calculation_id = id AND (b.payer_id = auth.uid()::text OR b.payee_id = auth.uid()::text)
    ));

-- 6.4.3 Buyers only view their calculations
CREATE POLICY policy_buyer_view_calculations ON rpfme_fee_calculations
    FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM rpfme_fee_breakdowns b 
        WHERE b.fee_calculation_id = id AND b.payer_id = auth.uid()::text AND b.payer_type = 'Buyer'
    ));`
  },
  {
    id: 'rpfme_views',
    title: '7. Analytical Views',
    description: 'Database reporting views consolidating real-time commission allocations, merchant statistics, and performance.',
    code: `-- ==========================================
-- RPFME SECTION 7: ANALYTICAL REPORTING VIEWS
-- ==========================================

-- 7.1 ACTIVE FEE RULES VIEW
CREATE OR REPLACE VIEW view_active_fee_rules AS
SELECT 
    r.id AS rule_id,
    t.code AS fee_type_code,
    t.name AS fee_type_name,
    r.name AS rule_name,
    cr.calculation_method,
    cr.fixed_amount,
    cr.percentage_rate,
    cr.min_fee_applied,
    cr.max_fee_applied,
    r.precedence,
    r.effective_from,
    r.effective_to
FROM rpfme_fee_rules r
JOIN rpfme_fee_types t ON r.fee_type_id = t.id
JOIN rpfme_fee_calculation_rules cr ON cr.fee_rule_id = r.id
WHERE r.status = 'Active';

-- 7.2 REVENUE ALLOCATION SUMMARY VIEW
CREATE OR REPLACE VIEW view_revenue_allocation_summary AS
SELECT 
    allocation_target,
    currency,
    status,
    COUNT(id) AS total_allocations_count,
    SUM(amount_allocated) AS total_allocated_value
FROM rpfme_revenue_allocations
GROUP BY allocation_target, currency, status;

-- 7.3 MERCHANT FEE AGREEMENT SUMMARY
CREATE OR REPLACE VIEW view_merchant_agreement_summary AS
SELECT 
    merchant_id,
    agreement_number,
    negotiated_escrow_fee_rate,
    negotiated_merchant_success_rate,
    negotiated_fixed_payout_fee,
    status,
    effective_from,
    effective_to
FROM rpfme_merchant_fee_agreements;`
  }
];

export function getFullRpfmeMigrationScript(): string {
  return sqlSectionsRpfme.map(section => `-- SECTION: ${section.title}\n${section.code}`).join('\n\n');
}
