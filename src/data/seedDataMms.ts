/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Merchant, MerchantProfile, MerchantContact, MerchantUser, 
  MerchantBranch, MerchantStore, MerchantWallet, MerchantWalletTransaction, 
  MerchantSettlement, MerchantCategory, MerchantProduct, MerchantInventory, 
  MerchantInventoryMovement, FlashSaleCampaign, FlashSaleItem, MerchantDispute, 
  MerchantReview, MerchantKpi 
} from '../types';

// Helper to generate UUID-like strings
const generateId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// Seed Merchant Master Entities
export const seedMerchants: Merchant[] = [
  {
    id: 'merchant-joe',
    owner_id: 'user-merchant', // Connects to Joseph Ndirangu from Identity seeds
    name: "Joe's Wholesale Ltd",
    registration_type: 'Limited Company',
    status: 'Active',
    created_at: '2026-07-03T11:00:00Z',
    updated_at: '2026-07-12T14:20:00Z',
    deleted_at: null,
    created_by: 'user-merchant',
    updated_by: 'user-merchant'
  },
  {
    id: 'merchant-apex',
    owner_id: 'user-locked', // Simulated owner is currently locked for compliance
    name: 'Apex Tech Distributors',
    registration_type: 'Partnership',
    status: 'Suspended',
    created_at: '2026-07-05T09:00:00Z',
    updated_at: '2026-07-13T11:00:00Z',
    deleted_at: null,
    created_by: 'user-admin',
    updated_by: 'user-compliance'
  },
  {
    id: 'merchant-green',
    owner_id: 'user-buyer', // Simulated owner onboarding
    name: 'Green Field Organics',
    registration_type: 'Sole Proprietor',
    status: 'PendingVerification',
    created_at: '2026-07-10T15:45:00Z',
    updated_at: '2026-07-10T15:45:00Z',
    deleted_at: null,
    created_by: 'user-buyer',
    updated_by: 'user-buyer'
  }
];

// Seed Merchant Corporate Profiles
export const seedMerchantProfiles: MerchantProfile[] = [
  {
    id: 'profile-m-joe',
    merchant_id: 'merchant-joe',
    description: 'Premier wholesale supplier of domestic appliances, fast-moving consumer goods, and electrical equipment across East Africa.',
    year_established: 2019,
    employee_count: 45,
    website_url: 'https://joeswholesale.co.ke',
    registration_number: 'PVT-LTD-CPR/2019/10293',
    created_at: '2026-07-03T11:15:00Z',
    updated_at: '2026-07-03T11:15:00Z'
  },
  {
    id: 'profile-m-apex',
    merchant_id: 'merchant-apex',
    description: 'Importer and bulk supplier of high-grade technical computing workstations, networks, and smart home appliances.',
    year_established: 2021,
    employee_count: 12,
    website_url: 'https://apextech.co.ke',
    registration_number: 'PRT-REG/2021/48291',
    created_at: '2026-07-05T09:10:00Z',
    updated_at: '2026-07-05T09:10:00Z'
  },
  {
    id: 'profile-m-green',
    merchant_id: 'merchant-green',
    description: 'Farm-to-fork certified organic produce distributor sourcing direct from sustainable agricultural cooperatives.',
    year_established: 2025,
    employee_count: 4,
    website_url: null,
    registration_number: 'BN-REG-882931',
    created_at: '2026-07-10T16:00:00Z',
    updated_at: '2026-07-10T16:00:00Z'
  }
];

// Seed Contacts
export const seedMerchantContacts: MerchantContact[] = [
  {
    id: 'contact-joe-ops',
    merchant_id: 'merchant-joe',
    contact_type: 'Operations',
    full_name: 'Joseph Ndirangu',
    email: 'sales@joeswholesale.co.ke',
    phone: '+254733445566',
    created_at: '2026-07-03T11:15:00Z',
    updated_at: '2026-07-03T11:15:00Z'
  },
  {
    id: 'contact-joe-billing',
    merchant_id: 'merchant-joe',
    contact_type: 'Billing',
    full_name: 'Monicah Wairimu',
    email: 'accounts@joeswholesale.co.ke',
    phone: '+254733445588',
    created_at: '2026-07-04T08:00:00Z',
    updated_at: '2026-07-04T08:00:00Z'
  },
  {
    id: 'contact-apex-support',
    merchant_id: 'merchant-apex',
    contact_type: 'Support',
    full_name: 'Bob Otieno',
    email: 'support@apextech.co.ke',
    phone: '+254755667788',
    created_at: '2026-07-05T09:15:00Z',
    updated_at: '2026-07-05T09:15:00Z'
  }
];

