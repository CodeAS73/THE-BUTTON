/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  DbState, Product, ProductCategory, ProductSubcategory, ProductBrand, ProductType,
  ProductVariant, ProductVariantAttribute, PimInventory, PimInventoryLocation, 
  PimInventoryMovement, DynamicPricingRule, ProductReservation, ProductInspection, 
  InspectionReport, ProductStatistics 
} from '../types';

export const seedProductCategories: ProductCategory[] = [
  {
    id: 'cat-elec',
    name: 'Electronics',
    slug: 'electronics',
    description: 'Smartphones, computers, smart home devices, and related consumer tech.',
    icon: 'Smartphone',
    is_active: true,
    created_at: '2026-07-01T08:00:00Z'
  },
  {
    id: 'cat-home',
    name: 'Home & Kitchen',
    slug: 'home-kitchen',
    description: 'Cooking gear, appliances, smart microwaves, furniture, and tools.',
    icon: 'Home',
    is_active: true,
    created_at: '2026-07-01T08:00:00Z'
  },
  {
    id: 'cat-vehicles',
    name: 'Vehicles & Automotive Spares',
    slug: 'vehicles-spares',
    description: 'Genuine spare parts, braking systems, and automotive accessories.',
    icon: 'Car',
    is_active: true,
    created_at: '2026-07-02T10:00:00Z'
  },
  {
    id: 'cat-fashion',
    name: 'Fashion & Apparel',
    slug: 'fashion-apparel',
    description: 'Clothing, athletic footwear, bags, and luxury accessories.',
    icon: 'Shirt',
    is_active: true,
    created_at: '2026-07-02T11:00:00Z'
  }
];

export const seedProductSubcategories: ProductSubcategory[] = [
  {
    id: 'subcat-smartphones',
    category_id: 'cat-elec',
    name: 'Smartphones',
    slug: 'smartphones',
    description: 'iOS and Android smartphone units.',
    is_active: true,
    created_at: '2026-07-01T08:30:00Z'
  },
  {
    id: 'subcat-microwaves',
    category_id: 'cat-home',
    name: 'Microwave Ovens',
    slug: 'microwaves',
    description: 'Inverter smart microwaves and standard ovens.',
    is_active: true,
    created_at: '2026-07-01T08:40:00Z'
  },
  {
    id: 'subcat-autospares',
    category_id: 'cat-vehicles',
    name: 'OEM Spares',
    slug: 'oem-spares',
    description: 'Original equipment manufacturer replacement components.',
    is_active: true,
    created_at: '2026-07-02T10:15:00Z'
  }
];

export const seedProductBrands: ProductBrand[] = [
  {
    id: 'brand-apple',
    name: 'Apple Inc.',
    slug: 'apple',
    logo_url: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=80&h=80&fit=crop',
    description: 'Premium smartphones, laptops, and consumer devices.',
    is_verified: true
  },
  {
    id: 'brand-lg',
    name: 'LG Electronics',
    slug: 'lg',
    logo_url: 'https://images.unsplash.com/photo-1546054454-aa26e2b734c7?w=80&h=80&fit=crop',
    description: 'High-quality home appliances and screens.',
    is_verified: true
  },
  {
    id: 'brand-toyota',
    name: 'Toyota Motors',
    slug: 'toyota',
    logo_url: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=80&h=80&fit=crop',
    description: 'World leading automotive manufacturer and spare parts supplier.',
    is_verified: true
  }
];

export const seedProductTypes: ProductType[] = [
  { id: 'type-physical-inspected', name: 'Physical (Requires Escrow Inspection)', is_physical: true, requires_inspection: true },
  { id: 'type-physical-std', name: 'Physical (Standard Delivery)', is_physical: true, requires_inspection: false },
  { id: 'type-digital', name: 'Digital/Service Asset', is_physical: false, requires_inspection: false }
];

