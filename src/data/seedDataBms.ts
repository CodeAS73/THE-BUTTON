/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Buyer, BuyerProfile, BuyerContact, BuyerAddress, BuyerStatusHistory, BuyerPreference,
  BuyerRecipient, RecipientAddress, BuyerWallet, BuyerWalletTransaction, BuyerRefund,
  BuyerCredit, BuyerVoucher, ShoppingCart, ShoppingCartItem, SavedItem, BuyerRecentlyViewed,
  ProductComparison, BuyerOrder, BuyerOrderItem, BuyerOrderStatusHistory, BuyerReturn,
  BuyerCancellation, BuyerReservation, ReservationPayment, ReservationExtension,
  BuyerDispute, BuyerDisputeMessage, BuyerDisputeDocument, BuyerDisputeOutcome,
  BuyerReview, BuyerRating, BuyerTrustScore, BuyerWarningHistory, BuyerWishlist,
  BuyerCampaign, BuyerCouponUsage, BuyerFlashSaleActivity, BuyerNotification,
  BuyerPurchaseStatistics, BuyerSpendingPattern, BuyerConversionMetrics, BuyerLifetimeValue
} from '../types';

// Seed Buyers
export const seedBuyers: Buyer[] = [
  {
    id: 'buyer-alice',
    user_id: 'user-buyer', // Connects to Alice Wanjiku from identity seeds
    buyer_type: 'Registered',
    status: 'Active',
    created_at: '2026-07-01T10:00:00Z',
    updated_at: '2026-07-13T09:00:00Z',
    created_by: 'user-buyer',
    updated_by: 'user-buyer',
    deleted_at: null
  },
  {
    id: 'buyer-guest-john',
    user_id: null, // Guest buyer
    buyer_type: 'Guest',
    status: 'Active',
    created_at: '2026-07-12T15:30:00Z',
    updated_at: '2026-07-12T15:30:00Z',
    created_by: null,
    updated_by: null,
    deleted_at: null
  },
  {
    id: 'buyer-corp-safaricom',
    user_id: 'user-merchant', // Using existing merchant user as representation
    buyer_type: 'Corporate',
    status: 'Active',
    created_at: '2026-07-02T08:00:00Z',
    updated_at: '2026-07-13T10:00:00Z',
    created_by: 'user-admin',
    updated_by: 'user-admin',
    deleted_at: null
  },
  {
    id: 'buyer-inst-knh',
    user_id: null,
    buyer_type: 'Institutional',
    status: 'Suspended', // Suspended pending compliance review
    created_at: '2026-07-05T14:00:00Z',
    updated_at: '2026-07-13T11:00:00Z',
    created_by: 'user-compliance',
    updated_by: 'user-compliance',
    deleted_at: null
  }
];

// Seed Buyer Profiles
export const seedBuyerProfiles: BuyerProfile[] = [
  {
    id: 'profile-b-alice',
    buyer_id: 'buyer-alice',
    first_name: 'Alice',
    last_name: 'Wanjiku',
    company_name: null,
    tax_id: null,
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    birth_date: '1996-05-12',
    created_at: '2026-07-01T10:00:00Z',
    updated_at: '2026-07-01T10:00:00Z'
  },
  {
    id: 'profile-b-guest',
    buyer_id: 'buyer-guest-john',
    first_name: 'John',
    last_name: 'Doe (Guest)',
    company_name: null,
    tax_id: null,
    avatar_url: null,
    birth_date: null,
    created_at: '2026-07-12T15:30:00Z',
    updated_at: '2026-07-12T15:30:00Z'
  },
  {
    id: 'profile-b-safaricom',
    buyer_id: 'buyer-corp-safaricom',
    first_name: 'Safaricom PLC',
    last_name: 'Procurement',
    company_name: 'Safaricom PLC',
    tax_id: 'PIN-P00109283K',
    avatar_url: 'https://images.unsplash.com/photo-1614680376593-902f74fa0d41?w=150',
    birth_date: null,
    created_at: '2026-07-02T08:00:00Z',
    updated_at: '2026-07-02T08:00:00Z'
  },
  {
    id: 'profile-b-knh',
    buyer_id: 'buyer-inst-knh',
    first_name: 'Kenyatta National',
    last_name: 'Hospital',
    company_name: 'Kenyatta National Hospital (KNH)',
    tax_id: 'PIN-G00283918J',
    avatar_url: null,
    birth_date: null,
    created_at: '2026-07-05T14:00:00Z',
    updated_at: '2026-07-05T14:00:00Z'
  }
];

