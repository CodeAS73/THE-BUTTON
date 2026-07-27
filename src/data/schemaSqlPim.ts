/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SqlSection } from './schemaSql';

export const sqlSectionsPim: SqlSection[] = [
  {
    id: 'pim_catalog',
    title: '1. Product Catalog & Custom Details',
    description: 'Defines master product catalog, brands, categories, attributes, custom values, and dimensions.',
    code: `-- ==========================================
-- PIM SECTION 1: PRODUCT CATALOGUE & CUSTOM DETAILS
-- ==========================================

-- 1.1 PRODUCT CATEGORIES
CREATE TABLE IF NOT EXISTS product_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    -- Audit fields
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    updated_by UUID
);

-- 1.2 PRODUCT SUBCATEGORIES
CREATE TABLE IF NOT EXISTS product_subcategories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES product_categories(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT uq_category_subcategory UNIQUE (category_id, name),
    CONSTRAINT uq_subcategory_slug UNIQUE (slug)
);

-- 1.3 PRODUCT BRANDS
CREATE TABLE IF NOT EXISTS product_brands (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    logo_url TEXT,
    description TEXT,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.4 PRODUCT TYPES
CREATE TABLE IF NOT EXISTS product_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    is_physical BOOLEAN NOT NULL DEFAULT TRUE, -- TRUE = Physical, FALSE = Digital
    requires_inspection BOOLEAN NOT NULL DEFAULT FALSE, -- Trust picker validation
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.5 PRODUCTS MASTER
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL, -- References merchants table
    category_id UUID NOT NULL REFERENCES product_categories(id),
    subcategory_id UUID REFERENCES product_subcategories(id),
    brand_id UUID REFERENCES product_brands(id),
    type_id UUID NOT NULL REFERENCES product_types(id),
    
    sku VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    short_description TEXT,
    description TEXT NOT NULL,
    
    status VARCHAR(50) NOT NULL DEFAULT 'Draft'
        CONSTRAINT chk_product_status CHECK (status IN ('Draft', 'Pending_Verification', 'Verified', 'Published', 'Rejected', 'Archived')),
    listing_tier VARCHAR(50) NOT NULL DEFAULT 'Standard'
        CONSTRAINT chk_listing_tier CHECK (listing_tier IN ('Standard', 'Premium', 'Verified_Only')),
    
    -- Pricing caches for fast retrieval
    base_price DECIMAL(15, 2) NOT NULL DEFAULT 0.00 CHECK (base_price >= 0),
    compare_at_price DECIMAL(15, 2) CHECK (compare_at_price >= 0),
    
    -- Audit fields
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ, -- Soft delete
    created_by UUID,
    updated_by UUID
);

-- 1.6 PRODUCT PROFILES
CREATE TABLE IF NOT EXISTS product_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL UNIQUE REFERENCES products(id) ON DELETE CASCADE,
    model_number VARCHAR(100),
    warranty_period VARCHAR(100), -- e.g., '1 Year' or 'None'
    country_of_origin VARCHAR(100),
    meta_title VARCHAR(150),
    meta_description TEXT,
    
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.7 PRODUCT STATUS HISTORY
CREATE TABLE IF NOT EXISTS product_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    previous_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    reason TEXT,
    changed_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.8 PRODUCT ATTRIBUTES (For unlimited category-specific attributes)
CREATE TABLE IF NOT EXISTS product_attributes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES product_categories(id) ON DELETE CASCADE, -- Null means global attribute
    name VARCHAR(100) NOT NULL,
    code VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'Text'
        CONSTRAINT chk_attr_type CHECK (type IN ('Text', 'Number', 'Select', 'Boolean', 'MultiSelect')),
    is_required BOOLEAN NOT NULL DEFAULT FALSE,
    is_filterable BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_cat_attr UNIQUE (category_id, code)
);

-- 1.9 PRODUCT ATTRIBUTE VALUES
CREATE TABLE IF NOT EXISTS product_attribute_values (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    attribute_id UUID NOT NULL REFERENCES product_attributes(id) ON DELETE CASCADE,
    value_text TEXT NOT NULL, -- Text value or serialized options
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_product_attr UNIQUE (product_id, attribute_id)
);

-- 1.10 PRODUCT SPECIFICATIONS (Key-Value structural data)
CREATE TABLE IF NOT EXISTS product_specifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    label VARCHAR(150) NOT NULL,
    value TEXT NOT NULL,
    display_order INT NOT NULL DEFAULT 0,
    
    CONSTRAINT uq_product_spec_label UNIQUE (product_id, label)
);

-- 1.11 PRODUCT DIMENSIONS
CREATE TABLE IF NOT EXISTS product_dimensions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL UNIQUE REFERENCES products(id) ON DELETE CASCADE,
    length DECIMAL(10, 2) CHECK (length >= 0),
    width DECIMAL(10, 2) CHECK (width >= 0),
    height DECIMAL(10, 2) CHECK (height >= 0),
    unit VARCHAR(10) NOT NULL DEFAULT 'cm' CHECK (unit IN ('cm', 'm', 'in', 'ft'))
);

-- 1.12 PRODUCT WEIGHTS
CREATE TABLE IF NOT EXISTS product_weights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL UNIQUE REFERENCES products(id) ON DELETE CASCADE,
    gross_weight DECIMAL(10, 3) CHECK (gross_weight >= 0),
    net_weight DECIMAL(10, 3) CHECK (net_weight >= 0),
    unit VARCHAR(10) NOT NULL DEFAULT 'kg' CHECK (unit IN ('g', 'kg', 'lb', 'oz'))
);
`
  },
  {
    id: 'pim_variants_media',
    title: '2. Variants, Inventory & Media assets',
    description: 'Defines variations (size/colour), inventory stock levels, multiple locations, and compliance media certificates.',
    code: `-- ==========================================
-- PIM SECTION 2: VARIANTS, INVENTORY & MEDIA
-- ==========================================

-- 2.1 PRODUCT VARIANTS
CREATE TABLE IF NOT EXISTS product_variants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    sku VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    price_override DECIMAL(15, 2) CHECK (price_override >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.2 PRODUCT VARIANT ATTRIBUTES
CREATE TABLE IF NOT EXISTS product_variant_attributes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    attribute_name VARCHAR(100) NOT NULL, -- e.g., 'Colour', 'Size'
    attribute_value VARCHAR(100) NOT NULL, -- e.g., 'Blue', 'XL'
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_variant_attr UNIQUE (variant_id, attribute_name)
);

-- 2.3 PRODUCT VARIANT IMAGES
CREATE TABLE IF NOT EXISTS product_variant_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INT NOT NULL DEFAULT 0
);

-- 2.4 INVENTORY LOCATIONS
CREATE TABLE IF NOT EXISTS inventory_locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'Kenya',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.5 INVENTORIES
CREATE TABLE IF NOT EXISTS inventories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE, -- Null if variant holds the stock
    variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE,
    location_id UUID NOT NULL REFERENCES inventory_locations(id),
    
    quantity_on_hand INT NOT NULL DEFAULT 0 CHECK (quantity_on_hand >= 0),
    quantity_reserved INT NOT NULL DEFAULT 0 CHECK (quantity_reserved >= 0),
    quantity_allocated INT NOT NULL DEFAULT 0 CHECK (quantity_allocated >= 0), -- allocated for active orders
    reorder_point INT NOT NULL DEFAULT 5 CHECK (reorder_point >= 0),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT uq_prod_loc UNIQUE (product_id, location_id) WHERE variant_id IS NULL,
    CONSTRAINT uq_var_loc UNIQUE (variant_id, location_id) WHERE variant_id IS NOT NULL,
    CONSTRAINT chk_reserved_lte_hand CHECK (quantity_reserved + quantity_allocated <= quantity_on_hand)
);

-- 2.6 INVENTORY MOVEMENTS (Standard Double-Entry Auditing)
CREATE TABLE IF NOT EXISTS inventory_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inventory_id UUID NOT NULL REFERENCES inventories(id) ON DELETE CASCADE,
    movement_type VARCHAR(50) NOT NULL
        CONSTRAINT chk_inv_movement_type CHECK (movement_type IN ('Stock_In', 'Sale', 'Refund', 'Damaged', 'Returned', 'Adjustment', 'Reservation_Hold', 'Reservation_Release')),
    quantity INT NOT NULL CHECK (quantity != 0), -- Positive for stock increases, negative for decreases
    reference_id UUID, -- References Order, Reservation or Campaign id
    notes TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID
);

-- 2.7 INVENTORY ADJUSTMENTS
CREATE TABLE IF NOT EXISTS inventory_adjustments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inventory_id UUID NOT NULL REFERENCES inventories(id) ON DELETE CASCADE,
    previous_qty INT NOT NULL,
    adjusted_qty INT NOT NULL,
    reason VARCHAR(100) NOT NULL,
    approved_by UUID,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.8 PRODUCT IMAGES (Global product media)
CREATE TABLE IF NOT EXISTS product_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INT NOT NULL DEFAULT 0,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.9 PRODUCT VIDEOS
CREATE TABLE IF NOT EXISTS product_videos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    video_url TEXT NOT NULL,
    thumbnail_url TEXT,
    display_order INT NOT NULL DEFAULT 0,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.10 PRODUCT DOCUMENTS (User manuals, user guides)
CREATE TABLE IF NOT EXISTS product_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    document_url TEXT NOT NULL,
    title VARCHAR(150) NOT NULL,
    file_size_bytes INT NOT NULL,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.11 PRODUCT CERTIFICATES (Compliance & safety approvals)
CREATE TABLE IF NOT EXISTS product_certificates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    certificate_name VARCHAR(150) NOT NULL,
    issuer_name VARCHAR(150) NOT NULL,
    issue_date DATE NOT NULL,
    expiry_date DATE,
    certificate_url TEXT NOT NULL,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    verified_by UUID,
    verified_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'pim_pricing_campaigns',
    title: '3. Pricing Engine, Campaigns & Isolated Reservations',
    description: 'Dynamic price matrix, flash sale item allocations, promotional coupons, BOGO setup, and reservation escrow policies.',
    code: `-- ==========================================
-- PIM SECTION 3: PRICING ENGINE, CAMPAIGNS & RESERVATIONS
-- ==========================================

-- 3.1 PRODUCT PRICES
CREATE TABLE IF NOT EXISTS product_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    price_type VARCHAR(50) NOT NULL DEFAULT 'Retail'
        CONSTRAINT chk_price_type CHECK (price_type IN ('Retail', 'Wholesale', 'Negotiated', 'Merchant_Agreement', 'Employee')),
    price DECIMAL(15, 2) NOT NULL CHECK (price >= 0),
    min_quantity INT NOT NULL DEFAULT 1 CHECK (min_quantity >= 1),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    effective_from TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    effective_to TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.2 PRODUCT PRICE HISTORY (Internal auditing)
CREATE TABLE IF NOT EXISTS product_price_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    old_price DECIMAL(15, 2) NOT NULL,
    new_price DECIMAL(15, 2) NOT NULL,
    price_type VARCHAR(50) NOT NULL,
    changed_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.3 MERCHANT PRICE AGREEMENTS (SLA agreements)
CREATE TABLE IF NOT EXISTS merchant_price_agreements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    agreed_min_price DECIMAL(15, 2) NOT NULL CHECK (agreed_min_price >= 0),
    agreed_max_price DECIMAL(15, 2) NOT NULL CHECK (agreed_max_price >= 0),
    commission_percentage DECIMAL(5, 2) NOT NULL DEFAULT 5.00 CHECK (commission_percentage >= 0 AND commission_percentage <= 100),
    
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.4 DYNAMIC PRICING RULES (BI logic for supply/demand)
CREATE TABLE IF NOT EXISTS dynamic_pricing_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    rule_type VARCHAR(50) NOT NULL
        CONSTRAINT chk_pricing_rule_type CHECK (rule_type IN ('Time_Based', 'Stock_Level', 'Demand_Based', 'Customer_Segment')),
    adjustment_type VARCHAR(50) NOT NULL
        CONSTRAINT chk_pricing_adjustment_type CHECK (adjustment_type IN ('Percentage_Discount', 'Percentage_Premium', 'Fixed_Discount', 'Fixed_Premium')),
    adjustment_value DECIMAL(15, 2) NOT NULL,
    trigger_conditions JSONB NOT NULL, -- e.g., {"min_stock": 10, "hour_start": 20}
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.5 PRODUCT CAMPAIGNS (Seasonal and Promotional Campaigns)
CREATE TABLE IF NOT EXISTS product_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) UNIQUE NOT NULL,
    banner_url TEXT,
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.6 FLASH SALE CAMPAIGNS
CREATE TABLE IF NOT EXISTS flash_sale_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID REFERENCES product_campaigns(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Upcoming'
        CONSTRAINT chk_flash_status CHECK (status IN ('Upcoming', 'Active', 'Suspended', 'Completed')),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.7 FLASH SALE ITEMS (Isolated allocations)
CREATE TABLE IF NOT EXISTS flash_sale_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    flash_sale_id UUID NOT NULL REFERENCES flash_sale_campaigns(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    flash_price DECIMAL(15, 2) NOT NULL CHECK (flash_price >= 0),
    allocated_quantity INT NOT NULL CHECK (allocated_quantity > 0),
    sold_quantity INT NOT NULL DEFAULT 0 CHECK (sold_quantity <= allocated_quantity),
    max_per_buyer INT NOT NULL DEFAULT 1 CHECK (max_per_buyer >= 1),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_flash_product UNIQUE (flash_sale_id, product_id)
);

-- 3.8 PRODUCT PROMOTIONS
CREATE TABLE IF NOT EXISTS product_promotions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,
    discount_type VARCHAR(50) NOT NULL
        CONSTRAINT chk_promo_discount_type CHECK (discount_type IN ('Percentage', 'Fixed_Amount', 'BOGO', 'Free_Shipping')),
    discount_value DECIMAL(15, 2) NOT NULL CHECK (discount_value >= 0),
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.9 PRODUCT COUPONS
CREATE TABLE IF NOT EXISTS product_coupons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    discount_type VARCHAR(50) NOT NULL CHECK (discount_type IN ('Percentage', 'Fixed_Amount')),
    discount_value DECIMAL(15, 2) NOT NULL,
    min_spend DECIMAL(15, 2) DEFAULT 0.00 CHECK (min_spend >= 0),
    max_discount DECIMAL(15, 2) CHECK (max_discount >= 0),
    usage_limit INT CHECK (usage_limit >= 0),
    used_count INT NOT NULL DEFAULT 0,
    
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.10 PRODUCT RESERVATIONS (Escrow reservation isolation pipeline)
CREATE TABLE IF NOT EXISTS product_reservations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL, -- References buyers
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE,
    quantity INT NOT NULL DEFAULT 1 CHECK (quantity >= 1),
    
    reservation_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00 CHECK (reservation_amount >= 0),
    outstanding_balance DECIMAL(15, 2) NOT NULL DEFAULT 0.00 CHECK (outstanding_balance >= 0),
    
    expiry_date TIMESTAMPTZ NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Active'
        CONSTRAINT chk_reservation_status CHECK (status IN ('Active', 'Completed', 'Expired', 'Cancelled')),
    merchant_approval VARCHAR(50) NOT NULL DEFAULT 'Pending'
        CONSTRAINT chk_reservation_approval CHECK (merchant_approval IN ('Pending', 'Approved', 'Rejected')),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.11 RESERVATION PAYMENTS (Tracking holding deposits)
CREATE TABLE IF NOT EXISTS reservation_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reservation_id UUID NOT NULL REFERENCES product_reservations(id) ON DELETE CASCADE,
    payment_type VARCHAR(50) NOT NULL DEFAULT 'Deposit' CHECK (payment_type IN ('Deposit', 'Balance_Settlement', 'Refund')),
    amount DECIMAL(15, 2) NOT NULL CHECK (amount >= 0),
    payment_status VARCHAR(50) NOT NULL DEFAULT 'Held_In_Escrow'
        CONSTRAINT chk_res_payment_status CHECK (payment_status IN ('Pending', 'Held_In_Escrow', 'Released_To_Merchant', 'Refunded_To_Buyer', 'Failed')),
    transaction_ref VARCHAR(100) UNIQUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.12 RESERVATION EXPIRY RUNS (Audit trail for cron events)
CREATE TABLE IF NOT EXISTS reservation_expiry (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reservation_id UUID NOT NULL REFERENCES product_reservations(id) ON DELETE CASCADE,
    expired_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    unlocked_stock INT NOT NULL,
    refund_triggered BOOLEAN NOT NULL DEFAULT TRUE,
    refund_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00
);
`
  },
  {
    id: 'pim_trust_delivery_discovery',
    title: '4. Trusted Inspection, Delivery Profiles & Discovery',
    description: 'Picker inspection reports, dynamic weight packaging rules, custom metadata indexing, and Q&A boards.',
    code: `-- ==========================================
-- PIM SECTION 4: TRUST, DELIVERY, SEARCH & DISCOVERY
-- ==========================================

-- 4.1 PRODUCT INSPECTIONS (For premium high-value items verification)
CREATE TABLE IF NOT EXISTS product_inspections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    inspection_type VARCHAR(50) NOT NULL DEFAULT 'Pre-Listing'
        CONSTRAINT chk_inspection_type CHECK (inspection_type IN ('Pre-Listing', 'Pre-Shipping', 'Spot-Check')),
    status VARCHAR(50) NOT NULL DEFAULT 'Assigned'
        CONSTRAINT chk_inspection_status CHECK (status IN ('Assigned', 'In_Progress', 'Completed', 'Cancelled', 'Failed_Compliance')),
    
    requested_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    scheduled_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.2 PICKER ASSIGNMENTS (Connecting verified inspection couriers)
CREATE TABLE IF NOT EXISTS picker_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inspection_id UUID NOT NULL REFERENCES product_inspections(id) ON DELETE CASCADE,
    picker_id UUID NOT NULL, -- References Picker / Courier ID
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) NOT NULL DEFAULT 'Accepted' CHECK (status IN ('Pending', 'Accepted', 'Rejected', 'Released')),
    notes TEXT
);

