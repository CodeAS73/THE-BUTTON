import { SqlSection } from './schemaSql';

export const sqlSectionsDrms: SqlSection[] = [
  {
    id: 'drms_driver_master_and_employment',
    title: '1. Driver Master & Employment Structures',
    description: 'Establishes driver profiles, status history, primary/secondary contact endpoints, employment history logs, and organizational partner/branch assignments.',
    code: `-- ==========================================
-- DRMS SECTION 1: DRIVER MASTER & EMPLOYMENT
-- ==========================================

-- 1.1 DRIVERS MAIN INDEX
CREATE TABLE IF NOT EXISTS drivers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_number VARCHAR(50) UNIQUE NOT NULL,
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE RESTRICT,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'Unverified' CHECK (verification_status IN ('Unverified', 'Pending', 'Verified', 'Rejected')),
    current_status VARCHAR(30) NOT NULL DEFAULT 'Inactive' CHECK (current_status IN ('Active', 'Suspended', 'Inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.2 DRIVER PROFILES
CREATE TABLE IF NOT EXISTS driver_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL UNIQUE REFERENCES drivers(id) ON DELETE CASCADE,
    national_id_passport VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    date_of_birth DATE NOT NULL CHECK (date_of_birth <= CURRENT_DATE - INTERVAL '18 years'),
    gender VARCHAR(50) NOT NULL CHECK (gender IN ('Male', 'Female', 'Other', 'PreferNotToSay')),
    primary_phone VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    emergency_contact_name VARCHAR(150) NOT NULL,
    emergency_contact_phone VARCHAR(50) NOT NULL,
    preferred_language VARCHAR(50) NOT NULL DEFAULT 'English',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.3 DRIVER STATUS HISTORY
CREATE TABLE IF NOT EXISTS driver_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    previous_status VARCHAR(30) NOT NULL,
    new_status VARCHAR(30) NOT NULL,
    reason TEXT NOT NULL,
    changed_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.4 DRIVER CONTACTS
CREATE TABLE IF NOT EXISTS driver_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    contact_type VARCHAR(50) NOT NULL CHECK (contact_type IN ('Mobile', 'Home', 'WhatsApp', 'Email_Secondary', 'Telegram')),
    contact_value VARCHAR(100) NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_driver_primary_contact UNIQUE (driver_id, contact_type, is_primary)
);

-- 1.5 DRIVER EMPLOYMENT
CREATE TABLE IF NOT EXISTS driver_employments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    employment_type VARCHAR(50) NOT NULL CHECK (employment_type IN ('Courier_Employee', 'Fleet_Contractor', 'Merchant_Employee', 'Independent_Contractor', 'Partner_Contractor')),
    employer_partner_id UUID REFERENCES logistics_partners(id) ON DELETE RESTRICT,
    start_date DATE NOT NULL,
    end_date DATE,
    status VARCHAR(30) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Terminated', 'Suspended')),
    compensation_model VARCHAR(50) NOT NULL CHECK (compensation_model IN ('Salary', 'Per_Delivery', 'Commission', 'Hybrid')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_employment_dates CHECK (end_date IS NULL OR end_date >= start_date)
);

-- 1.6 DRIVER CONTRACTS
CREATE TABLE IF NOT EXISTS driver_contracts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    contract_number VARCHAR(100) UNIQUE NOT NULL,
    effective_from DATE NOT NULL,
    effective_to DATE,
    status VARCHAR(30) NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Active', 'Expired', 'Terminated')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_contract_dates CHECK (effective_to IS NULL OR effective_to >= effective_from)
);

-- 1.7 DRIVER LOGISTICS PARTNER ASSIGNMENTS
CREATE TABLE IF NOT EXISTS driver_partner_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    partner_id UUID NOT NULL REFERENCES logistics_partners(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.8 DRIVER BRANCH ASSIGNMENTS
CREATE TABLE IF NOT EXISTS driver_branch_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL REFERENCES logistics_branches(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'drms_licensing_and_vehicles',
    title: '2. Licensing, Verifications & Vehicles',
    description: 'Tracks driving licenses, motorcycle permits, municipal PSV clearances, criminal background background records, identity checks, and vehicle assignments.',
    code: `-- ==========================================
-- DRMS SECTION 2: LICENSING, VERIFICATION & VEHICLES
-- ==========================================

-- 2.1 DRIVER LICENCES
CREATE TABLE IF NOT EXISTS driver_licences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    licence_number VARCHAR(100) UNIQUE NOT NULL,
    licence_type VARCHAR(50) NOT NULL CHECK (licence_type IN ('Motorcycle', 'Car', 'Truck', 'PSV', 'Special')),
    expiry_date DATE NOT NULL,
    issuing_country VARCHAR(100) NOT NULL DEFAULT 'Kenya',
    status VARCHAR(30) NOT NULL DEFAULT 'Valid' CHECK (status IN ('Valid', 'Expired', 'Suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.2 DRIVER PERMITS
CREATE TABLE IF NOT EXISTS driver_permits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    permit_name VARCHAR(150) NOT NULL, -- e.g., 'City Council Waste/Logistics Pass'
    permit_number VARCHAR(100) NOT NULL,
    expiry_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.3 DRIVER BACKGROUND CHECKS
CREATE TABLE IF NOT EXISTS driver_background_checks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    check_date DATE NOT NULL DEFAULT CURRENT_DATE,
    agency_name VARCHAR(150) NOT NULL, -- e.g. 'DCI - Police Clearance'
    status VARCHAR(30) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Passed', 'Failed', 'Pending')),
    report_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.4 DRIVER IDENTITY VERIFICATIONS
CREATE TABLE IF NOT EXISTS driver_identity_verifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    verified_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    verified_by VARCHAR(100) NOT NULL,
    method VARCHAR(50) NOT NULL CHECK (method IN ('National_ID', 'Passport', 'Biometric', 'Manual_Audit')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.5 DRIVER TRAINING CERTIFICATIONS
CREATE TABLE IF NOT EXISTS driver_training_certifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    course_name VARCHAR(200) NOT NULL, -- e.g., 'Defensive Driving', 'Escrow Handover Protocols'
    completion_date DATE NOT NULL,
    expiry_date DATE,
    certificate_number VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.6 VEHICLE ASSIGNMENTS
CREATE TABLE IF NOT EXISTS driver_vehicle_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE RESTRICT,
    vehicle_id UUID NOT NULL REFERENCES logistics_vehicles(id) ON DELETE RESTRICT,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    released_at TIMESTAMPTZ,
    assignment_type VARCHAR(30) NOT NULL DEFAULT 'Permanent' CHECK (assignment_type IN ('Permanent', 'Temporary', 'Shared')),
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Released')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.7 VEHICLE ASSIGNMENT HISTORY
CREATE TABLE IF NOT EXISTS vehicle_assignment_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    vehicle_id UUID NOT NULL REFERENCES logistics_vehicles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL,
    released_at TIMESTAMPTZ NOT NULL,
    released_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.8 VEHICLE USAGE LOGS
CREATE TABLE IF NOT EXISTS vehicle_usage_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assignment_id UUID NOT NULL REFERENCES driver_vehicle_assignments(id) ON DELETE CASCADE,
    start_time TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMPTZ,
    start_odometer INTEGER NOT NULL CHECK (start_odometer >= 0),
    end_odometer INTEGER CHECK (end_odometer IS NULL OR end_odometer >= start_odometer),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'drms_availability_and_performance',
    title: '3. Availability, Shifts & Performance Reviews',
    description: 'Models live driver state machine, active geolocation tracking coordinate feeds, duty shifts, break periods, and customer SLA performance indices.',
    code: `-- ==========================================
-- DRMS SECTION 3: AVAILABILITY, SHIFTS & PERFORMANCE
-- ==========================================

-- 3.1 DRIVER AVAILABILITY STATE
CREATE TABLE IF NOT EXISTS driver_availability (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL UNIQUE REFERENCES drivers(id) ON DELETE CASCADE,
    availability_state VARCHAR(30) NOT NULL DEFAULT 'Offline' CHECK (availability_state IN (
        'Online', 'Offline', 'Busy', 'OnDelivery', 'Break', 'Suspended', 'Leave'
    )),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_ping_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.2 DRIVER SHIFTS
CREATE TABLE IF NOT EXISTS driver_shifts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    shift_date DATE NOT NULL DEFAULT CURRENT_DATE,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ,
    status VARCHAR(30) NOT NULL DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Clocked_In', 'Clocked_Out', 'Missed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.3 DRIVER BREAKS
CREATE TABLE IF NOT EXISTS driver_breaks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shift_id UUID NOT NULL REFERENCES driver_shifts(id) ON DELETE CASCADE,
    break_start TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    break_end TIMESTAMPTZ,
    break_type VARCHAR(50) NOT NULL CHECK (break_type IN ('Lunch', 'Rest', 'Refueling', 'Emergency')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.4 DRIVER LOCATIONS FEED
CREATE TABLE IF NOT EXISTS driver_locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    latitude DECIMAL(10, 8) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude DECIMAL(11, 8) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.5 DRIVER PERFORMANCE OVERVIEW
CREATE TABLE IF NOT EXISTS driver_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL UNIQUE REFERENCES drivers(id) ON DELETE CASCADE,
    on_time_delivery_rate DECIMAL(5,2) NOT NULL DEFAULT 100.00 CHECK (on_time_delivery_rate BETWEEN 0.00 AND 100.00),
    delivery_success_rate DECIMAL(5,2) NOT NULL DEFAULT 100.00 CHECK (delivery_success_rate BETWEEN 0.00 AND 100.00),
    failed_deliveries INTEGER NOT NULL DEFAULT 0 CHECK (failed_deliveries >= 0),
    average_delivery_time_mins INTEGER NOT NULL DEFAULT 30 CHECK (average_delivery_time_mins >= 0),
    composite_score DECIMAL(4,2) NOT NULL DEFAULT 5.00 CHECK (composite_score BETWEEN 1.00 AND 5.00),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.6 DRIVER RATINGS (COMPOSITE)
CREATE TABLE IF NOT EXISTS driver_ratings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL UNIQUE REFERENCES drivers(id) ON DELETE CASCADE,
    average_rating DECIMAL(3,2) NOT NULL DEFAULT 5.00 CHECK (average_rating BETWEEN 1.00 AND 5.00),
    total_ratings INTEGER NOT NULL DEFAULT 0 CHECK (total_ratings >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.7 CUSTOMER REVIEWS
CREATE TABLE IF NOT EXISTS customer_driver_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
    customer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_text TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.8 SLA PERFORMANCE MONTHLY LOGS
CREATE TABLE IF NOT EXISTS sla_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    sla_target_percent DECIMAL(5,2) NOT NULL DEFAULT 95.00,
    sla_actual_percent DECIMAL(5,2) NOT NULL,
    month VARCHAR(7) NOT NULL, -- YYYY-MM
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_driver_month_sla UNIQUE (driver_id, month)
);`
  },
  {
    id: 'drms_earnings_and_compliance',
    title: '4. Driver Earnings, Splits, Compliance & Incidents',
    description: 'Tracks delivery earnings, commission allocations, promotional incentives, disciplinary records, safety violations, and suspensions.',
    code: `-- ==========================================
-- DRMS SECTION 4: DRIVER EARNINGS & COMPLIANCE
-- ==========================================

-- 4.1 DRIVER EARNINGS ACCRUALS
CREATE TABLE IF NOT EXISTS driver_earnings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    gross_amount DECIMAL(12,2) NOT NULL CHECK (gross_amount >= 0.00),
    net_amount DECIMAL(12,2) NOT NULL CHECK (net_amount >= 0.00),
    earning_type VARCHAR(50) NOT NULL CHECK (earning_type IN ('Delivery', 'Bonus', 'Incentive', 'Referral', 'Adjustment')),
    payment_status VARCHAR(30) NOT NULL DEFAULT 'Accrued' CHECK (payment_status IN ('Accrued', 'Transferred', 'Held', 'Paid')),
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.2 DRIVER COMMISSIONS SPLITS
CREATE TABLE IF NOT EXISTS driver_commissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_earning_id UUID NOT NULL REFERENCES driver_earnings(id) ON DELETE CASCADE,
    commission_rate DECIMAL(5,2) NOT NULL CHECK (commission_rate BETWEEN 0.00 AND 100.00),
    commission_amount DECIMAL(12,2) NOT NULL CHECK (commission_amount >= 0.00),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.3 DRIVER INCENTIVES CAMPAIGNS
CREATE TABLE IF NOT EXISTS driver_incentives (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    campaign_name VARCHAR(150) NOT NULL,
    incentive_amount DECIMAL(12,2) NOT NULL CHECK (incentive_amount > 0.00),
    earned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.4 DRIVER PENALTIES
CREATE TABLE IF NOT EXISTS driver_penalties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    penalty_amount DECIMAL(12,2) NOT NULL CHECK (penalty_amount > 0.00),
    reason TEXT NOT NULL,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.5 DRIVER INCIDENTS (TRAFFIC, COMPLAINTS, SECURITY)
CREATE TABLE IF NOT EXISTS driver_incidents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    incident_type VARCHAR(50) NOT NULL CHECK (incident_type IN ('Accident', 'Customer_Complaint', 'Traffic_Violation', 'Fraud', 'Policy_Breach', 'Safety_Violation')),
    severity VARCHAR(30) NOT NULL CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    description TEXT NOT NULL,
    incident_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status VARCHAR(30) NOT NULL DEFAULT 'Reported' CHECK (status IN ('Reported', 'Under_Investigation', 'Resolved', 'Action_Taken')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.6 DISCIPLINARY ACTIONS REGISTER
CREATE TABLE IF NOT EXISTS driver_disciplinary_actions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id UUID NOT NULL REFERENCES driver_incidents(id) ON DELETE CASCADE,
    action_taken TEXT NOT NULL, -- e.g., '1-week suspension', 'Mandatory Defensive Retraining'
    applied_date DATE NOT NULL DEFAULT CURRENT_DATE,
    resolved_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.7 COMPLIANCE REGISTER RECORDS
CREATE TABLE IF NOT EXISTS driver_compliance_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    compliance_category VARCHAR(100) NOT NULL, -- e.g., 'Insurance Coverage Check'
    status VARCHAR(30) NOT NULL DEFAULT 'Pending_Review' CHECK (status IN ('Compliant', 'Non_Compliant', 'Pending_Review')),
    checked_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.8 DRIVER SUSPENSIONS HISTORY
CREATE TABLE IF NOT EXISTS driver_suspensions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    suspended_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    suspended_by VARCHAR(100) NOT NULL,
    reason TEXT NOT NULL,
    expected_reinstatement TIMESTAMPTZ,
    reinstated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'drms_documents_and_analytics',
    title: '5. Document Storage, Auditing & Analytics Statistics',
    description: 'Maintains document metadata and verification statuses, audit historical logs, and compiles BI operational productivity summaries.',
    code: `-- ==========================================
-- DRMS SECTION 5: DOCUMENTS, AUDITING & STATISTICS
-- ==========================================

-- 5.1 DRIVER DOCUMENTS REGISTER
CREATE TABLE IF NOT EXISTS driver_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    document_name VARCHAR(150) NOT NULL,
    document_type VARCHAR(50) NOT NULL CHECK (document_type IN (
        'Driving_Licence', 'National_ID', 'Passport', 'Insurance_Certificate', 
        'Medical_Certificate', 'Police_Clearance', 'Training_Certificate'
    )),
    document_number VARCHAR(100) NOT NULL,
    file_url TEXT NOT NULL,
    expiry_date DATE,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'Pending' CHECK (verification_status IN ('Pending', 'Approved', 'Rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.2 DOCUMENT VERIFICATION RECORDS
CREATE TABLE IF NOT EXISTS driver_document_verifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID NOT NULL REFERENCES driver_documents(id) ON DELETE CASCADE,
    verified_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    verified_by VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL,
    remarks TEXT
);

-- 5.3 DOCUMENT REVISION HISTORY
CREATE TABLE IF NOT EXISTS driver_document_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID NOT NULL REFERENCES driver_documents(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL, -- e.g. 'Uploaded', 'Expired', 'Replaced'
    timestamp TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    modified_by VARCHAR(100) NOT NULL
);

-- 5.4 DRIVER STATISTICS (BI DATA MART)
CREATE TABLE IF NOT EXISTS driver_statistics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL UNIQUE REFERENCES drivers(id) ON DELETE CASCADE,
    total_trips INTEGER NOT NULL DEFAULT 0 CHECK (total_trips >= 0),
    total_distance_km DECIMAL(10,2) NOT NULL DEFAULT 0.00 CHECK (total_distance_km >= 0.00),
    total_online_hours DECIMAL(10,2) NOT NULL DEFAULT 0.00 CHECK (total_online_hours >= 0.00),
    total_earnings DECIMAL(15,2) NOT NULL DEFAULT 0.00 CHECK (total_earnings >= 0.00),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.5 PRODUCTIVITY METRICS
CREATE TABLE IF NOT EXISTS driver_productivity_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL UNIQUE REFERENCES drivers(id) ON DELETE CASCADE,
    trips_per_online_hour DECIMAL(4,2) NOT NULL DEFAULT 0.00,
    idle_time_percentage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.6 EARNINGS TREND METRICS
CREATE TABLE IF NOT EXISTS driver_earnings_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL UNIQUE REFERENCES drivers(id) ON DELETE CASCADE,
    avg_earning_per_trip DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    avg_weekly_earnings DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.7 SERVICE SATISFACTION METRICS
CREATE TABLE IF NOT EXISTS driver_service_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    driver_id UUID NOT NULL UNIQUE REFERENCES drivers(id) ON DELETE CASCADE,
    customer_rating_average DECIMAL(3,2) NOT NULL DEFAULT 5.00,
    dispute_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  {
    id: 'drms_procedures_triggers_views_rls',
    title: '6. Views, Triggers, RLS & Stored Procedures',
    description: 'Supplies reporting views, triggers for status and license verification updates, granular Row-Level Security policies, and stored procedures.',
    code: `-- ==========================================
-- DRMS SECTION 6: VIEWS, TRIGGERS, PROCEDURES & RLS
-- ==========================================

-- 6.1 REPORTING VIEWS

-- Active Drivers
CREATE OR REPLACE VIEW v_active_drivers AS
SELECT d.id, d.driver_number, dp.full_name, dp.primary_phone, dp.email, d.verification_status, d.current_status
FROM drivers d
JOIN driver_profiles dp ON d.id = dp.driver_id
WHERE d.current_status = 'Active';

-- Available Drivers
CREATE OR REPLACE VIEW v_available_drivers AS
SELECT d.id, d.driver_number, dp.full_name, da.availability_state, dp.primary_phone, dp.preferred_language
FROM drivers d
JOIN driver_profiles dp ON d.id = dp.driver_id
JOIN driver_availability da ON d.id = da.driver_id
WHERE d.current_status = 'Active' AND da.availability_state IN ('Online', 'Break');

-- Drivers on Assignment
CREATE OR REPLACE VIEW v_drivers_on_assignment AS
SELECT d.id, d.driver_number, dp.full_name, da.availability_state, dva.vehicle_id, v.plate_number, v.vehicle_type
FROM drivers d
JOIN driver_profiles dp ON d.id = dp.driver_id
JOIN driver_availability da ON d.id = da.driver_id
LEFT JOIN driver_vehicle_assignments dva ON d.id = dva.driver_id AND dva.status = 'Active'
LEFT JOIN logistics_vehicles v ON dva.vehicle_id = v.id
WHERE da.availability_state = 'OnDelivery';

-- Suspended Drivers
CREATE OR REPLACE VIEW v_suspended_drivers AS
SELECT d.id, d.driver_number, dp.full_name, ds.suspended_at, ds.reason, ds.expected_reinstatement
FROM drivers d
JOIN driver_profiles dp ON d.id = dp.driver_id
JOIN driver_suspensions ds ON d.id = ds.driver_id
WHERE d.current_status = 'Suspended' AND ds.reinstated_at IS NULL;

-- Licence Expiry Dashboard
CREATE OR REPLACE VIEW v_licence_expiry_dashboard AS
SELECT d.id, d.driver_number, dp.full_name, dl.licence_number, dl.licence_type, dl.expiry_date,
       (dl.expiry_date - CURRENT_DATE) AS days_to_expiry
FROM drivers d
JOIN driver_profiles dp ON d.id = dp.driver_id
JOIN driver_licences dl ON d.id = dl.driver_id
ORDER BY dl.expiry_date ASC;

-- Driver Performance Dashboard
CREATE OR REPLACE VIEW v_driver_performance_dashboard AS
SELECT d.id, d.driver_number, dp.full_name, dp.primary_phone,
       perf.composite_score, perf.on_time_delivery_rate, perf.delivery_success_rate,
       r.average_rating, r.total_ratings
FROM drivers d
JOIN driver_profiles dp ON d.id = dp.driver_id
LEFT JOIN driver_performance perf ON d.id = perf.driver_id
LEFT JOIN driver_ratings r ON d.id = r.driver_id;

-- Driver Earnings Dashboard
CREATE OR REPLACE VIEW v_driver_earnings_dashboard AS
SELECT d.id, d.driver_number, dp.full_name,
       COALESCE(SUM(e.gross_amount), 0.00) AS total_gross,
       COALESCE(SUM(e.net_amount), 0.00) AS total_net,
       COALESCE(SUM(p.penalty_amount), 0.00) AS total_penalties,
       (COALESCE(SUM(e.net_amount), 0.00) - COALESCE(SUM(p.penalty_amount), 0.00)) AS net_payable
FROM drivers d
JOIN driver_profiles dp ON d.id = dp.driver_id
LEFT JOIN driver_earnings e ON d.id = e.driver_id
LEFT JOIN driver_penalties p ON d.id = p.driver_id
GROUP BY d.id, d.driver_number, dp.full_name;

-- Driver Compliance Dashboard
CREATE OR REPLACE VIEW v_driver_compliance_dashboard AS
SELECT d.id, d.driver_number, dp.full_name,
       COUNT(inc.id) AS total_incidents,
       COALESCE(SUM(CASE WHEN inc.severity = 'Critical' THEN 1 ELSE 0 END), 0) AS critical_incidents,
       COALESCE(SUM(CASE WHEN inc.status = 'Under_Investigation' THEN 1 ELSE 0 END), 0) AS active_investigations
FROM drivers d
JOIN driver_profiles dp ON d.id = dp.driver_id
LEFT JOIN driver_incidents inc ON d.id = inc.driver_id
GROUP BY d.id, d.driver_number, dp.full_name;

-- Vehicle Assignment Summary
CREATE OR REPLACE VIEW v_vehicle_assignment_summary AS
SELECT dva.id AS assignment_id, d.driver_number, dp.full_name, v.plate_number, v.vehicle_type, dva.assignment_type, dva.assigned_at
FROM driver_vehicle_assignments dva
JOIN drivers d ON dva.driver_id = d.id
JOIN driver_profiles dp ON d.id = dp.driver_id
JOIN logistics_vehicles v ON dva.vehicle_id = v.id
WHERE dva.status = 'Active';

-- Driver Availability Map Coordinates
CREATE OR REPLACE VIEW v_driver_availability_map AS
SELECT d.id, d.driver_number, dp.full_name, da.availability_state,
       loc.latitude, loc.longitude, loc.recorded_at
FROM drivers d
JOIN driver_profiles dp ON d.id = dp.driver_id
JOIN driver_availability da ON d.id = da.driver_id
JOIN driver_locations loc ON d.id = loc.driver_id
WHERE loc.recorded_at >= CURRENT_TIMESTAMP - INTERVAL '30 minutes';


-- 6.2 TRIGGER PROCEDURES & TRIGGERS

-- Trigger to Automatically Provision Driver Availability & Statistics on Driver Creation
CREATE OR REPLACE FUNCTION trg_provision_driver_details()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO driver_availability (driver_id, availability_state)
    VALUES (NEW.id, 'Offline');

    INSERT INTO driver_statistics (driver_id)
    VALUES (NEW.id);

    INSERT INTO driver_performance (driver_id)
    VALUES (NEW.id);

    INSERT INTO driver_ratings (driver_id)
    VALUES (NEW.id);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER tg_driver_provision
AFTER INSERT ON drivers
FOR EACH ROW
EXECUTE FUNCTION trg_provision_driver_details();

-- Trigger to log Driver status transitions
CREATE OR REPLACE FUNCTION trg_log_driver_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.current_status <> NEW.current_status THEN
        INSERT INTO driver_status_history (driver_id, previous_status, new_status, reason, changed_by)
        VALUES (NEW.id, OLD.current_status, NEW.current_status, 'Automated transition or manual audit update.', 'system_orchestrator');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER tg_driver_status_audit
AFTER UPDATE ON drivers
FOR EACH ROW
EXECUTE FUNCTION trg_log_driver_status_change();


-- 6.3 STORED PROCEDURES / PROCEDURAL SQL FUNCTIONS

-- A. Register Driver
CREATE OR REPLACE FUNCTION register_driver(
    p_user_id UUID,
    p_driver_number VARCHAR(50),
    p_full_name VARCHAR(255),
    p_national_id VARCHAR(100),
    p_dob DATE,
    p_gender VARCHAR(50),
    p_phone VARCHAR(50),
    p_email VARCHAR(100),
    p_emergency_name VARCHAR(150),
    p_emergency_phone VARCHAR(50)
) RETURNS UUID AS $$
DECLARE
    v_driver_id UUID;
BEGIN
    INSERT INTO drivers (driver_number, user_id, verification_status, current_status)
    VALUES (p_driver_number, p_user_id, 'Pending', 'Inactive')
    RETURNING id INTO v_driver_id;

    INSERT INTO driver_profiles (driver_id, national_id_passport, full_name, date_of_birth, gender, primary_phone, email, emergency_contact_name, emergency_contact_phone)
    VALUES (v_driver_id, p_national_id, p_full_name, p_dob, p_gender, p_phone, p_email, p_emergency_name, p_emergency_phone);

    RETURN v_driver_id;
END;
$$ LANGUAGE plpgsql;

-- B. Verify Driver
CREATE OR REPLACE FUNCTION verify_driver(
    p_driver_id UUID,
    p_verifier VARCHAR(100),
    p_method VARCHAR(50)
) RETURNS BOOLEAN AS $$
BEGIN
    -- Update driver main verification
    UPDATE drivers
    SET verification_status = 'Verified'
    WHERE id = p_driver_id;

    -- Insert verification record
    INSERT INTO driver_identity_verifications (driver_id, verified_by, method)
    VALUES (p_driver_id, p_verifier, p_method);

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- C. Activate Driver
CREATE OR REPLACE FUNCTION activate_driver(
    p_driver_id UUID
) RETURNS BOOLEAN AS $$
DECLARE
    v_has_license BOOLEAN;
BEGIN
    -- Check if valid licence exists before activation
    SELECT EXISTS(
        SELECT 1 FROM driver_licences
        WHERE driver_id = p_driver_id AND expiry_date >= CURRENT_DATE AND status = 'Valid'
    ) INTO v_has_license;

    IF NOT v_has_license THEN
        RAISE EXCEPTION 'Cannot activate driver without a valid unexpired license.';
    END IF;

    UPDATE drivers
    SET current_status = 'Active'
    WHERE id = p_driver_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- D. Suspend Driver
CREATE OR REPLACE FUNCTION suspend_driver(
    p_driver_id UUID,
    p_suspended_by VARCHAR(100),
    p_reason TEXT,
    p_expected_reinstatement TIMESTAMPTZ
) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE drivers
    SET current_status = 'Suspended'
    WHERE id = p_driver_id;

    INSERT INTO driver_suspensions (driver_id, suspended_by, reason, expected_reinstatement)
    VALUES (p_driver_id, p_suspended_by, p_reason, p_expected_reinstatement);

    -- Force offline availability status immediately
    UPDATE driver_availability
    SET availability_state = 'Suspended'
    WHERE driver_id = p_driver_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- E. Reinstate Driver
CREATE OR REPLACE FUNCTION reinstate_driver(
    p_driver_id UUID,
    p_reinstated_by VARCHAR(100)
) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE drivers
    SET current_status = 'Active'
    WHERE id = p_driver_id;

    UPDATE driver_suspensions
    SET reinstated_at = CURRENT_TIMESTAMP
    WHERE driver_id = p_driver_id AND reinstated_at IS NULL;

    UPDATE driver_availability
    SET availability_state = 'Offline'
    WHERE driver_id = p_driver_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- F. Assign Driver to Partner
CREATE OR REPLACE FUNCTION assign_driver_to_partner(
    p_driver_id UUID,
    p_partner_id UUID
) RETURNS UUID AS $$
DECLARE
    v_assignment_id UUID;
BEGIN
    -- Deactivate old partner assignments
    UPDATE driver_partner_assignments
    SET status = 'Inactive'
    WHERE driver_id = p_driver_id;

    -- Add new assignment
    INSERT INTO driver_partner_assignments (driver_id, partner_id, status)
    VALUES (p_driver_id, p_partner_id, 'Active')
    RETURNING id INTO v_assignment_id;

    RETURN v_assignment_id;
END;
$$ LANGUAGE plpgsql;

-- G. Assign Driver to Branch
CREATE OR REPLACE FUNCTION assign_driver_to_branch(
    p_driver_id UUID,
    p_branch_id UUID
) RETURNS UUID AS $$
DECLARE
    v_assignment_id UUID;
BEGIN
    UPDATE driver_branch_assignments
    SET status = 'Inactive'
    WHERE driver_id = p_driver_id;

    INSERT INTO driver_branch_assignments (driver_id, branch_id, status)
    VALUES (p_driver_id, p_branch_id, 'Active')
    RETURNING id INTO v_assignment_id;

    RETURN v_assignment_id;
END;
$$ LANGUAGE plpgsql;

-- H. Assign Vehicle
CREATE OR REPLACE FUNCTION assign_vehicle(
    p_driver_id UUID,
    p_vehicle_id UUID,
    p_type VARCHAR(30)
) RETURNS UUID AS $$
DECLARE
    v_assignment_id UUID;
BEGIN
    -- Validate eligibility (License match, driver active etc.)
    IF NOT EXISTS(SELECT 1 FROM drivers WHERE id = p_driver_id AND current_status = 'Active') THEN
        RAISE EXCEPTION 'Cannot assign vehicle to inactive or suspended driver.';
    END IF;

    -- Release any currently active assignments for this vehicle or driver
    UPDATE driver_vehicle_assignments
    SET status = 'Released', released_at = CURRENT_TIMESTAMP
    WHERE (driver_id = p_driver_id OR vehicle_id = p_vehicle_id) AND status = 'Active';

    -- Insert new assignment
    INSERT INTO driver_vehicle_assignments (driver_id, vehicle_id, assignment_type, status)
    VALUES (p_driver_id, p_vehicle_id, p_type, 'Active')
    RETURNING id INTO v_assignment_id;

    -- Mark vehicle as assigned in LPMS
    UPDATE logistics_vehicles
    SET status = 'Assigned'
    WHERE id = p_vehicle_id;

    RETURN v_assignment_id;
END;
$$ LANGUAGE plpgsql;

-- I. Release Vehicle
CREATE OR REPLACE FUNCTION release_vehicle(
    p_assignment_id UUID,
    p_reason TEXT
) RETURNS BOOLEAN AS $$
DECLARE
    v_driver_id UUID;
    v_vehicle_id UUID;
    v_assigned_at TIMESTAMPTZ;
BEGIN
    SELECT driver_id, vehicle_id, assigned_at 
    INTO v_driver_id, v_vehicle_id, v_assigned_at
    FROM driver_vehicle_assignments
    WHERE id = p_assignment_id;

    UPDATE driver_vehicle_assignments
    SET status = 'Released', released_at = CURRENT_TIMESTAMP
    WHERE id = p_assignment_id;

    -- Back up to historical summary
    INSERT INTO vehicle_assignment_history (driver_id, vehicle_id, assigned_at, released_at, released_reason)
    VALUES (v_driver_id, v_vehicle_id, v_assigned_at, CURRENT_TIMESTAMP, p_reason);

    -- Mark vehicle as Available in LPMS
    UPDATE logistics_vehicles
    SET status = 'Available'
    WHERE id = v_vehicle_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- J. Update Driver Availability (Real-Time Operations)
CREATE OR REPLACE FUNCTION update_availability(
    p_driver_id UUID,
    p_state VARCHAR(30)
) RETURNS BOOLEAN AS $$
BEGIN
    IF EXISTS(SELECT 1 FROM drivers WHERE id = p_driver_id AND current_status = 'Suspended') AND p_state <> 'Suspended' THEN
        RAISE EXCEPTION 'Suspended drivers availability cannot be changed manually.';
    END IF;

    UPDATE driver_availability
    SET availability_state = p_state, updated_at = CURRENT_TIMESTAMP, last_ping_at = CURRENT_TIMESTAMP
    WHERE driver_id = p_driver_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- K. Record Driver Performance
CREATE OR REPLACE FUNCTION record_performance(
    p_driver_id UUID,
    p_on_time BOOLEAN,
    p_success BOOLEAN,
    p_delivery_time_mins INTEGER
) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE driver_performance
    SET on_time_delivery_rate = CASE 
            WHEN (total_trips + 1) > 0 THEN ((on_time_delivery_rate * total_trips + CASE WHEN p_on_time THEN 100.00 ELSE 0.00 END) / (total_trips + 1))
            ELSE 100.00 END,
        delivery_success_rate = CASE 
            WHEN (total_trips + 1) > 0 THEN ((delivery_success_rate * total_trips + CASE WHEN p_success THEN 100.00 ELSE 0.00 END) / (total_trips + 1))
            ELSE 100.00 END,
        failed_deliveries = failed_deliveries + CASE WHEN p_success THEN 0 ELSE 1 END,
        average_delivery_time_mins = CASE 
            WHEN (total_trips + 1) > 0 THEN ((average_delivery_time_mins * total_trips + p_delivery_time_mins) / (total_trips + 1))
            ELSE p_delivery_time_mins END,
        updated_at = CURRENT_TIMESTAMP
    FROM driver_statistics ds
    WHERE driver_performance.driver_id = p_driver_id AND ds.driver_id = p_driver_id;

    -- Increment raw statistics total trips
    UPDATE driver_statistics
    SET total_trips = total_trips + 1, updated_at = CURRENT_TIMESTAMP
    WHERE driver_id = p_driver_id;

    -- Recalculate dynamic composite score (simple formula)
    UPDATE driver_performance
    SET composite_score = LEAST(5.00, GREATEST(1.00, (on_time_delivery_rate * 0.4 + delivery_success_rate * 0.4 + (50 - LEAST(50, average_delivery_time_mins)) * 0.4) / 20))
    WHERE driver_id = p_driver_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- L. Calculate Driver Rating
CREATE OR REPLACE FUNCTION calculate_driver_rating(
    p_driver_id UUID
) RETURNS DECIMAL AS $$
DECLARE
    v_avg DECIMAL(3,2);
BEGIN
    SELECT COALESCE(AVG(rating)::DECIMAL(3,2), 5.00) INTO v_avg
    FROM customer_driver_reviews
    WHERE driver_id = p_driver_id;

    UPDATE driver_ratings
    SET average_rating = v_avg, total_ratings = (SELECT COUNT(*) FROM customer_driver_reviews WHERE driver_id = p_driver_id)
    WHERE driver_id = p_driver_id;

    RETURN v_avg;
END;
$$ LANGUAGE plpgsql;

-- M. Allocate Earnings (Post-Revenue Split)
CREATE OR REPLACE FUNCTION allocate_earnings(
    p_driver_id UUID,
    p_order_id UUID,
    p_gross_amount DECIMAL,
    p_net_amount DECIMAL,
    p_earning_type VARCHAR(50)
) RETURNS UUID AS $$
DECLARE
    v_earning_id UUID;
BEGIN
    INSERT INTO driver_earnings (driver_id, order_id, gross_amount, net_amount, earning_type, payment_status)
    VALUES (p_driver_id, p_order_id, p_gross_amount, p_net_amount, p_earning_type, 'Accrued')
    RETURNING id INTO v_earning_id;

    -- Accumulate to BI statistics table
    UPDATE driver_statistics
    SET total_earnings = total_earnings + p_net_amount, updated_at = CURRENT_TIMESTAMP
    WHERE driver_id = p_driver_id;

    RETURN v_earning_id;
END;
$$ LANGUAGE plpgsql;

-- N. Record Incident
CREATE OR REPLACE FUNCTION record_incident(
    p_driver_id UUID,
    p_type VARCHAR(50),
    p_severity VARCHAR(30),
    p_description TEXT
) RETURNS UUID AS $$
DECLARE
    v_incident_id UUID;
BEGIN
    INSERT INTO driver_incidents (driver_id, incident_type, severity, description, status)
    VALUES (p_driver_id, p_type, p_severity, p_description, 'Reported')
    RETURNING id INTO v_incident_id;

    -- Trigger suspension check if incident is Critical
    IF p_severity = 'Critical' THEN
        PERFORM suspend_driver(p_driver_id, 'security_orchestrator', 'Automatic suspension triggered due to critical incident report: ' || p_description, CURRENT_TIMESTAMP + INTERVAL '14 days');
    END IF;

    RETURN v_incident_id;
END;
$$ LANGUAGE plpgsql;

-- O. Renew Licence
CREATE OR REPLACE FUNCTION renew_licence(
    p_driver_id UUID,
    p_licence_number VARCHAR(100),
    p_type VARCHAR(50),
    p_expiry DATE
) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE driver_licences
    SET status = 'Expired'
    WHERE driver_id = p_driver_id;

    INSERT INTO driver_licences (driver_id, licence_number, licence_type, expiry_date, status)
    VALUES (p_driver_id, p_licence_number, p_type, p_expiry, 'Valid');

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- P. Validate Assignment Eligibility
CREATE OR REPLACE FUNCTION validate_assignment_eligibility(
    p_driver_id UUID
) RETURNS TABLE (
    is_eligible BOOLEAN,
    reason TEXT
) AS $$
DECLARE
    v_status VARCHAR(30);
    v_is_verified VARCHAR(30);
    v_licence_valid BOOLEAN;
    v_not_suspended BOOLEAN;
BEGIN
    -- Fetch state
    SELECT current_status, verification_status INTO v_status, v_is_verified
    FROM drivers WHERE id = p_driver_id;

    IF v_status IS NULL THEN
        RETURN QUERY SELECT FALSE, 'Driver record not found.'::TEXT;
        RETURN;
    END IF;

    -- Checks
    IF v_status = 'Suspended' THEN
        RETURN QUERY SELECT FALSE, 'Driver is currently suspended from operations.'::TEXT;
        RETURN;
    END IF;

    IF v_is_verified <> 'Verified' THEN
        RETURN QUERY SELECT FALSE, 'Driver identity has not been verified.'::TEXT;
        RETURN;
    END IF;

    SELECT EXISTS(
        SELECT 1 FROM driver_licences 
        WHERE driver_id = p_driver_id AND expiry_date >= CURRENT_DATE AND status = 'Valid'
    ) INTO v_licence_valid;

    IF NOT v_licence_valid THEN
        RETURN QUERY SELECT FALSE, 'Driver licence is missing, expired, or suspended.'::TEXT;
        RETURN;
    END IF;

    RETURN QUERY SELECT TRUE, 'Driver is completely compliant and eligible for delivery assignment.'::TEXT;
END;
$$ LANGUAGE plpgsql;


-- 6.4 ROW-LEVEL SECURITY POLICIES

ALTER TABLE drivers ENABLE ROW_LEVEL_SECURITY;
ALTER TABLE driver_profiles ENABLE ROW_LEVEL_SECURITY;
ALTER TABLE driver_earnings ENABLE ROW_LEVEL_SECURITY;
ALTER TABLE driver_availability ENABLE ROW_LEVEL_SECURITY;
ALTER TABLE driver_incidents ENABLE ROW_LEVEL_SECURITY;

-- 1. DRIVERS RLS
CREATE POLICY policy_driver_self ON drivers
    FOR ALL
    USING (auth.uid() = user_id);

CREATE POLICY policy_partner_drivers ON drivers
    FOR ALL
    USING (id IN (
        SELECT driver_id FROM driver_partner_assignments 
        WHERE partner_id IN (SELECT id FROM logistics_partners WHERE created_by = auth.email())
    ));

CREATE POLICY policy_admin_all_drivers ON drivers
    FOR ALL
    USING (auth.jwt() ->> 'email' LIKE '%@safebuy.internal');

-- 2. PROFILE RLS
CREATE POLICY policy_profile_self ON driver_profiles
    FOR ALL
    USING (driver_id IN (SELECT id FROM drivers WHERE user_id = auth.uid()));

CREATE POLICY policy_partner_profiles ON driver_profiles
    FOR SELECT
    USING (driver_id IN (
        SELECT driver_id FROM driver_partner_assignments 
        WHERE partner_id IN (SELECT id FROM logistics_partners WHERE created_by = auth.email())
    ));

CREATE POLICY policy_admin_profiles ON driver_profiles
    FOR ALL
    USING (auth.jwt() ->> 'email' LIKE '%@safebuy.internal');

-- 3. EARNINGS RLS
CREATE POLICY policy_earnings_self ON driver_earnings
    FOR SELECT
    USING (driver_id IN (SELECT id FROM drivers WHERE user_id = auth.uid()));

CREATE POLICY policy_partner_earnings ON driver_earnings
    FOR SELECT
    USING (driver_id IN (
        SELECT driver_id FROM driver_partner_assignments 
        WHERE partner_id IN (SELECT id FROM logistics_partners WHERE created_by = auth.email())
    ));

CREATE POLICY policy_admin_earnings ON driver_earnings
    FOR ALL
    USING (auth.jwt() ->> 'email' LIKE '%@safebuy.internal' OR auth.jwt() ->> 'role' = 'finance');

-- 4. AVAILABILITY RLS
CREATE POLICY policy_avail_self ON driver_availability
    FOR ALL
    USING (driver_id IN (SELECT id FROM drivers WHERE user_id = auth.uid()));

CREATE POLICY policy_partner_avail ON driver_availability
    FOR ALL
    USING (driver_id IN (
        SELECT driver_id FROM driver_partner_assignments 
        WHERE partner_id IN (SELECT id FROM logistics_partners WHERE created_by = auth.email())
    ));

CREATE POLICY policy_admin_avail ON driver_availability
    FOR ALL
    USING (auth.jwt() ->> 'email' LIKE '%@safebuy.internal' OR auth.jwt() ->> 'role' = 'operations');

-- 5. INCIDENTS RLS
CREATE POLICY policy_inc_self ON driver_incidents
    FOR SELECT
    USING (driver_id IN (SELECT id FROM drivers WHERE user_id = auth.uid()));

CREATE POLICY policy_partner_inc ON driver_incidents
    FOR ALL
    USING (driver_id IN (
        SELECT driver_id FROM driver_partner_assignments 
        WHERE partner_id IN (SELECT id FROM logistics_partners WHERE created_by = auth.email())
    ));

CREATE POLICY policy_admin_inc ON driver_incidents
    FOR ALL
    USING (auth.jwt() ->> 'email' LIKE '%@safebuy.internal' OR auth.jwt() ->> 'role' = 'compliance');
`
  }
];

export function getFullDrmsMigrationScript(): string {
  return sqlSectionsDrms.map(section => `-- SECTION: ${section.title}\n${section.code}`).join('\n\n');
}