// Seed Merchant User Relations
export const seedMerchantUsers: MerchantUser[] = [
  {
    merchant_id: 'merchant-joe',
    user_id: 'user-merchant',
    role_code: 'MERCHANT_OWNER',
    is_primary: true,
    created_at: '2026-07-03T11:00:00Z',
    updated_at: '2026-07-03T11:00:00Z'
  },
  {
    merchant_id: 'merchant-apex',
    user_id: 'user-locked',
    role_code: 'MERCHANT_OWNER',
    is_primary: true,
    created_at: '2026-07-05T09:00:00Z',
    updated_at: '2026-07-05T09:00:00Z'
  }
];

// Seed Branches
export const seedMerchantBranches: MerchantBranch[] = [
  {
    id: 'branch-joe-hq',
    merchant_id: 'merchant-joe',
    name: "Joe's Wholesale HQ",
    address: 'Industrial Area, Block G, Enterprise Road, Nairobi',
    latitude: -1.298210,
    longitude: 36.842910,
    city: 'Nairobi',
    state: 'Nairobi County',
    country: 'Kenya',
    is_hq: true,
    created_at: '2026-07-03T11:20:00Z',
    updated_at: '2026-07-03T11:20:00Z'
  },
  {
    id: 'branch-joe-westlands',
    merchant_id: 'merchant-joe',
    name: 'Joe Retail - Westlands',
    address: 'Mvuli Road, Near Mall, Westlands',
    latitude: -1.261290,
    longitude: 36.801290,
    city: 'Nairobi',
    state: 'Nairobi County',
    country: 'Kenya',
    is_hq: false,
    created_at: '2026-07-06T10:00:00Z',
    updated_at: '2026-07-06T10:00:00Z'
  },
  {
    id: 'branch-apex-hq',
    merchant_id: 'merchant-apex',
    name: 'Apex Central Hub',
    address: 'Kimathi Street, Safi Plaza Room 14, Nairobi',
    latitude: -1.282120,
    longitude: 36.824210,
    city: 'Nairobi',
    state: 'Nairobi County',
    country: 'Kenya',
    is_hq: true,
    created_at: '2026-07-05T09:20:00Z',
    updated_at: '2026-07-05T09:20:00Z'
  }
];

// Seed Stores
export const seedMerchantStores: MerchantStore[] = [
  {
    id: 'store-joe',
    merchant_id: 'merchant-joe',
    slug: 'joes-wholesale',
    name: "Joe's Premium Outlet",
    description: 'Get deep wholesale discounts on premium electronics, solar converters, refrigerators, and corporate kitchenware.',
    is_active: true,
    created_at: '2026-07-03T11:30:00Z',
    updated_at: '2026-07-03T11:30:00Z'
  },
  {
    id: 'store-apex',
    merchant_id: 'merchant-apex',
    slug: 'apex-tech',
    name: 'Apex Workstations',
    description: 'Commercial computers, network hubs, servers, and visual processing displays.',
    is_active: false,
    created_at: '2026-07-05T09:30:00Z',
    updated_at: '2026-07-13T11:00:00Z'
  }
];

// Seed Wallets
export const seedMerchantWallets: MerchantWallet[] = [
  {
    id: 'wallet-joe',
    merchant_id: 'merchant-joe',
    balance: 785230.50,
    hold_balance: 45000.00, // Locked in active customer disputes
    currency: 'KES',
    last_reconciliation_at: '2026-07-13T00:00:00Z',
    created_at: '2026-07-03T11:00:00Z',
    updated_at: '2026-07-13T09:00:00Z'
  },
  {
    id: 'wallet-apex',
    merchant_id: 'merchant-apex',
    balance: 14500.00,
    hold_balance: 120000.00, // Large hold due to business suspension reviews
    currency: 'KES',
    last_reconciliation_at: '2026-07-10T00:00:00Z',
    created_at: '2026-07-05T09:00:00Z',
    updated_at: '2026-07-13T11:00:00Z'
  },
  {
    id: 'wallet-green',
    merchant_id: 'merchant-green',
    balance: 0.00,
    hold_balance: 0.00,
    currency: 'KES',
    last_reconciliation_at: null,
    created_at: '2026-07-10T15:45:00Z',
    updated_at: '2026-07-10T15:45:00Z'
  }
];

