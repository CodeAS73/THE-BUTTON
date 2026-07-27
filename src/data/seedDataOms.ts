/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DbState } from '../types';

export const seedOrders = [
  {
    id: 'ord-1-iphone',
    order_number: 'SB-ORD-20260710-AB12',
    buyer_id: 'buyer-alice', // Alice registered buyer
    merchant_id: 'merchant-skyworld',
    currency: 'KES',
    checkout_channel: 'Web',
    source_link: null,
    campaign_id: null,
    is_reservation: false,
    is_flash_sale: false,
    escrow_status: 'Released_To_Merchant',
    payment_status: 'Paid',
    logistics_status: 'Delivered',
    overall_status: 'Completed',
    created_at: '2026-07-10T12:00:00Z',
    updated_at: '2026-07-13T10:00:00Z'
  },
  {
    id: 'ord-2-multi',
    order_number: 'SB-ORD-20260712-CD34',
    buyer_id: 'buyer-alice',
    merchant_id: 'merchant-skyworld',
    currency: 'KES',
    checkout_channel: 'Mobile_App',
    source_link: null,
    campaign_id: null,
    is_reservation: false,
    is_flash_sale: false,
    escrow_status: 'Held_In_Escrow',
    payment_status: 'Paid',
    logistics_status: 'In_Transit',
    overall_status: 'Shipped',
    created_at: '2026-07-12T14:00:00Z',
    updated_at: '2026-07-13T11:00:00Z'
  },
  {
    id: 'ord-3-res',
    order_number: 'SB-ORD-20260712-RE78',
    buyer_id: 'buyer-alice',
    merchant_id: 'merchant-skyworld',
    currency: 'KES',
    checkout_channel: 'Payment_Link',
    source_link: 'https://sb.buy/exclusive-deal',
    campaign_id: null,
    is_reservation: true,
    is_flash_sale: false,
    escrow_status: 'Held_In_Escrow',
    payment_status: 'Partially_Paid',
    logistics_status: 'Pending',
    overall_status: 'Processing',
    created_at: '2026-07-12T09:00:00Z',
    updated_at: '2026-07-12T10:00:00Z'
  },
  {
    id: 'ord-4-flash',
    order_number: 'SB-ORD-20260713-FS56',
    buyer_id: 'buyer-alice',
    merchant_id: 'merchant-skyworld',
    currency: 'KES',
    checkout_channel: 'Widget',
    source_link: 'https://techweez.com',
    campaign_id: 'camp-summer',
    is_reservation: false,
    is_flash_sale: true,
    escrow_status: 'Awaiting_Deposit',
    payment_status: 'Unpaid',
    logistics_status: 'Pending',
    overall_status: 'Created',
    created_at: '2026-07-13T11:30:00Z',
    updated_at: '2026-07-13T11:30:00Z'
  },
  {
    id: 'ord-5-returned',
    order_number: 'SB-ORD-20260705-RT90',
    buyer_id: 'buyer-alice',
    merchant_id: 'merchant-autospares-ke',
    currency: 'KES',
    checkout_channel: 'Web',
    source_link: null,
    campaign_id: null,
    is_reservation: false,
    is_flash_sale: false,
    escrow_status: 'Refunded_To_Buyer',
    payment_status: 'Refunded',
    logistics_status: 'Returned_To_Sender',
    overall_status: 'Returned',
    created_at: '2026-07-05T14:30:00Z',
    updated_at: '2026-07-08T16:00:00Z'
  }
];