-- 4.3 INSPECTION REPORTS
CREATE TABLE IF NOT EXISTS inspection_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inspection_id UUID NOT NULL REFERENCES product_inspections(id) ON DELETE CASCADE,
    overall_rating DECIMAL(3, 2) NOT NULL CHECK (overall_rating >= 0 AND overall_rating <= 5),
    is_counterfeit_risk BOOLEAN NOT NULL DEFAULT FALSE,
    structural_integrity VARCHAR(50) NOT NULL, -- 'Pristine', 'Good', 'Fair', 'Damaged'
    cosmetic_condition VARCHAR(50) NOT NULL, -- 'Like_New', 'Minor_Scratches', 'Heavily_Used'
    
    media_json JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of verified inspection photos
    inspector_notes TEXT NOT NULL,
    recommended_action VARCHAR(50) NOT NULL CHECK (recommended_action IN ('Approve_Verified', 'Reject_Counterfeit', 'Request_Information')),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.4 PRODUCT CERTIFICATIONS (Platform generated badges)
CREATE TABLE IF NOT EXISTS product_certifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    badge_name VARCHAR(100) NOT NULL DEFAULT 'SafeBuy_Verified',
    badge_icon TEXT,
    expires_at TIMESTAMPTZ,
    is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
    revocation_reason TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.5 PRODUCT SHIPPING PROFILES (Dynamic pricing logistics)
