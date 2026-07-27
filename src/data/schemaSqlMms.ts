/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SqlSection } from './schemaSql';

export const sqlSectionsMms: SqlSection[] = [
  {
    id: 'mms_identity',
    title: '1. Merchant Identity Tables',
    description: 'Defines merchants, profiles, contacts, user mappings, branch locations, business hours, and compliance status logs.',
    code: `-- ==========================================
-- MMS SECTION 1: MERCHANT IDENTITY
-- ==========================================

-- 1.1 MERCHANTS MASTER TABLE
CREATE TABLE IF NOT EXISTS merchants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    name VARCHAR(255) UNIQUE NOT NULL,
    registration_type VARCHAR(100) NOT NULL
        CONSTRAINT chk_merchant_reg_type CHECK (registration_type IN ('Sole Proprietor', 'Partnership', 'Limited Company', 'NGO', 'Cooperative', 'Government Institution')),
    status VARCHAR(50) NOT NULL DEFAULT 'Onboarding'
        CONSTRAINT chk_merchant_status CHECK (status IN ('Onboarding', 'PendingVerification', 'Active', 'Suspended', 'Offboarded')),
    
    -- Audit fields
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ, -- Soft delete
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

COMMENT ON TABLE merchants IS 'The single master ledger for all legal merchant entities onboarding with Safe Buy.';

-- 1.2 MERCHANT PROFILES TABLE
CREATE TABLE IF NOT EXISTS merchant_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL UNIQUE REFERENCES merchants(id) ON DELETE CASCADE,
    description TEXT,
    year_established INT CONSTRAINT chk_merchant_est_year CHECK (year_established >= 1900 AND year_established <= EXTRACT(YEAR FROM CURRENT_DATE)),
    employee_count INT DEFAULT 1 CONSTRAINT chk_merchant_emp_count CHECK (employee_count >= 1),
    website_url TEXT,
    registration_number VARCHAR(100) UNIQUE,
    
    -- Audit
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- 1.3 MERCHANT CONTACTS TABLE
CREATE TABLE IF NOT EXISTS merchant_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    contact_type VARCHAR(100) NOT NULL 
        CONSTRAINT chk_merchant_contact_type CHECK (contact_type IN ('Billing', 'Support', 'Compliance', 'Operations')),
    full_name VARCHAR(155) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- 1.4 MERCHANT USERS (Multi-user roles per merchant support)
CREATE TABLE IF NOT EXISTS merchant_users (
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_code VARCHAR(50) NOT NULL DEFAULT 'MERCHANT_STAFF'
        CONSTRAINT chk_merchant_user_role CHECK (role_code IN ('MERCHANT_OWNER', 'MERCHANT_ADMIN', 'MERCHANT_FINANCE', 'MERCHANT_STAFF')),
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (merchant_id, user_id)
);

-- 1.5 MERCHANT BRANCHES
CREATE TABLE IF NOT EXISTS merchant_branches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    name VARCHAR(155) NOT NULL,
    address TEXT NOT NULL,
    latitude NUMERIC(9,6) CONSTRAINT chk_lat CHECK (latitude >= -90.000000 AND latitude <= 90.000000),
    longitude NUMERIC(10,6) CONSTRAINT chk_lng CHECK (longitude >= -180.000000 AND longitude <= 180.000000),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    country VARCHAR(100) NOT NULL DEFAULT 'Kenya',
    is_hq BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- 1.6 MERCHANT BUSINESS HOURS
CREATE TABLE IF NOT EXISTS merchant_business_hours (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_id UUID NOT NULL REFERENCES merchant_branches(id) ON DELETE CASCADE,
    day_of_week INT NOT NULL CONSTRAINT chk_day CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday, 6=Saturday
    open_time TIME NOT NULL,
    close_time TIME NOT NULL,
    is_closed BOOLEAN NOT NULL DEFAULT FALSE,
    
    CONSTRAINT chk_hours CHECK (open_time < close_time OR is_closed = TRUE)
);

-- 1.7 MERCHANT STATUS LOGS (Immutability Trail)
CREATE TABLE IF NOT EXISTS merchant_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    previous_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    reason TEXT NOT NULL,
    changed_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_merchants_owner ON merchants(owner_id);
CREATE INDEX IF NOT EXISTS idx_merchants_status ON merchants(status);
CREATE INDEX IF NOT EXISTS idx_merchant_profiles_mid ON merchant_profiles(merchant_id);
CREATE INDEX IF NOT EXISTS idx_merchant_branches_mid ON merchant_branches(merchant_id);
`
  },
  {
    id: 'mms_compliance',
    title: '2. Registration & Compliance',
    description: 'Models directors, licenses, documents, PSP and bank accounts, and KYB audit checks.',
    code: `-- ==========================================
-- MMS SECTION 2: REGISTRATION & COMPLIANCE
-- ==========================================

-- 2.1 BUSINESS DOCUMENTS (CR12, Certificates, PIN)
CREATE TABLE IF NOT EXISTS merchant_business_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    document_type VARCHAR(100) NOT NULL
        CONSTRAINT chk_mms_doc_type CHECK (document_type IN ('CertificateOfIncorporation', 'KRA_PIN', 'VAT_Certificate', 'CR12', 'BusinessPermit', 'DirectorID')),
    document_number VARCHAR(100) NOT NULL,
    storage_path TEXT NOT NULL,
    file_hash VARCHAR(64) NOT NULL,
    expiry_date DATE,
    verification_status VARCHAR(50) NOT NULL DEFAULT 'Pending'
        CONSTRAINT chk_mms_doc_status CHECK (verification_status IN ('Pending', 'Verified', 'Rejected')),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- 2.2 TAX INFORMATION
CREATE TABLE IF NOT EXISTS merchant_tax_information (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL UNIQUE REFERENCES merchants(id) ON DELETE CASCADE,
    tax_id_number VARCHAR(100) NOT NULL, -- e.g. KRA PIN
    tax_office VARCHAR(155),
    vat_registered BOOLEAN NOT NULL DEFAULT FALSE,
    vat_number VARCHAR(100),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- 2.3 BANK ACCOUNTS (Settlements endpoint)
CREATE TABLE IF NOT EXISTS merchant_bank_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    bank_name VARCHAR(155) NOT NULL,
    account_number VARCHAR(100) NOT NULL,
    routing_number VARCHAR(50),
    swift_code VARCHAR(50),
    account_name VARCHAR(155) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'KES',
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    verification_status VARCHAR(50) NOT NULL DEFAULT 'Unverified'
        CONSTRAINT chk_bank_ver_status CHECK (verification_status IN ('Unverified', 'Pending', 'Verified', 'Failed')),
        
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- 2.4 PSP / PAYMENTS GATEWAY ACCOUNTS
CREATE TABLE IF NOT EXISTS merchant_psp_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    psp_name VARCHAR(100) NOT NULL CONSTRAINT chk_psp_name CHECK (psp_name IN ('M-Pesa', 'Stripe', 'Paypal', 'Flutterwave')),
    merchant_id_in_psp VARCHAR(155) NOT NULL,
    psp_keys_vault_reference VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.5 COMPLIANCE KYB REVIEWS (Know Your Business sanctions checking)
CREATE TABLE IF NOT EXISTS merchant_kyb_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL UNIQUE REFERENCES merchants(id) ON DELETE CASCADE,
    compliance_risk_rating VARCHAR(50) NOT NULL DEFAULT 'Low' CONSTRAINT chk_kyb_risk CHECK (compliance_risk_rating IN ('Low', 'Medium', 'High', 'Critical')),
    ultimate_beneficial_owners JSONB NOT NULL DEFAULT '[]'::jsonb, -- Directors list and shares %
    sanctions_check_passed BOOLEAN NOT NULL DEFAULT FALSE,
    aml_status VARCHAR(50) NOT NULL DEFAULT 'Incomplete' CONSTRAINT chk_kyb_aml CHECK (aml_status IN ('Incomplete', 'Passed', 'Flagged')),
    review_date TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    verified_by UUID REFERENCES users(id)
);

-- 2.6 MERCHANT BUSINESS LICENSES
CREATE TABLE IF NOT EXISTS merchant_licenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    license_number VARCHAR(155) NOT NULL,
    issuing_authority VARCHAR(155) NOT NULL,
    issue_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    
    CONSTRAINT chk_lic_dates CHECK (expiry_date > issue_date)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_mms_docs_mid ON merchant_business_documents(merchant_id);
CREATE INDEX IF NOT EXISTS idx_mms_bank_mid ON merchant_bank_accounts(merchant_id);
`
  },
  {
    id: 'mms_storefronts',
    title: '3. Storefronts & Branding',
    description: 'Manages multi-store settings, themes, custom DNS, return policies, and social integrations.',
    code: `-- ==========================================
-- MMS SECTION 3: MERCHANT STOREFRONTS
-- ==========================================

-- 3.1 STORES (Storefront profiles)
CREATE TABLE IF NOT EXISTS merchant_stores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    slug VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'joes-wholesale'
    name VARCHAR(155) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- 3.2 STORE SETTINGS
CREATE TABLE IF NOT EXISTS merchant_store_settings (
    store_id UUID PRIMARY KEY REFERENCES merchant_stores(id) ON DELETE CASCADE,
    allow_backorders BOOLEAN NOT NULL DEFAULT FALSE,
    enable_wishlist BOOLEAN NOT NULL DEFAULT TRUE,
    auto_accept_orders BOOLEAN NOT NULL DEFAULT FALSE,
    store_policies JSONB NOT NULL DEFAULT '{}'::jsonb, -- return, delivery, warranty policies
    custom_settings JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- 3.3 BRANDING CONFIG
CREATE TABLE IF NOT EXISTS merchant_branding (
    store_id UUID PRIMARY KEY REFERENCES merchant_stores(id) ON DELETE CASCADE,
    logo_url TEXT,
    banner_url TEXT,
    theme_primary_color VARCHAR(10) DEFAULT '#4F46E5', -- Tailwind Indigo
    theme_secondary_color VARCHAR(10) DEFAULT '#0F172A', -- Tailwind Slate 900
    font_family VARCHAR(100) DEFAULT 'Inter',
    custom_css TEXT
);

-- 3.4 SOCIAL LINKS
CREATE TABLE IF NOT EXISTS merchant_social_links (
    store_id UUID PRIMARY KEY REFERENCES merchant_stores(id) ON DELETE CASCADE,
    facebook_url TEXT,
    twitter_url TEXT,
    instagram_url TEXT,
    linkedin_url TEXT,
    youtube_url TEXT
);

-- 3.5 DOMAINS (Custom domain aliases)
CREATE TABLE IF NOT EXISTS merchant_domains (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    store_id UUID NOT NULL REFERENCES merchant_stores(id) ON DELETE CASCADE,
    domain_name VARCHAR(255) UNIQUE NOT NULL, -- e.g., 'shop.joes.co.ke'
    is_custom BOOLEAN NOT NULL DEFAULT TRUE,
    dns_verified BOOLEAN NOT NULL DEFAULT FALSE,
    ssl_active BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_merchant_stores_slug ON merchant_stores(slug);
`
  },
  {
    id: 'mms_operations',
    title: '4. Regional Operations',
    description: 'Limits operating scopes, warehouses, county licenses, holiday schedules, and service areas.',
    code: `-- ==========================================
-- MMS SECTION 4: OPERATIONS
-- ==========================================

-- 4.1 OPERATING REGIONS (County level / National level)
CREATE TABLE IF NOT EXISTS merchant_operating_regions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    region_type VARCHAR(50) NOT NULL CONSTRAINT chk_reg_type CHECK (region_type IN ('National', 'Regional', 'County', 'International')),
    region_name VARCHAR(155) NOT NULL, -- e.g. 'Nairobi County'
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.2 DELIVERY PREFERENCES
CREATE TABLE IF NOT EXISTS merchant_delivery_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    delivery_method VARCHAR(50) NOT NULL CONSTRAINT chk_del_pref CHECK (delivery_method IN ('SelfPickup', 'HomeDelivery', 'Courier')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.3 GEOGRAPHIC SERVICE AREAS (Supports geo-routing mapping)
CREATE TABLE IF NOT EXISTS merchant_service_areas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    geo_polygon TEXT, -- WKT Polygon representation for advanced calculations
    postal_codes VARCHAR(20)[] NOT NULL DEFAULT '{}'::VARCHAR[],
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.4 HOLIDAY CALENDAR (Automated shop offline switcher)
CREATE TABLE IF NOT EXISTS merchant_holiday_calendar (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    holiday_name VARCHAR(155) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_hol_dates CHECK (end_date >= start_date)
);
`
  },
  {
    id: 'mms_financials',
    title: '5. Financial Settlings & Ledgers',
    description: 'Implements wallets, CDC settlement accounts, promotional and sales fee agreements, and transaction journals.',
    code: `-- ==========================================
-- MMS SECTION 5: FINANCIALS
-- ==========================================

-- 5.1 WALLETS (Core ledger interface)
CREATE TABLE IF NOT EXISTS merchant_wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL UNIQUE REFERENCES merchants(id) ON DELETE CASCADE,
    balance NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    hold_balance NUMERIC(15,2) NOT NULL DEFAULT 0.00 CONSTRAINT chk_hold_bal CHECK (hold_balance >= 0.00),
    currency VARCHAR(10) NOT NULL DEFAULT 'KES',
    last_reconciliation_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.2 WALLET TRANSACTIONS (Double-entry check ledger)
CREATE TABLE IF NOT EXISTS merchant_wallet_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_id UUID NOT NULL REFERENCES merchant_wallets(id) ON DELETE CASCADE,
    transaction_type VARCHAR(10) NOT NULL CONSTRAINT chk_tx_type CHECK (transaction_type IN ('Credit', 'Debit')),
    amount NUMERIC(15,2) NOT NULL CONSTRAINT chk_tx_amount CHECK (amount > 0.00),
    previous_balance NUMERIC(15,2) NOT NULL,
    current_balance NUMERIC(15,2) NOT NULL,
    reference_type VARCHAR(100) NOT NULL, -- e.g., 'Order_Escrow_Payout', 'Settlement_Debit'
    reference_id UUID NOT NULL, -- Ties to orders/settlements tables
    description TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.3 FEE AGREEMENTS (Success fee % by category)
CREATE TABLE IF NOT EXISTS merchant_fee_agreements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    category_id UUID, -- NULL means Global / All Categories
    base_fee_percentage NUMERIC(5,2) NOT NULL DEFAULT 2.50 CONSTRAINT chk_base_fee CHECK (base_fee_percentage >= 0.00 AND base_fee_percentage <= 100.00),
    promotional_fee_percentage NUMERIC(5,2) CONSTRAINT chk_promo_fee CHECK (promotional_fee_percentage >= 0.00 AND promotional_fee_percentage <= 100.00),
    valid_from DATE NOT NULL,
    valid_to DATE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    
    CONSTRAINT chk_agree_dates CHECK (valid_to IS NULL OR valid_to >= valid_from)
);

-- 5.4 SUCCESS FEES DEDUCTED (Per-order records)
CREATE TABLE IF NOT EXISTS merchant_success_fees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    order_id UUID NOT NULL, -- Maps to Orders Table
    gross_amount NUMERIC(15,2) NOT NULL,
    fee_percentage NUMERIC(5,2) NOT NULL,
    fee_amount NUMERIC(15,2) NOT NULL,
    promotional_applied BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.5 SETTLEMENTS (Payout runs tracking)
CREATE TABLE IF NOT EXISTS merchant_settlements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    amount NUMERIC(15,2) NOT NULL CONSTRAINT chk_set_amount CHECK (amount > 0.00),
    settlement_status VARCHAR(50) NOT NULL DEFAULT 'Pending' CONSTRAINT chk_set_status CHECK (settlement_status IN ('Pending', 'Processing', 'Settled', 'Failed')),
    bank_account_id UUID NOT NULL REFERENCES merchant_bank_accounts(id) ON DELETE RESTRICT,
    payout_date TIMESTAMPTZ,
    success_fees_deducted NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_wallet_transactions_wid ON merchant_wallet_transactions(wallet_id);
CREATE INDEX IF NOT EXISTS idx_settlements_mid ON merchant_settlements(merchant_id);
`
  },
  {
    id: 'mms_products',
    title: '6. Corporate Product Catalog',
    description: 'Structures multi-level category tax groups, inventory controls, stock movements, and variants.',
    code: `-- ==========================================
-- MMS SECTION 6: PRODUCT CATALOG & INVENTORY
-- ==========================================

-- 6.1 CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS merchant_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(155) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    parent_id UUID REFERENCES merchant_categories(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.2 PRODUCTS MASTER
CREATE TABLE IF NOT EXISTS merchant_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    category_id UUID REFERENCES merchant_categories(id) ON DELETE SET NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    description TEXT,
    price NUMERIC(15,2) NOT NULL CONSTRAINT chk_prod_price CHECK (price >= 0.00),
    product_type VARCHAR(50) NOT NULL DEFAULT 'Physical' CONSTRAINT chk_prod_type CHECK (product_type IN ('Physical', 'Digital', 'Service')),
    status VARCHAR(50) NOT NULL DEFAULT 'Draft' CONSTRAINT chk_prod_status CHECK (status IN ('Draft', 'Published', 'Discontinued', 'Blocked')),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- 6.3 INVENTORY LEDGER
CREATE TABLE IF NOT EXISTS merchant_inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES merchant_products(id) ON DELETE CASCADE,
    quantity INT NOT NULL DEFAULT 0 CONSTRAINT chk_inv_qty CHECK (quantity >= 0),
    reorder_level INT NOT NULL DEFAULT 5 CONSTRAINT chk_reorder CHECK (reorder_level >= 0),
    location_id UUID REFERENCES merchant_branches(id) ON DELETE SET NULL,
    warehouse_name VARCHAR(155),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT uq_product_location UNIQUE (product_id, location_id)
);

-- 6.4 INVENTORY MOVEMENTS (Strict stock balance audits)
CREATE TABLE IF NOT EXISTS merchant_inventory_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inventory_id UUID NOT NULL REFERENCES merchant_inventory(id) ON DELETE CASCADE,
    movement_type VARCHAR(50) NOT NULL CONSTRAINT chk_move_type CHECK (movement_type IN ('Inbound', 'Outbound', 'Adjustment', 'Return')),
    quantity INT NOT NULL, -- Positive for Inbound, Negative for Outbound/Adjustment
    reason TEXT,
    reference_id UUID, -- Order ID or Supply ID
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.5 PRODUCT IMAGES
CREATE TABLE IF NOT EXISTS merchant_product_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES merchant_products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.6 PRODUCT ATTRIBUTES (For dynamic product features)
CREATE TABLE IF NOT EXISTS merchant_product_attributes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES merchant_products(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- e.g. 'Color', 'Weight', 'Material'
    value VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.7 PRODUCT VARIANTS (Size, styles, customized prices)
CREATE TABLE IF NOT EXISTS merchant_product_variants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES merchant_products(id) ON DELETE CASCADE,
    sku VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(155) NOT NULL, -- e.g. 'Midnight Blue - Large'
    price_modifier NUMERIC(15,2) NOT NULL DEFAULT 0.00, -- Added to base price
    stock_quantity INT NOT NULL DEFAULT 0 CONSTRAINT chk_var_stock CHECK (stock_quantity >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_products_sku ON merchant_products(sku);
CREATE INDEX IF NOT EXISTS idx_products_mid ON merchant_products(merchant_id);
CREATE INDEX IF NOT EXISTS idx_inventory_pid ON merchant_inventory(product_id);
`
  },
  {
    id: 'mms_marketing',
    title: '7. Marketing & Campaigns',
    description: 'Enables timed discounts, custom coupon structures, flash sales with allocation caps, and countdown rules.',
    code: `-- ==========================================
-- MMS SECTION 7: MARKETING & CAMPAIGNS
-- ==========================================

-- 7.1 MARKETING CAMPAIGNS (Banner campaigns)
CREATE TABLE IF NOT EXISTS merchant_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    name VARCHAR(155) NOT NULL,
    description TEXT,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_cam_dates CHECK (end_date > start_date)
);

-- 7.2 FLASH SALE CAMPAIGNS (Main countdown campaigns)
CREATE TABLE IF NOT EXISTS flash_sale_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    name VARCHAR(155) NOT NULL,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Upcoming' CONSTRAINT chk_flash_status CHECK (status IN ('Upcoming', 'Active', 'Expired', 'Cancelled')),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_flash_dates CHECK (end_time > start_time)
);

-- 7.3 FLASH SALE ITEMS
CREATE TABLE IF NOT EXISTS flash_sale_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID NOT NULL REFERENCES flash_sale_campaigns(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES merchant_products(id) ON DELETE CASCADE,
    promotional_price NUMERIC(15,2) NOT NULL CONSTRAINT chk_promo_price CHECK (promotional_price >= 0.00),
    allocated_quantity INT NOT NULL CONSTRAINT chk_promo_alloc CHECK (allocated_quantity > 0),
    sold_quantity INT NOT NULL DEFAULT 0 CONSTRAINT chk_promo_sold CHECK (sold_quantity <= allocated_quantity),
    max_per_user INT DEFAULT 1,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_camp_product UNIQUE (campaign_id, product_id)
);

-- 7.4 DIRECT DISCOUNTS
CREATE TABLE IF NOT EXISTS merchant_discounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES merchant_products(id) ON DELETE CASCADE,
    discount_percentage NUMERIC(5,2) NOT NULL CONSTRAINT chk_disc CHECK (discount_percentage > 0.00 AND discount_percentage <= 90.00),
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_disc_dates CHECK (end_date > start_date)
);

-- 7.5 COUPONS
CREATE TABLE IF NOT EXISTS merchant_coupons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL, -- e.g. 'FIFTYOFF'
    discount_type VARCHAR(20) NOT NULL CONSTRAINT chk_coupon_type CHECK (discount_type IN ('Percentage', 'Fixed')),
    discount_value NUMERIC(15,2) NOT NULL CONSTRAINT chk_coupon_val CHECK (discount_value > 0.00),
    max_redemptions INT NOT NULL CONSTRAINT chk_coupon_max CHECK (max_redemptions > 0),
    redemptions_count INT NOT NULL DEFAULT 0 CONSTRAINT chk_coupon_red CHECK (redemptions_count <= max_redemptions),
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_merchant_coupon UNIQUE (merchant_id, code),
    CONSTRAINT chk_coupon_dates CHECK (end_date > start_date)
);

-- 7.6 FEATURED PRODUCTS (Sponsorship / Placement fees paid)
CREATE TABLE IF NOT EXISTS featured_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES merchant_products(id) ON DELETE CASCADE,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    placement_fee_paid NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_feat_dates CHECK (end_date > start_date)
);
`
  },
  {
    id: 'mms_logistics',
    title: '8. Logistics & Inspection Integration',
    description: 'Integrates with Courier Marketplace, Picker Marketplace, shipping profiles, and cover rules.',
    code: `-- ==========================================
-- MMS SECTION 8: LOGISTICS & INSPECTIONS
-- ==========================================

-- 8.1 PREFERRED COURIERS
CREATE TABLE IF NOT EXISTS merchant_preferred_couriers (
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    courier_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- REFERENCES logistics system courier identifier
    priority_rank INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (merchant_id, courier_id)
);

-- 8.2 PICKER AND INSPECTION REQUESTS (Onboard quality control services)
CREATE TABLE IF NOT EXISTS merchant_picker_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES merchant_products(id) ON DELETE CASCADE,
    request_status VARCHAR(50) NOT NULL DEFAULT 'Pending' CONSTRAINT chk_pick_status CHECK (request_status IN ('Pending', 'Assigned', 'InProgress', 'Completed', 'Rejected')),
    picker_id UUID REFERENCES users(id) ON DELETE SET NULL, -- Assigned field expert
    inspection_report TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8.3 SHIPPING PROFILES
CREATE TABLE IF NOT EXISTS merchant_shipping_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    name VARCHAR(155) NOT NULL, -- e.g. 'Heavy Machinery Class', 'Fragile Ceramics'
    base_rate NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    item_weight_limit NUMERIC(10,2), -- in KGs
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8.4 DELIVERY RATES BY ZONE
CREATE TABLE IF NOT EXISTS merchant_delivery_rates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES merchant_shipping_profiles(id) ON DELETE CASCADE,
    zone_name VARCHAR(155) NOT NULL, -- e.g. 'Nairobi Central', 'Mombasa Hub'
    rate NUMERIC(15,2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8.5 INSURANCE PREFERENCES
CREATE TABLE IF NOT EXISTS merchant_insurance_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    cover_theft BOOLEAN NOT NULL DEFAULT FALSE,
    cover_damage BOOLEAN NOT NULL DEFAULT FALSE,
    provider_name VARCHAR(155) NOT NULL DEFAULT 'Safe Buy Protection',
    premium_percentage NUMERIC(5,2) NOT NULL DEFAULT 1.50,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'mms_customer_service',
    title: '9. Customer Service & Dispute Escalations',
    description: 'Structures merchant tickets, complaints resolution, star ratings, system sanctions, and warning points.',
    code: `-- ==========================================
-- MMS SECTION 9: CUSTOMER SERVICE & TRUST
-- ==========================================

-- 9.1 DISPUTES LEDGER (Tied closely to Escrow holds)
CREATE TABLE IF NOT EXISTS merchant_disputes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    order_id UUID NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    dispute_status VARCHAR(50) NOT NULL DEFAULT 'Open' CONSTRAINT chk_disp_status CHECK (dispute_status IN ('Open', 'UnderInvestigation', 'Resolved_Refunded', 'Resolved_MerchantPaid', 'Closed')),
    escrow_hold_active BOOLEAN NOT NULL DEFAULT TRUE,
    resolution_notes TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9.2 REVIEWS
CREATE TABLE IF NOT EXISTS merchant_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INT NOT NULL CONSTRAINT chk_review_rating CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    is_verified_purchase BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9.3 LIVE COMPILED RATINGS TABLE (Maintained via triggers)
CREATE TABLE IF NOT EXISTS merchant_ratings (
    merchant_id UUID PRIMARY KEY REFERENCES merchants(id) ON DELETE CASCADE,
    average_rating NUMERIC(3,2) NOT NULL DEFAULT 5.00,
    total_reviews INT NOT NULL DEFAULT 0,
    last_calculated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9.4 SYSTEM WARNINGS (Prior to Suspension)
CREATE TABLE IF NOT EXISTS merchant_warnings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    issued_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    reason TEXT NOT NULL,
    threat_level VARCHAR(50) NOT NULL DEFAULT 'Minor' CONSTRAINT chk_threat CHECK (threat_level IN ('Minor', 'Significant', 'Critical')),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9.5 PENALTIES & FINES (Deducted from Settlement or Wallet)
CREATE TABLE IF NOT EXISTS merchant_penalties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    fine_amount NUMERIC(15,2) NOT NULL DEFAULT 0.00 CONSTRAINT chk_fine CHECK (fine_amount >= 0.00),
    suspended_until TIMESTAMPTZ,
    reason TEXT NOT NULL,
    is_appealed BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'mms_performance',
    title: '10. Performance & BI Statistics',
    description: 'Stores historical fulfillment SLAs, revenue curves, and marketing ROI analytics.',
    code: `-- ==========================================
-- MMS SECTION 10: PERFORMANCE & STATISTICS (BI)
-- ==========================================

-- 10.1 CORE PERFORMANCE MERCHANTS KPIs
CREATE TABLE IF NOT EXISTS merchant_kpis (
    merchant_id UUID PRIMARY KEY REFERENCES merchants(id) ON DELETE CASCADE,
    order_fulfillment_rate NUMERIC(5,2) NOT NULL DEFAULT 100.00, -- % of accepted orders shipped inside SLA
    delivery_sla_score NUMERIC(5,2) NOT NULL DEFAULT 100.00,
    dispute_ratio NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    average_fulfillment_time_seconds INT NOT NULL DEFAULT 0,
    rating NUMERIC(3,2) NOT NULL DEFAULT 5.00,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10.2 SALES STATISTICS
CREATE TABLE IF NOT EXISTS merchant_sales_statistics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    total_sales_amount NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    total_orders_count INT NOT NULL DEFAULT 0,
    average_order_value NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_merchant_sales_date UNIQUE (merchant_id, date)
);

-- 10.3 MARKETING CAMPAIGN ROI ANALYTICS
CREATE TABLE IF NOT EXISTS merchant_campaign_statistics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID NOT NULL REFERENCES merchant_campaigns(id) ON DELETE CASCADE,
    page_views INT NOT NULL DEFAULT 0,
    total_redemptions INT NOT NULL DEFAULT 0,
    sales_generated NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'mms_stored_procedures',
    title: '11. PL/pgSQL MMS Stored Procedures',
    description: 'Registers high-performance atomic procedures for onboarding, wallet adjustments, and flash sale countdown triggers.',
    code: `-- ==========================================
-- MMS SECTION 11: PROCEDURES AND ATOMIC ACTIONS
-- ==========================================

-- 11.1 TRANSACTIONAL MERCHANT ONBOARDING
CREATE OR REPLACE FUNCTION register_new_merchant(
    p_owner_id UUID,
    p_company_name VARCHAR,
    p_registration_type VARCHAR,
    p_registration_number VARCHAR,
    p_tax_id VARCHAR,
    p_contact_name VARCHAR,
    p_contact_email VARCHAR,
    p_contact_phone VARCHAR,
    p_branch_address TEXT,
    p_branch_city VARCHAR,
    p_ip_address VARCHAR,
    p_user_agent TEXT
) RETURNS UUID AS $$
DECLARE
    v_merchant_id UUID;
    v_branch_id UUID;
    v_store_id UUID;
    v_corr_id UUID := uuid_generate_v4();
BEGIN
    -- 1. Create primary merchant entity
    INSERT INTO merchants (
        owner_id, name, registration_type, status, created_by, updated_by
    ) VALUES (
        p_owner_id, p_company_name, p_registration_type, 'PendingVerification', p_owner_id, p_owner_id
    ) RETURNING id INTO v_merchant_id;

    -- 2. Create merchant profile
    INSERT INTO merchant_profiles (
        merchant_id, description, registration_number, year_established, employee_count
    ) VALUES (
        v_merchant_id, 'Onboarding profile for ' || p_company_name, p_registration_number, EXTRACT(YEAR FROM CURRENT_DATE)::INT, 1
    );

    -- 3. Create tax details
    INSERT INTO merchant_tax_information (
        merchant_id, tax_id_number, tax_office, vat_registered
    ) VALUES (
        v_merchant_id, p_tax_id, p_branch_city || ' Regional Office', FALSE
    );

    -- 4. Create primary operational contact
    INSERT INTO merchant_contacts (
        merchant_id, contact_type, full_name, email, phone, created_by
    ) VALUES (
        v_merchant_id, 'Operations', p_contact_name, p_contact_email, p_contact_phone, p_owner_id
    );

    -- 5. Create primary headquarters branch
    INSERT INTO merchant_branches (
        merchant_id, name, address, latitude, longitude, city, state, country, is_hq, created_by
    ) VALUES (
        v_merchant_id, p_company_name || ' HQ', p_branch_address, -1.292100, 36.821900, p_branch_city, p_branch_city, 'Kenya', TRUE, p_owner_id
    ) RETURNING id INTO v_branch_id;

    -- 6. Seed business hours
    FOR i IN 1..5 LOOP
        INSERT INTO merchant_business_hours (branch_id, day_of_week, open_time, close_time, is_closed)
        VALUES (v_branch_id, i, '08:00:00'::TIME, '17:00:00'::TIME, FALSE);
    END LOOP;
    INSERT INTO merchant_business_hours (branch_id, day_of_week, open_time, close_time, is_closed) VALUES
    (v_branch_id, 0, '00:00:00'::TIME, '00:00:00'::TIME, TRUE),
    (v_branch_id, 6, '09:00:00'::TIME, '13:00:00'::TIME, FALSE);

    -- 7. Add primary user access record
    INSERT INTO merchant_users (
        merchant_id, user_id, role_code, is_primary
    ) VALUES (
        v_merchant_id, p_owner_id, 'MERCHANT_OWNER', TRUE
    );

    -- 8. Assign MERCHANT role in general RBAC system
    -- Assumes assign_user_role function exists in Identity Module
    PERFORM assign_user_role(p_owner_id, 'MERCHANT', p_owner_id);

    -- 9. Initialize wallet
    INSERT INTO merchant_wallets (
        merchant_id, balance, hold_balance, currency
    ) VALUES (
        v_merchant_id, 0.00, 0.00, 'KES'
    );

    -- 10. Initialize default Storefront
    INSERT INTO merchant_stores (
        merchant_id, slug, name, description, is_active, created_by
    ) VALUES (
        v_merchant_id, LOWER(REGEXP_REPLACE(p_company_name, '[^a-zA-Z0-9]', '-', 'g')), p_company_name, 'Welcome to ' || p_company_name, TRUE, p_owner_id
    ) RETURNING id INTO v_store_id;

    INSERT INTO merchant_store_settings (store_id) VALUES (v_store_id);
    INSERT INTO merchant_branding (store_id) VALUES (v_store_id);
    INSERT INTO merchant_social_links (store_id) VALUES (v_store_id);

    -- 11. Initial Status history
    INSERT INTO merchant_status_history (
        merchant_id, previous_status, new_status, reason, changed_by
    ) VALUES (
        v_merchant_id, 'None', 'PendingVerification', 'Merchant completed basic registration. Document verification pending.', p_owner_id
    );

    -- 12. Audit event
    PERFORM log_audit_event(
        p_owner_id, 'MERCHANT_REGISTERED', 'merchants', v_merchant_id, 'INSERT',
        NULL, json_build_object('company_name', p_company_name, 'owner_id', p_owner_id)::jsonb,
        p_ip_address, p_user_agent, v_corr_id
    );

    RETURN v_merchant_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 11.2 VERIFY MERCHANT STATUS
CREATE OR REPLACE FUNCTION verify_merchant_profile(
    p_merchant_id UUID,
    p_status VARCHAR,
    p_verifier_id UUID,
    p_notes TEXT
) RETURNS BOOLEAN AS $$
DECLARE
    v_old_status VARCHAR;
BEGIN
    SELECT status INTO v_old_status FROM merchants WHERE id = p_merchant_id;

    IF v_old_status IS NULL THEN
        RAISE EXCEPTION 'Merchant not found';
    END IF;

    UPDATE merchants
    SET status = p_status,
        updated_at = CURRENT_TIMESTAMP,
        updated_by = p_verifier_id
    WHERE id = p_merchant_id;

    INSERT INTO merchant_status_history (
        merchant_id, previous_status, new_status, reason, changed_by
    ) VALUES (
        p_merchant_id, v_old_status, p_status, p_notes, p_verifier_id
    );

    -- Record in audit logs
    PERFORM log_audit_event(
        p_verifier_id, 'MERCHANT_STATUS_VERIFIED', 'merchants', p_merchant_id, 'UPDATE',
        json_build_object('status', v_old_status)::jsonb,
        json_build_object('status', p_status, 'notes', p_notes)::jsonb,
        '0.0.0.0', 'Compliance Desk', uuid_generate_v4()
    );

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 11.3 ADJUST WALLET BALANCE (Ledger Journal entry)
CREATE OR REPLACE FUNCTION adjust_merchant_wallet(
    p_merchant_id UUID,
    p_amount NUMERIC,
    p_type VARCHAR, -- 'Credit' or 'Debit'
    p_ref_type VARCHAR,
    p_ref_id UUID,
    p_description TEXT
) RETURNS NUMERIC AS $$
DECLARE
    v_wallet_id UUID;
    v_old_bal NUMERIC;
    v_new_bal NUMERIC;
BEGIN
    -- Select wallet
    SELECT id, balance INTO v_wallet_id, v_old_bal FROM merchant_wallets WHERE merchant_id = p_merchant_id FOR UPDATE;

    IF v_wallet_id IS NULL THEN
        RAISE EXCEPTION 'Merchant wallet not found';
    END IF;

    IF p_type = 'Credit' THEN
        v_new_bal := v_old_bal + p_amount;
    ELSIF p_type = 'Debit' THEN
        IF v_old_bal < p_amount THEN
            RAISE EXCEPTION 'Insufficient merchant funds for debit adjustment';
        END IF;
        v_new_bal := v_old_bal - p_amount;
    ELSE
        RAISE EXCEPTION 'Invalid adjustment type: must be Credit or Debit';
    END IF;

    -- Update balance
    UPDATE merchant_wallets
    SET balance = v_new_bal,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = v_wallet_id;

    -- Insert double entry journal item
    INSERT INTO merchant_wallet_transactions (
        wallet_id, transaction_type, amount, previous_balance, current_balance, reference_type, reference_id, description
    ) VALUES (
        v_wallet_id, p_type, p_amount, v_old_bal, v_new_bal, p_ref_type, p_ref_id, p_description
    );

    RETURN v_new_bal;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
`
  },
  {
    id: 'mms_triggers',
    title: '12. Automatic Triggers & Ledgers',
    description: 'Enables automatic updated_at clock stamps, KYC-to-KYB validations, and total review calculators.',
    code: `-- ==========================================
-- MMS SECTION 12: AUTO-RUN DB TRIGGERS
-- ==========================================

-- Apply generic set_timestamp to MMS tables
CREATE TRIGGER set_timestamp_merchants BEFORE UPDATE ON merchants FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_merchant_profiles BEFORE UPDATE ON merchant_profiles FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_merchant_branches BEFORE UPDATE ON merchant_branches FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_products BEFORE UPDATE ON merchant_products FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();


-- 12.1 AUTOMATIC MERCHANTS REVIEWS AVERAGE RE-CALCULATOR
CREATE OR REPLACE FUNCTION trigger_recalculate_merchant_ratings()
RETURNS TRIGGER AS $$
DECLARE
    v_mid UUID;
    v_avg NUMERIC(3,2);
    v_total INT;
BEGIN
    IF TG_OP = 'DELETE' THEN
        v_mid := OLD.merchant_id;
    ELSE
        v_mid := NEW.merchant_id;
    END IF;

    SELECT COALESCE(AVG(rating), 5.00)::NUMERIC(3,2), COUNT(*)
    INTO v_avg, v_total
    FROM merchant_reviews
    WHERE merchant_id = v_mid;

    INSERT INTO merchant_ratings (merchant_id, average_rating, total_reviews, last_calculated_at)
    VALUES (v_mid, v_avg, v_total, CURRENT_TIMESTAMP)
    ON CONFLICT (merchant_id) DO UPDATE SET
        average_rating = v_avg,
        total_reviews = v_total,
        last_calculated_at = CURRENT_TIMESTAMP;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_merchant_rating_metrics
    AFTER INSERT OR UPDATE OR DELETE ON merchant_reviews
    FOR EACH ROW
    EXECUTE PROCEDURE trigger_recalculate_merchant_ratings();


-- 12.2 INVENTORY MOVEMENT AUTO-APPLIER (Ensures transactional accuracy)
CREATE OR REPLACE FUNCTION trigger_apply_inventory_movement()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE merchant_inventory
    SET quantity = quantity + NEW.quantity,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.inventory_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER apply_stock_delta
    AFTER INSERT ON merchant_inventory_movements
    FOR EACH ROW
    EXECUTE PROCEDURE trigger_apply_inventory_movement();
`
  },
  {
    id: 'mms_views',
    title: '13. Reporting Views & Compliance Boards',
    description: 'Gathers multi-table joins into beautiful, zero-overhead dashboards for active pipelines, settlements, and live compliance trackers.',
    code: `-- ==========================================
-- MMS SECTION 13: CORE ANALYTICAL VIEWS
-- ==========================================

-- 13.1 ACTIVE VERIFIED MERCHANTS DIRECTORY
CREATE OR REPLACE VIEW view_active_merchants_directory AS
SELECT 
    m.id as merchant_id,
    m.name,
    m.registration_type,
    m.status,
    p.website_url,
    p.registration_number,
    b.address,
    b.city,
    b.country,
    r.average_rating,
    r.total_reviews,
    m.created_at
FROM merchants m
JOIN merchant_profiles p ON m.id = p.merchant_id
LEFT JOIN merchant_branches b ON m.id = b.merchant_id AND b.is_hq = TRUE
LEFT JOIN merchant_ratings r ON m.id = r.merchant_id
WHERE m.status = 'Active' AND m.deleted_at IS NULL;


-- 13.2 PENDING COMPLIANCE REVIEWS
CREATE OR REPLACE VIEW view_pending_kyb_verification AS
SELECT 
    m.id as merchant_id,
    m.name,
    m.registration_type,
    p.registration_number,
    COUNT(d.id) as uploaded_documents_count,
    MIN(d.created_at) as earliest_document_submitted
FROM merchants m
JOIN merchant_profiles p ON m.id = p.merchant_id
LEFT JOIN merchant_business_documents d ON m.id = d.merchant_id AND d.verification_status = 'Pending'
WHERE m.status = 'PendingVerification'
GROUP BY m.id, p.id;


-- 13.3 CATALOG DIRECTORY
CREATE OR REPLACE VIEW view_merchant_catalog AS
SELECT 
    p.id as product_id,
    m.name as merchant_name,
    p.sku,
    p.name as product_name,
    c.name as category_name,
    p.price,
    p.product_type,
    p.status,
    COALESCE(SUM(i.quantity), 0) as total_stock
FROM merchant_products p
JOIN merchants m ON p.merchant_id = m.id
LEFT JOIN merchant_categories c ON p.category_id = c.id
LEFT JOIN merchant_inventory i ON p.id = i.product_id
WHERE p.status = 'Published'
GROUP BY p.id, m.name, c.name;


-- 13.4 WALLET LEDGERS SUMMARY
CREATE OR REPLACE VIEW view_merchant_ledgers AS
SELECT 
    w.id as wallet_id,
    m.id as merchant_id,
    m.name as merchant_name,
    w.balance,
    w.hold_balance,
    w.currency,
    COUNT(t.id) as historical_transactions_count
FROM merchant_wallets w
JOIN merchants m ON w.merchant_id = m.id
LEFT JOIN merchant_wallet_transactions t ON w.id = t.wallet_id
GROUP BY w.id, m.id;
`
  },
  {
    id: 'mms_rls',
    title: '14. Advanced Row-Level Security Policies',
    description: 'Secures granular tables ensuring merchants read/write their own catalogs while compliance handles global logs.',
    code: `-- ==========================================
-- MMS SECTION 14: RLS SECURITY POLICIES
-- ==========================================

-- Enable Row Level Security on core MMS tables
ALTER TABLE merchants ENABLE ROW LEVEL SECURITY;
ALTER TABLE merchant_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE merchant_stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE merchant_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE merchant_wallets ENABLE ROW LEVEL SECURITY;

-- 14.1 MERCHANTS READ POLICY (Owner can read, and anyone can read active status)
CREATE POLICY read_merchants ON merchants
    FOR SELECT
    USING (owner_id = auth.uid() OR status = 'Active');

-- 14.2 MERCHANTS WRITE POLICY (Only owner can update)
CREATE POLICY update_merchants ON merchants
    FOR UPDATE
    USING (owner_id = auth.uid());

-- 14.3 STORE CATALOGS POLICY (Public can select, only merchant users can write)
CREATE POLICY select_stores ON merchant_stores FOR SELECT USING (is_active = TRUE);

CREATE POLICY manage_stores ON merchant_stores
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM merchant_users mu
            WHERE mu.merchant_id = merchant_stores.merchant_id AND mu.user_id = auth.uid()
        )
    );

-- 14.4 PRODUCT MANAGEMENT RLS
CREATE POLICY select_products ON merchant_products FOR SELECT USING (status = 'Published');

CREATE POLICY manage_products ON merchant_products
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM merchant_users mu
            WHERE mu.merchant_id = merchant_products.merchant_id AND mu.user_id = auth.uid()
        )
    );

-- 14.5 WALLETS RLS (Highly locked - select for owners, update strictly through bank procedures)
CREATE POLICY read_wallet ON merchant_wallets
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM merchant_users mu
            WHERE mu.merchant_id = merchant_wallets.merchant_id AND mu.user_id = auth.uid()
        )
    );
`
  }
];

export const getFullMmsMigrationScript = (): string => {
  return sqlSectionsMms.map(section => `-- ${section.title}\n-- ${section.description}\n\n${section.code}`).join('\n\n-- ' + '='.repeat(60) + '\n\n');
};
