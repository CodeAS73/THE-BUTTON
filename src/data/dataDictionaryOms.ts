/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DataDictionaryEntry } from '../types';

export const dataDictionaryOms: DataDictionaryEntry[] = [
  // orders
  {
    tableName: 'orders',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Master unique identifier of the order transaction.'
  },
  {
    tableName: 'orders',
    columnName: 'order_number',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Human-readable globally unique order number (e.g., SB-ORD-20260713-C12B).'
  },
  {
    tableName: 'orders',
    columnName: 'buyer_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'buyers',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Relational link mapping the order transaction to the registered, corporate, or guest buyer profile.'
  },
  {
    tableName: 'orders',
    columnName: 'merchant_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'merchants',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Owner merchant ID holding listing ownership for items placed within this order transaction block.'
  },
  {
    tableName: 'orders',
    columnName: 'checkout_channel',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Web',
    description: 'Channel that spawned checkouts: Web, Mobile_App, Payment_Link, Widget, or Social_Store.'
  },
  {
    tableName: 'orders',
    columnName: 'escrow_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Awaiting_Deposit',
    description: 'Tracks money flows in the platform trust pool: Awaiting_Deposit, Held_In_Escrow, Released_To_Merchant, Refunded_To_Buyer, Disputed_Hold.'
  },
  {
    tableName: 'orders',
    columnName: 'payment_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Unpaid',
    description: 'Installment/Escrow pay milestones: Unpaid, Partially_Paid, Paid, Refunded, Failed.'
  },
  {
    tableName: 'orders',
    columnName: 'logistics_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Pending',
    description: 'State machine for package courier route: Pending, Allocated, Awaiting_Pickup, In_Transit, Out_For_Delivery, Delivered, Failed_Delivery, Returned_To_Sender.'
  },
  {
    tableName: 'orders',
    columnName: 'overall_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Draft',
    description: 'Overall order lifecycle gateway status: Draft, Created, Pending_Approval, Processing, Awaiting_Shipment, Shipped, Delivered, Completed, Cancelled, Disputed, Returned.'
  },

  // order_items
  {
    tableName: 'order_items',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique item index primary key for single item checkout row.'
  },
  {
    tableName: 'order_items',
    columnName: 'order_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'orders',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Direct parent link connecting item rows to master headers.'
  },
  {
    tableName: 'order_items',
    columnName: 'product_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'products',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Relation to catalog products database table.'
  },
  {
    tableName: 'order_items',
    columnName: 'quantity',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '1',
    description: 'Count of units checked out in this transaction.'
  },
  {
    tableName: 'order_items',
    columnName: 'effective_price',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Final transaction price per item unit, after applying flash sale/coupon/loyalty discounts.'
  },
  {
    tableName: 'order_items',
    columnName: 'fulfillment_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Unfulfilled',
    description: 'Line item state tracker: Unfulfilled, Allocated, Picked, Packed, Shipped, Delivered, Cancelled, Returned.'
  },

  // order_price_breakdown
  {
    tableName: 'order_price_breakdown',
    columnName: 'order_id',
    dataType: 'UUID',
    isPk: true,
    isFk: true,
    fkTable: 'orders',
    fkColumn: 'id',
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Maps price calculations directly to parent order master records.'
  },
  {
    tableName: 'order_price_breakdown',
    columnName: 'escrow_trust_fee',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Financial fee deducted or credited to guarantee safety cover under platform trust escrow pool rules.'
  },
  {
    tableName: 'order_price_breakdown',
    columnName: 'total_payable',
    dataType: 'DECIMAL(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Final sum computed representing checkout dues, locked as immutable immediately upon payment gate initialization.'
  },

  // order_shipments
  {
    tableName: 'order_shipments',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique master delivery key.'
  },
  {
    tableName: 'order_shipments',
    columnName: 'shipment_number',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Human visible logistics tracking manifest code.'
  },
  {
    tableName: 'order_shipments',
    columnName: 'logistics_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Pending',
    description: 'Shipment container milestone: Pending, Label_Created, Ready_For_Pickup, In_Transit, Out_For_Delivery, Delivered, Delivery_Attempt_Failed, Returned_To_Sender.'
  },

  // order_reservations
  {
    tableName: 'order_reservations',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique ledger row for deposit locks.'
  },
  {
    tableName: 'order_reservations',
    columnName: 'reservation_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Pending_Deposit',
    description: 'Reservation payment gate state: Pending_Deposit, Deposit_Held_Escrow, Balance_Due, Paid_In_Full, Expired_Cancelled, Refunded_Released.'
  },

  // order_returns
  {
    tableName: 'order_returns',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Return request identifier.'
  },
  {
    tableName: 'order_returns',
    columnName: 'return_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Requested',
    description: 'Return pipeline state tracking: Requested, Approved_Awaiting_Shipping, Shipped_To_Merchant, Received_Inspected, Completed_Refunded, Rejected.'
  },

  // checkout_links
  {
    tableName: 'checkout_links',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique identifier for the single checkout web link generator.'
  },
  {
    tableName: 'checkout_links',
    columnName: 'slug',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique link endpoint slug generated by merchants (e.g., sb.buy/exclusive-deal).'
  }
];