// Seed Contacts
export const seedBuyerContacts: BuyerContact[] = [
  {
    id: 'contact-b-alice',
    buyer_id: 'buyer-alice',
    contact_type: 'Primary',
    full_name: 'Alice Wanjiku',
    email: 'alice.wanjiku@gmail.com',
    phone: '+254700112233',
    created_at: '2026-07-01T10:05:00Z',
    updated_at: '2026-07-01T10:05:00Z'
  },
  {
    id: 'contact-b-safaricom',
    buyer_id: 'buyer-corp-safaricom',
    contact_type: 'Corporate',
    full_name: 'Peter Ndwiga (Procurement Director)',
    email: 'pndwiga@safaricom.co.ke',
    phone: '+254711002233',
    created_at: '2026-07-02T08:15:00Z',
    updated_at: '2026-07-02T08:15:00Z'
  }
];

// Seed Addresses
export const seedBuyerAddresses: BuyerAddress[] = [
  {
    id: 'address-b-alice-home',
    buyer_id: 'buyer-alice',
    address_type: 'Shipping',
    recipient_name: 'Alice Wanjiku',
    address_line1: 'Apartment 4B, Kilimani Heights',
    address_line2: 'Wood Avenue',
    city: 'Nairobi',
    state: 'Nairobi County',
    country: 'Kenya',
    zip_code: '00100',
    is_default: true,
    created_at: '2026-07-01T10:10:00Z',
    updated_at: '2026-07-01T10:10:00Z'
  },
  {
    id: 'address-b-safaricom-hq',
    buyer_id: 'buyer-corp-safaricom',
    address_type: 'Shipping',
    recipient_name: 'Safaricom HQ Receiving Bay',
    address_line1: 'Safaricom House, Waiyaki Way',
    address_line2: 'Westlands',
    city: 'Nairobi',
    state: 'Nairobi County',
    country: 'Kenya',
    zip_code: '00100',
    is_default: true,
    created_at: '2026-07-02T08:30:00Z',
    updated_at: '2026-07-02T08:30:00Z'
  }
];

// Seed Status History
export const seedBuyerStatusHistory: BuyerStatusHistory[] = [
  {
    id: 'history-b-knh-suspended',
    buyer_id: 'buyer-inst-knh',
    previous_status: 'Active',
    new_status: 'Suspended',
    reason: 'KNH institutional accounts under audit pending re-upload of Tax compliance certificate CR12.',
    changed_by: 'user-compliance',
    created_at: '2026-07-13T11:00:00Z'
  }
];

// Seed Preferences
export const seedBuyerPreferences: BuyerPreference[] = [
  {
    buyer_id: 'buyer-alice',
    preferred_language: 'en',
    preferred_currency: 'KES',
    notification_email: true,
    notification_sms: true,
    notification_push: true,
    updated_at: '2026-07-01T10:00:00Z'
  },
  {
    buyer_id: 'buyer-corp-safaricom',
    preferred_language: 'en',
    preferred_currency: 'KES',
    notification_email: true,
    notification_sms: false,
    notification_push: false,
    updated_at: '2026-07-02T08:00:00Z'
  }
];

// Seed Saved Recipients
export const seedBuyerRecipients: BuyerRecipient[] = [
  {
    id: 'recipient-b-mother',
    buyer_id: 'buyer-alice',
    recipient_name: 'Grace Wanjiku (Mother)',
    phone_number: '+254722556677',
    email: 'grace.wanjiku@yahoo.com',
    relationship_to_buyer: 'Mother',
    delivery_instructions: 'Please call before arrival. Deliver to the green gate near Nyeri Town sub-county offices.',
    created_at: '2026-07-04T12:00:00Z',
    updated_at: '2026-07-04T12:00:00Z'
  }
];

// Seed Recipient Addresses
export const seedRecipientAddresses: RecipientAddress[] = [
  {
    id: 'address-b-recipient-mother',
    recipient_id: 'recipient-b-mother',
    address_line1: 'Plot 45, Ring Road Lane',
    address_line2: 'Near County Hall',
    city: 'Nyeri',
    state: 'Nyeri County',
    country: 'Kenya',
    zip_code: '10100',
    created_at: '2026-07-04T12:00:00Z',
    updated_at: '2026-07-04T12:00:00Z'
  }
];