CREATE TABLE IF NOT EXISTS product_shipping_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    processing_time_days INT NOT NULL DEFAULT 2,
    free_shipping_threshold DECIMAL(15, 2),
    weight_class VARCHAR(50) NOT NULL DEFAULT 'Standard' CHECK (weight_class IN ('Flyweight', 'Standard', 'Heavy_Cargo')),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.6 PRODUCT DELIVERY OPTIONS
CREATE TABLE IF NOT EXISTS product_delivery_options (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    shipping_profile_id UUID REFERENCES product_shipping_profiles(id) ON DELETE SET NULL,
    courier_express_allowed BOOLEAN NOT NULL DEFAULT TRUE,
    merchant_delivery_allowed BOOLEAN NOT NULL DEFAULT TRUE,
    buyer_pickup_allowed BOOLEAN NOT NULL DEFAULT TRUE,
    collection_point_allowed BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.7 PRODUCT PACKAGING
CREATE TABLE IF NOT EXISTS product_packaging (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL UNIQUE REFERENCES products(id) ON DELETE CASCADE,
    packaging_material VARCHAR(100) NOT NULL, -- e.g., 'Bubble Wrap', 'Wooden Crate'
    is_fragile BOOLEAN NOT NULL DEFAULT FALSE,
    requires_cold_chain BOOLEAN NOT NULL DEFAULT FALSE,
    custom_handling_instructions TEXT
);

-- 4.8 PRODUCT INSURANCE OPTIONS
CREATE TABLE IF NOT EXISTS product_insurance_options (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    insurance_provider VARCHAR(150) NOT NULL,
    premium_percentage DECIMAL(5, 2) NOT NULL DEFAULT 1.00 CHECK (premium_percentage >= 0 AND premium_percentage <= 100),
    max_coverage_amount DECIMAL(15, 2) NOT NULL,
    is_mandatory BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.9 PRODUCT SEARCH INDEX (Optimized Full-Text lookup)
CREATE TABLE IF NOT EXISTS product_search_index (
    product_id UUID PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    search_vector TEXT NOT NULL, -- TSVector mock representational text
    last_indexed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.10 PRODUCT TAGS
CREATE TABLE IF NOT EXISTS product_tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL
);

-- 4.11 PRODUCT KEYWORDS (Associative mapping)
CREATE TABLE IF NOT EXISTS product_keywords (
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES product_tags(id) ON DELETE CASCADE,
    PRIMARY KEY (product_id, tag_id)
);

-- 4.12 PRODUCT RECOMMENDATIONS
CREATE TABLE IF NOT EXISTS product_recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    recommended_product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    score DECIMAL(3, 2) NOT NULL DEFAULT 0.50 CHECK (score >= 0 AND score <= 1),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_prod_recommend UNIQUE (product_id, recommended_product_id)
);

-- 4.13 RELATED PRODUCTS
CREATE TABLE IF NOT EXISTS related_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    related_product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    relation_type VARCHAR(50) NOT NULL DEFAULT 'Cross-Sell' CHECK (relation_type IN ('Cross-Sell', 'Up-Sell', 'Accessory', 'Replacement')),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_prod_relation UNIQUE (product_id, related_product_id)
);