// Wallet Double-Entry Transactions
export const seedMerchantWalletTransactions: MerchantWalletTransaction[] = [
  {
    id: 'tx-m-001',
    wallet_id: 'wallet-joe',
    transaction_type: 'Credit',
    amount: 145000.00,
    previous_balance: 640230.50,
    current_balance: 785230.50,
    reference_type: 'Order_Escrow_Payout',
    reference_id: generateId(),
    description: 'Released escrow vault for Order #SB-88291 after successful delivery and Inspection matching.',
    created_at: '2026-07-13T09:00:00Z'
  },
  {
    id: 'tx-m-002',
    wallet_id: 'wallet-joe',
    transaction_type: 'Debit',
    amount: 500000.00,
    previous_balance: 1140230.50,
    current_balance: 640230.50,
    reference_type: 'Settlement_Debit',
    reference_id: generateId(),
    description: 'Settlement payout request #MMS-SET-829. Transferred to Co-operative Bank Acc #...9102.',
    created_at: '2026-07-12T10:00:00Z'
  }
];

// Seed Payout Settlings
export const seedMerchantSettlements: MerchantSettlement[] = [
  {
    id: 'settlement-joe-1',
    merchant_id: 'merchant-joe',
    amount: 500000.00,
    settlement_status: 'Settled',
    bank_account_id: generateId(),
    payout_date: '2026-07-12T15:00:00Z',
    success_fees_deducted: 12500.00, // 2.5% platform cut
    created_at: '2026-07-12T10:00:00Z',
    updated_at: '2026-07-12T15:00:00Z'
  },
  {
    id: 'settlement-joe-pending',
    merchant_id: 'merchant-joe',
    amount: 250000.00,
    settlement_status: 'Processing',
    bank_account_id: generateId(),
    payout_date: null,
    success_fees_deducted: 6250.00,
    created_at: '2026-07-13T08:00:00Z',
    updated_at: '2026-07-13T08:30:00Z'
  }
];

// Seed Categories
export const seedMerchantCategories: MerchantCategory[] = [
  { id: 'cat-electronics', name: 'Electronics & Gadgets', slug: 'electronics-gadgets', parent_id: null, created_at: '2026-07-01T00:00:00Z' },
  { id: 'cat-appliances', name: 'Kitchen & Home Appliances', slug: 'home-appliances', parent_id: null, created_at: '2026-07-01T00:00:00Z' },
  { id: 'cat-solar', name: 'Solar & Clean Energy', slug: 'solar-energy', parent_id: 'cat-electronics', created_at: '2026-07-02T00:00:00Z' },
  { id: 'cat-organic', name: 'Organic Foods & Agriculture', slug: 'organic-agriculture', parent_id: null, created_at: '2026-07-02T00:00:00Z' }
];

