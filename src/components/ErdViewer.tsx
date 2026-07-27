/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ErdNode } from '../types';
import { Network, Database, Info, Search, HelpCircle, Activity, Key, ShieldCheck, FileCheck, HelpCircle as HelpIcon } from 'lucide-react';

const erdNodes: ErdNode[] = [
  {
    tableName: 'users',
    category: 'core',
    description: 'Master User Identity table storing credentials and core authentication state gates.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'email', type: 'VARCHAR(255)', isUnique: true },
      { name: 'mobile_number', type: 'VARCHAR(50)', isUnique: true },
      { name: 'username', type: 'VARCHAR(100)', isUnique: true },
      { name: 'password_hash', type: 'VARCHAR(255)' },
      { name: 'account_status', type: 'VARCHAR(50)' },
      { name: 'verification_status', type: 'VARCHAR(50)' },
      { name: 'user_type', type: 'VARCHAR(50)' },
      { name: 'registration_method', type: 'VARCHAR(50)' },
      { name: 'last_login_at', type: 'TIMESTAMPTZ', isNullable: true },
      { name: 'preferred_language', type: 'VARCHAR(10)' },
      { name: 'timezone', type: 'VARCHAR(100)' },
      { name: 'is_locked', type: 'BOOLEAN' },
      { name: 'failed_login_count', type: 'INT' },
      { name: 'lockout_until', type: 'TIMESTAMPTZ', isNullable: true },
      { name: 'created_at', type: 'TIMESTAMPTZ' },
      { name: 'updated_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'user_profiles',
    category: 'core',
    description: 'Stores personal details and business identifiers separate from credentials.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'user_id', type: 'UUID', isFk: true, fkRef: 'users' },
      { name: 'first_name', type: 'VARCHAR(100)' },
      { name: 'last_name', type: 'VARCHAR(100)' },
      { name: 'company_name', type: 'VARCHAR(255)', isNullable: true },
      { name: 'tax_id', type: 'VARCHAR(100)', isNullable: true },
      { name: 'avatar_url', type: 'TEXT', isNullable: true },
      { name: 'birth_date', type: 'DATE', isNullable: true },
      { name: 'business_address', type: 'TEXT', isNullable: true },
      { name: 'billing_address', type: 'TEXT', isNullable: true },
      { name: 'contact_email', type: 'VARCHAR(255)', isNullable: true },
      { name: 'is_active', type: 'BOOLEAN' }
    ]
  },
  {
    tableName: 'user_status_history',
    category: 'core',
    description: 'Immutable historical record of every account status state transition.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'user_id', type: 'UUID', isFk: true, fkRef: 'users' },
      { name: 'previous_status', type: 'VARCHAR(50)' },
      { name: 'new_status', type: 'VARCHAR(50)' },
      { name: 'reason', type: 'TEXT' },
      { name: 'changed_by', type: 'UUID', isFk: true, fkRef: 'users' },
      { name: 'created_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'user_preferences',
    category: 'core',
    description: 'Captures UI themes, notifications configurations, and accessibility rules.',
    columns: [
      { name: 'user_id', type: 'UUID', isPk: true, isFk: true, fkRef: 'users' },
      { name: 'language', type: 'VARCHAR(10)' },
      { name: 'currency', type: 'VARCHAR(10)' },
      { name: 'theme', type: 'VARCHAR(20)' },
      { name: 'timezone', type: 'VARCHAR(100)' },
      { name: 'notification_email', type: 'BOOLEAN' },
      { name: 'notification_sms', type: 'BOOLEAN' },
      { name: 'notification_push', type: 'BOOLEAN' },
      { name: 'accessibility_settings', type: 'JSONB' }
    ]
  },
  {
    tableName: 'user_devices',
    category: 'core',
    description: 'Tracks user web/mobile clients to identify trusted login origins.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'user_id', type: 'UUID', isFk: true, fkRef: 'users' },
      { name: 'device_type', type: 'VARCHAR(100)' },
      { name: 'operating_system', type: 'VARCHAR(100)' },
      { name: 'browser', type: 'VARCHAR(100)' },
      { name: 'ip_address', type: 'VARCHAR(45)' },
      { name: 'device_fingerprint', type: 'VARCHAR(255)', isUnique: true },
      { name: 'push_token', type: 'VARCHAR(255)', isNullable: true },
      { name: 'last_seen_at', type: 'TIMESTAMPTZ' },
      { name: 'is_trusted', type: 'BOOLEAN' }
    ]
  },
  {
    tableName: 'user_sessions',
    category: 'core',
    description: 'Stores active server sessions and ties them to specific devices.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'user_id', type: 'UUID', isFk: true, fkRef: 'users' },
      { name: 'device_id', type: 'UUID', isFk: true, fkRef: 'user_devices', isNullable: true },
      { name: 'ip_address', type: 'VARCHAR(45)' },
      { name: 'user_agent', type: 'TEXT' },
      { name: 'access_token_hash', type: 'VARCHAR(255)', isUnique: true },
      { name: 'expires_at', type: 'TIMESTAMPTZ' },
      { name: 'revoked_at', type: 'TIMESTAMPTZ', isNullable: true },
      { name: 'last_activity_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'password_history',
    category: 'auth',
    description: 'Archives previous password hashes to enforce password rotation security policies.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'user_id', type: 'UUID', isFk: true, fkRef: 'users' },
      { name: 'password_hash', type: 'VARCHAR(255)' },
      { name: 'created_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'user_mfa_methods',
    category: 'auth',
    description: 'Maintains Multi-Factor Authentication setups like TOTP secrets or verification phones.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'user_id', type: 'UUID', isFk: true, fkRef: 'users' },
      { name: 'mfa_type', type: 'VARCHAR(50)' },
      { name: 'secret', type: 'VARCHAR(255)' },
      { name: 'is_verified', type: 'BOOLEAN' },
      { name: 'created_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'otp_requests',
    category: 'auth',
    description: 'Tracks life cycle of SMS, email, or MFA One-Time Password requests.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'user_id', type: 'UUID', isFk: true, fkRef: 'users' },
      { name: 'purpose', type: 'VARCHAR(50)' },
      { name: 'code_hash', type: 'VARCHAR(255)' },
      { name: 'ip_address', type: 'VARCHAR(45)' },
      { name: 'expires_at', type: 'TIMESTAMPTZ' },
      { name: 'is_used', type: 'BOOLEAN' },
      { name: 'attempts_count', type: 'INT' }
    ]
  },
  {
    tableName: 'login_attempts',
    category: 'auth',
    description: 'Audit ledger of credentials validation history to detect brute-force scenarios.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'user_id', type: 'UUID', isFk: true, fkRef: 'users', isNullable: true },
      { name: 'username_attempted', type: 'VARCHAR(255)' },
      { name: 'ip_address', type: 'VARCHAR(45)' },
      { name: 'user_agent', type: 'TEXT' },
      { name: 'is_successful', type: 'BOOLEAN' },
      { name: 'failure_reason', type: 'TEXT', isNullable: true },
      { name: 'correlation_id', type: 'UUID' },
      { name: 'created_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'refresh_tokens',
    category: 'auth',
    description: 'Tracks cryptographic refresh tokens linked to active sessions. Implements rotative constraints.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'session_id', type: 'UUID', isFk: true, fkRef: 'user_sessions' },
      { name: 'token_hash', type: 'VARCHAR(255)', isUnique: true },
      { name: 'is_revoked', type: 'BOOLEAN' },
      { name: 'expires_at', type: 'TIMESTAMPTZ' },
      { name: 'replaced_by_token_id', type: 'UUID', isFk: true, fkRef: 'refresh_tokens', isNullable: true }
    ]
  },
  {
    tableName: 'roles',
    category: 'rbac',
    description: 'Platform organizational divisions or access classes.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'code', type: 'VARCHAR(50)', isUnique: true },
      { name: 'name', type: 'VARCHAR(100)' },
      { name: 'description', type: 'TEXT', isNullable: true },
      { name: 'department', type: 'VARCHAR(100)' },
      { name: 'is_active', type: 'BOOLEAN' },
      { name: 'created_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'permissions',
    category: 'rbac',
    description: 'Granular system action capability flags defining logical resource boundaries.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'code', type: 'VARCHAR(100)', isUnique: true },
      { name: 'name', type: 'VARCHAR(155)' },
      { name: 'description', type: 'TEXT', isNullable: true },
      { name: 'module', type: 'VARCHAR(100)' }
    ]
  },
  {
    tableName: 'role_permissions',
    category: 'rbac',
    description: 'Join table specifying exactly which permissions are granted to which roles.',
    columns: [
      { name: 'role_id', type: 'UUID', isPk: true, isFk: true, fkRef: 'roles' },
      { name: 'permission_id', type: 'UUID', isPk: true, isFk: true, fkRef: 'permissions' },
      { name: 'created_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'user_roles',
    category: 'rbac',
    description: 'Join table mapping users to roles. Supports users holding multiple roles.',
    columns: [
      { name: 'user_id', type: 'UUID', isPk: true, isFk: true, fkRef: 'users' },
      { name: 'role_id', type: 'UUID', isPk: true, isFk: true, fkRef: 'roles' },
      { name: 'assigned_by', type: 'UUID', isFk: true, fkRef: 'users', isNullable: true },
      { name: 'created_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'kyc_records',
    category: 'compliance',
    description: 'Core compliance record storing verification status of government identification documents.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'user_id', type: 'UUID', isFk: true, fkRef: 'users' },
      { name: 'document_type', type: 'VARCHAR(100)' },
      { name: 'document_number', type: 'VARCHAR(100)' },
      { name: 'verification_status', type: 'VARCHAR(50)' },
      { name: 'comments', type: 'TEXT', isNullable: true },
      { name: 'verified_by', type: 'UUID', isFk: true, fkRef: 'users', isNullable: true },
      { name: 'verified_at', type: 'TIMESTAMPTZ', isNullable: true },
      { name: 'expires_at', type: 'TIMESTAMPTZ', isNullable: true },
      { name: 'created_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'user_documents',
    category: 'compliance',
    description: 'Stores file metadata and secure storage references for uploaded compliance PDFs/images.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'kyc_record_id', type: 'UUID', isFk: true, fkRef: 'kyc_records' },
      { name: 'document_name', type: 'VARCHAR(255)' },
      { name: 'document_type', type: 'VARCHAR(100)' },
      { name: 'storage_path', type: 'TEXT' },
      { name: 'file_size_bytes', type: 'BIGINT' },
      { name: 'mime_type', type: 'VARCHAR(100)' },
      { name: 'file_hash', type: 'VARCHAR(64)' }
    ]
  },
  {
    tableName: 'audit_logs',
    category: 'audit',
    description: 'Global database change-data-capture log. Stores serialized row snap before/after state.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'user_id', type: 'UUID', isFk: true, fkRef: 'users', isNullable: true },
      { name: 'event_type', type: 'VARCHAR(100)' },
      { name: 'table_name', type: 'VARCHAR(100)' },
      { name: 'record_id', type: 'UUID' },
      { name: 'action_type', type: 'VARCHAR(20)' },
      { name: 'old_values', type: 'JSONB', isNullable: true },
      { name: 'new_values', type: 'JSONB', isNullable: true },
      { name: 'ip_address', type: 'VARCHAR(45)' },
      { name: 'user_agent', type: 'TEXT' },
      { name: 'correlation_id', type: 'UUID' },
      { name: 'created_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'user_activity_logs',
    category: 'audit',
    description: 'Tracks business-level application events mapped to active user sessions.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'user_id', type: 'UUID', isFk: true, fkRef: 'users', isNullable: true },
      { name: 'session_id', type: 'UUID', isFk: true, fkRef: 'user_sessions', isNullable: true },
      { name: 'action_code', type: 'VARCHAR(100)' },
      { name: 'description', type: 'TEXT' },
      { name: 'ip_address', type: 'VARCHAR(45)' },
      { name: 'user_agent', type: 'TEXT' },
      { name: 'correlation_id', type: 'UUID' }
    ]
  },
  {
    tableName: 'oms_orders',
    category: 'order',
    description: 'Central header for buyer order checkout transactions and status compliance orchestrations.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'order_number', type: 'VARCHAR(100)', isUnique: true },
      { name: 'buyer_id', type: 'VARCHAR(100)' },
      { name: 'merchant_id', type: 'VARCHAR(100)' },
      { name: 'currency', type: 'VARCHAR(10)' },
      { name: 'checkout_channel', type: 'VARCHAR(50)' },
      { name: 'is_reservation', type: 'BOOLEAN' },
      { name: 'is_flash_sale', type: 'BOOLEAN' },
      { name: 'escrow_status', type: 'VARCHAR(50)' },
      { name: 'payment_status', type: 'VARCHAR(50)' },
      { name: 'logistics_status', type: 'VARCHAR(50)' },
      { name: 'overall_status', type: 'VARCHAR(50)' },
      { name: 'created_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'oms_order_items',
    category: 'order',
    description: 'Stores purchased item lines with discount matrices and active picker states.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'order_id', type: 'UUID', isFk: true, fkRef: 'oms_orders' },
      { name: 'product_id', type: 'VARCHAR(100)' },
      { name: 'quantity', type: 'INT' },
      { name: 'original_price', type: 'DECIMAL' },
      { name: 'effective_price', type: 'DECIMAL' },
      { name: 'line_total', type: 'DECIMAL' }
    ]
  },
  {
    tableName: 'oms_order_price_breakdowns',
    category: 'order',
    description: 'Maintains complex SLA platform fee splits, statutory VAT calculations, and merchant payouts.',
    columns: [
      { name: 'order_id', type: 'UUID', isPk: true, isFk: true, fkRef: 'oms_orders' },
      { name: 'product_subtotal', type: 'DECIMAL' },
      { name: 'discounts_total', type: 'DECIMAL' },
      { name: 'shipping_total', type: 'DECIMAL' },
      { name: 'escrow_trust_fee', type: 'DECIMAL' },
      { name: 'platform_service_fee', type: 'DECIMAL' },
      { name: 'merchant_success_fee', type: 'DECIMAL' },
      { name: 'tax_total', type: 'DECIMAL' },
      { name: 'total_payable', type: 'DECIMAL' },
      { name: 'is_locked', type: 'BOOLEAN' }
    ]
  },
  {
    tableName: 'oms_order_shipments',
    category: 'order',
    description: 'Tracks multiple shipment containers, shipping specifications, and real-time transit telemetry checkpoints.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'order_id', type: 'UUID', isFk: true, fkRef: 'oms_orders' },
      { name: 'shipment_number', type: 'VARCHAR(100)' },
      { name: 'logistics_status', type: 'VARCHAR(50)' },
      { name: 'estimated_delivery', type: 'TIMESTAMPTZ' },
      { name: 'actual_delivery', type: 'TIMESTAMPTZ', isNullable: true }
    ]
  },
  {
    tableName: 'oms_order_reservations',
    category: 'order',
    description: 'Coordinates deposit schedules and stock lock hold lifetimes for reservation installment checkouts.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'order_id', type: 'UUID', isFk: true, fkRef: 'oms_orders' },
      { name: 'deposit_amount', type: 'DECIMAL' },
      { name: 'balance_amount', type: 'DECIMAL' },
      { name: 'reservation_status', type: 'VARCHAR(50)' },
      { name: 'expires_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'mwfms_wallets',
    category: 'wallet',
    description: 'Core Multi-Wallet accounts storing available, reserved, and ledger balances with ownership mappings.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'wallet_number', type: 'VARCHAR(100)', isUnique: true },
      { name: 'wallet_type_id', type: 'UUID', isFk: true, fkRef: 'mwfms_wallet_types' },
      { name: 'owner_id', type: 'VARCHAR(100)' },
      { name: 'owner_type', type: 'VARCHAR(100)' },
      { name: 'currency', type: 'VARCHAR(10)' },
      { name: 'status', type: 'VARCHAR(50)' },
      { name: 'available_balance', type: 'DECIMAL' },
      { name: 'reserved_balance', type: 'DECIMAL' },
      { name: 'ledger_balance', type: 'DECIMAL' },
      { name: 'credit_limit', type: 'DECIMAL' }
    ]
  },
  {
    tableName: 'mwfms_wallet_ledger_entries',
    category: 'wallet',
    description: 'Immutable double-entry book-keeping records tracking debits, credits, holds, and adjustments for wallets.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'wallet_id', type: 'UUID', isFk: true, fkRef: 'mwfms_wallets' },
      { name: 'entry_type', type: 'VARCHAR(50)' },
      { name: 'amount', type: 'DECIMAL' },
      { name: 'running_balance', type: 'DECIMAL' },
      { name: 'reference_type', type: 'VARCHAR(100)' },
      { name: 'reference_id', type: 'UUID' }
    ]
  },
  {
    tableName: 'mwfms_wallet_transactions',
    category: 'wallet',
    description: 'Orchestrates peer-to-peer transfers, escrow funding, merchant settlements, and promotional allocations.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'source_wallet_id', type: 'UUID', isFk: true, fkRef: 'mwfms_wallets' },
      { name: 'destination_wallet_id', type: 'UUID', isFk: true, fkRef: 'mwfms_wallets' },
      { name: 'transaction_number', type: 'VARCHAR(100)', isUnique: true },
      { name: 'transaction_type', type: 'VARCHAR(100)' },
      { name: 'amount', type: 'DECIMAL' },
      { name: 'fee_amount', type: 'DECIMAL' },
      { name: 'status', type: 'VARCHAR(50)' }
    ]
  },
  {
    tableName: 'mwfms_wallet_holds',
    category: 'wallet',
    description: 'Tracks compliant, fraud, dispute, and active escrow funds isolation holds locked on customer wallets.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'wallet_id', type: 'UUID', isFk: true, fkRef: 'mwfms_wallets' },
      { name: 'hold_reason', type: 'VARCHAR(100)' },
      { name: 'status', type: 'VARCHAR(50)' },
      { name: 'amount', type: 'DECIMAL' },
      { name: 'released_at', type: 'TIMESTAMPTZ', isNullable: true }
    ]
  },
  {
    tableName: 'mwfms_wallet_commissions',
    category: 'wallet',
    description: 'Automated referral, platform success, and delivery insurance fee revenue splits matching the active commission engine.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'transaction_id', type: 'UUID', isFk: true, fkRef: 'mwfms_wallet_transactions' },
      { name: 'allocation_type', type: 'VARCHAR(100)' },
      { name: 'percentage_rate', type: 'DECIMAL' },
      { name: 'allocated_amount', type: 'DECIMAL' },
      { name: 'recipient_wallet_id', type: 'UUID', isFk: true, fkRef: 'mwfms_wallets' },
      { name: 'status', type: 'VARCHAR(50)' }
    ]
  },
  {
    tableName: 'mwfms_wallet_payout_requests',
    category: 'wallet',
    description: 'Logs outgoing bank settlements or mobile money transfer payouts with approvals checklist audits.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'wallet_id', type: 'UUID', isFk: true, fkRef: 'mwfms_wallets' },
      { name: 'payout_number', type: 'VARCHAR(100)', isUnique: true },
      { name: 'channel', type: 'VARCHAR(50)' },
      { name: 'account_number', type: 'VARCHAR(100)' },
      { name: 'amount', type: 'DECIMAL' },
      { name: 'fee_amount', type: 'DECIMAL' },
      { name: 'status', type: 'VARCHAR(50)' }
    ]
  },
  {
    tableName: 'tmos_transactions',
    category: 'transaction',
    description: 'The authoritative central registry of every operational and financial movement across Safe Buy.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'transaction_number', type: 'VARCHAR(100)', isUnique: true },
      { name: 'order_reference', type: 'VARCHAR(100)', isNullable: true },
      { name: 'escrow_reference', type: 'VARCHAR(100)', isNullable: true },
      { name: 'wallet_reference_source', type: 'VARCHAR(100)', isNullable: true },
      { name: 'wallet_reference_dest', type: 'VARCHAR(100)', isNullable: true },
      { name: 'payment_reference', type: 'VARCHAR(100)', isNullable: true },
      { name: 'transaction_type_id', type: 'UUID', isFk: true, fkRef: 'tmos_transaction_types' },
      { name: 'transaction_status', type: 'VARCHAR(50)' },
      { name: 'gross_amount', type: 'DECIMAL' },
      { name: 'net_amount', type: 'DECIMAL' },
      { name: 'fee_amount', type: 'DECIMAL' }
    ]
  },
  {
    tableName: 'tmos_payment_transactions',
    category: 'transaction',
    description: 'Bridges internal financial transactions with external mobile money and bank service providers.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'transaction_id', type: 'UUID', isFk: true, fkRef: 'tmos_transactions' },
      { name: 'provider', type: 'VARCHAR(50)' },
      { name: 'external_reference', type: 'VARCHAR(100)', isUnique: true },
      { name: 'final_status', type: 'VARCHAR(50)' }
    ]
  },
  {
    tableName: 'tmos_settlement_transactions',
    category: 'transaction',
    description: 'Manages automated bulk settlement transfers dispatched to merchants, couriers, and partners.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'settlement_batch_id', type: 'UUID', isFk: true, fkRef: 'tmos_settlement_batches', isNullable: true },
      { name: 'recipient_id', type: 'VARCHAR(100)' },
      { name: 'recipient_type', type: 'VARCHAR(50)' },
      { name: 'amount', type: 'DECIMAL' },
      { name: 'status', type: 'VARCHAR(50)' }
    ]
  },
  {
    tableName: 'tmos_reconciliations',
    category: 'transaction',
    description: 'Maintains auto-matched and manual resolution logs verifying bank statements against platform ledger records.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'transaction_id', type: 'UUID', isFk: true, fkRef: 'tmos_transactions' },
      { name: 'external_reference', type: 'VARCHAR(100)' },
      { name: 'internal_amount', type: 'DECIMAL' },
      { name: 'external_amount', type: 'DECIMAL' },
      { name: 'discrepancy_amount', type: 'DECIMAL' },
      { name: 'status', type: 'VARCHAR(50)' }
    ]
  },
  {
    tableName: 'tmos_risk_scores',
    category: 'transaction',
    description: 'Monitors real-time transaction velocity, AML guidelines compliance, and active fraud indicators.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'transaction_id', type: 'UUID', isUnique: true, isFk: true, fkRef: 'tmos_transactions' },
      { name: 'risk_score', type: 'INT' },
      { name: 'fraud_flagged', type: 'BOOLEAN' },
      { name: 'aml_status', type: 'VARCHAR(50)' }
    ]
  },
  {
    tableName: 'rpfme_fee_types',
    category: 'revenue',
    description: 'Master list of ecosystem fees defining payers, payees, and codes.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'code', type: 'VARCHAR(50)', isUnique: true },
      { name: 'name', type: 'VARCHAR(100)' },
      { name: 'payer', type: 'VARCHAR(50)' },
      { name: 'payee', type: 'VARCHAR(50)' },
      { name: 'status', type: 'VARCHAR(20)' }
    ]
  },
  {
    tableName: 'rpfme_fee_rules',
    category: 'revenue',
    description: 'Rules applied to fee types, containing precedence levels and effective dates.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'fee_type_id', type: 'UUID', isFk: true, fkRef: 'rpfme_fee_types' },
      { name: 'name', type: 'VARCHAR(100)' },
      { name: 'precedence', type: 'INTEGER' },
      { name: 'status', type: 'VARCHAR(20)' },
      { name: 'effective_from', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'rpfme_fee_calculation_rules',
    category: 'revenue',
    description: 'Calculation instructions supporting flat, percentage, tiered, and capped formulas.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'fee_rule_id', type: 'UUID', isFk: true, fkRef: 'rpfme_fee_rules' },
      { name: 'calculation_method', type: 'VARCHAR(30)' },
      { name: 'fixed_amount', type: 'DECIMAL' },
      { name: 'percentage_rate', type: 'DECIMAL' },
      { name: 'min_fee_applied', type: 'DECIMAL' },
      { name: 'max_fee_applied', type: 'DECIMAL' }
    ]
  },
  {
    tableName: 'rpfme_merchant_fee_agreements',
    category: 'revenue',
    description: 'Negotiated commercial agreement rates for individual enterprise merchant contracts.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'merchant_id', type: 'UUID' },
      { name: 'agreement_number', type: 'VARCHAR(50)', isUnique: true },
      { name: 'negotiated_merchant_success_rate', type: 'DECIMAL' },
      { name: 'effective_from', type: 'TIMESTAMPTZ' },
      { name: 'effective_to', type: 'TIMESTAMPTZ' },
      { name: 'status', type: 'VARCHAR(20)' }
    ]
  },
  {
    tableName: 'rpfme_fee_calculations',
    category: 'revenue',
    description: 'Authoritative audit records documenting every calculation completed by the engine.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'transaction_id', type: 'UUID' },
      { name: 'source_module', type: 'VARCHAR(50)' },
      { name: 'total_base_amount', type: 'DECIMAL' },
      { name: 'total_fees_calculated', type: 'DECIMAL' },
      { name: 'calculated_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'rpfme_revenue_allocations',
    category: 'revenue',
    description: 'Calculated split allocations dispatched automatically to platform wallets, partners, and providers.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'fee_calculation_item_id', type: 'UUID', isFk: true, fkRef: 'rpfme_fee_calculation_items' },
      { name: 'allocation_target', type: 'VARCHAR(50)' },
      { name: 'amount_allocated', type: 'DECIMAL' },
      { name: 'status', type: 'VARCHAR(20)' }
    ]
  },
  {
    tableName: 'rpfme_discount_rules',
    category: 'revenue',
    description: 'Promotional rules reducing fee calculations, supporting codes and campaigns.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'code', type: 'VARCHAR(50)', isUnique: true },
      { name: 'name', type: 'VARCHAR(100)' },
      { name: 'discount_type', type: 'VARCHAR(20)' },
      { name: 'discount_value', type: 'DECIMAL' },
      { name: 'status', type: 'VARCHAR(20)' }
    ]
  },
  {
    tableName: 'rpfme_promotional_waivers',
    category: 'revenue',
    description: 'Approved waivers granting partial or complete fee exemptions.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'fee_type_id', type: 'UUID', isFk: true, fkRef: 'rpfme_fee_types' },
      { name: 'waiver_type', type: 'VARCHAR(20)' },
      { name: 'waiver_percentage', type: 'DECIMAL' },
      { name: 'reason', type: 'TEXT' }
    ]
  },
  {
    tableName: 'logistics_partners',
    category: 'lpms',
    description: 'Core registry of logistics courier providers, sole proprietors, cooperatives, and enterprise 3PL organizations.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'name', type: 'VARCHAR(100)' },
      { name: 'partner_type', type: 'VARCHAR(50)' },
      { name: 'registration_number', type: 'VARCHAR(100)', isUnique: true },
      { name: 'tax_pin', type: 'VARCHAR(50)', isUnique: true },
      { name: 'licence_number', type: 'VARCHAR(100)', isUnique: true },
      { name: 'years_in_operation', type: 'INTEGER' },
      { name: 'service_level', type: 'VARCHAR(50)' },
      { name: 'verification_status', type: 'VARCHAR(20)' },
      { name: 'status', type: 'VARCHAR(20)' },
      { name: 'created_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'logistics_branches',
    category: 'lpms',
    description: 'Stores corporate sorting warehouses, local hubs, branches, and collection point operational spots.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'partner_id', type: 'UUID', isFk: true, fkRef: 'logistics_partners' },
      { name: 'name', type: 'VARCHAR(100)' },
      { name: 'code', type: 'VARCHAR(30)' },
      { name: 'type', type: 'VARCHAR(50)' },
      { name: 'operating_region', type: 'VARCHAR(100)' },
      { name: 'status', type: 'VARCHAR(20)' },
      { name: 'created_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'logistics_vehicles',
    category: 'lpms',
    description: 'Tracks vehicles associated with logistics fleets (motorcycles, vans, box trucks, drones, EVs).',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'partner_id', type: 'UUID', isFk: true, fkRef: 'logistics_partners' },
      { name: 'vehicle_type', type: 'VARCHAR(30)' },
      { name: 'plate_number', type: 'VARCHAR(30)', isUnique: true },
      { name: 'model', type: 'VARCHAR(100)' },
      { name: 'load_capacity_kg', type: 'DECIMAL' },
      { name: 'insurance_expiry', type: 'DATE' },
      { name: 'status', type: 'VARCHAR(30)' }
    ]
  },
  {
    tableName: 'logistics_drivers',
    category: 'lpms',
    description: 'Registry of physical couriers and dispatch riders, tracking background check clearances and employment types.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'partner_id', type: 'UUID', isFk: true, fkRef: 'logistics_partners' },
      { name: 'user_id', type: 'UUID', isFk: true, fkRef: 'users' },
      { name: 'first_name', type: 'VARCHAR(100)' },
      { name: 'last_name', type: 'VARCHAR(100)' },
      { name: 'phone', type: 'VARCHAR(50)' },
      { name: 'employment_type', type: 'VARCHAR(30)' },
      { name: 'status', type: 'VARCHAR(30)' },
      { name: 'background_check_status', type: 'VARCHAR(20)' },
      { name: 'rating', type: 'DECIMAL' }
    ]
  },
  {
    tableName: 'logistics_contracts',
    category: 'lpms',
    description: 'Authoritative commercial agreement rates cards, negotiated billing periods, and target performance SLAs.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'partner_id', type: 'UUID', isFk: true, fkRef: 'logistics_partners' },
      { name: 'contract_number', type: 'VARCHAR(100)', isUnique: true },
      { name: 'effective_from', type: 'TIMESTAMPTZ' },
      { name: 'effective_to', type: 'TIMESTAMPTZ' },
      { name: 'sla_target_percent', type: 'DECIMAL' },
      { name: 'payment_terms_days', type: 'INTEGER' },
      { name: 'status', type: 'VARCHAR(20)' }
    ]
  },
  {
    tableName: 'logistics_compliance_records',
    category: 'lpms',
    description: 'Stores compliance file verifications for businesses (Licence, Tax Pin clearances, Fleet Insurances).',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'partner_id', type: 'UUID', isFk: true, fkRef: 'logistics_partners' },
      { name: 'document_type', type: 'VARCHAR(50)' },
      { name: 'document_number', type: 'VARCHAR(100)' },
      { name: 'expiry_date', type: 'DATE' },
      { name: 'verification_status', type: 'VARCHAR(20)' },
      { name: 'created_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'logistics_kpis',
    category: 'lpms',
    description: 'Tracks delivery SLAs, incident rates, transit damage indexes, and customer satisfaction scores for dispatch weighting.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'partner_id', type: 'UUID', isFk: true, fkRef: 'logistics_partners' },
      { name: 'on_time_delivery_rate', type: 'DECIMAL' },
      { name: 'delivery_success_rate', type: 'DECIMAL' },
      { name: 'damage_rate', type: 'DECIMAL' },
      { name: 'customer_satisfaction_rating', type: 'DECIMAL' },
      { name: 'sla_compliance_rate', type: 'DECIMAL' },
      { name: 'fleet_utilization_rate', type: 'DECIMAL' },
      { name: 'recorded_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'drms_drivers',
    category: 'drms',
    description: 'Master Driver Identity directory linking core Auth users to transport profile credentials.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'driver_number', type: 'VARCHAR(50)', isUnique: true },
      { name: 'user_id', type: 'UUID', isFk: true, fkRef: 'users' },
      { name: 'verification_status', type: 'VARCHAR(30)' },
      { name: 'current_status', type: 'VARCHAR(30)' }
    ]
  },
  {
    tableName: 'drms_driver_profiles',
    category: 'drms',
    description: 'Extended personal profile details, contact metrics, emergency numbers, and identity attributes.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'driver_id', type: 'UUID', isFk: true, fkRef: 'drms_drivers' },
      { name: 'full_name', type: 'VARCHAR(255)' },
      { name: 'date_of_birth', type: 'DATE' },
      { name: 'gender', type: 'VARCHAR(30)' },
      { name: 'primary_phone', type: 'VARCHAR(50)' }
    ]
  },
  {
    tableName: 'drms_driver_employments',
    category: 'drms',
    description: 'Stores active employment models (courier employee vs contract rider) and linked 3PL organizations.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'driver_id', type: 'UUID', isFk: true, fkRef: 'drms_drivers' },
      { name: 'employment_type', type: 'VARCHAR(50)' },
      { name: 'employer_partner_id', type: 'UUID', isFk: true, fkRef: 'logistics_partners' },
      { name: 'compensation_model', type: 'VARCHAR(50)' },
      { name: 'status', type: 'VARCHAR(30)' }
    ]
  },
  {
    tableName: 'drms_driver_licences',
    category: 'drms',
    description: 'Legal driving permit records with class identifiers (Car, Truck, Motorcycle) and strict expiry gates.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'driver_id', type: 'UUID', isFk: true, fkRef: 'drms_drivers' },
      { name: 'licence_number', type: 'VARCHAR(100)', isUnique: true },
      { name: 'licence_type', type: 'VARCHAR(50)' },
      { name: 'expiry_date', type: 'DATE' }
    ]
  },
  {
    tableName: 'drms_driver_availability',
    category: 'drms',
    description: 'Real-time telemetry availability states and live status tracking for dispatching.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'driver_id', type: 'UUID', isFk: true, fkRef: 'drms_drivers' },
      { name: 'availability_state', type: 'VARCHAR(30)' },
      { name: 'last_ping_at', type: 'TIMESTAMPTZ' }
    ]
  },
  {
    tableName: 'drms_driver_performance',
    category: 'drms',
    description: 'Consolidated performance metrics, SLA compliance rates, and composite on-time scores.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'driver_id', type: 'UUID', isFk: true, fkRef: 'drms_drivers' },
      { name: 'on_time_delivery_rate', type: 'DECIMAL' },
      { name: 'delivery_success_rate', type: 'DECIMAL' },
      { name: 'composite_score', type: 'DECIMAL' }
    ]
  },
  {
    tableName: 'drms_driver_earnings',
    category: 'drms',
    description: 'Direct payouts matching delivery orders and commission fee splits.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'driver_id', type: 'UUID', isFk: true, fkRef: 'drms_drivers' },
      { name: 'gross_amount', type: 'DECIMAL' },
      { name: 'net_amount', type: 'DECIMAL' },
      { name: 'earning_type', type: 'VARCHAR(50)' }
    ]
  },
  {
    tableName: 'drms_driver_incidents',
    category: 'drms',
    description: 'Tracks traffic, safety, or compliance incidents triggering warnings or profiles locks.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true },
      { name: 'driver_id', type: 'UUID', isFk: true, fkRef: 'drms_drivers' },
      { name: 'incident_type', type: 'VARCHAR(50)' },
      { name: 'severity', type: 'VARCHAR(30)' },
      { name: 'status', type: 'VARCHAR(30)' }
    ]
  }
];