// Seed Buyer Wallets
export const seedBuyerWallets: BuyerWallet[] = [
  {
    id: 'wallet-b-alice',
    buyer_id: 'buyer-alice',
    balance: 15400.00,
    hold_balance: 1200.00,
    currency: 'KES',
    last_reconciliation_at: '2026-07-13T00:00:00Z',
    created_at: '2026-07-01T10:00:00Z',
    updated_at: '2026-07-13T09:00:00Z'
  },
  {
    id: 'wallet-b-corp',
    buyer_id: 'buyer-corp-safaricom',
    balance: 1450000.00,
    hold_balance: 235000.00,
    currency: 'KES',
    last_reconciliation_at: '2026-07-13T00:00:00Z',
    created_at: '2026-07-02T08:00:00Z',
    updated_at: '2026-07-13T10:00:00Z'
  },
  {
    id: 'wallet-b-knh',
    buyer_id: 'buyer-inst-knh',
    balance: 0.00,
    hold_balance: 0.00,
    currency: 'KES',
    last_reconciliation_at: null,
    created_at: '2026-07-05T14:00:00Z',
    updated_at: '2026-07-05T14:00:00Z'
  }
];

// Seed Wallet Transactions
export const seedBuyerWalletTransactions: BuyerWalletTransaction[] = [
  {
    id: 'trans-b-alice-deposit',
    wallet_id: 'wallet-b-alice',
    transaction_type: 'Credit',
    amount: 20000.00,
    previous_balance: 0.00,
    current_balance: 20000.00,
    reference_type: 'Promo',
    reference_id: 'buyer-alice',
    description: 'Initial deposit & cashback reward matching.',
    created_at: '2026-07-01T11:00:00Z'
  },
  {
    id: 'trans-b-alice-debit',
    wallet_id: 'wallet-b-alice',
    transaction_type: 'Debit',
    amount: 4600.00,
    previous_balance: 20000.00,
    current_balance: 15400.00,
    reference_type: 'Purchase',
    reference_id: 'buyer-alice',
    description: 'Authorized payment checkout for Order #OB-88203.',
    created_at: '2026-07-04T15:00:00Z'
  }
];

// Seed Refunds
export const seedBuyerRefunds: BuyerRefund[] = [
  {
    id: 'refund-b-alice-1',
    buyer_id: 'buyer-alice',
    order_id: 'order-sample-1',
    wallet_transaction_id: null,
    amount: 1500.00,
    refund_status: 'Approved',
    reason: 'Product return for minor scratch on water kettle.',
    processed_at: '2026-07-08T10:00:00Z',
    created_at: '2026-07-07T12:00:00Z',
    updated_at: '2026-07-08T10:00:00Z'
  }
];

// Seed Credits
export const seedBuyerCredits: BuyerCredit[] = [
  {
    id: 'credit-b-alice-promo',
    buyer_id: 'buyer-alice',
    credit_type: 'Promo',
    amount: 1000.00,
    expiry_date: '2026-12-31T23:59:59Z',
    is_active: true,
    created_at: '2026-07-01T10:00:00Z',
    updated_at: '2026-07-01T10:00:00Z'
  }
];

// Seed Vouchers
export const seedBuyerVouchers: BuyerVoucher[] = [
  {
    id: 'voucher-welcome',
    buyer_id: 'buyer-alice',
    code: 'WELCOME500',
    discount_type: 'Fixed',
    discount_value: 500.00,
    expiry_date: '2026-08-01T00:00:00Z',
    is_used: true,
    created_at: '2026-07-01T10:00:00Z',
    updated_at: '2026-07-04T15:00:00Z'
  },
  {
    id: 'voucher-corp-mega',
    buyer_id: null,
    code: 'SAFEBIZ10',
    discount_type: 'Percentage',
    discount_value: 10.00,
    expiry_date: '2026-12-31T23:59:59Z',
    is_used: false,
    created_at: '2026-07-02T08:00:00Z',
    updated_at: '2026-07-02T08:00:00Z'
  }
];