// Seed Product Catalog
export const seedMerchantProducts: MerchantProduct[] = [
  {
    id: 'prod-solar-panel',
    merchant_id: 'merchant-joe',
    category_id: 'cat-solar',
    sku: 'SB-MMS-SLR-320W',
    name: 'Green Power Solar Panel (320W)',
    slug: 'green-power-solar-panel-320w',
    description: 'High-efficiency monocrystalline solar panel, pre-vetted with certified weather durability and full escrow buyer protection.',
    price: 45000.00,
    product_type: 'Physical',
    status: 'Published',
    created_at: '2026-07-10T10:00:00Z',
    updated_at: '2026-07-10T12:00:00Z'
  },
  {
    id: 'prod-clean-stove',
    merchant_id: 'merchant-joe',
    category_id: 'cat-appliances',
    sku: 'SB-MMS-STV-ECO',
    name: 'Eco-Clean Ethanol Double Burner',
    slug: 'eco-clean-ethanol-double-burner',
    description: 'Smokeless stove with fast ignition and temperature throttling knobs.',
    price: 12000.00,
    product_type: 'Physical',
    status: 'Published',
    created_at: '2026-07-10T10:00:00Z',
    updated_at: '2026-07-10T12:00:00Z'
  },
  {
    id: 'prod-solar-inv',
    merchant_id: 'merchant-joe',
    category_id: 'cat-solar',
    sku: 'SB-MMS-SLR-5KVA',
    name: 'Safe-Power 5KVA Hybrid Solar Inverter',
    slug: 'safe-power-5kva-hybrid-solar-inverter',
    description: 'Commercial grade hybrid solar converter with smart load management, dual MPPT inputs, and Wi-Fi telematics logger.',
    price: 125000.00,
    product_type: 'Physical',
    status: 'Published',
    created_at: '2026-07-04T10:00:00Z',
    updated_at: '2026-07-04T12:00:00Z'
  },
  {
    id: 'prod-smart-fridge',
    merchant_id: 'merchant-joe',
    category_id: 'cat-appliances',
    sku: 'SB-MMS-FRG-450L',
    name: 'Aero-Cool 450L Double-Door Smart Refrigerator',
    slug: 'aero-cool-450l-double-door-smart-refrigerator',
    description: 'No-frost digital inverter refrigerator with smart touch display, internal water dispenser, and custom low-voltage safety coils.',
    price: 85000.00,
    product_type: 'Physical',
    status: 'Published',
    created_at: '2026-07-04T11:00:00Z',
    updated_at: '2026-07-04T11:00:00Z'
  },
  {
    id: 'prod-workstation',
    merchant_id: 'merchant-apex',
    category_id: 'cat-electronics',
    sku: 'SB-MMS-COMP-WS32',
    name: 'Apex Core-32 Heavy Workstation PC',
    slug: 'apex-core-32-heavy-workstation-pc',
    description: 'High-performance visual processing workstation packed with 128GB DDR5 RAM, 4TB NVMe SSD, and specialized neural chip acceleration.',
    price: 320000.00,
    product_type: 'Physical',
    status: 'Draft', // Draft or Blocked during suspension
    created_at: '2026-07-05T10:00:00Z',
    updated_at: '2026-07-13T11:00:00Z'
  },
  {
    id: 'prod-organic-avocado',
    merchant_id: 'merchant-green',
    category_id: 'cat-organic',
    sku: 'SB-MMS-FOOD-AVO',
    name: 'Hass Certified Organic Avocado (Box of 24)',
    slug: 'hass-organic-avocado-box-24',
    description: 'Grade-A export quality Hass avocados handpicked from small-scale certified agricultural farms in Central Kenya.',
    price: 1200.00,
    product_type: 'Physical',
    status: 'Draft', // Pending KYC verification, merchant cannot publish yet
    created_at: '2026-07-10T16:15:00Z',
    updated_at: '2026-07-10T16:15:00Z'
  }
];

// Seed Warehouses Inventory
export const seedMerchantInventory: MerchantInventory[] = [
  {
    id: 'inv-solar-joe',
    product_id: 'prod-solar-inv',
    quantity: 18,
    reorder_level: 3,
    location_id: 'branch-joe-hq',
    warehouse_name: 'Main Storage Room A',
    created_at: '2026-07-04T10:05:00Z',
    updated_at: '2026-07-13T09:00:00Z'
  },
  {
    id: 'inv-fridge-joe',
    product_id: 'prod-smart-fridge',
    quantity: 35,
    reorder_level: 5,
    location_id: 'branch-joe-hq',
    warehouse_name: 'Bulk Warehousing Bay 3',
    created_at: '2026-07-04T11:05:00Z',
    updated_at: '2026-07-04T11:05:00Z'
  },
  {
    id: 'inv-workstation-apex',
    product_id: 'prod-workstation',
    quantity: 2,
    reorder_level: 1,
    location_id: 'branch-apex-hq',
    warehouse_name: 'Tech Cage Safe 1',
    created_at: '2026-07-05T10:05:00Z',
    updated_at: '2026-07-05T10:05:00Z'
  }
];

export const seedMerchantInventoryMovements: MerchantInventoryMovement[] = [
  {
    id: 'mov-001',
    inventory_id: 'inv-solar-joe',
    movement_type: 'Inbound',
    quantity: 20,
    reason: 'Initial supplier delivery receipt.',
    reference_id: null,
    created_at: '2026-07-04T10:05:00Z'
  },
  {
    id: 'mov-002',
    inventory_id: 'inv-solar-joe',
    movement_type: 'Outbound',
    quantity: -2,
    reason: 'Fulfill customer Order #SB-88291.',
    reference_id: null,
    created_at: '2026-07-13T09:00:00Z'
  }
];

