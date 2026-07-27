import { SqlSection } from './schemaSql';

export const sqlSectionsLpms: SqlSection[] = [
  {
    id: 'lpms_partners_and_branches',
    title: '1. Logistics Partners, Profiles & Branches',
    description: 'Establishes the core registry of logistics organizations, profiles, contacts, and branch/hub operational locations.',
    code: `-- ==========================================
-- LPMS SECTION 1: LOGISTICS PARTNERS, PROFILES & BRANCHES
-- ==========================================

-- 1.1 LOGISTICS PARTNERS
CREATE TABLE IF NOT EXISTS logistics_partners (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    partner_type VARCHAR(50) NOT NULL CHECK (partner_type IN (
        'National', 'Regional', 'Local', 'Independent_Rider', 
        'Fleet_Operator', 'Merchant_Owned', '3PL', 'International', 
        'Collection_Point', 'Locker_Operator'
    )),
    registration_number VARCHAR(100) UNIQUE NOT NULL,
    tax_pin VARCHAR(50) UNIQUE NOT NULL,
    licence_number VARCHAR(100) UNIQUE,
    insurance_details TEXT,
    years_in_operation INTEGER NOT NULL DEFAULT 0 CHECK (years_in_operation >= 0),
    service_level VARCHAR(50) NOT NULL DEFAULT 'Standard',
    verification_status VARCHAR(20) NOT NULL DEFAULT 'Unverified' CHECK (verification_status IN (
        'Unverified', 'Pending', 'Verified', 'Rejected'
    )),
    status VARCHAR(20) NOT NULL DEFAULT 'Inactive' CHECK (status IN (
        'Active', 'Suspended', 'Inactive'
    )),
    
    -- Audit fields
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NOT NULL,
    updated_by VARCHAR(100) NOT NULL,
    deleted_at TIMESTAMPTZ
);

-- 1.2 LOGISTICS PARTNER PROFILES
CREATE TABLE IF NOT EXISTS logistics_partner_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL UNIQUE REFERENCES logistics_partners(id) ON DELETE CASCADE,
    logo_url TEXT,
    website VARCHAR(255),
    corporate_address TEXT NOT NULL,
    billing_address TEXT NOT NULL,
    support_phone VARCHAR(50) NOT NULL,
    support_email VARCHAR(100) NOT NULL,
    dispatch_phone VARCHAR(50),
    dispatch_email VARCHAR(100),
    max_payload_capacity_tons DECIMAL(10,2) DEFAULT 0.00,
    specialties TEXT[], -- Cold chain, Hazardous, Fragile, etc.
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.3 LOGISTICS PARTNER STATUS HISTORY
CREATE TABLE IF NOT EXISTS logistics_partner_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    previous_status VARCHAR(20) NOT NULL,
    new_status VARCHAR(20) NOT NULL,
    reason TEXT NOT NULL,
    changed_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.4 LOGISTICS PARTNER CONTACTS
CREATE TABLE IF NOT EXISTS logistics_partner_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    designation VARCHAR(100) NOT NULL, -- Chief Dispatch, Fleet Mgr, CEO
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.5 LOGISTICS BRANCHES
CREATE TABLE IF NOT EXISTS logistics_branches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(30) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN (
        'Hub', 'Branch', 'Distribution_Centre', 'Collection_Point'
    )),
    operating_region VARCHAR(100) NOT NULL,
    coverage_boundaries TEXT, -- Geojson or textual boundary outline
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_partner_branch_code UNIQUE (partner_id, code)
);

-- 1.6 LOGISTICS HUBS
CREATE TABLE IF NOT EXISTS logistics_hubs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_id UUID NOT NULL REFERENCES logistics_branches(id) ON DELETE CASCADE,
    hub_manager VARCHAR(100) NOT NULL,
    coordinates VARCHAR(100), -- Latitude, Longitude
    capacity_level_sqft INTEGER DEFAULT 0 CHECK (capacity_level_sqft >= 0),
    is_cold_storage_capable BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'lpms_coverage_and_users',
    title: '2. Operating Regions, Service Areas & Corporate Users',
    description: 'Tracks geographical service availability grids and maps logistics corporate accounts, department roles, and user assignments.',
    code: `-- ==========================================
-- LPMS SECTION 2: OPERATING REGIONS, SERVICE AREAS & CORPORATE USERS
-- ==========================================

-- 2.1 LOGISTICS OPERATING REGIONS
CREATE TABLE IF NOT EXISTS logistics_operating_regions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    region_name VARCHAR(100) NOT NULL, -- e.g., East Africa, Nairobi Central, Rift Valley
    country_code VARCHAR(3) NOT NULL DEFAULT 'KEN',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.2 LOGISTICS SERVICE AREAS
CREATE TABLE IF NOT EXISTS logistics_service_areas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    region_id UUID NOT NULL REFERENCES logistics_operating_regions(id) ON DELETE CASCADE,
    postal_code VARCHAR(20),
    sub_county VARCHAR(100) NOT NULL,
    ward VARCHAR(100),
    base_delivery_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    transit_time_est_hours DECIMAL(5,1) NOT NULL DEFAULT 24.0,
    is_out_of_zone BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.3 LOGISTICS PARTNER USERS
CREATE TABLE IF NOT EXISTS logistics_partner_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    user_id UUID NOT NULL, -- Reference to core users (central Auth/Users)
    role VARCHAR(50) NOT NULL CHECK (role IN (
        'Company_Admin', 'Dispatch_Manager', 'Operations_Manager', 
        'Finance_Officer', 'Customer_Service_Officer', 'Fleet_Manager'
    )),
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Suspended', 'Inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_partner_user UNIQUE (partner_id, user_id)
);

-- 2.4 LOGISTICS DEPARTMENT USERS
CREATE TABLE IF NOT EXISTS logistics_department_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_user_id UUID NOT NULL REFERENCES logistics_partner_users(id) ON DELETE CASCADE,
    department_name VARCHAR(100) NOT NULL, -- Dispatch, Finance, CustomerCare, HR
    is_head BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.5 LOGISTICS BRANCH USERS
CREATE TABLE IF NOT EXISTS logistics_branch_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_id UUID NOT NULL REFERENCES logistics_branches(id) ON DELETE CASCADE,
    partner_user_id UUID NOT NULL REFERENCES logistics_partner_users(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'lpms_fleet_and_drivers',
    title: '3. Fleet & Driver Management',
    description: 'Models vehicles (bikes, trucks, drones) and driver licensing, safety clearances, background verifications, and real-time vehicle dispatch bonds.',
    code: `-- ==========================================
-- LPMS SECTION 3: FLEET & DRIVER MANAGEMENT
-- ==========================================

-- 3.1 LOGISTICS VEHICLE TYPES
CREATE TABLE IF NOT EXISTS logistics_vehicle_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(30) UNIQUE NOT NULL, -- MOTORCYCLE, VAN, BOX_TRUCK, DRONE, EV
    name VARCHAR(100) NOT NULL,
    max_capacity_kg DECIMAL(10,2) NOT NULL,
    volume_capacity_cbm DECIMAL(10,2) NOT NULL,
    base_fuel_efficiency DECIMAL(5,2), -- Liters per 100km
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.2 LOGISTICS FLEETS
CREATE TABLE IF NOT EXISTS logistics_fleets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    branch_id UUID REFERENCES logistics_branches(id) ON DELETE SET NULL,
    name VARCHAR(100) NOT NULL,
    fleet_manager VARCHAR(100),
    operating_region_id UUID REFERENCES logistics_operating_regions(id) ON DELETE SET NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.3 LOGISTICS VEHICLES
CREATE TABLE IF NOT EXISTS logistics_vehicles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fleet_id UUID NOT NULL REFERENCES logistics_fleets(id) ON DELETE CASCADE,
    vehicle_type_id UUID NOT NULL REFERENCES logistics_vehicle_types(id) ON DELETE RESTRICT,
    plate_number VARCHAR(30) UNIQUE NOT NULL,
    model VARCHAR(100) NOT NULL,
    manufacture_year INTEGER NOT NULL CHECK (manufacture_year >= 1990 AND manufacture_year <= EXTRACT(YEAR FROM CURRENT_DATE)),
    fuel_type VARCHAR(30) CHECK (fuel_type IN ('Petrol', 'Diesel', 'Electric', 'Hybrid', 'None')),
    load_capacity_kg DECIMAL(10,2) NOT NULL,
    insurance_expiry DATE NOT NULL,
    roadworthiness_expiry DATE,
    status VARCHAR(30) NOT NULL DEFAULT 'Available' CHECK (status IN (
        'Available', 'Assigned', 'Maintenance', 'OutOfService'
    )),
    last_gps_coordinates VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.4 LOGISTICS VEHICLE DOCUMENTS
CREATE TABLE IF NOT EXISTS logistics_vehicle_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vehicle_id UUID NOT NULL REFERENCES logistics_vehicles(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL, -- Logbook, Insurance, InspectionCertificate
    document_number VARCHAR(100) NOT NULL,
    expiry_date DATE NOT NULL,
    file_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.5 LOGISTICS VEHICLE STATUS HISTORY
CREATE TABLE IF NOT EXISTS logistics_vehicle_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vehicle_id UUID NOT NULL REFERENCES logistics_vehicles(id) ON DELETE CASCADE,
    old_status VARCHAR(30) NOT NULL,
    new_status VARCHAR(30) NOT NULL,
    reason TEXT,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.6 LOGISTICS DRIVERS
CREATE TABLE IF NOT EXISTS logistics_drivers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    user_id UUID NOT NULL, -- Central user mapping
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    employment_type VARCHAR(30) NOT NULL CHECK (employment_type IN ('Employee', 'Contractor')),
    status VARCHAR(30) NOT NULL DEFAULT 'Offline' CHECK (status IN (
        'Available', 'OnDelivery', 'Offline', 'Suspended'
    )),
    background_check_status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (background_check_status IN (
        'Passed', 'Pending', 'Failed'
    )),
    rating DECIMAL(3,2) DEFAULT 5.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.7 DRIVER LICENCES
CREATE TABLE IF NOT EXISTS driver_licences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES logistics_drivers(id) ON DELETE CASCADE,
    licence_number VARCHAR(100) UNIQUE NOT NULL,
    licence_class VARCHAR(50) NOT NULL, -- e.g., Class A, Class B, Class G
    expiry_date DATE NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.8 DRIVER VERIFICATIONS
CREATE TABLE IF NOT EXISTS driver_verifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES logistics_drivers(id) ON DELETE CASCADE,
    background_check_provider VARCHAR(100) NOT NULL, -- e.g., CreditInfo, PoliceClearance
    clearance_certificate_number VARCHAR(100),
    checked_at TIMESTAMPTZ,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Passed', 'Pending', 'Failed')),
    comments TEXT
);

-- 3.9 DRIVER VEHICLE ASSIGNMENTS
CREATE TABLE IF NOT EXISTS driver_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES logistics_drivers(id) ON DELETE CASCADE,
    vehicle_id UUID NOT NULL REFERENCES logistics_vehicles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    unassigned_at TIMESTAMPTZ,
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Completed', 'Cancelled'))
);`
  },
  {
    id: 'lpms_services_and_contracts',
    title: '4. Service Catalogues & Commercial Contracts',
    description: 'Structures same-day, scheduled, or heavy goods service delivery options, custom partner service agreements, rate cards, and SLAs.',
    code: `-- ==========================================
-- LPMS SECTION 4: SERVICE CATALOGUES & COMMERCIAL CONTRACTS
-- ==========================================

-- 4.1 LOGISTICS SERVICES
CREATE TABLE IF NOT EXISTS logistics_services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- Same-Day, Next-Day, International
    code VARCHAR(50) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_partner_service_code UNIQUE (partner_id, code)
);

-- 4.2 DELIVERY SERVICE LEVELS
CREATE TABLE IF NOT EXISTS delivery_service_levels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID NOT NULL REFERENCES logistics_services(id) ON DELETE CASCADE,
    sla_hours DECIMAL(5,1) NOT NULL, -- 4.0 for SameDay, 24.0 for NextDay, 120.0 for International
    cutoff_time TIME,
    max_weight_kg DECIMAL(10,2) NOT NULL DEFAULT 5.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.3 DELIVERY ZONES
CREATE TABLE IF NOT EXISTS delivery_zones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    zone_name VARCHAR(100) NOT NULL, -- Zone A: Kilimani/Lavington, Zone B: Thika
    zone_tier VARCHAR(10) CHECK (zone_tier IN ('Tier_1', 'Tier_2', 'Tier_3', 'Remote')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.4 DELIVERY PRICING PROFILES
CREATE TABLE IF NOT EXISTS delivery_pricing_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_id UUID NOT NULL REFERENCES logistics_services(id) ON DELETE CASCADE,
    zone_id UUID NOT NULL REFERENCES delivery_zones(id) ON DELETE CASCADE,
    base_price_kes DECIMAL(10,2) NOT NULL,
    price_per_additional_kg_kes DECIMAL(10,2) DEFAULT 0.00,
    markup_factor DECIMAL(3,2) DEFAULT 1.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.5 LOGISTICS CONTRACTS
CREATE TABLE IF NOT EXISTS logistics_contracts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    contract_number VARCHAR(100) UNIQUE NOT NULL,
    effective_from TIMESTAMPTZ NOT NULL,
    effective_to TIMESTAMPTZ NOT NULL,
    rate_card_json JSONB NOT NULL, -- Stores structural pricing tables
    sla_target_percent DECIMAL(5,2) NOT NULL DEFAULT 95.00,
    payment_terms_days INTEGER NOT NULL DEFAULT 15,
    status VARCHAR(20) NOT NULL DEFAULT 'Draft' CHECK (status IN (
        'Draft', 'Active', 'Expired', 'Terminated'
    )),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NOT NULL,
    updated_by VARCHAR(100) NOT NULL,
    CONSTRAINT chk_contract_dates CHECK (effective_from < effective_to)
);

-- 4.6 LOGISTICS FEE AGREEMENTS
CREATE TABLE IF NOT EXISTS logistics_fee_agreements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contract_id UUID NOT NULL REFERENCES logistics_contracts(id) ON DELETE CASCADE,
    billing_frequency VARCHAR(30) NOT NULL CHECK (billing_frequency IN ('Weekly', 'BiWeekly', 'Monthly')),
    commission_percentage DECIMAL(5,2) DEFAULT 0.00, -- Plat fee charged to logistics partner
    min_billing_volume_kes DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.7 LOGISTICS SLA AGREEMENTS
CREATE TABLE IF NOT EXISTS logistics_sla_agreements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contract_id UUID NOT NULL REFERENCES logistics_contracts(id) ON DELETE CASCADE,
    kpi_metric VARCHAR(50) NOT NULL, -- OnTimeDelivery, TransitLossRatio, CSAT
    threshold_percent DECIMAL(5,2) NOT NULL,
    penalty_rate_percent DECIMAL(5,2) DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.8 LOGISTICS RATE CARDS
CREATE TABLE IF NOT EXISTS logistics_rate_cards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contract_id UUID NOT NULL REFERENCES logistics_contracts(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    version_code VARCHAR(30) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'lpms_compliance_and_performance',
    title: '5. Compliance, Incidents & Performance scores',
    description: 'Houses corporate insurance policies, background audits, compliance expiries, delivery incident logs, and SLA scoring engines.',
    code: `-- ==========================================
-- LPMS SECTION 5: COMPLIANCE, INCIDENTS & PERFORMANCE SCORES
-- ==========================================

-- 5.1 LOGISTICS COMPLIANCE RECORDS
CREATE TABLE IF NOT EXISTS logistics_compliance_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL CHECK (document_type IN (
        'Business_Licence', 'Tax_Compliance', 'Carrier_Insurance', 'Vehicle_Inspection'
    )),
    document_number VARCHAR(100) NOT NULL,
    expiry_date DATE NOT NULL,
    verification_status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (verification_status IN (
        'Pending', 'Approved', 'Rejected', 'Expired'
    )),
    checked_at TIMESTAMPTZ,
    checked_by VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.2 LOGISTICS DOCUMENTS
CREATE TABLE IF NOT EXISTS logistics_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL, -- Corporate, Financial, Safety
    file_url TEXT NOT NULL,
    is_public_viewable BOOLEAN NOT NULL DEFAULT false,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.3 LOGISTICS AUDITS
CREATE TABLE IF NOT EXISTS logistics_audits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    auditor_name VARCHAR(100) NOT NULL,
    audit_date DATE NOT NULL,
    score DECIMAL(5,2) NOT NULL CHECK (score >= 0.00 AND score <= 100.00),
    outcome VARCHAR(50) NOT NULL, -- Approved, ApprovedWithCaveats, Suspended
    finding_summary TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.4 LOGISTICS INCIDENTS
CREATE TABLE IF NOT EXISTS logistics_incidents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    driver_id UUID REFERENCES logistics_drivers(id) ON DELETE SET NULL,
    vehicle_id UUID REFERENCES logistics_vehicles(id) ON DELETE SET NULL,
    order_id UUID, -- References central OmsOrder if applicable
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    category VARCHAR(50) NOT NULL, -- Accident, Theft, DelayedSLA, DamagedGoods, CustComplaint
    description TEXT NOT NULL,
    compensation_claimed_kes DECIMAL(10,2) DEFAULT 0.00,
    resolution_status VARCHAR(20) NOT NULL DEFAULT 'Open' CHECK (resolution_status IN ('Open', 'Investigating', 'Resolved', 'Closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.5 LOGISTICS KPIS
CREATE TABLE IF NOT EXISTS logistics_kpis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    on_time_delivery_rate DECIMAL(5,2) NOT NULL DEFAULT 100.00,
    delivery_success_rate DECIMAL(5,2) NOT NULL DEFAULT 100.00,
    damage_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    customer_satisfaction_rating DECIMAL(3,2) NOT NULL DEFAULT 5.00,
    sla_compliance_rate DECIMAL(5,2) NOT NULL DEFAULT 100.00,
    avg_delivery_time_hours DECIMAL(5,1) NOT NULL DEFAULT 0.0,
    fleet_utilization_rate DECIMAL(5,2) NOT NULL DEFAULT 100.00,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.6 LOGISTICS PERFORMANCE SCORES
CREATE TABLE IF NOT EXISTS logistics_performance_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    aggregate_score DECIMAL(5,2) NOT NULL DEFAULT 100.00,
    ranking_tier VARCHAR(20) NOT NULL DEFAULT 'Gold' CHECK (ranking_tier IN ('Platinum', 'Gold', 'Silver', 'Bronze')),
    dispatch_allocation_weight DECIMAL(3,2) NOT NULL DEFAULT 1.00, -- Influences auto-dispatch selection
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.7 LOGISTICS CUSTOMER RATINGS
CREATE TABLE IF NOT EXISTS logistics_customer_ratings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    feedback TEXT,
    order_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.8 LOGISTICS SERVICE REVIEWS
CREATE TABLE IF NOT EXISTS logistics_service_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    reviewer_name VARCHAR(100) NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    detailed_review TEXT,
    is_published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'lpms_analytics_and_statistics',
    title: '6. Business Intelligence Analytics & Capacity Statistics',
    description: 'Performs telemetry rollups to track aggregate delivery volume, fleet load capacities, financial splits, and historic service Trends.',
    code: `-- ==========================================
-- LPMS SECTION 6: BUSINESS INTELLIGENCE ANALYTICS & CAPACITY STATISTICS
-- ==========================================

-- 6.1 LOGISTICS STATISTICS
CREATE TABLE IF NOT EXISTS logistics_statistics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    total_deliveries_assigned INTEGER NOT NULL DEFAULT 0,
    total_deliveries_completed INTEGER NOT NULL DEFAULT 0,
    total_deliveries_failed INTEGER NOT NULL DEFAULT 0,
    total_disputes_raised INTEGER NOT NULL DEFAULT 0,
    recorded_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.2 LOGISTICS DELIVERY METRICS
CREATE TABLE IF NOT EXISTS logistics_delivery_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    average_transit_time_seconds INTEGER NOT NULL DEFAULT 0,
    first_attempt_delivery_rate DECIMAL(5,2) DEFAULT 100.00,
    avg_re-dispatch_attempts DECIMAL(3,1) DEFAULT 1.0,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.3 LOGISTICS CAPACITY METRICS
CREATE TABLE IF NOT EXISTS logistics_capacity_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    available_vehicles_count INTEGER NOT NULL DEFAULT 0,
    assigned_vehicles_count INTEGER NOT NULL DEFAULT 0,
    maintenance_vehicles_count INTEGER NOT NULL DEFAULT 0,
    estimated_free_load_kg DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.4 LOGISTICS FINANCIAL METRICS
CREATE TABLE IF NOT EXISTS logistics_financial_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    gross_disbursed_kes DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    platform_commissions_deducted_kes DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    penalties_assessed_kes DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    net_earnings_kes DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    recorded_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'lpms_stored_procedures',
    title: '7. Reusable Operational Functions & Stored Procedures',
    description: 'Exposes PostgreSQL functions to onboard partners, assign drivers, verify compliance files, and trigger auto-suspension upon credentials expirations.',
    code: `-- ==========================================
-- LPMS SECTION 7: OPERATIONAL FUNCTIONS & STORED PROCEDURES
-- ==========================================

-- 7.1 REGISTER LOGISTICS PARTNER
CREATE OR REPLACE FUNCTION lpms_register_logistics_partner(
    p_name VARCHAR(100),
    p_type VARCHAR(50),
    p_reg_num VARCHAR(100),
    p_tax_pin VARCHAR(50),
    p_licence VARCHAR(100),
    p_insurance TEXT,
    p_creator VARCHAR(100)
) RETURNS UUID AS $$
DECLARE
    v_partner_id UUID;
BEGIN
    INSERT INTO logistics_partners (
        name, partner_type, registration_number, tax_pin, licence_number, insurance_details, created_by, updated_by
    ) VALUES (
        p_name, p_type, p_reg_num, p_tax_pin, p_licence, p_insurance, p_creator, p_creator
    ) RETURNING id INTO v_partner_id;

    -- Create empty profile
    INSERT INTO logistics_partner_profiles (
        partner_id, corporate_address, billing_address, support_phone, support_email
    ) VALUES (
        v_partner_id, 'To Be Set', 'To Be Set', '0700000000', 'support@' || lower(replace(p_name, ' ', '')) || '.com'
    );

    RETURN v_partner_id;
END;
$$ LANGUAGE plpgsql;

-- 7.2 VERIFY LOGISTICS PARTNER
CREATE OR REPLACE FUNCTION lpms_verify_logistics_partner(
    p_partner_id UUID,
    p_approver VARCHAR(100),
    p_reason TEXT
) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE logistics_partners
    SET verification_status = 'Verified',
        status = 'Active',
        updated_at = CURRENT_TIMESTAMP,
        updated_by = p_approver
    WHERE id = p_partner_id;

    INSERT INTO logistics_partner_status_history (
        partner_id, previous_status, new_status, reason, changed_by
    ) VALUES (
        p_partner_id, 'Inactive', 'Active', 'Verification Completed: ' || p_reason, p_approver
    );

    RETURN true;
END;
$$ LANGUAGE plpgsql;

-- 7.3 SUSPEND LOGISTICS PARTNER
CREATE OR REPLACE FUNCTION lpms_suspend_logistics_partner(
    p_partner_id UUID,
    p_suspender VARCHAR(100),
    p_reason TEXT
) RETURNS BOOLEAN AS $$
DECLARE
    v_curr_status VARCHAR(20);
BEGIN
    SELECT status INTO v_curr_status FROM logistics_partners WHERE id = p_partner_id;

    UPDATE logistics_partners
    SET status = 'Suspended',
        updated_at = CURRENT_TIMESTAMP,
        updated_by = p_suspender
    WHERE id = p_partner_id;

    INSERT INTO logistics_partner_status_history (
        partner_id, previous_status, new_status, reason, changed_by
    ) VALUES (
        p_partner_id, v_curr_status, 'Suspended', p_reason, p_suspender
    );

    RETURN true;
END;
$$ LANGUAGE plpgsql;

-- 7.4 REGISTER DRIVER & ASSIGN VEHICLE
CREATE OR REPLACE FUNCTION lpms_assign_driver_to_vehicle(
    p_driver_id UUID,
    p_vehicle_id UUID
) RETURNS UUID AS $$
DECLARE
    v_assignment_id UUID;
BEGIN
    -- Terminate active assignments for vehicle and driver
    UPDATE driver_assignments
    SET status = 'Completed', unassigned_at = CURRENT_TIMESTAMP
    WHERE (driver_id = p_driver_id OR vehicle_id = p_vehicle_id) AND status = 'Active';

    -- Create new assignment
    INSERT INTO driver_assignments (
        driver_id, vehicle_id, status
    ) VALUES (
        p_driver_id, p_vehicle_id, 'Active'
    ) RETURNING id INTO v_assignment_id;

    -- Update vehicle and driver states
    UPDATE logistics_vehicles SET status = 'Assigned' WHERE id = p_vehicle_id;
    UPDATE logistics_drivers SET status = 'Available' WHERE id = p_driver_id;

    RETURN v_assignment_id;
END;
$$ LANGUAGE plpgsql;

-- 7.5 RENEW COMPLIANCE DOCUMENTS
CREATE OR REPLACE FUNCTION lpms_renew_compliance_document(
    p_record_id UUID,
    p_document_number VARCHAR(100),
    p_expiry_date DATE,
    p_reviewer VARCHAR(100)
) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE logistics_compliance_records
    SET document_number = p_document_number,
        expiry_date = p_expiry_date,
        verification_status = 'Approved',
        checked_at = CURRENT_TIMESTAMP,
        checked_by = p_reviewer,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_record_id;

    RETURN true;
END;
$$ LANGUAGE plpgsql;`
  },
  {
    id: 'lpms_views_and_rls',
    title: '8. Reporting Views & Row-Level Security (RLS)',
    description: 'Defines multi-tenant views (Active Partners, Fleet summaries, Compliance audits) and binds RLS security policies.',
    code: `-- ==========================================
-- LPMS SECTION 8: REPORTING VIEWS & ROW-LEVEL SECURITY (RLS)
-- ==========================================

-- 8.1 VIEW: ACTIVE LOGISTICS PARTNERS
CREATE OR REPLACE VIEW view_active_logistics_partners AS
SELECT 
    p.id,
    p.name,
    p.partner_type,
    p.registration_number,
    p.service_level,
    p.verification_status,
    p.status,
    prof.support_phone,
    prof.support_email,
    prof.corporate_address,
    k.on_time_delivery_rate,
    k.delivery_success_rate,
    k.customer_satisfaction_rating
FROM logistics_partners p
JOIN logistics_partner_profiles prof ON p.id = prof.partner_id
LEFT JOIN logistics_kpis k ON p.id = k.partner_id
WHERE p.status = 'Active' AND p.deleted_at IS NULL;

-- 8.2 VIEW: COMPLIANCE STATUS DASHBOARD
CREATE OR REPLACE VIEW view_compliance_status_dashboard AS
SELECT 
    p.id AS partner_id,
    p.name AS partner_name,
    cr.id AS record_id,
    cr.document_type,
    cr.document_number,
    cr.expiry_date,
    cr.verification_status,
    (cr.expiry_date - CURRENT_DATE) AS days_to_expiry,
    CASE 
        WHEN cr.expiry_date < CURRENT_DATE THEN 'Expired'
        WHEN (cr.expiry_date - CURRENT_DATE) <= 30 THEN 'Warning_30_Days'
        ELSE 'Active'
    END AS compliance_risk_level
FROM logistics_partners p
JOIN logistics_compliance_records cr ON p.id = cr.partner_id;

-- 8.3 ROW LEVEL SECURITY POLICIES (RLS)
ALTER TABLE logistics_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE logistics_partner_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE logistics_drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE logistics_vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE logistics_contracts ENABLE ROW LEVEL SECURITY;

-- 8.4 PARTNERS: ONLY SEE OWN LOGISTICS PARTNER BASE
CREATE POLICY policy_logistics_partners_self_access ON logistics_partners
    FOR ALL
    USING (id IN (
        SELECT partner_id FROM logistics_partner_users WHERE user_id = auth.uid()
    ))
    WITH CHECK (id IN (
        SELECT partner_id FROM logistics_partner_users WHERE user_id = auth.uid()
    ));

-- 8.5 INTERNAL STAFF AND BI: READ-WRITE ALL ACCESS
CREATE POLICY policy_logistics_partners_internal_staff ON logistics_partners
    FOR ALL
    USING (auth.jwt()->>'role' IN ('Staff', 'Admin'))
    WITH CHECK (auth.jwt()->>'role' IN ('Staff', 'Admin'));`
  }
];

export const getFullLpmsMigrationScript = (): string => {
  return sqlSectionsLpms.map(section => `-- ${section.title}\n-- ${section.description}\n\n${section.code}`).join('\n\n-- ' + '='.repeat(60) + '\n\n');
};