// Seed Shopping Carts
export const seedShoppingCarts: ShoppingCart[] = [
  {
    id: 'cart-b-alice',
    buyer_id: 'buyer-alice',
    created_at: '2026-07-01T10:00:00Z',
    updated_at: '2026-07-13T11:00:00Z'
  },
  {
    id: 'cart-b-corp',
    buyer_id: 'buyer-corp-safaricom',
    created_at: '2026-07-02T08:00:00Z',
    updated_at: '2026-07-13T10:30:00Z'
  }
];

// Seed Shopping Cart Items
export const seedShoppingCartItems: ShoppingCartItem[] = [
  {
    id: 'item-b-alice-cart-1',
    cart_id: 'cart-b-alice',
    product_id: 'prod-microwave', // Connects to Joe's wholesale micro
    quantity: 1,
    added_at: '2026-07-13T10:00:00Z',
    override_price: null
  },
  {
    id: 'item-b-corp-cart-1',
    cart_id: 'cart-b-corp',
    product_id: 'prod-smart-bulb',
    quantity: 50,
    added_at: '2026-07-13T09:00:00Z',
    override_price: 1350.00 // Discounted flash sale or bulk override
  }
];

// Seed Saved Items
export const seedSavedItems: SavedItem[] = [
  {
    id: 'saved-alice-1',
    buyer_id: 'buyer-alice',
    product_id: 'prod-smart-bulb',
    quantity: 4,
    saved_at: '2026-07-05T14:00:00Z'
  }
];

// Seed Recently Viewed
export const seedRecentlyViewed: BuyerRecentlyViewed[] = [
  {
    id: 'recent-alice-1',
    buyer_id: 'buyer-alice',
    product_id: 'prod-kettle',
    viewed_at: '2026-07-13T10:45:00Z'
  }
];

// Seed Product Comparisons
export const seedProductComparisons: ProductComparison[] = [
  {
    id: 'compare-alice-1',
    buyer_id: 'buyer-alice',
    product_ids: ['prod-kettle', 'prod-microwave'],
    created_at: '2026-07-13T10:50:00Z'
  }
];

// Seed Buyer Orders
export const seedBuyerOrders: BuyerOrder[] = [
  {
    id: 'order-sample-1',
    buyer_id: 'buyer-alice',
    merchant_id: 'merchant-joe',
    order_status: 'Delivered',
    total_amount: 4600.00,
    escrow_status: 'Released',
    payment_status: 'Paid',
    created_at: '2026-07-04T15:00:00Z',
    updated_at: '2026-07-06T10:00:00Z',
    created_by: 'user-buyer',
    updated_by: 'user-courier',
    deleted_at: null
  },
  {
    id: 'order-sample-2',
    buyer_id: 'buyer-alice',
    merchant_id: 'merchant-apex',
    order_status: 'Processing',
    total_amount: 15400.00,
    escrow_status: 'Held',
    payment_status: 'Paid',
    created_at: '2026-07-12T09:00:00Z',
    updated_at: '2026-07-12T09:05:00Z',
    created_by: 'user-buyer',
    updated_by: 'user-buyer',
    deleted_at: null
  }
];

// Seed Order Items
export const seedBuyerOrderItems: BuyerOrderItem[] = [
  {
    id: 'orderitem-1',
    order_id: 'order-sample-1',
    product_id: 'prod-kettle',
    quantity: 1,
    unit_price: 4600.00,
    subtotal: 4600.00,
    created_at: '2026-07-04T15:00:00Z'
  },
  {
    id: 'orderitem-2',
    order_id: 'order-sample-2',
    product_id: 'prod-microwave',
    quantity: 1,
    unit_price: 15400.00,
    subtotal: 15400.00,
    created_at: '2026-07-12T09:00:00Z'
  }
];

// Seed Order Status History
export const seedBuyerOrderStatusHistory: BuyerOrderStatusHistory[] = [
  {
    id: 'orderhist-1',
    order_id: 'order-sample-1',
    previous_status: 'Pending',
    new_status: 'Paid',
    reason: 'Payment confirmed via MPesa Wallet API.',
    changed_by: 'user-buyer',
    created_at: '2026-07-04T15:01:00Z'
  },
  {
    id: 'orderhist-2',
    order_id: 'order-sample-1',
    previous_status: 'Paid',
    new_status: 'Delivered',
    reason: 'Field agent confirmed dropoff signature verified.',
    changed_by: 'user-courier',
    created_at: '2026-07-06T10:00:00Z'
  }
];

