/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DataDictionaryEntry } from '../types';

export const dataDictionaryBms: DataDictionaryEntry[] = [
  // buyers
  {
    tableName: 'buyers',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique internal identifier for the buyer (Master Ledger Key).'
  },
  {
    tableName: 'buyers',
    columnName: 'user_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'users',
    fkColumn: 'id',
    isUnique: true,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Maps the buyer to their login account. Null represents a guest checkout.'
  },
  {
    tableName: 'buyers',
    columnName: 'buyer_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Registered',
    description: 'Classification of buying entity: Guest, Registered, Corporate, Institutional.'
  },
  {
    tableName: 'buyers',
    columnName: 'status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Active',
    description: 'Lifecycle state. Supported states: Active, Suspended, Closed.'
  },

  // buyer_profiles
  {
    tableName: 'buyer_profiles',
    columnName: 'buyer_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'buyers',
    fkColumn: 'id',
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key establishing profile ownership.'
  },
  {
    tableName: 'buyer_profiles',
    columnName: 'first_name',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Given name of the consumer.'
  },
  {
    tableName: 'buyer_profiles',
    columnName: 'company_name',
    dataType: 'VARCHAR(255)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Legal registered business entity name for corporate checkouts.'
  },

  // buyer_addresses
  {
    tableName: 'buyer_addresses',
    columnName: 'address_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Shipping',
    description: 'Type of address: Billing or Shipping.'
  },
  {
    tableName: 'buyer_addresses',
    columnName: 'address_line1',
    dataType: 'TEXT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Street address details (apartment, flat, road number).'
  },
  {
    tableName: 'buyer_addresses',
    columnName: 'is_default',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'FALSE',
    description: 'Flag indicating default selection for checkouts.'
  },

  // buyer_recipients
  {
    tableName: 'buyer_recipients',
    columnName: 'recipient_name',
    dataType: 'VARCHAR(200)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Full name of third-party package recipient.'
  },
  {
    tableName: 'buyer_recipients',
    columnName: 'phone_number',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Primary contact number for shipment handoffs.'
  },

  // buyer_wallets
  {
    tableName: 'buyer_wallets',
    columnName: 'balance',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Spendable ledger balance for corporate credits and refunds.'
  },
  {
    tableName: 'buyer_wallets',
    columnName: 'hold_balance',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Amount locked in escrow reservations or active dispute arbitrations.'
  },

  // shopping_cart_items
  {
    tableName: 'shopping_cart_items',
    columnName: 'quantity',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '1',
    description: 'Line item volume requested by buyer.'
  },
  {
    tableName: 'shopping_cart_items',
    columnName: 'override_price',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Price override from active flash sale campaigns.'
  },

  // buyer_orders
  {
    tableName: 'buyer_orders',
    columnName: 'order_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Pending',
    description: 'Order state: Pending, Paid, Processing, Shipped, Delivered, Cancelled, Returned.'
  },
  {
    tableName: 'buyer_orders',
    columnName: 'escrow_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Held',
    description: 'Safe Buy Escrow state: Held (in secure trust), Released, Refunded.'
  },

  // buyer_reservations
  {
    tableName: 'buyer_reservations',
    columnName: 'reservation_amount',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Deposit paid by the buyer to lock the product stock.'
  },
  {
    tableName: 'buyer_reservations',
    columnName: 'outstanding_balance',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Balance due to complete the transaction and release shipping.'
  },

  // buyer_disputes
  {
    tableName: 'buyer_disputes',
    columnName: 'dispute_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Open',
    description: 'Arbitration state: Open, UnderInvestigation, Resolved_Refunded, Resolved_MerchantPaid, Closed.'
  },

  // buyer_trust_scores
  {
    tableName: 'buyer_trust_scores',
    columnName: 'trust_score',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '100',
    description: 'Integrity score (1-100) dynamically recalculated by transactional audit triggers.'
  },

  // buyer_lifetime_value
  {
    tableName: 'buyer_lifetime_value',
    columnName: 'clv_score',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'BI calculated Predictive Lifetime Value metric.'
  },
  {
    tableName: 'buyer_lifetime_value',
    columnName: 'churn_probability',
    dataType: 'DECIMAL(5,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'BI model calculating probability of shopper churn.'
  }
];