// Seed Flash Sales
export const seedFlashSaleCampaigns: FlashSaleCampaign[] = [
  {
    id: 'camp-solar-frenzy',
    merchant_id: 'merchant-joe',
    name: 'Mid-July Green Energy Flash Sale',
    start_time: '2026-07-15T12:00:00Z',
    end_time: '2026-07-15T18:00:00Z',
    status: 'Upcoming',
    created_at: '2026-07-13T10:00:00Z'
  }
];

export const seedFlashSaleItems: FlashSaleItem[] = [
  {
    id: 'fsi-solar-joe',
    campaign_id: 'camp-solar-frenzy',
    product_id: 'prod-solar-inv',
    promotional_price: 112000.00, // Overrides normal 125K price
    allocated_quantity: 5,
    sold_quantity: 0,
    max_per_user: 1,
    created_at: '2026-07-13T10:05:00Z'
  }
];

// Seed Disputes
export const seedMerchantDisputes: MerchantDispute[] = [
  {
    id: 'disp-001',
    merchant_id: 'merchant-joe',
    order_id: generateId(),
    user_id: 'user-buyer', // disputed by Alice Wanjiku
    reason: 'Incorrect inverter wire bundle accessories shipped in physical carton. Expected 50mm cable, received 25mm core.',
    dispute_status: 'UnderInvestigation',
    escrow_hold_active: true,
    resolution_notes: 'Compliance officer dispatched physical technician inspection to verify cables specification. Case holding payout.',
    created_at: '2026-07-12T16:00:00Z',
    updated_at: '2026-07-13T08:00:00Z'
  }
];

// Seed Reviews
export const seedMerchantReviews: MerchantReview[] = [
  {
    id: 'rev-001',
    merchant_id: 'merchant-joe',
    user_id: 'user-buyer',
    rating: 5,
    comment: 'Superb shipment speed, double wood crate packaging and excellent hybrid solar installation manuals included!',
    is_verified_purchase: true,
    created_at: '2026-07-11T12:00:00Z'
  },
  {
    id: 'rev-002',
    merchant_id: 'merchant-joe',
    user_id: 'user-buyer',
    rating: 4,
    comment: 'The smart fridge works perfectly, although courier delayed delivery by 3 hours. Great support service from Joe.',
    is_verified_purchase: true,
    created_at: '2026-07-12T14:00:00Z'
  }
];

// Seed KPIs Scorecards
export const seedMerchantKpis: MerchantKpi[] = [
  {
    merchant_id: 'merchant-joe',
    order_fulfillment_rate: 98.20,
    delivery_sla_score: 95.50,
    dispute_ratio: 0.85,
    average_fulfillment_time_seconds: 4500, // 1.25 Hours
    rating: 4.50,
    updated_at: '2026-07-13T11:00:00Z'
  },
  {
    merchant_id: 'merchant-apex',
    order_fulfillment_rate: 82.10,
    delivery_sla_score: 79.00,
    dispute_ratio: 12.50,
    average_fulfillment_time_seconds: 14400, // 4 Hours
    rating: 3.10,
    updated_at: '2026-07-13T11:00:00Z'
  },
  {
    merchant_id: 'merchant-green',
    order_fulfillment_rate: 100.00,
    delivery_sla_score: 100.00,
    dispute_ratio: 0.00,
    average_fulfillment_time_seconds: 0,
    rating: 5.00,
    updated_at: '2026-07-13T11:00:00Z'
  }
];

// Combine all seeds into the expanded DbState
export const enrichDbStateWithMms = (baseState: any): any => {
  return {
    ...baseState,
    merchants: [...seedMerchants],
    merchant_profiles: [...seedMerchantProfiles],
    merchant_contacts: [...seedMerchantContacts],
    merchant_users: [...seedMerchantUsers],
    merchant_branches: [...seedMerchantBranches],
    merchant_stores: [...seedMerchantStores],
    merchant_wallets: [...seedMerchantWallets],
    merchant_wallet_transactions: [...seedMerchantWalletTransactions],
    merchant_settlements: [...seedMerchantSettlements],
    merchant_categories: [...seedMerchantCategories],
    merchant_products: [...seedMerchantProducts],
    merchant_inventory: [...seedMerchantInventory],
    merchant_inventory_movements: [...seedMerchantInventoryMovements],
    flash_sale_campaigns: [...seedFlashSaleCampaigns],
    flash_sale_items: [...seedFlashSaleItems],
    merchant_disputes: [...seedMerchantDisputes],
    merchant_reviews: [...seedMerchantReviews],
    merchant_kpis: [...seedMerchantKpis]
  };
};