// Seed Returns
export const seedBuyerReturns: BuyerReturn[] = [
  {
    id: 'return-alice-1',
    order_id: 'order-sample-1',
    return_status: 'Processed',
    reason: 'Kettle handle had minor delivery paint scratch.',
    refund_amount_allocated: 1500.00,
    created_at: '2026-07-07T12:00:00Z',
    updated_at: '2026-07-08T10:00:00Z'
  }
];

// Seed Cancellations
export const seedBuyerCancellations: BuyerCancellation[] = [];

// Seed Reservations
export const seedBuyerReservations: BuyerReservation[] = [
  {
    id: 'res-alice-1',
    buyer_id: 'buyer-alice',
    product_id: 'prod-smart-bulb',
    reservation_amount: 1200.00,
    outstanding_balance: 10800.00,
    expiry_date: '2026-07-20T12:00:00Z',
    status: 'Active',
    merchant_approval: 'Approved',
    created_at: '2026-07-10T12:00:00Z',
    updated_at: '2026-07-10T14:30:00Z'
  }
];

// Seed Reservation Payments
export const seedReservationPayments: ReservationPayment[] = [
  {
    id: 'res-payment-1',
    reservation_id: 'res-alice-1',
    amount: 1200.00,
    payment_method: 'Wallet Ledger Check',
    transaction_reference: 'RES-OB-291083',
    created_at: '2026-07-10T12:00:00Z'
  }
];

// Seed Reservation Extensions
export const seedReservationExtensions: ReservationExtension[] = [];

// Seed Disputes
export const seedBuyerDisputes: BuyerDispute[] = [
  {
    id: 'dispute-b-alice-1',
    buyer_id: 'buyer-alice',
    order_id: 'order-sample-2',
    merchant_id: 'merchant-apex',
    reason: 'Delay in order shipping SLA. Merchant is non-responsive on CRM chat panel.',
    dispute_status: 'Open',
    escrow_hold_active: true,
    resolution_notes: null,
    created_at: '2026-07-13T09:00:00Z',
    updated_at: '2026-07-13T09:00:00Z'
  }
];

// Seed Dispute Messages
export const seedBuyerDisputeMessages: BuyerDisputeMessage[] = [
  {
    id: 'dispmess-1',
    dispute_id: 'dispute-b-alice-1',
    sender_type: 'Buyer',
    sender_id: 'user-buyer',
    message: 'I paid for immediate dispatch but Apex Tech has not scheduled a courier in 24 hours.',
    created_at: '2026-07-13T09:05:00Z'
  },
  {
    id: 'dispmess-2',
    dispute_id: 'dispute-b-alice-1',
    sender_type: 'System',
    sender_id: 'user-admin',
    message: 'Safe Buy Escrow Hold activated. 15,400.00 KES locked in secure trust account.',
    created_at: '2026-07-13T09:06:00Z'
  }
];

// Seed Dispute Documents
export const seedBuyerDisputeDocuments: BuyerDisputeDocument[] = [
  {
    id: 'dispdoc-1',
    dispute_id: 'dispute-b-alice-1',
    document_name: 'receipt_checkout.pdf',
    document_url: 'disputes/docs/receipt_checkout.pdf',
    created_at: '2026-07-13T09:05:00Z'
  }
];

// Seed Dispute Outcomes
export const seedBuyerDisputeOutcomes: BuyerDisputeOutcome[] = [];

// Seed Product Reviews
export const seedBuyerReviews: BuyerReview[] = [
  {
    id: 'review-b-alice-1',
    buyer_id: 'buyer-alice',
    product_id: 'prod-kettle',
    rating: 4,
    comment: 'Great water heater. Boils exceptionally quickly, though the power cord is a bit short.',
    is_verified_purchase: true,
    created_at: '2026-07-06T12:00:00Z',
    updated_at: '2026-07-06T12:00:00Z'
  }
];

