/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DataDictionaryEntry } from '../types';

export const dataDictionaryMms: DataDictionaryEntry[] = [
  // merchants
  {
    tableName: 'merchants',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique identifier for each corporate merchant entity.'
  },
  {
    tableName: 'merchants',
    columnName: 'owner_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'users',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key to users. Points to the primary platform account that owns this business.'
  },
  {
    tableName: 'merchants',
    columnName: 'name',
    dataType: 'VARCHAR(255)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Registered trading name of the merchant. Enforced unique across the platform.'
  },
  {
    tableName: 'merchants',
    columnName: 'registration_type',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Legal structure of the entity: Sole Proprietor, Partnership, Limited Company, NGO, Cooperative, Government Institution.'
  },
  {
    tableName: 'merchants',
    columnName: 'status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Onboarding',
    description: 'Trading status state-gate. Options: Onboarding, PendingVerification, Active, Suspended, Offboarded.'
  },

  // merchant_profiles
  {
    tableName: 'merchant_profiles',
    columnName: 'registration_number',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Official corporate registration code (e.g. CPR registration for businesses).'
  },
  {
    tableName: 'merchant_profiles',
    columnName: 'employee_count',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '1',
    description: 'Scale proxy metric used for security and compliance tier classifications.'
  },

  // merchant_users
  {
    tableName: 'merchant_users',
    columnName: 'role_code',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'MERCHANT_STAFF',
    description: 'Sub-user RBAC role code. Options: MERCHANT_OWNER, MERCHANT_ADMIN, MERCHANT_FINANCE, MERCHANT_STAFF.'
  },

  // merchant_branches
  {
    tableName: 'merchant_branches',
    columnName: 'is_hq',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'FALSE',
    description: 'Determines if branch serves as the legal corporate headquarters for billing.'
  },

  // merchant_wallets
  {
    tableName: 'merchant_wallets',
    columnName: 'balance',
    dataType: 'NUMERIC(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Active financial balance ready for settlement payouts.'
  },
  {
    tableName: 'merchant_wallets',
    columnName: 'hold_balance',
    dataType: 'NUMERIC(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Locked funds temporarily held in dispute escrow or quality investigations.'
  },

  // merchant_products
  {
    tableName: 'merchant_products',
    columnName: 'sku',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Stock Keeping Unit code for corporate warehousing and identification.'
  },
  {
    tableName: 'merchant_products',
    columnName: 'price',
    dataType: 'NUMERIC(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unit retail price of product in default currency.'
  },
  {
    tableName: 'merchant_products',
    columnName: 'status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Draft',
    description: 'Workflow state. Options: Draft, Published, Discontinued, Blocked.'
  },

  // merchant_inventory
  {
    tableName: 'merchant_inventory',
    columnName: 'quantity',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0',
    description: 'Current real stock units available at selected warehouse branch.'
  },

  // flash_sale_campaigns
  {
    tableName: 'flash_sale_campaigns',
    columnName: 'status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Upcoming',
    description: 'Marketing campaign state machine. Options: Upcoming, Active, Expired, Cancelled.'
  },

  // flash_sale_items
  {
    tableName: 'flash_sale_items',
    columnName: 'promotional_price',
    dataType: 'NUMERIC(15,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Override unit price applied automatically while countdown timer is running.'
  },

  // merchant_disputes
  {
    tableName: 'merchant_disputes',
    columnName: 'dispute_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Open',
    description: 'CRM case state tracker. Options: Open, UnderInvestigation, Resolved_Refunded, Resolved_MerchantPaid, Closed.'
  }
];