export const seedProducts: Product[] = [
  {
    id: 'prod-iphone15',
    merchant_id: 'merchant-skyworld', // Connected to existing skyworld merchant user
    category_id: 'cat-elec',
    subcategory_id: 'subcat-smartphones',
    brand_id: 'brand-apple',
    type_id: 'type-physical-inspected',
    sku: 'IPH15PRO-256G',
    title: 'iPhone 15 Pro Max (Titanium Gray, 256GB)',
    slug: 'iphone-15-pro-max-256gb',
    short_description: 'Brand new factory sealed iPhone 15 Pro Max. Covered by SafeBuy pre-purchase inspection.',
    description: 'Unopened box of Apple iPhone 15 Pro Max. Features advanced titanium design, triple lens professional camera array, and A17 Pro high-performance gaming chipset.',
    status: 'Published',
    listing_tier: 'Premium',
    base_price: 165000.00,
    compare_at_price: 175000.00,
    created_at: '2026-07-03T10:00:00Z',
    updated_at: '2026-07-13T11:00:00Z'
  },
  {
    id: 'prod-microwave',
    merchant_id: 'merchant-skyworld',
    category_id: 'cat-home',
    subcategory_id: 'subcat-microwaves',
    brand_id: 'brand-lg',
    type_id: 'type-physical-std',
    sku: 'LGNEOCHEF-42L',
    title: 'LG NeoChef Inverter Microwave Oven (42 Liters)',
    slug: 'lg-neochef-microwave-42l',
    short_description: 'Smart Inverter microwave oven with anti-bacterial EasyClean lining.',
    description: 'Perfect for families, the LG NeoChef smart inverter technology delivers precise cooking power to reheat and defrost a wide range of foods faster than conventional models.',
    status: 'Published',
    listing_tier: 'Standard',
    base_price: 24500.00,
    compare_at_price: 28000.00,
    created_at: '2026-07-04T09:00:00Z',
    updated_at: '2026-07-12T15:00:00Z'
  },
  {
    id: 'prod-brakepads',
    merchant_id: 'merchant-autospares-ke', // Connected to standard auto-spares merchant
    category_id: 'cat-vehicles',
    subcategory_id: 'subcat-autospares',
    brand_id: 'brand-toyota',
    type_id: 'type-physical-inspected',
    sku: 'TOYOTA-OEM-04465YZZQ8',
    title: 'Toyota Genuine OEM Front Brake Pads (Hilux/Fortuner)',
    slug: 'toyota-oem-front-brake-pads-hilux',
    short_description: 'Direct replacement front brake pads offering optimal stopping performance.',
    description: '100% Genuine Toyota OEM front brake pads. Specially engineered to match Toyota brake calipers, ensuring smooth operation, zero vibration, and noise-free braking safety.',
    status: 'Published',
    listing_tier: 'Verified_Only',
    base_price: 8500.00,
    compare_at_price: 10000.00,
    created_at: '2026-07-05T14:30:00Z',
    updated_at: '2026-07-13T09:00:00Z'
  },
  {
    id: 'prod-car-inspect',
    merchant_id: 'merchant-autospares-ke',
    category_id: 'cat-vehicles',
    subcategory_id: 'subcat-autospares',
    brand_id: null,
    type_id: 'type-digital',
    sku: 'SB-VEHICLE-DIAGNOSE',
    title: 'Complete On-site Vehicle Computer Diagnostics & Inspection',
    slug: 'vehicle-diagnostics-inspection-service',
    short_description: 'Mobile mechanic on-site scanner report and structural chassis integrity check.',
    description: 'Digital service ticket covering bumper-to-bumper inspection of any car in Nairobi. Includes OBD2 error scan, battery health diagnosis, paint depth counterfeit panel test, and suspension audit.',
    status: 'Published',
    listing_tier: 'Standard',
    base_price: 6500.00,
    compare_at_price: null,
    created_at: '2026-07-06T11:00:00Z',
    updated_at: '2026-07-13T10:00:00Z'
  },
  {
    id: 'prod-draft-tv',
    merchant_id: 'merchant-skyworld',
    category_id: 'cat-elec',
    subcategory_id: 'subcat-smartphones',
    brand_id: 'brand-lg',
    type_id: 'type-physical-std',
    sku: 'LG-OLED-65C3',
    title: 'LG C3 65-inch OLED 4K Smart TV (Draft Listing)',
    slug: 'lg-oled-65c3-smart-tv',
    short_description: 'Draft listing for upcoming stock consignment.',
    description: 'Next generation OLED technology featuring infinite contrast ratios, Dolby Vision, and 120Hz high refresh rate gaming support.',
    status: 'Draft',
    listing_tier: 'Standard',
    base_price: 285000.00,
    compare_at_price: 320000.00,
    created_at: '2026-07-12T16:00:00Z',
    updated_at: '2026-07-12T16:00:00Z'
  },
  {
    id: 'prod-pending-mac',
    merchant_id: 'merchant-skyworld',
    category_id: 'cat-elec',
    subcategory_id: 'subcat-smartphones',
    brand_id: 'brand-apple',
    type_id: 'type-physical-inspected',
    sku: 'MACBOOK-M3-16GB',
    title: 'MacBook Pro 14-inch M3 Pro (16GB, 512GB SSD)',
    slug: 'macbook-pro-m3-pro-14in',
    short_description: 'Awaiting certified compliance physical inspection.',
    description: 'High-value laptop listed for priority escrow delivery. Requires pre-listing trusted picker validation before sales catalog publication.',
    status: 'Pending_Verification',
    listing_tier: 'Verified_Only',
    base_price: 295000.00,
    compare_at_price: null,
    created_at: '2026-07-13T08:00:00Z',
    updated_at: '2026-07-13T08:30:00Z'
  }
];