// Seed Merchant Ratings
export const seedBuyerRatings: BuyerRating[] = [
  {
    id: 'rating-b-alice-joe',
    buyer_id: 'buyer-alice',
    merchant_id: 'merchant-joe',
    rating: 5,
    review_text: 'Joe wholesale is highly professional. They fulfilled my kitchen equipment orders on time.',
    created_at: '2026-07-06T12:05:00Z',
    updated_at: '2026-07-06T12:05:00Z'
  }
];

// Seed Trust Scores
export const seedBuyerTrustScores: BuyerTrustScore[] = [
  {
    buyer_id: 'buyer-alice',
    trust_score: 98,
    total_purchases: 5,
    cancelled_orders: 0,
    failed_payments: 0,
    disputes_filed: 1,
    abuse_flags: 0,
    updated_at: '2026-07-13T09:00:00Z'
  },
  {
    buyer_id: 'buyer-corp-safaricom',
    trust_score: 100,
    total_purchases: 45,
    cancelled_orders: 1,
    failed_payments: 0,
    disputes_filed: 0,
    abuse_flags: 0,
    updated_at: '2026-07-13T10:00:00Z'
  },
  {
    buyer_id: 'buyer-inst-knh',
    trust_score: 85,
    total_purchases: 10,
    cancelled_orders: 2,
    failed_payments: 1,
    disputes_filed: 0,
    abuse_flags: 0,
    updated_at: '2026-07-13T11:00:00Z'
  }
];

// Seed Warnings
export const seedBuyerWarningHistory: BuyerWarningHistory[] = [];

// Seed Wishlists
export const seedBuyerWishlists: BuyerWishlist[] = [
  {
    id: 'wish-alice-home',
    buyer_id: 'buyer-alice',
    name: 'Kitchen Renovation Co.',
    is_public: false,
    created_at: '2026-07-01T10:15:00Z',
    updated_at: '2026-07-01T10:15:00Z'
  }
];

// Seed Campaigns Enrolled
export const seedBuyerCampaigns: BuyerCampaign[] = [
  {
    id: 'camp-enrol-1',
    buyer_id: 'buyer-alice',
    campaign_id: 'camp-july-electronics',
    participation_status: 'Enrolled',
    joined_at: '2026-07-05T09:00:00Z'
  }
];

// Seed Coupon Usages
export const seedBuyerCouponUsage: BuyerCouponUsage[] = [
  {
    id: 'coupon-use-1',
    buyer_id: 'buyer-alice',
    coupon_code: 'WELCOME500',
    discount_applied: 500.00,
    order_id: 'order-sample-1',
    used_at: '2026-07-04T15:00:00Z'
  }
];

// Seed Flash Sale Telemetry
export const seedBuyerFlashSaleActivity: BuyerFlashSaleActivity[] = [];

// Seed Buyer Notifications
export const seedBuyerNotifications: BuyerNotification[] = [
  {
    id: 'notif-b-alice-1',
    buyer_id: 'buyer-alice',
    title: 'Wallet Fund Confirmation',
    message: 'Your wallet has been credited with 20,000 KES from Bank Transfer.',
    notification_type: 'Billing',
    is_read: true,
    created_at: '2026-07-01T11:00:00Z'
  },
  {
    id: 'notif-b-alice-2',
    buyer_id: 'buyer-alice',
    title: 'Escrow Hold Activated',
    message: 'A secure escrow dispute has been logged for Order #OB-291823.',
    notification_type: 'Order',
    is_read: false,
    created_at: '2026-07-13T09:06:00Z'
  }
];

// Seed Purchase Statistics
export const seedBuyerPurchaseStatistics: BuyerPurchaseStatistics[] = [
  {
    buyer_id: 'buyer-alice',
    total_spend: 20000.00,
    total_orders: 2,
    average_order_value: 10000.00,
    last_purchase_date: '2026-07-12T09:00:00Z'
  },
  {
    buyer_id: 'buyer-corp-safaricom',
    total_spend: 4850000.00,
    total_orders: 45,
    average_order_value: 107777.77,
    last_purchase_date: '2026-07-13T10:00:00Z'
  }
];

// Seed Spending Patterns
export const seedBuyerSpendingPatterns: BuyerSpendingPattern[] = [
  {
    id: 'spend-alice-appliances',
    buyer_id: 'buyer-alice',
    category_name: 'Domestic Appliances',
    spend_amount: 15400.00,
    percentage_of_total: 77.00,
    updated_at: '2026-07-13T10:00:00Z'
  },
  {
    id: 'spend-alice-cooking',
    buyer_id: 'buyer-alice',
    category_name: 'Kitchen Utensils',
    spend_amount: 4600.00,
    percentage_of_total: 23.00,
    updated_at: '2026-07-13T10:00:00Z'
  }
];

