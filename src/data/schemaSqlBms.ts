/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SqlSection } from './schemaSql';

export const sqlSectionsBms: SqlSection[] = [
  {
    id: 'bms_identity',
    title: '1. Buyer Identity Tables',
    description: 'Defines buyers, profiles, contacts, delivery addresses, status histories, and preferences.',
    code: `-- ==========================================
-- BMS SECTION 1: BUYER IDENTITY
-- ==========================================

-- 1.1 BUYERS MASTER TABLE
CREATE TABLE IF NOT EXISTS buyers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE SET NULL, -- Null for guest buyers
    buyer_type VARCHAR(50) NOT NULL DEFAULT 'Registered'
        CONSTRAINT chk_buyer_type CHECK (buyer_type IN ('Guest', 'Registered', 'Corporate', 'Institutional')),
    status VARCHAR(50) NOT NULL DEFAULT 'Active'
        CONSTRAINT chk_buyer_status CHECK (status IN ('Active', 'Suspended', 'Closed')),
    
    -- Audit fields
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ, -- Soft delete support
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

COMMENT ON TABLE buyers IS 'Primary master table for all buyers (Guest, Registered, Corporate, Institutional) on the Safe Buy Platform.';

-- 1.2 BUYER PROFILES TABLE
CREATE TABLE IF NOT EXISTS buyer_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL UNIQUE REFERENCES buyers(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    company_name VARCHAR(255), -- for corporate buyers
    tax_id VARCHAR(100), -- for corporate/institutional buyers
    avatar_url TEXT,
    birth_date DATE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.3 BUYER CONTACTS TABLE
CREATE TABLE IF NOT EXISTS buyer_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    contact_type VARCHAR(50) NOT NULL
        CONSTRAINT chk_buyer_contact_type CHECK (contact_type IN ('Primary', 'Billing', 'Shipping', 'Corporate')),
    full_name VARCHAR(200) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.4 BUYER ADDRESSES (Multiple delivery addresses support)
CREATE TABLE IF NOT EXISTS buyer_addresses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    address_type VARCHAR(50) NOT NULL DEFAULT 'Shipping'
        CONSTRAINT chk_buyer_address_type CHECK (address_type IN ('Shipping', 'Billing')),
    recipient_name VARCHAR(200) NOT NULL,
    address_line1 TEXT NOT NULL,
    address_line2 TEXT,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    country VARCHAR(100) NOT NULL DEFAULT 'Kenya',
    zip_code VARCHAR(20),
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.5 BUYER STATUS HISTORY (Audit logs for lifecycle changes)
CREATE TABLE IF NOT EXISTS buyer_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    previous_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    reason TEXT NOT NULL,
    changed_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.6 BUYER PREFERENCES
CREATE TABLE IF NOT EXISTS buyer_preferences (
    buyer_id UUID PRIMARY KEY REFERENCES buyers(id) ON DELETE CASCADE,
    preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
    preferred_currency VARCHAR(10) NOT NULL DEFAULT 'KES',
    notification_email BOOLEAN NOT NULL DEFAULT TRUE,
    notification_sms BOOLEAN NOT NULL DEFAULT TRUE,
    notification_push BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'bms_recipients',
    title: '2. Recipient Management',
    description: 'Manages saved recipient contacts and addresses for third-party shipping scenarios.',
    code: `-- ==========================================
-- BMS SECTION 2: RECIPIENT MANAGEMENT
-- ==========================================

-- 2.1 BUYER RECIPIENTS (Purchaser is different from recipient support)
CREATE TABLE IF NOT EXISTS buyer_recipients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    recipient_name VARCHAR(200) NOT NULL,
    phone_number VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    relationship_to_buyer VARCHAR(100),
    delivery_instructions TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.2 RECIPIENT ADDRESSES
CREATE TABLE IF NOT EXISTS recipient_addresses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_id UUID NOT NULL REFERENCES buyer_recipients(id) ON DELETE CASCADE,
    address_line1 TEXT NOT NULL,
    address_line2 TEXT,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    country VARCHAR(100) NOT NULL DEFAULT 'Kenya',
    zip_code VARCHAR(20),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'bms_wallet',
    title: '3. Buyer Wallet & Ledgers',
    description: 'Models buyer wallets, ledger transactions, refunds, credits, and loyalty vouchers.',
    code: `-- ==========================================
-- BMS SECTION 3: BUYER WALLET & LEDGERS
-- ==========================================

-- 3.1 BUYER WALLETS
CREATE TABLE IF NOT EXISTS buyer_wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL UNIQUE REFERENCES buyers(id) ON DELETE CASCADE,
    balance DECIMAL(15,2) NOT NULL DEFAULT 0.00 CONSTRAINT chk_buyer_wallet_bal CHECK (balance >= 0),
    hold_balance DECIMAL(15,2) NOT NULL DEFAULT 0.00 CONSTRAINT chk_buyer_wallet_hold CHECK (hold_balance >= 0),
    currency VARCHAR(10) NOT NULL DEFAULT 'KES',
    last_reconciliation_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.2 BUYER WALLET TRANSACTIONS
CREATE TABLE IF NOT EXISTS buyer_wallet_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_id UUID NOT NULL REFERENCES buyer_wallets(id) ON DELETE RESTRICT,
    transaction_type VARCHAR(10) NOT NULL
        CONSTRAINT chk_b_trans_type CHECK (transaction_type IN ('Credit', 'Debit')),
    amount DECIMAL(15,2) NOT NULL CONSTRAINT chk_b_trans_amount CHECK (amount > 0),
    previous_balance DECIMAL(15,2) NOT NULL,
    current_balance DECIMAL(15,2) NOT NULL,
    reference_type VARCHAR(50) NOT NULL
        CONSTRAINT chk_b_trans_ref CHECK (reference_type IN ('Refund', 'Promo', 'Deposit', 'Purchase', 'Escrow_Reversal')),
    reference_id UUID NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.3 BUYER REFUNDS
CREATE TABLE IF NOT EXISTS buyer_refunds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,
    order_id UUID NOT NULL, -- references buyer_orders
    wallet_transaction_id UUID REFERENCES buyer_wallet_transactions(id),
    amount DECIMAL(15,2) NOT NULL CONSTRAINT chk_b_refund_amount CHECK (amount > 0),
    refund_status VARCHAR(50) NOT NULL DEFAULT 'Pending'
        CONSTRAINT chk_b_refund_status CHECK (refund_status IN ('Pending', 'Approved', 'Rejected', 'Processed')),
    reason TEXT NOT NULL,
    processed_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.4 BUYER CREDITS (Promotional and compensation credits)
CREATE TABLE IF NOT EXISTS buyer_credits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    credit_type VARCHAR(50) NOT NULL DEFAULT 'Promo'
        CONSTRAINT chk_buyer_credit_type CHECK (credit_type IN ('Promo', 'Loyalty', 'Compensation')),
    amount DECIMAL(15,2) NOT NULL CONSTRAINT chk_b_credit_amount CHECK (amount > 0),
    expiry_date TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.5 BUYER VOUCHERS (Promo codes & Loyalty checkouts)
CREATE TABLE IF NOT EXISTS buyer_vouchers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID REFERENCES buyers(id) ON DELETE SET NULL, -- Null if global voucher
    code VARCHAR(100) UNIQUE NOT NULL,
    discount_type VARCHAR(50) NOT NULL DEFAULT 'Percentage'
        CONSTRAINT chk_b_voucher_discount CHECK (discount_type IN ('Percentage', 'Fixed')),
    discount_value DECIMAL(15,2) NOT NULL CONSTRAINT chk_b_voucher_value CHECK (discount_value > 0),
    expiry_date TIMESTAMPTZ NOT NULL,
    is_used BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'bms_experience',
    title: '4. Shopping Experience',
    description: 'Implements shopping carts, cart items, saved items, viewed histories, and comparisons.',
    code: `-- ==========================================
-- BMS SECTION 4: SHOPPING EXPERIENCE
-- ==========================================

-- 4.1 SHOPPING CARTS
CREATE TABLE IF NOT EXISTS shopping_carts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL UNIQUE REFERENCES buyers(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.2 SHOPPING CART ITEMS
CREATE TABLE IF NOT EXISTS shopping_cart_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cart_id UUID NOT NULL REFERENCES shopping_carts(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES merchant_products(id) ON DELETE CASCADE,
    quantity INT NOT NULL DEFAULT 1 CONSTRAINT chk_b_cart_qty CHECK (quantity >= 1),
    added_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    override_price DECIMAL(15,2), -- Captures promotional override or flash sale pricing
    UNIQUE(cart_id, product_id)
);

-- 4.3 SAVED ITEMS (Save for Later / Wishlist shortcuts)
CREATE TABLE IF NOT EXISTS saved_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES merchant_products(id) ON DELETE CASCADE,
    quantity INT NOT NULL DEFAULT 1 CONSTRAINT chk_b_saved_qty CHECK (quantity >= 1),
    saved_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(buyer_id, product_id)
);

-- 4.4 BUYER RECENTLY VIEWED (Tracks views for recommendation algorithms)
CREATE TABLE IF NOT EXISTS buyer_recently_viewed (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES merchant_products(id) ON DELETE CASCADE,
    viewed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.5 PRODUCT COMPARISONS (Temporary dashboards to compare specifications)
CREATE TABLE IF NOT EXISTS product_comparisons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    product_ids UUID[] NOT NULL CONSTRAINT chk_b_comp_limit CHECK (array_length(product_ids, 1) <= 5),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'bms_orders',
    title: '5. Order Tracking & Lifecycle',
    description: 'Supports orders, items, status history transitions, returns, and cancellation approvals.',
    code: `-- ==========================================
-- BMS SECTION 5: ORDER TRACKING & LIFECYCLE
-- ==========================================

-- 5.1 BUYER ORDERS
CREATE TABLE IF NOT EXISTS buyer_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE RESTRICT,
    order_status VARCHAR(50) NOT NULL DEFAULT 'Pending'
        CONSTRAINT chk_b_order_status CHECK (order_status IN ('Pending', 'Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Returned')),
    total_amount DECIMAL(15,2) NOT NULL CONSTRAINT chk_b_order_total CHECK (total_amount >= 0),
    escrow_status VARCHAR(50) NOT NULL DEFAULT 'Held'
        CONSTRAINT chk_b_escrow CHECK (escrow_status IN ('Held', 'Released', 'Refunded')),
    payment_status VARCHAR(50) NOT NULL DEFAULT 'Unpaid'
        CONSTRAINT chk_b_payment CHECK (payment_status IN ('Unpaid', 'Paid', 'Refunded')),
    
    -- Audit fields
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- 5.2 BUYER ORDER ITEMS
CREATE TABLE IF NOT EXISTS buyer_order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES buyer_orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES merchant_products(id) ON DELETE RESTRICT,
    quantity INT NOT NULL CONSTRAINT chk_b_order_item_qty CHECK (quantity >= 1),
    unit_price DECIMAL(15,2) NOT NULL,
    subtotal DECIMAL(15,2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.3 BUYER ORDER STATUS HISTORY
CREATE TABLE IF NOT EXISTS buyer_order_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES buyer_orders(id) ON DELETE CASCADE,
    previous_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    reason TEXT NOT NULL,
    changed_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.4 BUYER RETURNS
CREATE TABLE IF NOT EXISTS buyer_returns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES buyer_orders(id) ON DELETE RESTRICT,
    return_status VARCHAR(50) NOT NULL DEFAULT 'Requested'
        CONSTRAINT chk_b_return_status CHECK (return_status IN ('Requested', 'Approved', 'Rejected', 'Received', 'Processed')),
    reason TEXT NOT NULL,
    refund_amount_allocated DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.5 BUYER CANCELLATIONS
CREATE TABLE IF NOT EXISTS buyer_cancellations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL UNIQUE REFERENCES buyer_orders(id) ON DELETE RESTRICT,
    cancellation_reason TEXT NOT NULL,
    cancelled_by UUID REFERENCES users(id),
    refund_issued BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'bms_reservations',
    title: '6. Reservation Engine',
    description: 'Implements fractional deposits to hold inventory, balance payouts, and automatic expirations.',
    code: `-- ==========================================
-- BMS SECTION 6: RESERVATION ENGINE
-- ==========================================

-- 6.1 BUYER RESERVATIONS
CREATE TABLE IF NOT EXISTS buyer_reservations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,
    product_id UUID NOT NULL REFERENCES merchant_products(id) ON DELETE RESTRICT,
    reservation_amount DECIMAL(15,2) NOT NULL CONSTRAINT chk_b_res_deposit CHECK (reservation_amount > 0),
    outstanding_balance DECIMAL(15,2) NOT NULL CONSTRAINT chk_b_res_balance CHECK (outstanding_balance >= 0),
    expiry_date TIMESTAMPTZ NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Active'
        CONSTRAINT chk_b_res_status CHECK (status IN ('Active', 'Completed', 'Expired', 'Cancelled')),
    merchant_approval VARCHAR(50) NOT NULL DEFAULT 'Pending'
        CONSTRAINT chk_b_res_approval CHECK (merchant_approval IN ('Pending', 'Approved', 'Rejected')),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.2 RESERVATION PAYMENTS
CREATE TABLE IF NOT EXISTS reservation_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reservation_id UUID NOT NULL REFERENCES buyer_reservations(id) ON DELETE CASCADE,
    amount DECIMAL(15,2) NOT NULL CONSTRAINT chk_b_res_pay_amount CHECK (amount > 0),
    payment_method VARCHAR(100) NOT NULL,
    transaction_reference VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.3 RESERVATION EXTENSIONS
CREATE TABLE IF NOT EXISTS reservation_extensions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reservation_id UUID NOT NULL REFERENCES buyer_reservations(id) ON DELETE CASCADE,
    extended_days INT NOT NULL CONSTRAINT chk_b_res_ext_days CHECK (extended_days >= 1),
    previous_expiry TIMESTAMPTZ NOT NULL,
    new_expiry TIMESTAMPTZ NOT NULL,
    fee_paid DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'bms_disputes',
    title: '7. Dispute Handling & Mediation',
    description: 'Integrates secure escalation panels, arbitrator comments, attachments, and decisions.',
    code: `-- ==========================================
-- BMS SECTION 7: DISPUTES & ARBITRATION
-- ==========================================

-- 7.1 BUYER DISPUTES
CREATE TABLE IF NOT EXISTS buyer_disputes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,
    order_id UUID NOT NULL REFERENCES buyer_orders(id) ON DELETE RESTRICT,
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE RESTRICT,
    reason TEXT NOT NULL,
    dispute_status VARCHAR(50) NOT NULL DEFAULT 'Open'
        CONSTRAINT chk_b_disp_status CHECK (dispute_status IN ('Open', 'UnderInvestigation', 'Resolved_Refunded', 'Resolved_MerchantPaid', 'Closed')),
    escrow_hold_active BOOLEAN NOT NULL DEFAULT TRUE,
    resolution_notes TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7.2 DISPUTE MESSAGES
CREATE TABLE IF NOT EXISTS buyer_dispute_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dispute_id UUID NOT NULL REFERENCES buyer_disputes(id) ON DELETE CASCADE,
    sender_type VARCHAR(50) NOT NULL
        CONSTRAINT chk_b_disp_sender CHECK (sender_type IN ('Buyer', 'Merchant', 'Staff', 'System')),
    sender_id UUID NOT NULL, -- references users.id
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7.3 DISPUTE DOCUMENTS
CREATE TABLE IF NOT EXISTS buyer_dispute_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dispute_id UUID NOT NULL REFERENCES buyer_disputes(id) ON DELETE CASCADE,
    document_name VARCHAR(255) NOT NULL,
    document_url TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7.4 DISPUTE OUTCOMES
CREATE TABLE IF NOT EXISTS buyer_dispute_outcomes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dispute_id UUID NOT NULL UNIQUE REFERENCES buyer_disputes(id) ON DELETE CASCADE,
    decision VARCHAR(50) NOT NULL
        CONSTRAINT chk_b_disp_decision CHECK (decision IN ('Refund_Full', 'Refund_Partial', 'Payout_Merchant', 'Dismissed')),
    reason TEXT NOT NULL,
    amount_refunded DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    closed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'bms_reviews_trust',
    title: '8. Reviews, Ratings & Trust',
    description: 'Implements product feedback, merchant ratings, escrow audits, trust scoring, and warnings.',
    code: `-- ==========================================
-- BMS SECTION 8: REVIEWS, RATINGS & TRUST
-- ==========================================

-- 8.1 BUYER REVIEWS (Product ratings)
CREATE TABLE IF NOT EXISTS buyer_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,
    product_id UUID NOT NULL REFERENCES merchant_products(id) ON DELETE CASCADE,
    rating INT NOT NULL CONSTRAINT chk_b_rev_rating CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    is_verified_purchase BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8.2 BUYER RATINGS (Merchant feedback)
CREATE TABLE IF NOT EXISTS buyer_ratings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    rating INT NOT NULL CONSTRAINT chk_b_rate_rating CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8.3 BUYER TRUST SCORES (Calculated trust score between 1 and 100)
CREATE TABLE IF NOT EXISTS buyer_trust_scores (
    buyer_id UUID PRIMARY KEY REFERENCES buyers(id) ON DELETE CASCADE,
    trust_score INT NOT NULL DEFAULT 100 CONSTRAINT chk_b_trust CHECK (trust_score >= 1 AND trust_score <= 100),
    total_purchases INT NOT NULL DEFAULT 0,
    cancelled_orders INT NOT NULL DEFAULT 0,
    failed_payments INT NOT NULL DEFAULT 0,
    disputes_filed INT NOT NULL DEFAULT 0,
    abuse_flags INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8.4 BUYER WARNING HISTORY
CREATE TABLE IF NOT EXISTS buyer_warning_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    warning_level VARCHAR(50) NOT NULL
        CONSTRAINT chk_b_warn_level CHECK (warning_level IN ('Low', 'Medium', 'High', 'Suspension')),
    reason TEXT NOT NULL,
    issued_by UUID REFERENCES users(id),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'bms_marketing',
    title: '9. Marketing & Engagement',
    description: 'Models customizable wishlists, promo campaign listings, coupon applications, and flash sale telemetry.',
    code: `-- ==========================================
-- BMS SECTION 9: MARKETING & ENGAGEMENT
-- ==========================================

-- 9.1 BUYER WISHLISTS
CREATE TABLE IF NOT EXISTS buyer_wishlists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL DEFAULT 'My Wishlist',
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9.2 BUYER CAMPAIGNS (Promotional cohort participations)
CREATE TABLE IF NOT EXISTS buyer_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    campaign_id VARCHAR(100) NOT NULL, -- promotional identification
    participation_status VARCHAR(50) NOT NULL DEFAULT 'Enrolled'
        CONSTRAINT chk_b_camp_status CHECK (participation_status IN ('Enrolled', 'Completed')),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9.3 BUYER COUPON USAGE
CREATE TABLE IF NOT EXISTS buyer_coupon_usage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE RESTRICT,
    coupon_code VARCHAR(100) NOT NULL,
    discount_applied DECIMAL(15,2) NOT NULL,
    order_id UUID NOT NULL, -- references buyer_orders
    used_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9.4 BUYER FLASH SALE ACTIVITY (Tracks rate-limiting, double checkout prevention)
CREATE TABLE IF NOT EXISTS buyer_flash_sale_activity (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    campaign_id UUID NOT NULL, -- references flash_sale_campaigns
    item_id UUID NOT NULL, -- references flash_sale_items
    purchase_status VARCHAR(50) NOT NULL DEFAULT 'Attempted'
        CONSTRAINT chk_b_flash_status CHECK (purchase_status IN ('Success', 'Attempted', 'Failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9.5 BUYER NOTIFICATIONS
CREATE TABLE IF NOT EXISTS buyer_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    notification_type VARCHAR(50) NOT NULL DEFAULT 'System'
        CONSTRAINT chk_b_notif_type CHECK (notification_type IN ('System', 'Order', 'Billing', 'Promo')),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'bms_analytics',
    title: '10. Business Intelligence & CLV',
    description: 'Implements purchase frequencies, categorical spent graphs, conversion pipelines, and churn models.',
    code: `-- ==========================================
-- BMS SECTION 10: BUSINESS INTELLIGENCE
-- ==========================================

-- 10.1 BUYER PURCHASE STATISTICS
CREATE TABLE IF NOT EXISTS buyer_purchase_statistics (
    buyer_id UUID PRIMARY KEY REFERENCES buyers(id) ON DELETE CASCADE,
    total_spend DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    total_orders INT NOT NULL DEFAULT 0,
    average_order_value DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    last_purchase_date TIMESTAMPTZ
);

-- 10.2 BUYER SPENDING PATTERNS (Categorized allocations)
CREATE TABLE IF NOT EXISTS buyer_spending_patterns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    category_name VARCHAR(100) NOT NULL,
    spend_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    percentage_of_total DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10.3 BUYER CONVERSION METRICS
CREATE TABLE IF NOT EXISTS buyer_conversion_metrics (
    buyer_id UUID PRIMARY KEY REFERENCES buyers(id) ON DELETE CASCADE,
    cart_additions INT NOT NULL DEFAULT 0,
    checkouts_initiated INT NOT NULL DEFAULT 0,
    checkouts_completed INT NOT NULL DEFAULT 0,
    conversion_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10.4 BUYER LIFETIME VALUE (Predictive intelligence scoring)
CREATE TABLE IF NOT EXISTS buyer_lifetime_value (
    buyer_id UUID PRIMARY KEY REFERENCES buyers(id) ON DELETE CASCADE,
    clv_score DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    retention_score DECIMAL(5,2) NOT NULL DEFAULT 0.00, -- probability of returning
    churn_probability DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'bms_stored_procedures',
    title: '11. BMS Stored Procedures & Functions',
    description: 'Provides reusable high-performance PostgreSQL queries for lifecycle actions.',
    code: `-- ============================================================================
-- BMS SECTION 11: REUSABLE STORED PROCEDURES & PL/pgSQL FUNCTIONS
-- ============================================================================

-- 11.1 REGISTER BUYER
CREATE OR REPLACE FUNCTION register_buyer(
    p_user_id UUID,
    p_buyer_type VARCHAR(50),
    p_first_name VARCHAR(100),
    p_last_name VARCHAR(100)
) RETURNS UUID AS $$
DECLARE
    v_buyer_id UUID;
BEGIN
    INSERT INTO buyers (user_id, buyer_type, status)
    VALUES (p_user_id, p_buyer_type, 'Active')
    RETURNING id INTO v_buyer_id;

    INSERT INTO buyer_profiles (buyer_id, first_name, last_name)
    VALUES (v_buyer_id, p_first_name, p_last_name);

    -- Auto create a wallet
    INSERT INTO buyer_wallets (buyer_id, balance, hold_balance)
    VALUES (v_buyer_id, 0.00, 0.00);

    -- Auto create a shopping cart
    INSERT INTO shopping_carts (buyer_id)
    VALUES (v_buyer_id);

    -- Auto initialize trust score
    INSERT INTO buyer_trust_scores (buyer_id, trust_score)
    VALUES (v_buyer_id, 100);

    RETURN v_buyer_id;
END;
$$ LANGUAGE plpgsql;

-- 11.2 CONVERT GUEST TO REGISTERED BUYER
CREATE OR REPLACE FUNCTION convert_guest_to_registered_buyer(
    p_buyer_id UUID,
    p_user_id UUID
) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE buyers
    SET user_id = p_user_id,
        buyer_type = 'Registered',
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_buyer_id AND buyer_type = 'Guest';
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- 11.3 CREATE SHOPPING CART
CREATE OR REPLACE FUNCTION create_shopping_cart(
    p_buyer_id UUID
) RETURNS UUID AS $$
DECLARE
    v_cart_id UUID;
BEGIN
    INSERT INTO shopping_carts (buyer_id)
    VALUES (p_buyer_id)
    ON CONFLICT (buyer_id) DO UPDATE 
    SET updated_at = CURRENT_TIMESTAMP
    RETURNING id INTO v_cart_id;
    
    RETURN v_cart_id;
END;
$$ LANGUAGE plpgsql;

-- 11.4 ADD ITEM TO CART (With Flash Sale pricing optimization)
CREATE OR REPLACE FUNCTION add_item_to_cart(
    p_cart_id UUID,
    p_product_id UUID,
    p_quantity INT,
    p_override_price DECIMAL(15,2) DEFAULT NULL
) RETURNS BOOLEAN AS $$
BEGIN
    INSERT INTO shopping_cart_items (cart_id, product_id, quantity, override_price)
    VALUES (p_cart_id, p_product_id, p_quantity, p_override_price)
    ON CONFLICT (cart_id, product_id) DO UPDATE
    SET quantity = shopping_cart_items.quantity + p_quantity,
        override_price = COALESCE(p_override_price, shopping_cart_items.override_price),
        added_at = CURRENT_TIMESTAMP;
        
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- 11.5 REMOVE ITEM FROM CART
CREATE OR REPLACE FUNCTION remove_item_from_cart(
    p_cart_id UUID,
    p_product_id UUID
) RETURNS BOOLEAN AS $$
BEGIN
    DELETE FROM shopping_cart_items
    WHERE cart_id = p_cart_id AND product_id = p_product_id;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- 11.6 MERGE GUEST CART WITH REGISTERED CART
CREATE OR REPLACE FUNCTION merge_guest_cart_with_registered_cart(
    p_guest_buyer_id UUID,
    p_registered_buyer_id UUID
) RETURNS BOOLEAN AS $$
DECLARE
    v_guest_cart_id UUID;
    v_reg_cart_id UUID;
    r_item RECORD;
BEGIN
    SELECT id INTO v_guest_cart_id FROM shopping_carts WHERE buyer_id = p_guest_buyer_id;
    SELECT id INTO v_reg_cart_id FROM shopping_carts WHERE buyer_id = p_registered_buyer_id;
    
    IF v_guest_cart_id IS NOT NULL AND v_reg_cart_id IS NOT NULL THEN
        FOR r_item IN SELECT product_id, quantity, override_price FROM shopping_cart_items WHERE cart_id = v_guest_cart_id LOOP
            PERFORM add_item_to_cart(v_reg_cart_id, r_item.product_id, r_item.quantity, r_item.override_price);
        END LOOP;
        
        -- Delete guest cart items after merge
        DELETE FROM shopping_cart_items WHERE cart_id = v_guest_cart_id;
        RETURN TRUE;
    END IF;
    
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql;

-- 11.7 SAVE RECIPIENT
CREATE OR REPLACE FUNCTION save_recipient(
    p_buyer_id UUID,
    p_recipient_name VARCHAR(200),
    p_phone VARCHAR(50),
    p_email VARCHAR(255),
    p_relation VARCHAR(100),
    p_instructions TEXT
) RETURNS UUID AS $$
DECLARE
    v_recipient_id UUID;
BEGIN
    INSERT INTO buyer_recipients (buyer_id, recipient_name, phone_number, email, relationship_to_buyer, delivery_instructions)
    VALUES (p_buyer_id, p_recipient_name, p_phone, p_email, p_relation, p_instructions)
    RETURNING id INTO v_recipient_id;
    
    RETURN v_recipient_id;
END;
$$ LANGUAGE plpgsql;

-- 11.8 CREATE RESERVATION
CREATE OR REPLACE FUNCTION create_reservation(
    p_buyer_id UUID,
    p_product_id UUID,
    p_deposit DECIMAL(15,2),
    p_balance DECIMAL(15,2),
    p_expiry TIMESTAMPTZ
) RETURNS UUID AS $$
DECLARE
    v_res_id UUID;
BEGIN
    INSERT INTO buyer_reservations (buyer_id, product_id, reservation_amount, outstanding_balance, expiry_date, status, merchant_approval)
    VALUES (p_buyer_id, p_product_id, p_deposit, p_balance, p_expiry, 'Active', 'Pending')
    RETURNING id INTO v_res_id;
    
    RETURN v_res_id;
END;
$$ LANGUAGE plpgsql;

-- 11.9 EXTEND RESERVATION
CREATE OR REPLACE FUNCTION extend_reservation(
    p_reservation_id UUID,
    p_days INT,
    p_fee DECIMAL(15,2)
) RETURNS TIMESTAMPTZ AS $$
DECLARE
    v_prev_expiry TIMESTAMPTZ;
    v_new_expiry TIMESTAMPTZ;
BEGIN
    SELECT expiry_date INTO v_prev_expiry FROM buyer_reservations WHERE id = p_reservation_id;
    v_new_expiry := v_prev_expiry + (p_days || ' days')::INTERVAL;
    
    UPDATE buyer_reservations
    SET expiry_date = v_new_expiry,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_reservation_id;
    
    INSERT INTO reservation_extensions (reservation_id, extended_days, previous_expiry, new_expiry, fee_paid)
    VALUES (p_reservation_id, p_days, v_prev_expiry, v_new_expiry, p_fee);
    
    RETURN v_new_expiry;
END;
$$ LANGUAGE plpgsql;

-- 11.10 CANCEL RESERVATION
CREATE OR REPLACE FUNCTION cancel_reservation(
    p_reservation_id UUID,
    p_reason VARCHAR(255)
) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE buyer_reservations
    SET status = 'Cancelled',
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_reservation_id;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- 11.11 SUBMIT DISPUTE
CREATE OR REPLACE FUNCTION submit_dispute(
    p_buyer_id UUID,
    p_order_id UUID,
    p_merchant_id UUID,
    p_reason TEXT
) RETURNS UUID AS $$
DECLARE
    v_disp_id UUID;
BEGIN
    INSERT INTO buyer_disputes (buyer_id, order_id, merchant_id, reason, dispute_status, escrow_hold_active)
    VALUES (p_buyer_id, p_order_id, p_merchant_id, p_reason, 'Open', TRUE)
    RETURNING id INTO v_disp_id;
    
    RETURN v_disp_id;
END;
$$ LANGUAGE plpgsql;

-- 11.12 REQUEST REFUND
CREATE OR REPLACE FUNCTION request_refund(
    p_buyer_id UUID,
    p_order_id UUID,
    p_amount DECIMAL(15,2),
    p_reason TEXT
) RETURNS UUID AS $$
DECLARE
    v_refund_id UUID;
BEGIN
    INSERT INTO buyer_refunds (buyer_id, order_id, amount, refund_status, reason)
    VALUES (p_buyer_id, p_order_id, p_amount, 'Pending', p_reason)
    RETURNING id INTO v_refund_id;
    
    RETURN v_refund_id;
END;
$$ LANGUAGE plpgsql;

-- 11.13 CREDIT BUYER WALLET
CREATE OR REPLACE FUNCTION credit_buyer_wallet(
    p_wallet_id UUID,
    p_amount DECIMAL(15,2),
    p_ref_type VARCHAR(50),
    p_ref_id UUID,
    p_desc TEXT
) RETURNS DECIMAL(15,2) AS $$
DECLARE
    v_prev DECIMAL(15,2);
    v_curr DECIMAL(15,2);
BEGIN
    SELECT balance INTO v_prev FROM buyer_wallets WHERE id = p_wallet_id FOR UPDATE;
    v_curr := v_prev + p_amount;
    
    UPDATE buyer_wallets
    SET balance = v_curr,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_wallet_id;
    
    INSERT INTO buyer_wallet_transactions (wallet_id, transaction_type, amount, previous_balance, current_balance, reference_type, reference_id, description)
    VALUES (p_wallet_id, 'Credit', p_amount, v_prev, v_curr, p_ref_type, p_ref_id, p_desc);
    
    RETURN v_curr;
END;
$$ LANGUAGE plpgsql;

-- 11.14 DEBIT BUYER WALLET
CREATE OR REPLACE FUNCTION debit_buyer_wallet(
    p_wallet_id UUID,
    p_amount DECIMAL(15,2),
    p_ref_type VARCHAR(50),
    p_ref_id UUID,
    p_desc TEXT
) RETURNS DECIMAL(15,2) AS $$
DECLARE
    v_prev DECIMAL(15,2);
    v_curr DECIMAL(15,2);
BEGIN
    SELECT balance INTO v_prev FROM buyer_wallets WHERE id = p_wallet_id FOR UPDATE;
    IF v_prev < p_amount THEN
        RAISE EXCEPTION 'Insufficient wallet balance for debit.';
    END IF;
    
    v_curr := v_prev - p_amount;
    
    UPDATE buyer_wallets
    SET balance = v_curr,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_wallet_id;
    
    INSERT INTO buyer_wallet_transactions (wallet_id, transaction_type, amount, previous_balance, current_balance, reference_type, reference_id, description)
    VALUES (p_wallet_id, 'Debit', p_amount, v_prev, v_curr, p_ref_type, p_ref_id, p_desc);
    
    RETURN v_curr;
END;
$$ LANGUAGE plpgsql;

-- 11.15 GENERATE BUYER TRUST SCORE
CREATE OR REPLACE FUNCTION generate_buyer_trust_score(
    p_buyer_id UUID
) RETURNS INT AS $$
DECLARE
    v_score INT := 100;
    r_stats RECORD;
BEGIN
    SELECT * INTO r_stats FROM buyer_trust_scores WHERE buyer_id = p_buyer_id;
    IF FOUND THEN
        v_score := v_score - (r_stats.cancelled_orders * 5);
        v_score := v_score - (r_stats.failed_payments * 15);
        v_score := v_score - (r_stats.abuse_flags * 35);
        v_score := v_score + (r_stats.total_purchases * 2);
        
        -- Clamp between 1 and 100
        IF v_score > 100 THEN v_score := 100; END IF;
        IF v_score < 1 THEN v_score := 1; END IF;
        
        UPDATE buyer_trust_scores
        SET trust_score = v_score,
            updated_at = CURRENT_TIMESTAMP
        WHERE buyer_id = p_buyer_id;
    END IF;
    
    RETURN v_score;
END;
$$ LANGUAGE plpgsql;

-- 11.16 RECORD PRODUCT REVIEW
CREATE OR REPLACE FUNCTION record_product_review(
    p_buyer_id UUID,
    p_product_id UUID,
    p_rating INT,
    p_comment TEXT,
    p_verified BOOLEAN
) RETURNS UUID AS $$
DECLARE
    v_review_id UUID;
BEGIN
    INSERT INTO buyer_reviews (buyer_id, product_id, rating, comment, is_verified_purchase)
    VALUES (p_buyer_id, p_product_id, p_rating, p_comment, p_verified)
    RETURNING id INTO v_review_id;
    
    RETURN v_review_id;
END;
$$ LANGUAGE plpgsql;

-- 11.17 RECORD MERCHANT RATING
CREATE OR REPLACE FUNCTION record_merchant_rating(
    p_buyer_id UUID,
    p_merchant_id UUID,
    p_rating INT,
    p_text TEXT
) RETURNS UUID AS $$
DECLARE
    v_rating_id UUID;
BEGIN
    INSERT INTO buyer_ratings (buyer_id, merchant_id, rating, review_text)
    VALUES (p_buyer_id, p_merchant_id, p_rating, p_text)
    RETURNING id INTO v_rating_id;
    
    RETURN v_rating_id;
END;
$$ LANGUAGE plpgsql;
`
  },
  {
    id: 'bms_triggers_views',
    title: '12. BMS Triggers, Views & Security (RLS)',
    description: 'Generates analytical database views, RLS policies, and background triggers.',
    code: `-- ============================================================================
-- BMS SECTION 12: DATABASE VIEWS, TRIGGERS, AND SECURITY RULES
-- ============================================================================

-- 12.1 REPORTING VIEWS

-- Active Buyers View
CREATE OR REPLACE VIEW active_buyers AS
SELECT b.id AS buyer_id, b.buyer_type, p.first_name, p.last_name, p.company_name, b.status, b.created_at
FROM buyers b
JOIN buyer_profiles p ON b.id = p.buyer_id
WHERE b.status = 'Active' AND b.deleted_at IS NULL;

-- Guest Buyers View
CREATE OR REPLACE VIEW guest_buyers AS
SELECT b.id AS buyer_id, p.first_name, p.last_name, b.created_at
FROM buyers b
JOIN buyer_profiles p ON b.id = p.buyer_id
WHERE b.buyer_type = 'Guest' AND b.deleted_at IS NULL;

-- Registered Buyers View
CREATE OR REPLACE VIEW registered_buyers AS
SELECT b.id AS buyer_id, b.user_id, p.first_name, p.last_name, u.email, u.mobile_number, b.created_at
FROM buyers b
JOIN buyer_profiles p ON b.id = p.buyer_id
JOIN users u ON b.user_id = u.id
WHERE b.buyer_type = 'Registered' AND b.deleted_at IS NULL;

-- Buyer Wallet Balances View
CREATE OR REPLACE VIEW buyer_wallet_balances_view AS
SELECT w.id AS wallet_id, b.id AS buyer_id, p.first_name, p.last_name, w.balance, w.hold_balance, w.currency
FROM buyer_wallets w
JOIN buyers b ON w.buyer_id = b.id
JOIN buyer_profiles p ON b.id = p.buyer_id;

-- Buyer Order History View
CREATE OR REPLACE VIEW buyer_order_history_view AS
SELECT o.id AS order_id, b.id AS buyer_id, p.first_name, p.last_name, m.name AS merchant_name, o.total_amount, o.order_status, o.created_at
FROM buyer_orders o
JOIN buyers b ON o.buyer_id = b.id
JOIN buyer_profiles p ON b.id = p.buyer_id
JOIN merchants m ON o.merchant_id = m.id;

-- Reservation Summary View
CREATE OR REPLACE VIEW reservation_summary_view AS
SELECT r.id AS reservation_id, b.id AS buyer_id, p.first_name, p.last_name, mp.name AS product_name, r.reservation_amount, r.outstanding_balance, r.expiry_date, r.status
FROM buyer_reservations r
JOIN buyers b ON r.buyer_id = b.id
JOIN buyer_profiles p ON b.id = p.buyer_id
JOIN merchant_products mp ON r.product_id = mp.id;

-- Buyer Spending Summary View
CREATE OR REPLACE VIEW buyer_spending_summary_view AS
SELECT b.id AS buyer_id, p.first_name, p.last_name, COALESCE(s.total_spend, 0) AS total_spend, COALESCE(s.total_orders, 0) AS total_orders, COALESCE(s.average_order_value, 0) AS average_order_value
FROM buyers b
JOIN buyer_profiles p ON b.id = p.buyer_id
LEFT JOIN buyer_purchase_statistics s ON b.id = s.buyer_id;

-- Wishlist Summary View
CREATE OR REPLACE VIEW wishlist_summary_view AS
SELECT w.id AS wishlist_id, b.id AS buyer_id, p.first_name, p.last_name, w.name, w.is_public, w.created_at
FROM buyer_wishlists w
JOIN buyers b ON w.buyer_id = b.id
JOIN buyer_profiles p ON b.id = p.buyer_id;

-- Flash Sale Participation View
CREATE OR REPLACE VIEW flash_sale_participation_view AS
SELECT a.id AS activity_id, b.id AS buyer_id, p.first_name, p.last_name, a.campaign_id, a.purchase_status, a.created_at
FROM buyer_flash_sale_activity a
JOIN buyers b ON a.buyer_id = b.id
JOIN buyer_profiles p ON b.id = p.buyer_id;

-- Customer Lifetime Value View
CREATE OR REPLACE VIEW customer_lifetime_value_view AS
SELECT b.id AS buyer_id, p.first_name, p.last_name, l.clv_score, l.retention_score, l.churn_probability
FROM buyers b
JOIN buyer_profiles p ON b.id = p.buyer_id
JOIN buyer_lifetime_value l ON b.id = l.buyer_id;

-- Buyer Trust Dashboard View
CREATE OR REPLACE VIEW buyer_trust_dashboard_view AS
SELECT b.id AS buyer_id, p.first_name, p.last_name, t.trust_score, t.total_purchases, t.cancelled_orders, t.failed_payments, t.abuse_flags
FROM buyers b
JOIN buyer_profiles p ON b.id = p.buyer_id
JOIN buyer_trust_scores t ON b.id = t.buyer_id;


-- 12.2 SYSTEM AUTOMATION TRIGGERS

-- Trigger to log audits on status change
CREATE OR REPLACE FUNCTION trg_buyer_status_audit()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO buyer_status_history (buyer_id, previous_status, new_status, reason, changed_by)
        VALUES (NEW.id, OLD.status, NEW.status, 'Automated status migration or administrator action.', NEW.updated_by);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_on_buyer_status_change
    AFTER UPDATE ON buyers
    FOR EACH ROW
    EXECUTE FUNCTION trg_buyer_status_audit();


-- Trigger to auto-recalculate trust score on warning addition
CREATE OR REPLACE FUNCTION trg_recalculate_buyer_trust()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE buyer_trust_scores
    SET abuse_flags = abuse_flags + 1
    WHERE buyer_id = NEW.buyer_id;
    
    PERFORM generate_buyer_trust_score(NEW.buyer_id);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_on_buyer_warning_added
    AFTER INSERT ON buyer_warning_history
    FOR EACH ROW
    EXECUTE FUNCTION trg_recalculate_buyer_trust();


-- 12.3 ROW-LEVEL SECURITY (RLS) POLICIES

-- Enable RLS
ALTER TABLE buyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyer_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyer_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyer_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_carts ENABLE ROW LEVEL SECURITY;

-- Select Policies (Only buyer can read their own records, staffs can read all)
CREATE POLICY select_buyer_self ON buyers FOR SELECT USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND user_type IN ('Staff', 'Admin')));
CREATE POLICY select_profile_self ON buyer_profiles FOR SELECT USING (buyer_id IN (SELECT id FROM buyers WHERE user_id = auth.uid()) OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND user_type IN ('Staff', 'Admin')));
CREATE POLICY select_wallet_self ON buyer_wallets FOR SELECT USING (buyer_id IN (SELECT id FROM buyers WHERE user_id = auth.uid()) OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND user_type IN ('Staff', 'Admin')));
CREATE POLICY select_order_self ON buyer_orders FOR SELECT USING (buyer_id IN (SELECT id FROM buyers WHERE user_id = auth.uid()) OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND user_type IN ('Staff', 'Admin')));
`
  }
];

export const getFullBmsMigrationScript = (): string => {
  return sqlSectionsBms.map(section => `-- ${section.title}\n-- ${section.description}\n\n${section.code}`).join('\n\n-- ' + '='.repeat(60) + '\n\n');
};