export const seedOrderItems = [
  // ord-1-iphone: Natural Titanium iPhone 15 Pro Max
  {
    id: 'item-1',
    order_id: 'ord-1-iphone',
    product_id: 'prod-iphone15',
    variant_id: 'var-iphone-gray',
    quantity: 1,
    original_price: 165000.00,
    effective_price: 165000.00,
    flash_sale_discount: 0.00,
    reservation_discount: 0.00,
    line_total: 165000.00,
    fulfillment_status: 'Delivered',
    created_at: '2026-07-10T12:00:00Z',
    updated_at: '2026-07-13T10:00:00Z'
  },
  // ord-2-multi: iPhone 15 Pro Max and LG NeoChef Smart Microwave
  {
    id: 'item-2',
    order_id: 'ord-2-multi',
    product_id: 'prod-iphone15',
    variant_id: 'var-iphone-gray',
    quantity: 1,
    original_price: 165000.00,
    effective_price: 165000.00,
    flash_sale_discount: 0.00,
    reservation_discount: 0.00,
    line_total: 165000.00,
    fulfillment_status: 'Shipped',
    created_at: '2026-07-12T14:00:00Z',
    updated_at: '2026-07-13T11:00:00Z'
  },
  {
    id: 'item-3',
    order_id: 'ord-2-multi',
    product_id: 'prod-microwave',
    variant_id: null,
    quantity: 1,
    original_price: 24500.00,
    effective_price: 24500.00,
    flash_sale_discount: 0.00,
    reservation_discount: 0.00,
    line_total: 24500.00,
    fulfillment_status: 'Shipped',
    created_at: '2026-07-12T14:00:00Z',
    updated_at: '2026-07-13T11:00:00Z'
  },
  // ord-3-res: Reserved iPhone 15 Pro Max
  {
    id: 'item-4',
    order_id: 'ord-3-res',
    product_id: 'prod-iphone15',
    variant_id: 'var-iphone-gray',
    quantity: 1,
    original_price: 165000.00,
    effective_price: 165000.00,
    flash_sale_discount: 0.00,
    reservation_discount: 0.00,
    line_total: 165000.00,
    fulfillment_status: 'Allocated',
    created_at: '2026-07-12T09:00:00Z',
    updated_at: '2026-07-12T10:00:00Z'
  },
  // ord-4-flash: LG NeoChef with Flash Sale Discount
  {
    id: 'item-5',
    order_id: 'ord-4-flash',
    product_id: 'prod-microwave',
    variant_id: null,
    quantity: 1,
    original_price: 24500.00,
    effective_price: 19500.00,
    flash_sale_discount: 5000.00,
    reservation_discount: 0.00,
    line_total: 19500.00,
    fulfillment_status: 'Unfulfilled',
    created_at: '2026-07-13T11:30:00Z',
    updated_at: '2026-07-13T11:30:00Z'
  },
  // ord-5-returned: Brake Pads
  {
    id: 'item-6',
    order_id: 'ord-5-returned',
    product_id: 'prod-brakepads',
    variant_id: null,
    quantity: 1,
    original_price: 8500.00,
    effective_price: 8500.00,
    flash_sale_discount: 0.00,
    reservation_discount: 0.00,
    line_total: 8500.00,
    fulfillment_status: 'Returned',
    created_at: '2026-07-05T14:30:00Z',
    updated_at: '2026-07-08T16:00:00Z'
  }
];

export const seedOrderPriceBreakdowns = [
  {
    order_id: 'ord-1-iphone',
    product_subtotal: 165000.00,
    discounts_total: 0.00,
    shipping_total: 450.00,
    insurance_total: 150.00,
    escrow_trust_fee: 2475.00, // 1.5%
    platform_service_fee: 1650.00, // 1.0%
    merchant_success_fee: 5775.00, // 3.5%
    psp_fee: 3300.00, // 2%
    tax_total: 26400.00, // 16% VAT
    total_payable: 196125.00,
    is_locked: true,
    locked_at: '2026-07-10T12:05:00Z',
    updated_at: '2026-07-10T12:05:00Z'
  },
  {
    order_id: 'ord-2-multi',
    product_subtotal: 189500.00,
    discounts_total: 0.00,
    shipping_total: 900.00,
    insurance_total: 300.00,
    escrow_trust_fee: 2842.50,
    platform_service_fee: 1895.00,
    merchant_success_fee: 6632.50,
    psp_fee: 3790.00,
    tax_total: 30320.00,
    total_payable: 225757.50,
    is_locked: true,
    locked_at: '2026-07-12T14:10:00Z',
    updated_at: '2026-07-12T14:10:00Z'
  },
  {
    order_id: 'ord-3-res',
    product_subtotal: 165000.00,
    discounts_total: 0.00,
    shipping_total: 450.00,
    insurance_total: 150.00,
    escrow_trust_fee: 2475.00,
    platform_service_fee: 1650.00,
    merchant_success_fee: 5775.00,
    psp_fee: 3300.00,
    tax_total: 26400.00,
    total_payable: 196125.00,
    is_locked: true,
    locked_at: '2026-07-12T09:05:00Z',
    updated_at: '2026-07-12T09:05:00Z'
  },
  {
    order_id: 'ord-4-flash',
    product_subtotal: 24500.00,
    discounts_total: 5000.00,
    shipping_total: 450.00,
    insurance_total: 150.00,
    escrow_trust_fee: 292.50, // 1.5% of 19500 effective
    platform_service_fee: 195.00,
    merchant_success_fee: 682.50,
    psp_fee: 390.00,
    tax_total: 3120.00,
    total_payable: 23707.50,
    is_locked: false,
    locked_at: null,
    updated_at: '2026-07-13T11:30:00Z'
  },
  {
    order_id: 'ord-5-returned',
    product_subtotal: 8500.00,
    discounts_total: 0.00,
    shipping_total: 450.00,
    insurance_total: 150.00,
    escrow_trust_fee: 127.50,
    platform_service_fee: 85.00,
    merchant_success_fee: 297.50,
    psp_fee: 170.00,
    tax_total: 1360.00,
    total_payable: 10672.50,
    is_locked: true,
    locked_at: '2026-07-05T14:35:00Z',
    updated_at: '2026-07-05T14:35:00Z'
  }
];