// Seed Conversion Metrics
export const seedBuyerConversionMetrics: BuyerConversionMetrics[] = [
  {
    buyer_id: 'buyer-alice',
    cart_additions: 12,
    checkouts_initiated: 4,
    checkouts_completed: 2,
    conversion_rate: 16.67,
    updated_at: '2026-07-13T11:00:00Z'
  },
  {
    buyer_id: 'buyer-corp-safaricom',
    cart_additions: 80,
    checkouts_initiated: 48,
    checkouts_completed: 45,
    conversion_rate: 56.25,
    updated_at: '2026-07-13T11:00:00Z'
  }
];

// Seed Predictive CLV
export const seedBuyerLifetimeValue: BuyerLifetimeValue[] = [
  {
    buyer_id: 'buyer-alice',
    clv_score: 180000.00,
    retention_score: 82.50,
    churn_probability: 17.50,
    updated_at: '2026-07-13T11:00:00Z'
  },
  {
    buyer_id: 'buyer-corp-safaricom',
    clv_score: 12500000.00,
    retention_score: 99.10,
    churn_probability: 0.90,
    updated_at: '2026-07-13T11:00:00Z'
  }
];

// Aggregator function to enrich the DB State
export const enrichDbStateWithBms = (baseState: any): any => {
  return {
    ...baseState,
    buyers: [...seedBuyers],
    buyer_profiles: [...seedBuyerProfiles],
    buyer_contacts: [...seedBuyerContacts],
    buyer_addresses: [...seedBuyerAddresses],
    buyer_status_history: [...seedBuyerStatusHistory],
    buyer_preferences: [...seedBuyerPreferences],
    buyer_recipients: [...seedBuyerRecipients],
    recipient_addresses: [...seedRecipientAddresses],
    buyer_wallets: [...seedBuyerWallets],
    buyer_wallet_transactions: [...seedBuyerWalletTransactions],
    buyer_refunds: [...seedBuyerRefunds],
    buyer_credits: [...seedBuyerCredits],
    buyer_vouchers: [...seedBuyerVouchers],
    shopping_carts: [...seedShoppingCarts],
    shopping_cart_items: [...seedShoppingCartItems],
    saved_items: [...seedSavedItems],
    buyer_recently_viewed: [...seedRecentlyViewed],
    product_comparisons: [...seedProductComparisons],
    buyer_orders: [...seedBuyerOrders],
    buyer_order_items: [...seedBuyerOrderItems],
    buyer_order_status_history: [...seedBuyerOrderStatusHistory],
    buyer_returns: [...seedBuyerReturns],
    buyer_cancellations: [...seedBuyerCancellations],
    buyer_reservations: [...seedBuyerReservations],
    reservation_payments: [...seedReservationPayments],
    reservation_extensions: [...seedReservationExtensions],
    buyer_disputes: [...seedBuyerDisputes],
    buyer_dispute_messages: [...seedBuyerDisputeMessages],
    buyer_dispute_documents: [...seedBuyerDisputeDocuments],
    buyer_dispute_outcomes: [...seedBuyerDisputeOutcomes],
    buyer_reviews: [...seedBuyerReviews],
    buyer_ratings: [...seedBuyerRatings],
    buyer_trust_scores: [...seedBuyerTrustScores],
    buyer_warning_history: [...seedBuyerWarningHistory],
    buyer_wishlists: [...seedBuyerWishlists],
    buyer_campaigns: [...seedBuyerCampaigns],
    buyer_coupon_usage: [...seedBuyerCouponUsage],
    buyer_flash_sale_activity: [...seedBuyerFlashSaleActivity],
    buyer_notifications: [...seedBuyerNotifications],
    buyer_purchase_statistics: [...seedBuyerPurchaseStatistics],
    buyer_spending_patterns: [...seedBuyerSpendingPatterns],
    buyer_conversion_metrics: [...seedBuyerConversionMetrics],
    buyer_lifetime_value: [...seedBuyerLifetimeValue]
  };
};