export default function ErdViewer() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  const filteredNodes = erdNodes.filter(node => {
    const categoryMatches = selectedCategory === 'all' || node.category === selectedCategory;
    const searchMatches = 
      node.tableName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      node.columns.some(col => col.name.toLowerCase().includes(searchTerm.toLowerCase()));
    return categoryMatches && searchMatches;
  });

  const getCategoryStyles = (category: string, isHeader: boolean) => {
    switch (category) {
      case 'core':
        return isHeader ? 'bg-sky-50 border-sky-200 text-sky-800' : 'bg-sky-500';
      case 'auth':
        return isHeader ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-rose-500';
      case 'rbac':
        return isHeader ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-emerald-500';
      case 'compliance':
        return isHeader ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-amber-500';
      case 'audit':
        return isHeader ? 'bg-indigo-50 border-indigo-200 text-indigo-800' : 'bg-indigo-500';
      case 'order':
        return isHeader ? 'bg-violet-50 border-violet-200 text-violet-800' : 'bg-violet-500';
      case 'wallet':
        return isHeader ? 'bg-orange-50 border-orange-200 text-orange-800' : 'bg-orange-500';
      case 'transaction':
        return isHeader ? 'bg-red-50 border-red-200 text-red-800' : 'bg-red-500';
      case 'revenue':
        return isHeader ? 'bg-pink-50 border-pink-200 text-pink-800' : 'bg-pink-500';
      case 'lpms':
        return isHeader ? 'bg-teal-50 border-teal-200 text-teal-800' : 'bg-teal-500';
      case 'drms':
        return isHeader ? 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-800' : 'bg-fuchsia-500';
      default:
        return isHeader ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-500';
    }
  };

  const activeNode = erdNodes.find(n => n.tableName === selectedTable);

  return (
    <div className="flex flex-col h-full bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden" id="erd_visual_container">
      {/* Search and Categories bar */}
      <div className="p-4 bg-white border-b border-slate-200 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
        <div className="flex items-center gap-2">
          <Network className="h-5 w-5 text-indigo-600" />
          <div>
            <h3 className="font-semibold text-slate-900 font-sans">Interactive Database ERD</h3>
            <p className="text-xs text-slate-500 font-sans">Visual relationships of the Users, Identity, Auth & Compliance module.</p>
          </div>
        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search box */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search tables or columns..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 w-60 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 font-sans"
            />
          </div>

          <div className="flex items-center gap-1 border border-slate-200 rounded-lg p-0.5 bg-slate-100">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                selectedCategory === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setSelectedCategory('core')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                selectedCategory === 'core'
                  ? 'bg-sky-500 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Core
            </button>
            <button
              onClick={() => setSelectedCategory('auth')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                selectedCategory === 'auth'
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Auth & Security
            </button>
            <button
              onClick={() => setSelectedCategory('rbac')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                selectedCategory === 'rbac'
                  ? 'bg-emerald-500 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              RBAC
            </button>
            <button
              onClick={() => setSelectedCategory('compliance')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                selectedCategory === 'compliance'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              KYC
            </button>
            <button
              onClick={() => setSelectedCategory('audit')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                selectedCategory === 'audit'
                  ? 'bg-indigo-500 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Audit
            </button>
            <button
              onClick={() => setSelectedCategory('order')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                selectedCategory === 'order'
                  ? 'bg-violet-500 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Orders (OMS)
            </button>
            <button
              onClick={() => setSelectedCategory('wallet')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                selectedCategory === 'wallet'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Wallets (MWFMS)
            </button>
            <button
              onClick={() => setSelectedCategory('transaction')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                selectedCategory === 'transaction'
                  ? 'bg-red-500 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Transactions (TMOS)
            </button>
            <button
              onClick={() => setSelectedCategory('revenue')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                selectedCategory === 'revenue'
                  ? 'bg-pink-500 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Revenue (RPFME)
            </button>
            <button
              onClick={() => setSelectedCategory('lpms')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                selectedCategory === 'lpms'
                  ? 'bg-teal-500 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Logistics (LPMS)
            </button>
            <button
              onClick={() => setSelectedCategory('drms')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                selectedCategory === 'drms'
                  ? 'bg-fuchsia-500 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Riders (DRMS)
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace split */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Interactive ERD canvas layout (using flexible modern columns block with connecting relationships highlighted) */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-100/50">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {filteredNodes.map((node) => {
              const isSelected = selectedTable === node.tableName;
              const hasConnectionToActive =
                activeNode &&
                (node.columns.some(c => c.isFk && c.fkRef === activeNode.tableName) ||
                 activeNode.columns.some(c => c.isFk && c.fkRef === node.tableName));
              
              const borderStyles = isSelected
                ? 'ring-2 ring-indigo-600 shadow-md transform scale-[1.01]'
                : hasConnectionToActive
                ? 'ring-2 ring-indigo-400/60 shadow-sm'
                : 'hover:shadow-md hover:border-slate-300';

              return (
                <div
                  key={node.tableName}
                  id={`erd-table-${node.tableName}`}
                  onClick={() => setSelectedTable(isSelected ? null : node.tableName)}
                  className={`bg-white border border-slate-200 rounded-xl transition-all duration-200 cursor-pointer overflow-hidden flex flex-col ${borderStyles}`}
                >
                  {/* Card Header */}
                  <div className={`px-4 py-2.5 border-b flex items-center justify-between ${getCategoryStyles(node.category, true)}`}>
                    <div className="flex items-center gap-2">
                      <Database className="h-4 w-4" />
                      <span className="font-mono font-bold text-sm tracking-tight">{node.tableName}</span>
                    </div>
                    <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-full bg-white/80 border">
                      {node.category}
                    </span>
                  </div>

                  {/* Columns List */}
                  <div className="p-3 flex-1 flex flex-col gap-1.5 font-mono text-xs text-slate-700 bg-white">
                    {node.columns.map((col) => {
                      const isRefToActive = activeNode && col.isFk && col.fkRef === activeNode.tableName;
                      const isActiveRefToMe = activeNode && activeNode.columns.some(c => c.isFk && c.fkRef === node.tableName && c.name === col.name);

                      return (
                        <div
                          key={col.name}
                          className={`flex items-center justify-between py-1 px-1.5 rounded-md transition-colors ${
                            isRefToActive || isActiveRefToMe
                              ? 'bg-indigo-50 font-bold text-indigo-900 border border-indigo-100'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 overflow-hidden">
                            {col.isPk ? (
                              <Key className="h-3 w-3 text-yellow-500 shrink-0" />
                            ) : col.isFk ? (
                              <Network className="h-3 w-3 text-indigo-500 shrink-0" />
                            ) : (
                              <span className="w-3" />
                            )}
                            <span className="truncate">{col.name}</span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0 text-[10px] text-slate-400">
                            <span>{col.type}</span>
                            {col.isUnique && <span className="bg-slate-100 text-slate-600 px-1 rounded scale-90">UQ</span>}
                            {col.isNullable && <span className="text-slate-300">?</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Table description peek */}
                  <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-sans truncate pr-2">{node.description}</span>
                    <Info className="h-3 w-3 text-slate-400 shrink-0" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar details panel */}
        <div className="w-full lg:w-80 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-6 overflow-y-auto flex flex-col gap-6 shrink-0">
          {activeNode ? (
            <div className="flex flex-col gap-4 font-sans">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h4 className="font-bold text-slate-800 text-base font-sans font-mono">
                  {activeNode.tableName}
                </h4>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold uppercase ${getCategoryStyles(activeNode.category, true)}`}>
                  {activeNode.category}
                </span>
              </div>

              <div>
                <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Business Purpose</h5>
                <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                  {activeNode.description}
                </p>
              </div>

              {/* Relationship listing */}
              <div>
                <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Relational Boundaries</h5>
                <div className="flex flex-col gap-2">
                  {/* References outgoing */}
                  {activeNode.columns.filter(c => c.isFk).map(col => (
                    <div key={col.name} className="flex items-center gap-2 text-xs p-2.5 rounded-lg border border-indigo-100 bg-indigo-50/50">
                      <Network className="h-4 w-4 text-indigo-500 shrink-0" />
                      <div className="font-mono text-slate-700">
                        <span className="font-semibold text-indigo-900">{col.name}</span>
                        <span className="text-slate-400 mx-1">→</span>
                        <span className="font-bold text-slate-800">{col.fkRef}.id</span>
                      </div>
                    </div>
                  ))}

                  {/* Incoming references */}
                  {erdNodes.filter(n => n.tableName !== activeNode.tableName && n.columns.some(c => c.isFk && c.fkRef === activeNode.tableName)).map(n => {
                    const colName = n.columns.find(c => c.isFk && c.fkRef === activeNode.tableName)?.name;
                    return (
                      <div key={n.tableName} className="flex items-center gap-2 text-xs p-2.5 rounded-lg border border-emerald-100 bg-emerald-50/50">
                        <Database className="h-4 w-4 text-emerald-500 shrink-0" />
                        <div className="font-mono text-slate-700">
                          <span className="font-bold text-slate-800">{n.tableName}.{colName}</span>
                          <span className="text-slate-400 mx-1">→</span>
                          <span className="font-semibold text-emerald-900">id</span>
                        </div>
                      </div>
                    );
                  })}

                  {activeNode.columns.filter(c => c.isFk).length === 0 &&
                   erdNodes.filter(n => n.tableName !== activeNode.tableName && n.columns.some(c => c.isFk && c.fkRef === activeNode.tableName)).length === 0 && (
                     <p className="text-xs text-slate-400 italic">No direct primary or foreign key connections defined.</p>
                   )}
                </div>
              </div>

              {/* Integrity Checklist */}
              <div>
                <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Security & Audit Status</h5>
                <div className="flex flex-col gap-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Row Level Security: <strong className="text-slate-800 font-semibold">Active</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-indigo-500 shrink-0" />
                    <span>Audit Triggers Bound: <strong className="text-slate-800 font-semibold">Enabled</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Supabase Partition Ready: <strong className="text-slate-800 font-semibold">Yes</strong></span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedTable(null)}
                className="mt-2 py-2 text-center text-xs font-semibold text-indigo-600 border border-indigo-200 hover:bg-indigo-50 rounded-lg transition-colors"
              >
                Clear Selection
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center h-full py-8 text-slate-400 font-sans">
              <HelpIcon className="h-10 w-10 text-slate-300 mb-3" />
              <h4 className="font-semibold text-slate-700 text-sm mb-1">Inspect Database Objects</h4>
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Click any table in the visual ERD to view detailed column types, foreign key relationships, and security statuses.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
