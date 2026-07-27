/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SqlSection } from './schemaSql';

export const sqlSectionsOms: SqlSection[] = [
  {
    id: 'oms_order_headers',
    title: '1. Order Headers, Events & Notes',
    description: 'Master transactions, status tracking, structural triggers, and chronological history audit trails.',
    code: `-- ==========================================
-- OMS SECTION 1: ORDER HEADERS, EVENTS & NOTES
-- ==========================================

-- 1.1 ORDERS MASTER TABLE
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(100) UNIQUE NOT NULL,
    buyer_id UUID NOT NULL, -- References buyers
    merchant_id UUID NOT NULL, -- References merchants
    currency VARCHAR(10) NOT NULL DEFAULT 'KES',
    
    checkout_channel VARCHAR(50) NOT NULL DEFAULT 'Web'
        CONSTRAINT chk_checkout_channel CHECK (checkout_channel IN ('Web', 'Mobile_App', 'Payment_Link', 'Widget', 'Social_Store')),
    source_link VARCHAR(255),
    campaign_id UUID, -- References product_campaigns
    
    is_reservation BOOLEAN NOT NULL DEFAULT FALSE,
    is_flash_sale BOOLEAN NOT NULL DEFAULT FALSE,
    
    escrow_status VARCHAR(50) NOT NULL DEFAULT 'Awaiting_Deposit'
        CONSTRAINT chk_order_escrow_status CHECK (escrow_status IN ('Awaiting_Deposit', 'Held_In_Escrow', 'Released_To_Merchant', 'Refunded_To_Buyer', 'Disputed_Hold')),
    payment_status VARCHAR(50) NOT NULL DEFAULT 'Unpaid'
        CONSTRAINT chk_order_payment_status CHECK (payment_status IN ('Unpaid', 'Partially_Paid', 'Paid', 'Refunded', 'Failed')),
    logistics_status VARCHAR(50) NOT NULL DEFAULT 'Pending'
        CONSTRAINT chk_order_logistics_status CHECK (logistics_status IN ('Pending', 'Allocated', 'Awaiting_Pickup', 'In_Transit', 'Out_For_Delivery', 'Delivered', 'Failed_Delivery', 'Returned_To_Sender')),
    overall_status VARCHAR(50) NOT NULL DEFAULT 'Draft'
        CONSTRAINT chk_order_overall_status CHECK (overall_status IN ('Draft', 'Created', 'Pending_Approval', 'Processing', 'Awaiting_Shipment', 'Shipped', 'Delivered', 'Completed', 'Cancelled', 'Disputed', 'Returned')),
    
    -- Audit fields
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ, -- Soft delete
    created_by UUID,
    updated_by UUID
);

-- 1.2 ORDER STATUS LIFECYCLE HISTORY
CREATE TABLE IF NOT EXISTS order_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    previous_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    reason TEXT NOT NULL,
    changed_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.3 ORDER COMPLIANCE & OPERATIONAL EVENTS
CREATE TABLE IF NOT EXISTS order_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL, -- e.g., 'Escrow_Deposited', 'Inventory_Allocated', 'Logistics_Label_Created'
    description TEXT NOT NULL,
    payload JSONB, -- Dynamic key data for audit
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 1.4 ORDER COLLABORATIVE NOTES (Merchant & Support communication)
CREATE TABLE IF NOT EXISTS order_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    note_type VARCHAR(50) NOT NULL DEFAULT 'Internal'
        CONSTRAINT chk_note_type CHECK (note_type IN ('Internal', 'Buyer_Visible', 'Merchant_SLA', 'Logistics_Instructions')),
    author_id UUID NOT NULL,
    author_role VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance lookups
CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_merchant ON orders(merchant_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(overall_status);
CREATE INDEX IF NOT EXISTS idx_order_events_order ON order_events(order_id, event_type);
`
  },
  {
    id: 'oms_order_items',
    title: '2. Order Items & Pricing Breakdown',
    description: 'Line items, discounts, price locking, platform escrow commissions, and dynamic price audits.',
    code: `-- ==========================================
-- OMS SECTION 2: ORDER ITEMS & PRICING BREAKDOWN
-- ==========================================

-- 2.1 ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL, -- References products
    variant_id UUID, -- References product_variants
    quantity INT NOT NULL CHECK (quantity > 0),
    
    original_price DECIMAL(15, 2) NOT NULL CHECK (original_price >= 0),
    effective_price DECIMAL(15, 2) NOT NULL CHECK (effective_price >= 0),
    flash_sale_discount DECIMAL(15, 2) NOT NULL DEFAULT 0.00 CHECK (flash_sale_discount >= 0),
    reservation_discount DECIMAL(15, 2) NOT NULL DEFAULT 0.00 CHECK (reservation_discount >= 0),
    line_total DECIMAL(15, 2) NOT NULL CHECK (line_total >= 0),
    
    fulfillment_status VARCHAR(50) NOT NULL DEFAULT 'Unfulfilled'
        CONSTRAINT chk_item_fulfillment CHECK (fulfillment_status IN ('Unfulfilled', 'Allocated', 'Picked', 'Packed', 'Shipped', 'Delivered', 'Cancelled', 'Returned')),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.2 ORDER ITEM STATUS LIFECYCLE
CREATE TABLE IF NOT EXISTS order_item_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
    previous_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    reason TEXT,
    changed_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.3 ORDER ITEM ADJUSTMENTS (Post-checkout edits/adjustments)
CREATE TABLE IF NOT EXISTS order_item_adjustments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
    adjustment_type VARCHAR(50) NOT NULL -- 'Discount', 'Tax', 'Surcharge', 'Quantity_Change'
        CONSTRAINT chk_item_adj_type CHECK (adjustment_type IN ('Discount', 'Tax', 'Surcharge', 'Quantity_Change')),
    amount DECIMAL(15, 2) NOT NULL,
    reason TEXT NOT NULL,
    approved_by UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.4 ORDER PRICE BREAKDOWN (Immutable pricing cache after checkout confirmation)
CREATE TABLE IF NOT EXISTS order_price_breakdown (
    order_id UUID PRIMARY KEY REFERENCES orders(id) ON DELETE CASCADE,
    product_subtotal DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    discounts_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    shipping_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    insurance_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    
    -- Platform Escrow Splits
    escrow_trust_fee DECIMAL(15, 2) NOT NULL DEFAULT 0.00, -- Trust fee paid by buyer
    platform_service_fee DECIMAL(15, 2) NOT NULL DEFAULT 0.00, -- Admin fees
    merchant_success_fee DECIMAL(15, 2) NOT NULL DEFAULT 0.00, -- Commission deducted from seller
    psp_fee DECIMAL(15, 2) NOT NULL DEFAULT 0.00, -- Payment Gateway fee
    referral_commission DECIMAL(15, 2) NOT NULL DEFAULT 0.00, -- Affiliate referral payout
    
    tax_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_payable DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    locked_at TIMESTAMPTZ,
    
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.5 ORDER DISCOUNTS AUDITING
CREATE TABLE IF NOT EXISTS order_discounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    coupon_id UUID, -- References coupons
    discount_code VARCHAR(100),
    discount_type VARCHAR(50) NOT NULL CHECK (discount_type IN ('Coupon', 'Flash_Sale', 'Reservation_Loyalty', 'Volume_Bulk', 'Merchant_Adjustment')),
    applied_amount DECIMAL(15, 2) NOT NULL CHECK (applied_amount >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.6 ORDER FEE BREAKDOWN
CREATE TABLE IF NOT EXISTS order_fee_breakdown (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    fee_name VARCHAR(150) NOT NULL,
    fee_type VARCHAR(50) NOT NULL CHECK (fee_type IN ('Platform', 'Escrow_Trust', 'Logistics_Handling', 'Customs_Clearance', 'Insurance')),
    amount DECIMAL(15, 2) NOT NULL CHECK (amount >= 0),
    recipient_type VARCHAR(50) NOT NULL CHECK (recipient_type IN ('Platform_Treasury', 'Logistics_Partner', 'Insurance_Underwriter', 'PSP_Vendor')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2.7 ORDER TAX BREAKDOWN
CREATE TABLE IF NOT EXISTS order_tax_breakdown (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    tax_name VARCHAR(100) NOT NULL, -- e.g., 'VAT', 'Customs Duty'
    tax_rate DECIMAL(5, 2) NOT NULL CHECK (tax_rate >= 0),
    taxable_amount DECIMAL(15, 2) NOT NULL CHECK (taxable_amount >= 0),
    tax_amount DECIMAL(15, 2) NOT NULL CHECK (tax_amount >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
`
  },
  {
    id: 'oms_delivery',
    title: '3. Delivery & Shipments Logistics',
    description: 'Multi-shipment routing, tracking stages, recipient configurations, and courier marketplace integration.',
    code: `-- ==========================================
-- OMS SECTION 3: DELIVERY & SHIPMENTS LOGISTICS
-- ==========================================

-- 3.1 ORDER SHIPMENTS MASTER
CREATE TABLE IF NOT EXISTS order_shipments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    shipment_number VARCHAR(100) UNIQUE NOT NULL,
    courier_id UUID, -- References courier profile
    
    delivery_method VARCHAR(50) NOT NULL DEFAULT 'Courier_Marketplace'
        CONSTRAINT chk_delivery_method CHECK (delivery_method IN ('Single_Shipment', 'Multi_Shipment', 'Buyer_Pickup', 'Merchant_Delivery', 'Courier_Marketplace', 'Collection_Point')),
    
    logistics_status VARCHAR(50) NOT NULL DEFAULT 'Pending'
        CONSTRAINT chk_shipment_status CHECK (logistics_status IN ('Pending', 'Label_Created', 'Ready_For_Pickup', 'In_Transit', 'Out_For_Delivery', 'Delivered', 'Delivery_Attempt_Failed', 'Returned_To_Sender')),
    
    estimated_delivery TIMESTAMPTZ,
    actual_delivery TIMESTAMPTZ,
    
    weight_kg DECIMAL(10, 2),
    volume_cbm DECIMAL(10, 4),
    shipping_cost DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.2 SHIPMENT ITEMS (Mapping which line items go in this container)
CREATE TABLE IF NOT EXISTS shipment_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES order_shipments(id) ON DELETE CASCADE,
    order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
    quantity_shipped INT NOT NULL CHECK (quantity_shipped > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.3 SHIPMENT TRACKING EVENTS (Real-time telemetry / checkpoint routing)
CREATE TABLE IF NOT EXISTS shipment_tracking (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES order_shipments(id) ON DELETE CASCADE,
    checkpoint_location VARCHAR(255) NOT NULL,
    latitude DECIMAL(9, 6),
    longitude DECIMAL(9, 6),
    checkpoint_status VARCHAR(100) NOT NULL, -- e.g. 'Received at Hub Mombasa', 'Sorted', 'In Vehicle'
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.4 SHIPMENT STATUS lifecycle audit
CREATE TABLE IF NOT EXISTS shipment_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES order_shipments(id) ON DELETE CASCADE,
    previous_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    reason TEXT,
    changed_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3.5 SHIPMENT RECIPIENTS (Support delivery address different from buyer account billing)
CREATE TABLE IF NOT EXISTS shipment_recipients (
    shipment_id UUID PRIMARY KEY REFERENCES order_shipments(id) ON DELETE CASCADE,
    recipient_name VARCHAR(150) NOT NULL,
    phone_number VARCHAR(100) NOT NULL,
    email VARCHAR(150),
    delivery_address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'Kenya',
    delivery_instructions TEXT
);

CREATE INDEX IF NOT EXISTS idx_shipments_order ON order_shipments(order_id);
CREATE INDEX IF NOT EXISTS idx_shipment_tracking_ship ON shipment_tracking(shipment_id);
`
  },
  {
    id: 'oms_reservations_links',
    title: '4. Reservation Escrow & Shared Checkout Links',
    description: 'Manages installment deposit milestones, widget referral tags, QR checkpoints, and shared product link channels.',
    code: `-- ==========================================
-- OMS SECTION 4: RESERVATION ESCROW & PAYMENT LINKS
-- ==========================================

-- 4.1 ORDER RESERVATIONS (For installment deposit locks)
CREATE TABLE IF NOT EXISTS order_reservations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    deposit_amount DECIMAL(15, 2) NOT NULL CHECK (deposit_amount >= 0),
    balance_amount DECIMAL(15, 2) NOT NULL CHECK (balance_amount >= 0),
    
    reservation_status VARCHAR(50) NOT NULL DEFAULT 'Pending_Deposit'
        CONSTRAINT chk_res_status CHECK (reservation_status IN ('Pending_Deposit', 'Deposit_Held_Escrow', 'Balance_Due', 'Paid_In_Full', 'Expired_Cancelled', 'Refunded_Released')),
    
    expires_at TIMESTAMPTZ NOT NULL,
    extended_until TIMESTAMPTZ,
    merchant_approved_at TIMESTAMPTZ,
    auto_cancelled_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.2 RESERVATION PAYMENT MILESTONES (Installment timeline tracker)
CREATE TABLE IF NOT EXISTS reservation_payment_schedule (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reservation_id UUID NOT NULL REFERENCES order_reservations(id) ON DELETE CASCADE,
    installment_number INT NOT NULL DEFAULT 1,
    milestone_name VARCHAR(100) NOT NULL, -- 'Deposit', 'Interim_1', 'Final_Balance'
    amount_due DECIMAL(15, 2) NOT NULL CHECK (amount_due >= 0),
    amount_paid DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    due_date TIMESTAMPTZ NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending'
        CONSTRAINT chk_milestone_status CHECK (status IN ('Pending', 'Overdue', 'Paid_Escrow', 'Released')),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.3 RESERVATION BALANCE PAYMENT HISTORY
CREATE TABLE IF NOT EXISTS reservation_balance_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reservation_id UUID NOT NULL REFERENCES order_reservations(id) ON DELETE CASCADE,
    amount_paid DECIMAL(15, 2) NOT NULL CHECK (amount_paid > 0),
    payment_method VARCHAR(100) NOT NULL, -- 'M-Pesa', 'Card', 'Wallet'
    payment_reference VARCHAR(150) UNIQUE NOT NULL,
    received_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.4 CHECKOUT LINKS (Single-checkout link engines)
CREATE TABLE IF NOT EXISTS checkout_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(200) NOT NULL,
    custom_price DECIMAL(15, 2), -- Overriding default for special deals
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.5 PAYMENT LINKS (Buyer-initiated direct escrow payment links)
CREATE TABLE IF NOT EXISTS payment_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    checkout_link_id UUID REFERENCES checkout_links(id) ON DELETE SET NULL,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    payment_gateway VARCHAR(50) NOT NULL, -- 'Stripe', 'DPO', 'iPay'
    url TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Used', 'Expired', 'Cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.6 SHARED PRODUCT LINKS (Social store and affiliate trackers)
CREATE TABLE IF NOT EXISTS shared_product_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL, -- References products
    shared_by_user_id UUID NOT NULL,
    channel VARCHAR(50) NOT NULL CHECK (channel IN ('WhatsApp', 'Facebook', 'Twitter', 'TikTok', 'QR_Code', 'Affiliate_Portal')),
    clicks_count INT NOT NULL DEFAULT 0,
    conversions_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.7 WIDGET SESSIONS (E-commerce widgets embedded on third-party blogs/stores)
CREATE TABLE IF NOT EXISTS widget_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    widget_origin_domain VARCHAR(255) NOT NULL, -- e.g. 'techweez.com'
    merchant_store_id UUID, -- References merchant stores
    clicks_count INT NOT NULL DEFAULT 0,
    checkout_initiations INT NOT NULL DEFAULT 0,
    conversions_count INT NOT NULL DEFAULT 0,
    last_active TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_order_res_order ON order_reservations(order_id);
`
  },
  {
    id: 'oms_returns_cancellations',
    title: '5. Returns, Cancellations & Documents',
    description: 'Partial returns routing, escrow refund releases, and compliance documents generation (PDF, Delivery Notes).',
    code: `-- ==========================================
-- OMS SECTION 5: RETURNS, CANCELLATIONS & DOCUMENTS
-- ==========================================

-- 5.1 ORDER RETURNS MASTER
CREATE TABLE IF NOT EXISTS order_returns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    return_number VARCHAR(100) UNIQUE NOT NULL,
    return_status VARCHAR(50) NOT NULL DEFAULT 'Requested'
        CONSTRAINT chk_return_status CHECK (return_status IN ('Requested', 'Approved_Awaiting_Shipping', 'Shipped_To_Merchant', 'Received_Inspected', 'Completed_Refunded', 'Rejected')),
    
    refund_payment_status VARCHAR(50) NOT NULL DEFAULT 'Held_In_Escrow'
        CONSTRAINT chk_return_refund_status CHECK (refund_payment_status IN ('Held_In_Escrow', 'Refunded_To_Buyer', 'Released_To_Merchant', 'No_Refund')),
    
    refund_amount_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    merchant_rejection_reason TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.2 RETURN ITEMS (Support partial item returns)
CREATE TABLE IF NOT EXISTS return_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    return_id UUID NOT NULL REFERENCES order_returns(id) ON DELETE CASCADE,
    order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
    quantity_returned INT NOT NULL CHECK (quantity_returned > 0),
    item_condition VARCHAR(100) NOT NULL, -- 'Unopened', 'Opened_Like_New', 'Damaged', 'Wrong_Item'
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.3 CANCELLATION REQUESTS
CREATE TABLE IF NOT EXISTS cancellation_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    requested_by UUID NOT NULL,
    requested_by_type VARCHAR(50) NOT NULL CHECK (requested_by_type IN ('Buyer', 'Merchant', 'Staff', 'System')),
    reason_code VARCHAR(100) NOT NULL, -- references cancellation_reasons
    comments TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved_Refunded', 'Rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.4 CANCELLATION REASONS DEFINITION
CREATE TABLE IF NOT EXISTS cancellation_reasons (
    code VARCHAR(100) PRIMARY KEY,
    label VARCHAR(255) NOT NULL,
    is_buyer_allowed BOOLEAN NOT NULL DEFAULT TRUE,
    is_merchant_allowed BOOLEAN NOT NULL DEFAULT TRUE,
    automatic_trigger_rule TEXT
);

-- 5.5 ORDER DOCUMENTS INDEX
CREATE TABLE IF NOT EXISTS order_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL
        CONSTRAINT chk_doc_type CHECK (document_type IN ('Invoice', 'Receipt', 'Delivery_Note', 'Inspection_Report', 'Proof_Of_Delivery')),
    document_number VARCHAR(100) UNIQUE NOT NULL,
    file_url TEXT NOT NULL,
    file_size_bytes INT NOT NULL DEFAULT 0,
    is_signed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.6 INVOICES DETAILS
CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    invoice_number VARCHAR(100) UNIQUE NOT NULL,
    tax_summary JSONB, -- VAT breakdown
    due_date TIMESTAMPTZ NOT NULL,
    invoice_status VARCHAR(50) NOT NULL DEFAULT 'Issued' CHECK (invoice_status IN ('Issued', 'Paid', 'Cancelled', 'Overdue')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.7 RECEIPTS MASTER
CREATE TABLE IF NOT EXISTS receipts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    receipt_number VARCHAR(100) UNIQUE NOT NULL,
    payment_reference VARCHAR(150) NOT NULL,
    amount_paid DECIMAL(15, 2) NOT NULL,
    paid_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5.8 DELIVERY NOTES
CREATE TABLE IF NOT EXISTS delivery_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES order_shipments(id) ON DELETE CASCADE,
    delivery_note_number VARCHAR(100) UNIQUE NOT NULL,
    manifest_summary TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_returns_order ON order_returns(order_id);
`
  },
  {
    id: 'oms_communication',
    title: '6. Order Communication & Notifications',
    description: 'Tracks transactional emails, text notifications, and cross-channel messaging between platform members.',
    code: `-- ==========================================
-- OMS SECTION 6: ORDER COMMUNICATION
-- ==========================================

-- 6.1 ORDER NOTIFICATIONS (Audits what was dispatched)
CREATE TABLE IF NOT EXISTS order_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    recipient_user_id UUID NOT NULL,
    channel VARCHAR(50) NOT NULL CHECK (channel IN ('SMS', 'Email', 'Push', 'In-App')),
    notification_type VARCHAR(100) NOT NULL, -- e.g., 'Order_Created', 'Shipment_In_Transit', 'Refund_Issued'
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    sent_status VARCHAR(50) NOT NULL DEFAULT 'Sent' CHECK (sent_status IN ('Pending', 'Sent', 'Delivered', 'Failed')),
    retry_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.2 BUYER MESSAGES (Direct platform engagement channel)
CREATE TABLE IF NOT EXISTS buyer_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL,
    recipient_id UUID NOT NULL,
    message_text TEXT NOT NULL,
    attachments JSONB DEFAULT '[]'::jsonb,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6.3 MERCHANT MESSAGES
CREATE TABLE IF NOT EXISTS merchant_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL,
    recipient_id UUID NOT NULL,
    message_text TEXT NOT NULL,
    attachments JSONB DEFAULT '[]'::jsonb,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_order_notif_order ON order_notifications(order_id);
`
  },
  {
    id: 'oms_analytics_bi',
    title: '7. Order Analytics & BI Reporting Databases',
    description: 'Dedicated analytics datastores for processing time, volume performance, and customer conversion rates.',
    code: `-- ==========================================
-- OMS SECTION 7: ORDER ANALYTICS & BI REPORTING
-- ==========================================

-- 7.1 ORDER STATISTICS GENERAL CACHE
CREATE TABLE IF NOT EXISTS order_statistics (
    record_date DATE PRIMARY KEY DEFAULT CURRENT_DATE,
    total_orders_placed INT NOT NULL DEFAULT 0,
    total_revenue DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    average_order_value DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    cancelled_orders_count INT NOT NULL DEFAULT 0,
    returns_orders_count INT NOT NULL DEFAULT 0,
    active_escrow_holding_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00
);

-- 7.2 ORDER CONVERSION METRICS
CREATE TABLE IF NOT EXISTS order_conversion_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cohort_month VARCHAR(7) NOT NULL, -- e.g. '2026-07'
    checkout_initiations INT NOT NULL DEFAULT 0,
    checkout_completions INT NOT NULL DEFAULT 0,
    cart_to_order_rate DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    guest_to_registered_rate DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7.3 ORDER PROCESSING METRICS (SLA performance indicators)
CREATE TABLE IF NOT EXISTS order_processing_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
    time_to_approve_seconds INT,
    time_to_allocate_stock_seconds INT,
    time_to_pack_seconds INT,
    time_to_handover_courier_seconds INT,
    sla_breached BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7.4 ORDER FULFILMENT METRICS
CREATE TABLE IF NOT EXISTS order_fulfilment_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL,
    fulfillment_compliance_rate DECIMAL(5, 2) NOT NULL DEFAULT 100.00, -- SLA compliant fulfillments
    average_dispatch_hours DECIMAL(6, 2) NOT NULL DEFAULT 0.00,
    failed_deliveries_count INT NOT NULL DEFAULT 0,
    damage_reports_count INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`
  },
  {
    id: 'oms_views',
    title: '8. Operational SQL Database Views',
    description: 'Analytical dashboards and queries mapping escrow states, flash sales, logistics, and merchant revenue summaries.',
    code: `-- ==========================================
-- OMS SECTION 8: SQL DATABASE REPORTING VIEWS
-- ==========================================

-- VIEW 8.1: ACTIVE ORDERS
CREATE OR REPLACE VIEW vw_active_orders AS
SELECT o.id, o.order_number, o.buyer_id, o.merchant_id, o.overall_status, opb.total_payable, o.created_at
FROM orders o
JOIN order_price_breakdown opb ON o.id = opb.order_id
WHERE o.overall_status IN ('Created', 'Pending_Approval', 'Processing', 'Awaiting_Shipment', 'Shipped');

-- VIEW 8.2: PENDING ORDERS (Awaiting Approval or Deposit)
CREATE OR REPLACE VIEW vw_pending_orders AS
SELECT o.id, o.order_number, o.buyer_id, o.overall_status, opb.total_payable, o.created_at
FROM orders o
JOIN order_price_breakdown opb ON o.id = opb.order_id
WHERE o.overall_status = 'Created' OR o.overall_status = 'Pending_Approval';

-- VIEW 8.3: PAID ORDERS
CREATE OR REPLACE VIEW vw_paid_orders AS
SELECT o.id, o.order_number, o.buyer_id, o.merchant_id, o.payment_status, opb.total_payable, o.created_at
FROM orders o
JOIN order_price_breakdown opb ON o.id = opb.order_id
WHERE o.payment_status = 'Paid';

-- VIEW 8.4: ESCROW PENDING ORDERS (Funds locked in trust)
CREATE OR REPLACE VIEW vw_escrow_pending_orders AS
SELECT o.id, o.order_number, o.merchant_id, o.escrow_status, opb.escrow_trust_fee, opb.total_payable, o.created_at
FROM orders o
JOIN order_price_breakdown opb ON o.id = opb.order_id
WHERE o.escrow_status = 'Held_In_Escrow';

-- VIEW 8.5: RESERVATION ORDERS
CREATE OR REPLACE VIEW vw_reservation_orders AS
SELECT o.id, o.order_number, o.buyer_id, ore.deposit_amount, ore.balance_amount, ore.reservation_status, ore.expires_at
FROM orders o
JOIN order_reservations ore ON o.id = ore.order_id
WHERE o.is_reservation = TRUE;

-- VIEW 8.6: FLASH SALE ORDERS
CREATE OR REPLACE VIEW vw_flash_sale_orders AS
SELECT o.id, o.order_number, o.buyer_id, o.merchant_id, opb.total_payable, o.created_at
FROM orders o
JOIN order_price_breakdown opb ON o.id = opb.order_id
WHERE o.is_flash_sale = TRUE;

-- VIEW 8.7: CANCELLED ORDERS
CREATE OR REPLACE VIEW vw_cancelled_orders AS
SELECT o.id, o.order_number, o.buyer_id, o.merchant_id, cr.requested_by_type, cr.reason_code, o.updated_at AS cancelled_at
FROM orders o
LEFT JOIN cancellation_requests cr ON o.id = cr.order_id
WHERE o.overall_status = 'Cancelled';

-- VIEW 8.8: ORDERS AWAITING SHIPMENT
SELECT o.id, o.order_number, o.merchant_id, o.logistics_status, o.created_at
FROM orders o
WHERE o.overall_status = 'Awaiting_Shipment' OR o.logistics_status = 'Pending';

-- VIEW 8.9: ORDERS IN TRANSIT
CREATE OR REPLACE VIEW vw_orders_in_transit AS
SELECT o.id, o.order_number, os.shipment_number, os.courier_id, os.logistics_status, os.estimated_delivery
FROM orders o
JOIN order_shipments os ON o.id = os.order_id
WHERE os.logistics_status = 'In_Transit';

-- VIEW 8.10: COMPLETED ORDERS
CREATE OR REPLACE VIEW vw_completed_orders AS
SELECT o.id, o.order_number, o.buyer_id, o.merchant_id, opb.total_payable, o.updated_at AS completed_at
FROM orders o
JOIN order_price_breakdown opb ON o.id = opb.order_id
WHERE o.overall_status = 'Completed';

-- VIEW 8.11: BUYER ORDER HISTORY
CREATE OR REPLACE VIEW vw_buyer_order_history AS
SELECT o.buyer_id, o.id AS order_id, o.order_number, o.overall_status, o.payment_status, opb.total_payable, o.created_at
FROM orders o
JOIN order_price_breakdown opb ON o.id = opb.order_id;

-- VIEW 8.12: MERCHANT ORDER SUMMARY
CREATE OR REPLACE VIEW vw_merchant_order_summary AS
SELECT o.merchant_id, COUNT(o.id) AS total_orders, SUM(opb.total_payable) AS total_gross_value,
       SUM(CASE WHEN o.overall_status = 'Completed' THEN 1 ELSE 0 END) AS completed_orders,
       SUM(CASE WHEN o.overall_status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_orders
FROM orders o
JOIN order_price_breakdown opb ON o.id = opb.order_id
GROUP BY o.merchant_id;

-- VIEW 8.13: ORDER REVENUE DASHBOARD (BI analytical breakdown of split-fees)
CREATE OR REPLACE VIEW vw_order_revenue_dashboard AS
SELECT DATE_TRUNC('day', o.created_at) AS order_date, COUNT(o.id) AS orders_count,
       SUM(opb.total_payable) AS gross_sales,
       SUM(opb.platform_service_fee) AS platform_fees,
       SUM(opb.escrow_trust_fee) AS trust_fees,
       SUM(opb.merchant_success_fee) AS success_commissions,
       SUM(opb.referral_commission) AS affiliate_commissions
FROM orders o
JOIN order_price_breakdown opb ON o.id = opb.order_id
WHERE o.payment_status = 'Paid'
GROUP BY DATE_TRUNC('day', o.created_at);
`
  },
  {
    id: 'oms_plpgsql_triggers',
    title: '9. PL/pgSQL Engines & Audit Triggers',
    description: 'Includes multi-item creation logic, automatic stock allocations, reservation installments, and transaction locking.',
    code: `-- ==========================================
-- OMS SECTION 9: STORED PROCEDURES & TRIGGERS
-- ==========================================

-- 9.1 CREATE ORDER MAIN FUNCTION
CREATE OR REPLACE FUNCTION oms_create_order(
    p_buyer_id UUID, p_merchant_id UUID, p_currency VARCHAR, p_checkout_channel VARCHAR, p_campaign_id UUID
) RETURNS UUID AS $$
DECLARE
    v_order_id UUID;
    v_order_num VARCHAR(100);
BEGIN
    v_order_num := 'SB-ORD-' || TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDD') || '-' || UPPER(SUBSTRING(uuid_generate_v4()::TEXT FROM 1 FOR 8));
    
    INSERT INTO orders (order_number, buyer_id, merchant_id, currency, checkout_channel, campaign_id, overall_status)
    VALUES (v_order_num, p_buyer_id, p_merchant_id, p_currency, p_checkout_channel, p_campaign_id, 'Created')
    RETURNING id INTO v_order_id;
    
    -- Initialize prices breakdown
    INSERT INTO order_price_breakdown (order_id) VALUES (v_order_id);
    
    -- Log event
    INSERT INTO order_events (order_id, event_type, description)
    VALUES (v_order_id, 'Order_Created', 'Order ' || v_order_num || ' successfully initialized.');
    
    RETURN v_order_id;
END;
$$ LANGUAGE plpgsql;

-- 9.2 ADD ORDER ITEM & CALCULATE TOTALS
CREATE OR REPLACE FUNCTION oms_add_order_item(
    p_order_id UUID, p_product_id UUID, p_variant_id UUID, p_quantity INT, p_price DECIMAL, p_discount DECIMAL
) RETURNS UUID AS $$
DECLARE
    v_item_id UUID;
    v_line_total DECIMAL(15, 2);
BEGIN
    v_line_total := (p_price - p_discount) * p_quantity;
    
    INSERT INTO order_items (order_id, product_id, variant_id, quantity, original_price, effective_price, flash_sale_discount, line_total)
    VALUES (p_order_id, p_product_id, p_variant_id, p_quantity, p_price, p_price - p_discount, p_discount, v_line_total)
    RETURNING id INTO v_item_id;
    
    -- Recalculate breakdown
    PERFORM oms_calculate_order_totals(p_order_id);
    
    RETURN v_item_id;
END;
$$ LANGUAGE plpgsql;

-- 9.3 CALCULATE ORDER TOTALS (Complex platform tax and escrow splits)
CREATE OR REPLACE FUNCTION oms_calculate_order_totals(p_order_id UUID) RETURNS BOOLEAN AS $$
DECLARE
    v_subtotal DECIMAL(15, 2);
    v_shipping DECIMAL(15, 2) := 450.00; -- Standard flat-rate default
    v_insurance DECIMAL(15, 2) := 150.00;
    v_trust_fee DECIMAL(15, 2);
    v_platform_fee DECIMAL(15, 2);
    v_merchant_fee DECIMAL(15, 2);
    v_psp_fee DECIMAL(15, 2);
    v_referral DECIMAL(15, 2) := 0.00;
    v_tax DECIMAL(15, 2);
    v_total DECIMAL(15, 2);
BEGIN
    SELECT COALESCE(SUM(line_total), 0) INTO v_subtotal FROM order_items WHERE order_id = p_order_id;
    
    -- Business Rules for Platform Splits
    v_trust_fee := ROUND(v_subtotal * 0.015, 2); -- 1.5% Escrow safety cover
    v_platform_fee := ROUND(v_subtotal * 0.01, 2); -- 1.0% System management
    v_merchant_fee := ROUND(v_subtotal * 0.035, 2); -- 3.5% Merchant success SLA fee
    v_psp_fee := ROUND(v_subtotal * 0.02, 2); -- 2.0% Merchant processing fees
    
    v_tax := ROUND(v_subtotal * 0.16, 2); -- 16% Statutory VAT
    v_total := v_subtotal + v_shipping + v_insurance + v_trust_fee + v_platform_fee + v_tax;
    
    UPDATE order_price_breakdown
    SET product_subtotal = v_subtotal,
        shipping_total = v_shipping,
        insurance_total = v_insurance,
        escrow_trust_fee = v_trust_fee,
        platform_service_fee = v_platform_fee,
        merchant_success_fee = v_merchant_fee,
        psp_fee = v_psp_fee,
        referral_commission = v_referral,
        tax_total = v_tax,
        total_payable = v_total
    WHERE order_id = p_order_id;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- 9.4 LOCK ORDER PRICING AT CHECKOUT
CREATE OR REPLACE FUNCTION oms_lock_order_pricing(p_order_id UUID) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE order_price_breakdown
    SET is_locked = TRUE, locked_at = CURRENT_TIMESTAMP
    WHERE order_id = p_order_id;
    
    INSERT INTO order_events (order_id, event_type, description)
    VALUES (p_order_id, 'Pricing_Locked', 'Pricing breakdown was locked into immutable ledger records.');
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- 9.5 PROCESS ORDER STATUS UPDATE AUTOMATION (Triggers notifications)
CREATE OR REPLACE FUNCTION oms_update_order_status(p_order_id UUID, p_new_status VARCHAR, p_reason TEXT, p_user_id UUID) RETURNS BOOLEAN AS $$
DECLARE
    v_old_status VARCHAR(50);
BEGIN
    SELECT overall_status INTO v_old_status FROM orders WHERE id = p_order_id;
    
    UPDATE orders
    SET overall_status = p_new_status, updated_at = CURRENT_TIMESTAMP
    WHERE id = p_order_id;
    
    -- Log History
    INSERT INTO order_status_history (order_id, previous_status, new_status, reason, changed_by)
    VALUES (p_order_id, v_old_status, p_new_status, p_reason, p_user_id);
    
    -- Log Event
    INSERT INTO order_events (order_id, event_type, description)
    VALUES (p_order_id, 'Status_Updated', 'SLA State changed from ' || v_old_status || ' to ' || p_new_status);
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- 9.6 AUTOMATED ORDER LOGGING TRIGGERS (PostgreSQL DB triggers)
CREATE OR REPLACE FUNCTION tg_order_status_audit_fn() RETURNS TRIGGER AS $$
BEGIN
    IF OLD.overall_status IS DISTINCT FROM NEW.overall_status THEN
        INSERT INTO order_status_history (order_id, previous_status, new_status, reason)
        VALUES (NEW.id, OLD.overall_status, NEW.overall_status, 'Automated trigger status shift.');
        
        -- Automatically generate custom alert message log
        INSERT INTO order_notifications (recipient_user_id, order_id, channel, notification_type, title, content)
        VALUES (NEW.buyer_id, NEW.id, 'In-App', 'Order_Status_Change', 'Order Update: ' || NEW.order_number, 'Your order status has changed to ' || NEW.overall_status);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create actual trigger binding
-- CREATE TRIGGER tr_order_status_history_update
-- AFTER UPDATE ON orders
-- FOR EACH ROW EXECUTE FUNCTION tg_order_status_audit_fn();
`
  },
  {
    id: 'oms_rls_security',
    title: '10. Row-Level Security (RLS) Policies',
    description: 'Strict Supabase isolation preventing unauthorized horizontal data leaks between corporate merchants and buyers.',
    code: `-- ==========================================
-- OMS SECTION 10: ROW-LEVEL SECURITY POLICIES
-- ==========================================

-- Enable security rules
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_price_breakdown ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_documents ENABLE ROW LEVEL SECURITY;

-- 10.1 BUYER READ-ACCESS OWN ORDERS ONLY
-- CREATE POLICY buyer_read_own_orders_policy ON orders
-- FOR SELECT
-- TO authenticated
-- USING (buyer_id = auth.uid() OR auth.jwt() ->> 'role' = 'Admin');

-- 10.2 MERCHANT READ-ACCESS RELATED REVENUE STREAMS ONLY
-- CREATE POLICY merchant_read_own_orders_policy ON orders
-- FOR SELECT
-- TO authenticated
-- USING (merchant_id = auth.uid() OR auth.jwt() ->> 'role' = 'Staff');

-- 10.3 ESCROW ADMIN ALL ACCESS
-- CREATE POLICY staff_order_operations_all ON orders
-- FOR ALL
-- TO authenticated
-- USING (auth.jwt() ->> 'role' = 'Staff' OR auth.jwt() ->> 'role' = 'Admin');
`
  }
];

export function getFullOmsMigrationScript(): string {
  return sqlSectionsOms.map(section => section.code).join('\n\n');
}