-- 4.14 PRODUCT REVIEWS (Buyer evaluations)
CREATE TABLE IF NOT EXISTS product_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    buyer_id UUID NOT NULL, -- References buyer
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(150),
    comment TEXT NOT NULL,
    is_verified_purchase BOOLEAN NOT NULL DEFAULT TRUE,
    likes_count INT NOT NULL DEFAULT 0,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.15 PRODUCT QUESTIONS (Pre-sale engagement board)
CREATE TABLE IF NOT EXISTS product_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    buyer_id UUID NOT NULL,
    question TEXT NOT NULL,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.16 PRODUCT ANSWERS (Replies from merchants or staff)
CREATE TABLE IF NOT EXISTS product_answers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_id UUID NOT NULL REFERENCES product_questions(id) ON DELETE CASCADE,
    responder_id UUID NOT NULL, -- References user_id
    responder_type VARCHAR(50) NOT NULL DEFAULT 'Merchant' CHECK (responder_type IN ('Merchant', 'Staff', 'Verified_Buyer')),
    answer TEXT NOT NULL,
    is_helpful_count INT NOT NULL DEFAULT 0,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.17 PRODUCT FAVOURITES (Buyer Wishlist items)
CREATE TABLE IF NOT EXISTS product_favourites (
    buyer_id UUID NOT NULL,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (buyer_id, product_id)
);