export const seedOrderShipments = [
  {
    id: 'ship-1',
    order_id: 'ord-1-iphone',
    shipment_number: 'SB-SHP-12345678',
    courier_id: 'user-courier',
    delivery_method: 'Courier_Marketplace',
    logistics_status: 'Delivered',
    estimated_delivery: '2026-07-13T12:00:00Z',
    actual_delivery: '2026-07-13T10:00:00Z',
    weight_kg: 0.25,
    volume_cbm: 0.001,
    shipping_cost: 450.00,
    created_at: '2026-07-11T08:00:00Z',
    updated_at: '2026-07-13T10:00:00Z'
  },
  {
    id: 'ship-2',
    order_id: 'ord-2-multi',
    shipment_number: 'SB-SHP-87654321',
    courier_id: 'user-courier',
    delivery_method: 'Courier_Marketplace',
    logistics_status: 'In_Transit',
    estimated_delivery: '2026-07-15T15:00:00Z',
    actual_delivery: null,
    weight_kg: 18.5,
    volume_cbm: 0.12,
    shipping_cost: 900.00,
    created_at: '2026-07-13T09:00:00Z',
    updated_at: '2026-07-13T11:00:00Z'
  }
];

export const seedOrderReservations = [
  {
    id: 'ores-1',
    order_id: 'ord-3-res',
    deposit_amount: 50000.00,
    balance_amount: 146125.00,
    reservation_status: 'Deposit_Held_Escrow',
    expires_at: '2026-07-19T10:00:00Z',
    extended_until: null,
    merchant_approved_at: '2026-07-12T10:00:00Z',
    auto_cancelled_at: null,
    created_at: '2026-07-12T09:00:00Z',
    updated_at: '2026-07-12T10:00:00Z'
  }
];

export const seedCheckoutLinks = [
  {
    id: 'link-1',
    merchant_id: 'merchant-skyworld',
    slug: 'iphone-exclusive',
    title: 'iPhone 15 Pro Special Promo Checkouts',
    custom_price: 165000.00,
    is_active: true,
    expires_at: '2026-08-01T00:00:00Z',
    created_at: '2026-07-11T12:00:00Z'
  }
];

export const seedOrderReturns = [
  {
    id: 'ret-1',
    order_id: 'ord-5-returned',
    return_number: 'SB-RET-90909',
    return_status: 'Completed_Refunded',
    refund_payment_status: 'Refunded_To_Buyer',
    refund_amount_total: 8500.00,
    merchant_rejection_reason: null,
    created_at: '2026-07-06T10:00:00Z',
    updated_at: '2026-07-08T16:00:00Z'
  }
];

export const seedOrderNotifications = [
  {
    id: 'notif-1',
    order_id: 'ord-1-iphone',
    recipient_user_id: 'buyer-alice',
    channel: 'In-App',
    notification_type: 'Order_Created',
    title: 'Order SB-ORD-20260710-AB12 Created',
    content: 'We have received your order! Funds are being held securely in escrow pending shipping verification.',
    sent_status: 'Delivered',
    retry_count: 0,
    created_at: '2026-07-10T12:01:00Z'
  }
];

export const seedOrderDocuments = [
  {
    id: 'doc-1',
    order_id: 'ord-1-iphone',
    document_type: 'Invoice',
    document_number: 'INV-2026-00012',
    file_url: 'https://safebuy.storage/invoices/inv-00012.pdf',
    file_size_bytes: 145000,
    is_signed: true,
    created_at: '2026-07-10T12:05:00Z'
  }
];

export const seedOrderStatistics = {
  record_date: '2026-07-13',
  total_orders_placed: 25,
  total_revenue: 3560000.00,
  average_order_value: 142400.00,
  cancelled_orders_count: 2,
  returns_orders_count: 1,
  active_escrow_holding_total: 421882.50
};

export const enrichDbStateWithOms = (state: DbState): DbState => {
  return {
    ...state,
    // Supplementing DbState with the live simulation OMS arrays
    oms_orders: [...seedOrders],
    oms_order_items: [...seedOrderItems],
    oms_order_price_breakdowns: [...seedOrderPriceBreakdowns],
    oms_order_shipments: [...seedOrderShipments],
    oms_order_reservations: [...seedOrderReservations],
    oms_checkout_links: [...seedCheckoutLinks],
    oms_order_returns: [...seedOrderReturns],
    oms_order_notifications: [...seedOrderNotifications],
    oms_order_documents: [...seedOrderDocuments],
    oms_order_statistics: { ...seedOrderStatistics }
  } as any;
};