export const seedProductVariants: ProductVariant[] = [
  {
    id: 'var-iphone-gray',
    product_id: 'prod-iphone15',
    sku: 'IPH15PRO-256G-GRAY',
    title: 'Natural Titanium',
    price_override: null,
    is_active: true
  },
  {
    id: 'var-iphone-black',
    product_id: 'prod-iphone15',
    sku: 'IPH15PRO-256G-BLK',
    title: 'Space Black',
    price_override: 168000.00, // custom price premium for highly demanded space black
    is_active: true
  }
];

export const seedProductVariantAttributes: ProductVariantAttribute[] = [
  { id: 'vattr-1', variant_id: 'var-iphone-gray', attribute_name: 'Colour', attribute_value: 'Natural Titanium' },
  { id: 'vattr-2', variant_id: 'var-iphone-black', attribute_name: 'Colour', attribute_value: 'Space Black' }
];

export const seedInventoryLocations: PimInventoryLocation[] = [
  {
    id: 'loc-nbi-central',
    name: 'Nairobi Central Fulfillment Hub',
    code: 'NBI-MAIN',
    address: 'Mombasa Road, Block B, Warehouse 4',
    city: 'Nairobi',
    country: 'Kenya',
    is_active: true
  },
  {
    id: 'loc-mba-port',
    name: 'Mombasa Port Transit Facility',
    code: 'MSA-PORT',
    address: 'Shimanzi Industrial Area, Shed 12',
    city: 'Mombasa',
    country: 'Kenya',
    is_active: true
  }
];

export const seedInventories: PimInventory[] = [
  {
    id: 'inv-iphone-gray',
    product_id: 'prod-iphone15',
    variant_id: 'var-iphone-gray',
    location_id: 'loc-nbi-central',
    quantity_on_hand: 12,
    quantity_reserved: 2, // Isolated escrow reserves
    quantity_allocated: 1, // allocated for packaging
    reorder_point: 3,
    created_at: '2026-07-03T10:10:00Z',
    updated_at: '2026-07-13T11:00:00Z'
  },
  {
    id: 'inv-iphone-black',
    product_id: 'prod-iphone15',
    variant_id: 'var-iphone-black',
    location_id: 'loc-nbi-central',
    quantity_on_hand: 5,
    quantity_reserved: 0,
    quantity_allocated: 0,
    reorder_point: 2,
    created_at: '2026-07-03T10:15:00Z',
    updated_at: '2026-07-13T11:00:00Z'
  },
  {
    id: 'inv-microwave',
    product_id: 'prod-microwave',
    variant_id: null,
    location_id: 'loc-nbi-central',
    quantity_on_hand: 20,
    quantity_reserved: 3,
    quantity_allocated: 2,
    reorder_point: 5,
    created_at: '2026-07-04T09:10:00Z',
    updated_at: '2026-07-12T15:00:00Z'
  },
  {
    id: 'inv-brakepads',
    product_id: 'prod-brakepads',
    variant_id: null,
    location_id: 'loc-mba-port',
    quantity_on_hand: 40,
    quantity_reserved: 0,
    quantity_allocated: 0,
    reorder_point: 10,
    created_at: '2026-07-05T14:40:00Z',
    updated_at: '2026-07-13T09:00:00Z'
  }
];

export const seedInventoryMovements: PimInventoryMovement[] = [
  {
    id: 'mv-iphone-init',
    inventory_id: 'inv-iphone-gray',
    movement_type: 'Stock_In',
    quantity: 15,
    reference_id: null,
    notes: 'Initial consignment stock check-in.',
    created_at: '2026-07-03T10:10:00Z'
  },
  {
    id: 'mv-iphone-sale',
    inventory_id: 'inv-iphone-gray',
    movement_type: 'Sale',
    quantity: -2,
    reference_id: 'order-1',
    notes: 'Order shipped to verified buyer.',
    created_at: '2026-07-10T14:00:00Z'
  },
  {
    id: 'mv-iphone-hold',
    inventory_id: 'inv-iphone-gray',
    movement_type: 'Reservation_Hold',
    quantity: 2,
    reference_id: 'res-bms-alice-iphone',
    notes: 'Escrow isolation lock for customer Alice.',
    created_at: '2026-07-12T09:00:00Z'
  }
];