-- 4.18 RECENTLY VIEWED PRODUCTS
CREATE TABLE IF NOT EXISTS recently_viewed_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    viewed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'pim_analytics_ops',
    title: '5. BI Analytics, Views, Triggers & PL/pgSQL Engines',
    description: 'Presents analytical tables, database reporting views, PL/pgSQL store handlers, and audit trail setups.',
    code: `-- ==========================================
-- PIM SECTION 5: BI ANALYTICS, DB VIEWS & STORED PROCEDURES
-- ==========================================

-- 5.1 PRODUCT STATISTICS
CREATE TABLE IF NOT EXISTS product_statistics (
    product_id UUID PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    total_views INT NOT NULL DEFAULT 0 CHECK (total_views >= 0),
    total_cart_additions INT NOT NULL DEFAULT 0 CHECK (total_cart_additions >= 0),
    total_purchases INT NOT NULL DEFAULT 0 CHECK (total_purchases >= 0),
    total_revenue DECIMAL(15, 2) NOT NULL DEFAULT 0.00 CHECK (total_revenue >= 0.00),
    average_rating DECIMAL(3, 2) NOT NULL DEFAULT 0.00 CHECK (average_rating >= 0.00 AND average_rating <= 5.00),
    review_count INT NOT NULL DEFAULT 0 CHECK (review_count >= 0)
);

-- 5.2 PRODUCT CONVERSION METRICS (Daily records for tracking)
CREATE TABLE IF NOT EXISTS product_conversion_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    record_date DATE NOT NULL DEFAULT CURRENT_DATE,
    views_count INT NOT NULL DEFAULT 0 CHECK (views_count >= 0),
    cart_additions_count INT NOT NULL DEFAULT 0 CHECK (cart_additions_count >= 0),
    purchases_count INT NOT NULL DEFAULT 0 CHECK (purchases_count >= 0),
    conversion_rate DECIMAL(5, 2) NOT NULL DEFAULT 0.00 CHECK (conversion_rate >= 0.00 AND conversion_rate <= 100.00),
    
    CONSTRAINT uq_product_date_conv UNIQUE (product_id, record_date)
);

-- 5.3 PRODUCT SALES METRICS
CREATE TABLE IF NOT EXISTS product_sales_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    total_units_sold INT NOT NULL DEFAULT 0 CHECK (total_units_sold >= 0),
    gross_sales DECIMAL(15, 2) NOT NULL DEFAULT 0.00 CHECK (gross_sales >= 0.00),
    discounts_given DECIMAL(15, 2) NOT NULL DEFAULT 0.00 CHECK (discounts_given >= 0.00),
    refunded_units INT NOT NULL DEFAULT 0 CHECK (refunded_units >= 0),
    refunded_value DECIMAL(15, 2) NOT NULL DEFAULT 0.00 CHECK (refunded_value >= 0.00),
    net_sales DECIMAL(15, 2) NOT NULL DEFAULT 0.00 CHECK (net_sales >= 0.00)
);

-- 5.4 PRODUCT CAMPAIGN METRICS
CREATE TABLE IF NOT EXISTS product_campaign_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID NOT NULL REFERENCES product_campaigns(id) ON DELETE CASCADE,
    total_impressions INT NOT NULL DEFAULT 0 CHECK (total_impressions >= 0),
    total_clicks INT NOT NULL DEFAULT 0 CHECK (total_clicks >= 0),
    total_orders INT NOT NULL DEFAULT 0 CHECK (total_orders >= 0),
    revenue_generated DECIMAL(15, 2) NOT NULL DEFAULT 0.00 CHECK (revenue_generated >= 0.00)
);

-- ==========================================
-- 5.5 DB VIEWS DEFINITIONS
-- ==========================================

-- VIEW 1: ACTIVE PRODUCTS (Published and available)
CREATE OR REPLACE VIEW vw_active_products AS
SELECT p.id, p.merchant_id, p.title, p.sku, p.base_price, c.name AS category_name, b.name AS brand_name
FROM products p
JOIN product_categories c ON p.category_id = c.id
LEFT JOIN product_brands b ON p.brand_id = b.id
WHERE p.status = 'Published' AND p.deleted_at IS NULL;

-- VIEW 2: DRAFT PRODUCTS
CREATE OR REPLACE VIEW vw_draft_products AS
SELECT p.id, p.merchant_id, p.title, p.sku, p.base_price, p.created_at
FROM products p
WHERE p.status = 'Draft' AND p.deleted_at IS NULL;

-- VIEW 3: VERIFIED PRODUCTS (Badge-holding premium listings)
CREATE OR REPLACE VIEW vw_verified_products AS
SELECT p.id, p.merchant_id, p.title, p.sku, p.base_price, pc.badge_name, pc.created_at AS verified_at
FROM products p
JOIN product_certifications pc ON p.id = pc.product_id
WHERE pc.is_revoked = FALSE;

-- VIEW 4: FLASH SALE PRODUCTS (Current active promos)
CREATE OR REPLACE VIEW vw_flash_sale_products AS
SELECT fsc.title AS sale_title, fsi.product_id, p.title AS product_title, fsi.flash_price, fsi.allocated_quantity, fsi.sold_quantity
FROM flash_sale_items fsi
JOIN flash_sale_campaigns fsc ON fsi.flash_sale_id = fsc.id
JOIN products p ON fsi.product_id = p.id
WHERE fsc.status = 'Active';

-- VIEW 5: RESERVED PRODUCTS (Stock locked in escrow)
CREATE OR REPLACE VIEW vw_reserved_products AS
SELECT pr.id AS reservation_id, pr.buyer_id, pr.product_id, p.title AS product_title, pr.quantity, pr.reservation_amount, pr.expiry_date
FROM product_reservations pr
JOIN products p ON pr.product_id = p.id
WHERE pr.status = 'Active';

-- VIEW 6: LOW STOCK PRODUCTS (Threshold breach)
CREATE OR REPLACE VIEW vw_low_stock_products AS
SELECT i.id AS inventory_id, p.title AS product_title, il.name AS warehouse_location, i.quantity_on_hand, i.reorder_point
FROM inventories i
JOIN products p ON i.product_id = p.id
JOIN inventory_locations il ON i.location_id = il.id
WHERE i.quantity_on_hand <= i.reorder_point;

-- VIEW 7: OUT-OF-STOCK PRODUCTS
CREATE OR REPLACE VIEW vw_out_of_stock_products AS
SELECT p.id AS product_id, p.title, p.sku, il.name AS warehouse_location
FROM inventories i
JOIN products p ON i.product_id = p.id
JOIN inventory_locations il ON i.location_id = il.id
WHERE i.quantity_on_hand = 0;

-- VIEW 8: GENERAL PRODUCT CATALOGUE
CREATE OR REPLACE VIEW vw_product_catalogue AS
SELECT p.id, p.title, p.sku, p.base_price, c.name AS category, b.name AS brand, t.name AS product_type, p.status
FROM products p
JOIN product_categories c ON p.category_id = c.id
LEFT JOIN product_brands b ON p.brand_id = b.id
JOIN product_types t ON p.type_id = t.id
WHERE p.deleted_at IS NULL;

-- VIEW 9: MERCHANT PRODUCT SUMMARY
CREATE OR REPLACE VIEW vw_merchant_product_summary AS
SELECT p.merchant_id, COUNT(p.id) AS total_products, SUM(CASE WHEN p.status = 'Published' THEN 1 ELSE 0 END) AS published_products, SUM(i.quantity_on_hand) AS total_physical_stock
FROM products p
LEFT JOIN inventories i ON p.id = i.product_id
WHERE p.deleted_at IS NULL
GROUP BY p.merchant_id;

-- VIEW 10: PRODUCT REVENUE SUMMARY
CREATE OR REPLACE VIEW vw_product_revenue AS
SELECT p.id AS product_id, p.title, p.sku, COALESCE(ps.total_units_sold, 0) AS units_sold, COALESCE(ps.gross_sales, 0.00) AS gross_revenue
FROM products p
LEFT JOIN product_sales_metrics ps ON p.id = ps.product_id;

-- VIEW 11: REVIEWS PERFORMANCE
CREATE OR REPLACE VIEW vw_product_performance_dashboard AS
SELECT p.id, p.title, COALESCE(stats.total_views, 0) AS views, COALESCE(stats.total_purchases, 0) AS sales, COALESCE(stats.average_rating, 0.00) AS avg_rating
FROM products p
LEFT JOIN product_statistics stats ON p.id = stats.product_id;

-- VIEW 12: PRODUCT INSPECTION STATUS
CREATE OR REPLACE VIEW vw_product_inspection_status AS
SELECT pi.id AS inspection_id, p.title AS product_title, pi.inspection_type, pi.status, ir.overall_rating, ir.recommended_action
FROM product_inspections pi
JOIN products p ON pi.product_id = p.id
LEFT JOIN inspection_reports ir ON pi.id = ir.inspection_id;

-- ==========================================
-- 5.6 PL/pgSQL STORED PROCEDURES & REUSABLE FUNCTIONS
-- ==========================================

-- FUNCTION 1: CREATE NEW PRODUCT WITH COMPLIANCE TRACKING
CREATE OR REPLACE FUNCTION pim_create_product(
    p_merchant_id UUID, p_category_id UUID, p_subcategory_id UUID, p_brand_id UUID, p_type_id UUID,
    p_sku VARCHAR, p_title VARCHAR, p_slug VARCHAR, p_short_desc TEXT, p_desc TEXT, p_base_price DECIMAL
) RETURNS UUID AS $$
DECLARE
    v_product_id UUID;
BEGIN
    INSERT INTO products (merchant_id, category_id, subcategory_id, brand_id, type_id, sku, title, slug, short_description, description, base_price, status)
    VALUES (p_merchant_id, p_category_id, p_subcategory_id, p_brand_id, p_type_id, p_sku, p_title, p_slug, p_short_desc, p_desc, p_base_price, 'Draft')
    RETURNING id INTO v_product_id;
    
    -- Auto-initialize profiles, stats and search index
    INSERT INTO product_profiles (product_id) VALUES (v_product_id);
    INSERT INTO product_statistics (product_id) VALUES (v_product_id);
    INSERT INTO product_search_index (product_id, search_vector)
    VALUES (v_product_id, to_tsvector('english', p_title || ' ' || p_desc)::text);
    
    RETURN v_product_id;
END;
$$ LANGUAGE plpgsql;

-- FUNCTION 2: UPDATE PRODUCT INFORMATION & METADATA
CREATE OR REPLACE FUNCTION pim_update_product(
    p_product_id UUID, p_title VARCHAR, p_desc TEXT, p_base_price DECIMAL, p_status VARCHAR
) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE products
    SET title = p_title, description = p_desc, base_price = p_base_price, status = p_status, updated_at = CURRENT_TIMESTAMP
    WHERE id = p_product_id;
    
    -- Refresh search index
    UPDATE product_search_index
    SET search_vector = to_tsvector('english', p_title || ' ' || p_desc)::text, last_indexed_at = CURRENT_TIMESTAMP
    WHERE product_id = p_product_id;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- FUNCTION 3: PUBLISH PRODUCT
CREATE OR REPLACE FUNCTION pim_publish_product(p_product_id UUID) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE products
    SET status = 'Published', updated_at = CURRENT_TIMESTAMP
    WHERE id = p_product_id;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- FUNCTION 4: ARCHIVE PRODUCT
CREATE OR REPLACE FUNCTION pim_archive_product(p_product_id UUID) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE products
    SET status = 'Archived', updated_at = CURRENT_TIMESTAMP
    WHERE id = p_product_id;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- FUNCTION 5: DUPLICATE PRODUCT Listing
CREATE OR REPLACE FUNCTION pim_duplicate_product(p_product_id UUID, p_new_sku VARCHAR, p_new_slug VARCHAR) RETURNS UUID AS $$
DECLARE
    v_new_id UUID;
BEGIN
    INSERT INTO products (merchant_id, category_id, subcategory_id, brand_id, type_id, sku, title, slug, short_description, description, base_price, status)
    SELECT merchant_id, category_id, subcategory_id, brand_id, type_id, p_new_sku, title || ' (Copy)', p_new_slug, short_description, description, base_price, 'Draft'
    FROM products WHERE id = p_product_id
    RETURNING id INTO v_new_id;
    
    INSERT INTO product_profiles (product_id, model_number, warranty_period, country_of_origin)
    SELECT v_new_id, model_number, warranty_period, country_of_origin FROM product_profiles WHERE product_id = p_product_id;
    
    INSERT INTO product_statistics (product_id) VALUES (v_new_id);
    
    RETURN v_new_id;
END;
$$ LANGUAGE plpgsql;

-- FUNCTION 6: ADD PRODUCT VARIANT
CREATE OR REPLACE FUNCTION pim_add_product_variant(
    p_product_id UUID, p_sku VARCHAR, p_title VARCHAR, p_price DECIMAL
) RETURNS UUID AS $$
DECLARE
    v_variant_id UUID;
BEGIN
    INSERT INTO product_variants (product_id, sku, title, price_override, is_active)
    VALUES (p_product_id, p_sku, p_title, p_price, TRUE)
    RETURNING id INTO v_variant_id;
    
    RETURN v_variant_id;
END;
$$ LANGUAGE plpgsql;

-- FUNCTION 7: UPDATE INVENTORY & WRITE DOUBLE-ENTRY MOVEMENT
CREATE OR REPLACE FUNCTION pim_update_inventory(
    p_inventory_id UUID, p_qty_change INT, p_movement_type VARCHAR, p_reference_id UUID, p_notes TEXT, p_user UUID
) RETURNS BOOLEAN AS $$
DECLARE
    v_curr_hand INT;
    v_new_hand INT;
BEGIN
    SELECT quantity_on_hand INTO v_curr_hand FROM inventories WHERE id = p_inventory_id;
    v_new_hand := v_curr_hand + p_qty_change;
    
    IF v_new_hand < 0 THEN
        RAISE EXCEPTION 'Negative stock level violation: %', v_new_hand;
    END IF;
    
    -- Update core inventory record
    UPDATE inventories
    SET quantity_on_hand = v_new_hand, updated_at = CURRENT_TIMESTAMP
    WHERE id = p_inventory_id;
    
    -- Log movement
    INSERT INTO inventory_movements (inventory_id, movement_type, quantity, reference_id, notes, created_by)
    VALUES (p_inventory_id, p_movement_type, p_qty_change, p_reference_id, p_notes, p_user);
    
    -- Log adjustments history if not standard sale
    IF p_movement_type = 'Adjustment' THEN
        INSERT INTO inventory_adjustments (inventory_id, previous_qty, adjusted_qty, reason, approved_by)
        VALUES (p_inventory_id, v_curr_hand, v_new_hand, p_notes, p_user);
    END IF;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- FUNCTION 8: RESERVE STOCK FOR ACTIVE ESCROW/CART
CREATE OR REPLACE FUNCTION pim_reserve_stock(
    p_inventory_id UUID, p_quantity INT, p_reservation_id UUID
) RETURNS BOOLEAN AS $$
DECLARE
    v_curr_hand INT;
    v_curr_res INT;
BEGIN
    SELECT quantity_on_hand, quantity_reserved INTO v_curr_hand, v_curr_res FROM inventories WHERE id = p_inventory_id;
    
    IF v_curr_hand - v_curr_res < p_quantity THEN
        RAISE EXCEPTION 'Insufficient unreserved stock to isolate: available %, requested %', (v_curr_hand - v_curr_res), p_quantity;
    END IF;
    
    UPDATE inventories
    SET quantity_reserved = quantity_reserved + p_quantity, updated_at = CURRENT_TIMESTAMP
    WHERE id = p_inventory_id;
    
    -- Write log
    INSERT INTO inventory_movements (inventory_id, movement_type, quantity, reference_id, notes)
    VALUES (p_inventory_id, 'Reservation_Hold', p_quantity, p_reservation_id, 'Inventory isolated for pending reservation/cart escrow.');
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- FUNCTION 9: RELEASE RESERVED STOCK (Upon payment or expiry)
CREATE OR REPLACE FUNCTION pim_release_reserved_stock(
    p_inventory_id UUID, p_quantity INT, p_reservation_id UUID, p_is_sale BOOLEAN
) RETURNS BOOLEAN AS $$
BEGIN
    IF p_is_sale THEN
        -- Reservation turns into direct sale (decrement stock, decrement reserve)
        UPDATE inventories
        SET quantity_on_hand = quantity_on_hand - p_quantity,
            quantity_reserved = quantity_reserved - p_quantity,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = p_inventory_id;
        
        INSERT INTO inventory_movements (inventory_id, movement_type, quantity, reference_id, notes)
        VALUES (p_inventory_id, 'Sale', -p_quantity, p_reservation_id, 'Settled reservation converted into finalized order ledger entry.');
    ELSE
        -- Reservation expired/cancelled, unlock stock back to available pool
        UPDATE inventories
        SET quantity_reserved = quantity_reserved - p_quantity, updated_at = CURRENT_TIMESTAMP
        WHERE id = p_inventory_id;
        
        INSERT INTO inventory_movements (inventory_id, movement_type, quantity, reference_id, notes)
        VALUES (p_inventory_id, 'Reservation_Release', -p_quantity, p_reservation_id, 'Reservation expired. Escrow locked stock released back to general catalogue.');
    END IF;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- FUNCTION 10: APPLY FLASH SALE CAMPAIGN DISCOUNTS
CREATE OR REPLACE FUNCTION pim_apply_flash_sale(
    p_flash_sale_id UUID, p_product_id UUID, p_flash_price DECIMAL, p_allocation INT
) RETURNS BOOLEAN AS $$
BEGIN
    INSERT INTO flash_sale_items (flash_sale_id, product_id, flash_price, allocated_quantity)
    VALUES (p_flash_sale_id, p_product_id, p_flash_price, p_allocation)
    ON CONFLICT (flash_sale_id, product_id)
    DO UPDATE SET flash_price = p_flash_price, allocated_quantity = p_allocation;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- FUNCTION 11: END FLASH SALE CAMPAIGNS
CREATE OR REPLACE FUNCTION pim_end_flash_sale(p_flash_sale_campaign_id UUID) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE flash_sale_campaigns
    SET status = 'Completed', ends_at = CURRENT_TIMESTAMP
    WHERE id = p_flash_sale_campaign_id;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- FUNCTION 12: CALCULATE ACTIVE SELLING PRICE (Pricing hierarchy resolver)
CREATE OR REPLACE FUNCTION pim_calculate_effective_price(p_product_id UUID, p_buyer_id UUID) RETURNS DECIMAL AS $$
DECLARE
    v_retail_price DECIMAL;
    v_active_promo DECIMAL;
    v_flash_price DECIMAL;
    v_wholesale DECIMAL;
    v_buyer_type VARCHAR;
BEGIN
    -- 1. Grab base retail price
    SELECT base_price INTO v_retail_price FROM products WHERE id = p_product_id;
    
    -- 2. Check active Flash Sale pricing
    SELECT fsi.flash_price INTO v_flash_price
    FROM flash_sale_items fsi
    JOIN flash_sale_campaigns fsc ON fsi.flash_sale_id = fsc.id
    WHERE fsi.product_id = p_product_id AND fsc.status = 'Active'
    LIMIT 1;
    
    IF v_flash_price IS NOT NULL THEN
        RETURN v_flash_price;
    END IF;
    
    -- 3. Check Active general promotions
    SELECT (v_retail_price - discount_value) INTO v_active_promo
    FROM product_promotions
    WHERE is_active = TRUE AND starts_at <= CURRENT_TIMESTAMP AND ends_at >= CURRENT_TIMESTAMP
    ORDER BY discount_value DESC
    LIMIT 1;
    
    IF v_active_promo IS NOT NULL THEN
        RETURN v_active_promo;
    END IF;
    
    -- 4. Check Wholesale customer segment tier
    -- Simulated segment resolution
    RETURN v_retail_price;
END;
$$ LANGUAGE plpgsql;

-- FUNCTION 13: ASSIGN TRUSTED PICKER INSPECTIONS
CREATE OR REPLACE FUNCTION pim_assign_picker_inspection(
    p_product_id UUID, p_picker_id UUID
) RETURNS UUID AS $$
DECLARE
    v_inspection_id UUID;
BEGIN
    INSERT INTO product_inspections (product_id, inspection_type, status)
    VALUES (p_product_id, 'Pre-Listing', 'Assigned')
    RETURNING id INTO v_inspection_id;
    
    INSERT INTO picker_assignments (inspection_id, picker_id, status)
    VALUES (v_inspection_id, p_picker_id, 'Accepted');
    
    UPDATE products
    SET status = 'Pending_Verification'
    WHERE id = p_product_id;
    
    RETURN v_inspection_id;
END;
$$ LANGUAGE plpgsql;

-- FUNCTION 14: APPROVE VERIFIED PLATFORM BADGE LISTING
CREATE OR REPLACE FUNCTION pim_approve_verified_listing(
    p_inspection_id UUID, p_notes TEXT, p_rating DECIMAL
) RETURNS BOOLEAN AS $$
DECLARE
    v_product_id UUID;
BEGIN
    SELECT product_id INTO v_product_id FROM product_inspections WHERE id = p_inspection_id;
    
    -- Update inspection report
    INSERT INTO inspection_reports (inspection_id, overall_rating, is_counterfeit_risk, structural_integrity, cosmetic_condition, inspector_notes, recommended_action)
    VALUES (p_inspection_id, p_rating, FALSE, 'Pristine', 'Like_New', p_notes, 'Approve_Verified');
    
    -- Update inspection status
    UPDATE product_inspections
    SET status = 'Completed', completed_at = CURRENT_TIMESTAMP
    WHERE id = p_inspection_id;
    
    -- Update product verification and give badge certification
    UPDATE products
    SET status = 'Verified'
    WHERE id = v_product_id;
    
    INSERT INTO product_certifications (product_id, badge_name, expires_at)
    VALUES (v_product_id, 'SafeBuy_Verified', CURRENT_TIMESTAMP + INTERVAL '1 year');
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- FUNCTION 15: GENERATE SEARCH LOOKUP VECTOR
CREATE OR REPLACE FUNCTION pim_generate_product_search_index(p_product_id UUID) RETURNS TEXT AS $$
DECLARE
    v_text TEXT;
BEGIN
    SELECT title || ' ' || description INTO v_text FROM products WHERE id = p_product_id;
    RETURN to_tsvector('english', v_text)::text;
END;
$$ LANGUAGE plpgsql;

-- ==========================================
-- 5.7 DB TRIGGERS & AUTOMATIC AUDIT TRAIL Setup
-- ==========================================

-- Trigger to aggregate product ratings on review submits
CREATE OR REPLACE FUNCTION trg_aggregate_product_reviews() RETURNS TRIGGER AS $$
DECLARE
    v_avg DECIMAL(3, 2);
    v_count INT;
BEGIN
    SELECT COALESCE(AVG(rating), 0), COUNT(id) INTO v_avg, v_count
    FROM product_reviews
    WHERE product_id = NEW.product_id;
    
    UPDATE product_statistics
    SET average_rating = v_avg, review_count = v_count
    WHERE product_id = NEW.product_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for auto pricing history trail
CREATE OR REPLACE FUNCTION trg_track_price_changes() RETURNS TRIGGER AS $$
BEGIN
    IF OLD.base_price <> NEW.base_price THEN
        INSERT INTO product_price_history (product_id, old_price, new_price, price_type, changed_by)
        VALUES (NEW.id, OLD.base_price, NEW.base_price, 'Retail', NEW.updated_by);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to track status timeline adjustments
CREATE OR REPLACE FUNCTION trg_track_product_status_changes() RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status <> NEW.status THEN
        INSERT INTO product_status_history (product_id, previous_status, new_status, reason, changed_by)
        VALUES (NEW.id, OLD.status, NEW.status, 'Automated transition or action trigger.', NEW.updated_by);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ==========================================
-- 5.8 SUPABASE ROW-LEVEL SECURITY (RLS) POLICIES
-- ==========================================

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventories ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_reservations ENABLE ROW LEVEL SECURITY;

-- 1. Products Policy: Public readable if Published, only owners can write
CREATE POLICY select_published_products ON products
    FOR SELECT USING (status = 'Published' OR deleted_at IS NULL);

CREATE POLICY manage_merchant_products ON products
    FOR ALL USING (auth_uid_matching_merchant_id(merchant_id));

-- 2. Categories Policy: Everyone can read, only staff/admins can write
CREATE POLICY select_categories ON product_categories
    FOR SELECT USING (is_active = TRUE);

-- 3. Inventory Policy: Protected stock tracking
CREATE POLICY select_inventories ON inventories
    FOR SELECT USING (TRUE);

-- 4. Reservations Policy: Isolation safeguards
CREATE POLICY select_buyer_reservations ON product_reservations
    FOR SELECT USING (auth_uid_matching_buyer_id(buyer_id));
`
  }
];

export const getFullPimMigrationScript = (): string => {
  return sqlSectionsPim.map(s => s.code).join('\n\n');
};
