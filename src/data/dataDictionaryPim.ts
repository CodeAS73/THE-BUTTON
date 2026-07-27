/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DataDictionaryEntry } from '../types';

export const dataDictionaryPim: DataDictionaryEntry[] = [
  // product_categories
  {
    tableName: 'product_categories',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique identifier for the product category.'
  },
  {
    tableName: 'product_categories',
    columnName: 'name',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'The display name of the category (e.g. Electronics, Home Appliances).'
  },
  {
    tableName: 'product_categories',
    columnName: 'is_active',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'TRUE',
    description: 'Flags whether this category is active and browsable.'
  },

  // products
  {
    tableName: 'products',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique master key identifier for each product listed on the platform.'
  },
  {
    tableName: 'products',
    columnName: 'merchant_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'merchants',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The owning merchant ID who listed and maintains the product inventory.'
  },
  {
    tableName: 'products',
    columnName: 'category_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'product_categories',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The primary category relation for taxonomic navigation.'
  },
  {
    tableName: 'products',
    columnName: 'sku',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Stock Keeping Unit (SKU). Custom formatted unique alphabetic/numeric identifier.'
  },
  {
    tableName: 'products',
    columnName: 'title',
    dataType: 'VARCHAR(255)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Display title of the product listing.'
  },
  {
    tableName: 'products',
    columnName: 'status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Draft',
    description: 'State machine lifecycle gate: Draft, Pending_Verification, Verified, Published, Rejected, Archived.'
  },
  {
    tableName: 'products',
    columnName: 'base_price',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Primary default selling price in platform base currency.'
  },

  // product_variants
  {
    tableName: 'product_variants',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique variant listing key.'
  },
  {
    tableName: 'product_variants',
    columnName: 'product_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'products',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Direct parent product relating variants to the primary catalog.'
  },
  {
    tableName: 'product_variants',
    columnName: 'sku',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Specific variant Stock Keeping Unit.'
  },
  {
    tableName: 'product_variants',
    columnName: 'price_override',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Optional custom pricing override for this specific variant option.'
  },

  // inventories
  {
    tableName: 'inventories',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Primary ledger key for tracking physical stock allocation.'
  },
  {
    tableName: 'inventories',
    columnName: 'product_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'products',
    fkColumn: 'id',
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Optional parent product link (used if the product has no variants).'
  },
  {
    tableName: 'inventories',
    columnName: 'variant_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'product_variants',
    fkColumn: 'id',
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Optional variant link (used if stock is tracked per color/size option).'
  },
  {
    tableName: 'inventories',
    columnName: 'location_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'inventory_locations',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The physical warehouse or store location mapping.'
  },
  {
    tableName: 'inventories',
    columnName: 'quantity_on_hand',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0',
    description: 'Actual physical count of units available in stock at the specified warehouse.'
  },
  {
    tableName: 'inventories',
    columnName: 'quantity_reserved',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0',
    description: 'Count of units currently locked under active reservations or escrow holding pipelines.'
  },

  // product_prices
  {
    tableName: 'product_prices',
    columnName: 'price',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Actual price level. Restricts negative pricing.'
  },
  {
    tableName: 'product_prices',
    columnName: 'price_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Retail',
    description: 'Type classification of this price row: Retail, Wholesale, Negotiated, Merchant_Agreement, Employee.'
  },

  // product_reservations
  {
    tableName: 'product_reservations',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique transaction token for secure escrow isolated product reservations.'
  },
  {
    tableName: 'product_reservations',
    columnName: 'reservation_amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Holding deposit payment amount stored securely in the escrow pool.'
  },
  {
    tableName: 'product_reservations',
    columnName: 'expiry_date',
    dataType: 'TIMESTAMPTZ',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Expiration timestamp after which the locked inventory automatically releases to open catalog.'
  },
  {
    tableName: 'product_reservations',
    columnName: 'status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Active',
    description: 'Reservation state tracking: Active, Completed, Expired, Cancelled.'
  },

  // product_inspections
  {
    tableName: 'product_inspections',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique inspection verification identifier.'
  },
  {
    tableName: 'product_inspections',
    columnName: 'status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Assigned',
    description: 'Inspection workflow stage: Assigned, In_Progress, Completed, Cancelled, Failed_Compliance.'
  },

  // product_reviews
  {
    tableName: 'product_reviews',
    columnName: 'rating',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Score from 1 to 5 stars submitted by the buyer.'
  }
];