export const seedDynamicPricingRules: DynamicPricingRule[] = [
  {
    id: 'rule-night',
    name: 'Midnight Buzz Off-Peak Promo',
    rule_type: 'Time_Based',
    adjustment_type: 'Percentage_Discount',
    adjustment_value: 5,
    trigger_conditions: { start_hour: 23, end_hour: 4 },
    is_active: true
  },
  {
    id: 'rule-high-stock',
    name: 'LG Microwave Stock Clearance Drive',
    rule_type: 'Stock_Level',
    adjustment_type: 'Fixed_Discount',
    adjustment_value: 1500,
    trigger_conditions: { min_stock: 15, product_id: 'prod-microwave' },
    is_active: true
  }
];

export const seedProductReservations: ProductReservation[] = [
  {
    id: 'res-bms-alice-iphone',
    buyer_id: 'buyer-alice', // references Alice buyer profile
    product_id: 'prod-iphone15',
    variant_id: 'var-iphone-gray',
    quantity: 1,
    reservation_amount: 50000.00, // 50K escrow hold deposit
    outstanding_balance: 115000.00,
    expiry_date: '2026-07-19T10:00:00Z', // 7 day lock
    status: 'Active',
    merchant_approval: 'Approved',
    created_at: '2026-07-12T09:00:00Z',
    updated_at: '2026-07-12T10:00:00Z'
  }
];

export const seedProductInspections: ProductInspection[] = [
  {
    id: 'inspect-iphone-safe',
    product_id: 'prod-iphone15',
    inspection_type: 'Pre-Listing',
    status: 'Completed',
    requested_at: '2026-07-03T08:00:00Z',
    picker_id: 'user-courier', // picker agent
    notes: 'Box seal and IMEI compliance verified against GSMA databases.'
  },
  {
    id: 'inspect-macbook-pending',
    product_id: 'prod-pending-mac',
    inspection_type: 'Pre-Listing',
    status: 'Assigned',
    requested_at: '2026-07-13T08:30:00Z',
    picker_id: 'user-courier',
    notes: 'Assigned to field verification officer. Inspection scheduled.'
  }
];

export const seedInspectionReports: InspectionReport[] = [
  {
    id: 'rep-iphone-pristine',
    inspection_id: 'inspect-iphone-safe',
    overall_rating: 4.95,
    is_counterfeit_risk: false,
    structural_integrity: 'Pristine',
    cosmetic_condition: 'Like_New',
    inspector_notes: 'Outer shrink wrap is original. Serial number matching Apple records perfectly. High value listing safe for active buyer escrow.',
    recommended_action: 'Approve_Verified',
    created_at: '2026-07-03T11:45:00Z'
  }
];

export const seedProductStatistics: ProductStatistics[] = [
  {
    product_id: 'prod-iphone15',
    total_views: 1240,
    total_cart_additions: 154,
    total_purchases: 18,
    total_revenue: 2970000.00,
    average_rating: 4.88,
    review_count: 5
  },
  {
    product_id: 'prod-microwave',
    total_views: 890,
    total_cart_additions: 42,
    total_purchases: 8,
    total_revenue: 196000.00,
    average_rating: 4.25,
    review_count: 2
  }
];

export const enrichDbStateWithPim = (state: DbState): DbState => {
  return {
    ...state,
    pim_products: [...seedProducts],
    pim_product_categories: [...seedProductCategories],
    pim_product_subcategories: [...seedProductSubcategories],
    pim_product_brands: [...seedProductBrands],
    pim_product_types: [...seedProductTypes],
    pim_product_variants: [...seedProductVariants],
    pim_product_variant_attributes: [...seedProductVariantAttributes],
    pim_inventories: [...seedInventories],
    pim_inventory_locations: [...seedInventoryLocations],
    pim_inventory_movements: [...seedInventoryMovements],
    pim_dynamic_pricing_rules: [...seedDynamicPricingRules],
    pim_product_reservations: [...seedProductReservations],
    pim_product_inspections: [...seedProductInspections],
    pim_inspection_reports: [...seedInspectionReports],
    pim_product_statistics: [...seedProductStatistics]
  };
};
