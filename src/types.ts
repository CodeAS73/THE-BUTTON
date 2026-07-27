/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Core types for database entities and schemas

export interface User {
  id: string;
  email: string;
  mobile_number: string;
  username: string;
  password_hash: string;
  account_status: 'Pending' | 'Active' | 'Suspended' | 'Locked' | 'Disabled' | 'Closed' | 'Deleted';
  verification_status: 'Unverified' | 'Pending' | 'Verified' | 'Rejected';
  user_type: 'Buyer' | 'Merchant' | 'Courier' | 'Staff' | 'Admin';
  registration_method: 'Email' | 'Phone' | 'Google' | 'OAuth';
  last_login_at: string | null;
  preferred_language: string;
  timezone: string;
  is_locked: boolean;
  failed_login_count: number;
  lockout_until: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

export interface UserProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  company_name: string | null;
  tax_id: string | null;
  avatar_url: string | null;
  birth_date: string | null;
  business_address: string | null;
  billing_address: string | null;
  contact_email: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserStatusHistory {
  id: string;
  user_id: string;
  previous_status: string;
  new_status: string;
  reason: string;
  changed_by: string;
  created_at: string;
}

export interface UserDevice {
  id: string;
  user_id: string;
  device_type: string;
  operating_system: string;
  browser: string;
  ip_address: string;
  device_fingerprint: string;
  push_token: string | null;
  last_seen_at: string;
  is_trusted: boolean;
  created_at: string;
}

export interface UserSession {
  id: string;
  user_id: string;
  device_id: string;
  ip_address: string;
  user_agent: string;
  access_token_hash: string;
  expires_at: string;
  revoked_at: string | null;
  last_activity_at: string;
  created_at: string;
}

export interface UserPreferences {
  user_id: string;
  language: string;
  currency: string;
  theme: 'light' | 'dark' | 'system';
  timezone: string;
  notification_email: boolean;
  notification_sms: boolean;
  notification_push: boolean;
  accessibility_settings: any;
  updated_at: string;
}

// Security and Auth Table Types
export interface PasswordHistory {
  id: string;
  user_id: string;
  password_hash: string;
  created_at: string;
}

export interface UserMfaMethod {
  id: string;
  user_id: string;
  mfa_type: 'TOTP' | 'SMS' | 'Email';
  secret: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface OtpRequest {
  id: string;
  user_id: string;
  purpose: 'Login' | 'PasswordReset' | 'MfaSetup' | 'Verification';
  code: string; // Plain mock code for easy testing
  code_hash: string;
  ip_address: string;
  expires_at: string;
  is_used: boolean;
  attempts_count: number;
  created_at: string;
}

export interface LoginAttempt {
  id: string;
  user_id: string | null;
  username_attempted: string;
  ip_address: string;
  user_agent: string;
  is_successful: boolean;
  failure_reason: string | null;
  correlation_id: string;
  created_at: string;
}

export interface RefreshToken {
  id: string;
  session_id: string;
  token_hash: string;
  is_revoked: boolean;
  expires_at: string;
  created_at: string;
  replaced_by_token_id: string | null;
}

// RBAC Table Types
export interface Role {
  id: string;
  code: string;
  name: string;
  description: string;
  department: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Permission {
  id: string;
  code: string;
  name: string;
  description: string;
  module: string;
  created_at: string;
  resource?: string;
  action?: string;
  risk_classification?: 'Low' | 'Medium' | 'High' | 'Critical';
  status?: 'Active' | 'Inactive' | 'Deprecated';
  effective_date?: string;
  expiry_date?: string | null;
}

export interface RolePermission {
  id?: string;
  role_id: string;
  permission_id: string;
  created_at: string;
  access_type?: 'Allow' | 'Deny' | 'Conditional' | 'Temporary';
  is_inherited?: boolean;
  inherited_from_role_id?: string | null;
  conditions?: string | null;
  expires_at?: string | null;
}

export interface UserRole {
  user_id: string;
  role_id: string;
  assigned_by: string;
  created_at: string;
}

export interface DepartmentRole {
  id: string;
  department_name: string;
  role_id: string;
  created_at: string;
}

// Compliance Table Types
export interface KycRecord {
  id: string;
  user_id: string;
  document_type: 'NationalID' | 'Passport' | 'BusinessRegistration' | 'PINCertificate' | 'AddressVerification' | 'SelfieVerification' | 'ProofOfOwnership';
  document_number: string;
  verification_status: 'Pending' | 'Verified' | 'Rejected';
  comments: string | null;
  verified_by: string | null;
  verified_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserDocument {
  id: string;
  kyc_record_id: string;
  document_name: string;
  document_type: string;
  storage_path: string;
  file_size_bytes: number;
  mime_type: string;
  file_hash: string;
  created_at: string;
}

export interface DocumentVerification {
  id: string;
  document_id: string;
  step_name: string;
  status: 'Passed' | 'Failed' | 'Warning';
  score: number; // 0 to 100
  notes: string;
  performed_by: string;
  created_at: string;
}

// Audit logs
export interface AuditLog {
  id: string;
  user_id: string | null;
  event_type: string;
  table_name: string;
  record_id: string;
  action_type: 'INSERT' | 'UPDATE' | 'DELETE' | 'SOFT_DELETE';
  old_values: any | null;
  new_values: any | null;
  ip_address: string;
  user_agent: string;
  correlation_id: string;
  created_at: string;
}

export interface UserActivityLog {
  id: string;
  user_id: string | null;
  session_id: string | null;
  action_code: string;
  description: string;
  ip_address: string;
  user_agent: string;
  correlation_id: string;
  created_at: string;
}

// ==========================================
// MODULE 2: MERCHANT MANAGEMENT SYSTEM TYPES
// ==========================================

export interface Merchant {
  id: string;
  owner_id: string;
  name: string;
  registration_type: 'Sole Proprietor' | 'Partnership' | 'Limited Company' | 'NGO' | 'Cooperative' | 'Government Institution';
  status: 'Onboarding' | 'PendingVerification' | 'Active' | 'Suspended' | 'Offboarded';
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  created_by: string | null;
  updated_by: string | null;
}

export interface MerchantProfile {
  id: string;
  merchant_id: string;
  description: string;
  year_established: number;
  employee_count: number;
  website_url: string | null;
  registration_number: string;
  created_at: string;
  updated_at: string;
}

export interface MerchantContact {
  id: string;
  merchant_id: string;
  contact_type: 'Billing' | 'Support' | 'Compliance' | 'Operations';
  full_name: string;
  email: string;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface MerchantUser {
  merchant_id: string;
  user_id: string;
  role_code: 'MERCHANT_OWNER' | 'MERCHANT_ADMIN' | 'MERCHANT_FINANCE' | 'MERCHANT_STAFF';
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

export interface MerchantBranch {
  id: string;
  merchant_id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  city: string;
  state: string | null;
  country: string;
  is_hq: boolean;
  created_at: string;
  updated_at: string;
}

export interface MerchantStore {
  id: string;
  merchant_id: string;
  slug: string;
  name: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MerchantWallet {
  id: string;
  merchant_id: string;
  balance: number;
  hold_balance: number;
  currency: string;
  last_reconciliation_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MerchantWalletTransaction {
  id: string;
  wallet_id: string;
  transaction_type: 'Credit' | 'Debit';
  amount: number;
  previous_balance: number;
  current_balance: number;
  reference_type: string;
  reference_id: string;
  description: string | null;
  created_at: string;
}

export interface MerchantSettlement {
  id: string;
  merchant_id: string;
  amount: number;
  settlement_status: 'Pending' | 'Processing' | 'Settled' | 'Failed';
  bank_account_id: string;
  payout_date: string | null;
  success_fees_deducted: number;
  created_at: string;
  updated_at: string;
}

export interface MerchantCategory {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  created_at: string;
}

export interface MerchantProduct {
  id: string;
  merchant_id: string;
  category_id: string | null;
  sku: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  product_type: 'Physical' | 'Digital' | 'Service';
  status: 'Draft' | 'Published' | 'Discontinued' | 'Blocked';
  created_at: string;
  updated_at: string;
}

export interface MerchantInventory {
  id: string;
  product_id: string;
  quantity: number;
  reorder_level: number;
  location_id: string | null;
  warehouse_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface MerchantInventoryMovement {
  id: string;
  inventory_id: string;
  movement_type: 'Inbound' | 'Outbound' | 'Adjustment' | 'Return';
  quantity: number;
  reason: string | null;
  reference_id: string | null;
  created_at: string;
}

export interface FlashSaleCampaign {
  id: string;
  merchant_id: string;
  name: string;
  start_time: string;
  end_time: string;
  status: 'Upcoming' | 'Active' | 'Expired' | 'Cancelled';
  created_at: string;
}

export interface FlashSaleItem {
  id: string;
  campaign_id: string;
  product_id: string;
  promotional_price: number;
  allocated_quantity: number;
  sold_quantity: number;
  max_per_user: number;
  created_at: string;
}

export interface MerchantDispute {
  id: string;
  merchant_id: string;
  order_id: string;
  user_id: string;
  reason: string;
  dispute_status: 'Open' | 'UnderInvestigation' | 'Resolved_Refunded' | 'Resolved_MerchantPaid' | 'Closed';
  escrow_hold_active: boolean;
  resolution_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface MerchantReview {
  id: string;
  merchant_id: string;
  user_id: string;
  rating: number;
  comment: string | null;
  is_verified_purchase: boolean;
  created_at: string;
}

export interface MerchantKpi {
  merchant_id: string;
  order_fulfillment_rate: number;
  delivery_sla_score: number;
  dispute_ratio: number;
  average_fulfillment_time_seconds: number;
  rating: number;
  updated_at: string;
}

// In-Memory simulated Database State
export interface DbState {
  users: User[];
  user_profiles: UserProfile[];
  user_status_history: UserStatusHistory[];
  user_devices: UserDevice[];
  user_sessions: UserSession[];
  user_preferences: UserPreferences[];
  password_history: PasswordHistory[];
  user_mfa_methods: UserMfaMethod[];
  otp_requests: OtpRequest[];
  login_attempts: LoginAttempt[];
  refresh_tokens: RefreshToken[];
  roles: Role[];
  permissions: Permission[];
  role_permissions: RolePermission[];
  user_roles: UserRole[];
  department_roles: DepartmentRole[];
  kyc_records: KycRecord[];
  user_documents: UserDocument[];
  document_verifications: DocumentVerification[];
  audit_logs: AuditLog[];
  user_activity_logs: UserActivityLog[];
  
  // MMS Tables
  merchants: Merchant[];
  merchant_profiles: MerchantProfile[];
  merchant_contacts: MerchantContact[];
  merchant_users: MerchantUser[];
  merchant_branches: MerchantBranch[];
  merchant_stores: MerchantStore[];
  merchant_wallets: MerchantWallet[];
  merchant_wallet_transactions: MerchantWalletTransaction[];
  merchant_settlements: MerchantSettlement[];
  merchant_categories: MerchantCategory[];
  merchant_products: MerchantProduct[];
  merchant_inventory: MerchantInventory[];
  merchant_inventory_movements: MerchantInventoryMovement[];
  flash_sale_campaigns: FlashSaleCampaign[];
  flash_sale_items: FlashSaleItem[];
  merchant_disputes: MerchantDispute[];
  merchant_reviews: MerchantReview[];
  merchant_kpis: MerchantKpi[];

  // BMS Tables
  buyers: Buyer[];
  buyer_profiles: BuyerProfile[];
  buyer_contacts: BuyerContact[];
  buyer_addresses: BuyerAddress[];
  buyer_status_history: BuyerStatusHistory[];
  buyer_preferences: BuyerPreference[];
  buyer_recipients: BuyerRecipient[];
  recipient_addresses: RecipientAddress[];
  buyer_wallets: BuyerWallet[];
  buyer_wallet_transactions: BuyerWalletTransaction[];
  buyer_refunds: BuyerRefund[];
  buyer_credits: BuyerCredit[];
  buyer_vouchers: BuyerVoucher[];
  shopping_carts: ShoppingCart[];
  shopping_cart_items: ShoppingCartItem[];
  saved_items: SavedItem[];
  buyer_recently_viewed: BuyerRecentlyViewed[];
  product_comparisons: ProductComparison[];
  buyer_orders: BuyerOrder[];
  buyer_order_items: BuyerOrderItem[];
  buyer_order_status_history: BuyerOrderStatusHistory[];
  buyer_returns: BuyerReturn[];
  buyer_cancellations: BuyerCancellation[];
  buyer_reservations: BuyerReservation[];
  reservation_payments: ReservationPayment[];
  reservation_extensions: ReservationExtension[];
  buyer_disputes: BuyerDispute[];
  buyer_dispute_messages: BuyerDisputeMessage[];
  buyer_dispute_documents: BuyerDisputeDocument[];
  buyer_dispute_outcomes: BuyerDisputeOutcome[];
  buyer_reviews: BuyerReview[];
  buyer_ratings: BuyerRating[];
  buyer_trust_scores: BuyerTrustScore[];
  buyer_warning_history: BuyerWarningHistory[];
  buyer_wishlists: BuyerWishlist[];
  buyer_campaigns: BuyerCampaign[];
  buyer_coupon_usage: BuyerCouponUsage[];
  buyer_flash_sale_activity: BuyerFlashSaleActivity[];
  buyer_notifications: BuyerNotification[];
  buyer_purchase_statistics: BuyerPurchaseStatistics[];
  buyer_spending_patterns: BuyerSpendingPattern[];
  buyer_conversion_metrics: BuyerConversionMetrics[];
  buyer_lifetime_value: BuyerLifetimeValue[];

  // PIM Tables (Module 4)
  pim_products: Product[];
  pim_product_categories: ProductCategory[];
  pim_product_subcategories: ProductSubcategory[];
  pim_product_brands: ProductBrand[];
  pim_product_types: ProductType[];
  pim_product_variants: ProductVariant[];
  pim_product_variant_attributes: ProductVariantAttribute[];
  pim_inventories: PimInventory[];
  pim_inventory_locations: PimInventoryLocation[];
  pim_inventory_movements: PimInventoryMovement[];
  pim_dynamic_pricing_rules: DynamicPricingRule[];
  pim_product_reservations: ProductReservation[];
  pim_product_inspections: ProductInspection[];
  pim_inspection_reports: InspectionReport[];
  pim_product_statistics: ProductStatistics[];

  // OMS Tables (Module 5)
  oms_orders: OmsOrder[];
  oms_order_items: OmsOrderItem[];
  oms_order_price_breakdowns: OmsOrderPriceBreakdown[];
  oms_order_shipments: OmsOrderShipment[];
  oms_order_reservations: OmsOrderReservation[];
  oms_checkout_links: OmsCheckoutLink[];
  oms_order_returns: OmsOrderReturn[];
  oms_order_notifications: OmsOrderNotification[];
  oms_order_documents: OmsOrderDocument[];
  oms_order_statistics: any;

  // ETOE Tables (Module 6)
  etoe_escrows: EtoeEscrow[];
  etoe_escrow_status_history: EtoeEscrowStatusHistory[];
  etoe_escrow_timelines: EtoeEscrowTimeline[];
  etoe_escrow_fundings: EtoeEscrowFunding[];
  etoe_escrow_payment_attempts: EtoeEscrowPaymentAttempt[];
  etoe_escrow_ledger_entries: EtoeEscrowLedgerEntry[];
  etoe_escrow_balances: EtoeEscrowBalance[];
  etoe_escrow_fee_rules: EtoeEscrowFeeRule[];
  etoe_escrow_allocations: EtoeEscrowAllocation[];
  etoe_escrow_releases: EtoeEscrowRelease[];
  etoe_reservation_escrows: EtoeReservationEscrow[];
  etoe_escrow_holds: EtoeEscrowHold[];
  etoe_escrow_refunds: EtoeEscrowRefund[];
  etoe_escrow_insurances: EtoeEscrowInsurance[];
  etoe_trust_events: EtoeTrustEvent[];
  etoe_trust_scores: EtoeTrustScore[];
  etoe_statistics: any;

  // MWFMS Tables (Module 7)
  mwfms_wallets: MwfmsWallet[];
  mwfms_wallet_types: MwfmsWalletType[];
  mwfms_wallet_status_history: MwfmsWalletStatusHistory[];
  mwfms_wallet_limits: MwfmsWalletLimit[];
  mwfms_wallet_ledger_entries: MwfmsWalletLedgerEntry[];
  mwfms_wallet_balance_history: MwfmsWalletBalanceHistory[];
  mwfms_wallet_transactions: MwfmsWalletTransaction[];
  mwfms_wallet_transfers: MwfmsWalletTransfer[];
  mwfms_transfer_authorizations: MwfmsTransferAuthorization[];
  mwfms_wallet_holds: MwfmsWalletHold[];
  mwfms_wallet_reserves: MwfmsWalletReserve[];
  mwfms_wallet_commissions: MwfmsWalletCommission[];
  mwfms_wallet_payout_requests: MwfmsWalletPayoutRequest[];
  mwfms_wallet_payout_approvals: MwfmsWalletPayoutApproval[];
  mwfms_wallet_payouts: MwfmsWalletPayout[];
  mwfms_wallet_refunds: MwfmsWalletRefund[];
  mwfms_wallet_reversals: MwfmsWalletReversal[];
  mwfms_wallet_chargebacks: MwfmsWalletChargeback[];
  mwfms_wallet_reconciliations: MwfmsWalletReconciliation[];
  mwfms_reconciliation_exceptions: MwfmsReconciliationException[];
  mwfms_reconciliation_batches: MwfmsReconciliationBatch[];
  mwfms_wallet_statistics: MwfmsWalletStatistics[];
  mwfms_wallet_balance_snapshots: MwfmsWalletBalanceSnapshot[];

  // TMOS Tables (Module 8)
  tmos_transactions: TmosTransaction[];
  tmos_transaction_types: any[];
  tmos_transaction_status_history: TmosTransactionStatusHistory[];
  tmos_payment_transactions: TmosPaymentTransaction[];
  tmos_payment_confirmations: any[];
  tmos_payment_failures: any[];
  tmos_settlement_batches: any[];
  tmos_settlement_transactions: TmosSettlementTransaction[];
  tmos_settlement_exceptions: any[];
  tmos_refund_transactions: TmosRefundTransaction[];
  tmos_reversal_transactions: any[];
  tmos_chargeback_transactions: any[];
  tmos_reconciliations: TmosReconciliation[];
  tmos_risk_scores: TmosRiskScore[];
  tmos_statistics: TmosTransactionStatistics[];

  // RPFME Tables (Module 9)
  rpfme_fee_types: RpfmeFeeType[];
  rpfme_fee_categories: RpfmeFeeCategory[];
  rpfme_fee_rules: RpfmeFeeRule[];
  rpfme_fee_rule_versions: RpfmeFeeRuleVersion[];
  rpfme_fee_status_history: RpfmeFeeStatusHistory[];
  rpfme_fee_calculation_rules: RpfmeFeeCalculationRule[];
  rpfme_fee_conditions: RpfmeFeeCondition[];
  rpfme_fee_thresholds: RpfmeFeeThreshold[];
  rpfme_fee_tiers: RpfmeFeeTier[];
  rpfme_fee_overrides: RpfmeFeeOverride[];
  rpfme_merchant_fee_agreements: RpfmeMerchantFeeAgreement[];
  rpfme_psp_fee_agreements: RpfmePspFeeAgreement[];
  rpfme_courier_fee_agreements: RpfmeCourierFeeAgreement[];
  rpfme_insurance_fee_agreements: RpfmeInsuranceFeeAgreement[];
  rpfme_referral_fee_agreements: RpfmeReferralFeeAgreement[];
  rpfme_fee_calculations: RpfmeFeeCalculation[];
  rpfme_fee_calculation_items: RpfmeFeeCalculationItem[];
  rpfme_fee_breakdowns: RpfmeFeeBreakdown[];
  rpfme_revenue_allocations: RpfmeRevenueAllocation[];
  rpfme_revenue_distribution_rules: RpfmeRevenueDistributionRule[];
  rpfme_revenue_distribution_history: RpfmeRevenueDistributionHistory[];
  rpfme_discount_rules: RpfmeDiscountRule[];
  rpfme_promotional_waivers: RpfmePromotionalWaiver[];
  rpfme_fee_exemptions: RpfmeFeeExemption[];
  rpfme_campaign_discounts: RpfmeCampaignDiscount[];
  rpfme_fee_engine_settings: RpfmeFeeEngineSetting[];
  rpfme_calculation_priorities: RpfmeCalculationPriority[];
  rpfme_fee_rounding_rules: RpfmeFeeRoundingRule[];
  rpfme_currency_conversion_rules: RpfmeCurrencyConversionRule[];
  rpfme_fee_rule_audit: RpfmeFeeRuleAudit[];
  rpfme_calculation_audit_logs: RpfmeCalculationAuditLog[];
  rpfme_fee_statistics: RpfmeFeeStatistics[];
  rpfme_revenue_statistics: RpfmeRevenueStatistics[];
  rpfme_fee_usage_metrics: RpfmeFeeUsageMetric[];
  rpfme_agreement_performance: RpfmeAgreementPerformance[];

  // LPMS Tables (Module 10)
  logistics_partners: LogisticsPartner[];
  logistics_partner_profiles: any[];
  logistics_partner_status_history: any[];
  logistics_partner_contacts: any[];
  logistics_branches: LogisticsBranch[];
  logistics_hubs: any[];
  logistics_operating_regions: any[];
  logistics_service_areas: any[];
  logistics_partner_users: any[];
  logistics_department_users: any[];
  logistics_branch_users: any[];
  logistics_fleets: any[];
  logistics_vehicles: LogisticsVehicle[];
  logistics_vehicle_types: any[];
  logistics_vehicle_documents: any[];
  logistics_vehicle_status: any[];
  logistics_drivers: LogisticsDriver[];
  driver_licences: any[];
  driver_verifications: any[];
  driver_assignments: any[];
  logistics_services: any[];
  delivery_service_levels: any[];
  delivery_zones: any[];
  delivery_pricing_profiles: any[];
  logistics_contracts: LogisticsContract[];
  logistics_fee_agreements: any[];
  logistics_sla_agreements: any[];
  logistics_rate_cards: any[];
  logistics_compliance_records: LogisticsComplianceRecord[];
  logistics_documents: any[];
  logistics_audits: any[];
  logistics_incidents: any[];
  logistics_kpis: LogisticsKpi[];
  logistics_performance_scores: any[];
  logistics_customer_ratings: any[];
  logistics_service_reviews: any[];
  logistics_statistics: any[];
  logistics_delivery_metrics: any[];
  logistics_capacity_metrics: any[];
  logistics_financial_metrics: any[];

  // DRMS Tables (Module 11)
  drms_drivers: DrmsDriver[];
  drms_driver_profiles: DrmsDriverProfile[];
  drms_driver_status_history: DrmsDriverStatusHistory[];
  drms_driver_contacts: DrmsDriverContact[];
  drms_driver_employments: DrmsDriverEmployment[];
  drms_driver_contracts: DrmsDriverContract[];
  drms_driver_partner_assignments: DrmsDriverPartnerAssignment[];
  drms_driver_branch_assignments: DrmsDriverBranchAssignment[];
  drms_driver_licences: DrmsDriverLicence[];
  drms_driver_permits: DrmsDriverPermit[];
  drms_driver_background_checks: DrmsDriverBackgroundCheck[];
  drms_driver_identity_verifications: DrmsDriverIdentityVerification[];
  drms_driver_training_certifications: DrmsDriverTrainingCertification[];
  drms_driver_vehicle_assignments: DrmsDriverVehicleAssignment[];
  drms_vehicle_assignment_history: DrmsVehicleAssignmentHistory[];
  drms_vehicle_usage_logs: DrmsVehicleUsageLog[];
  drms_driver_availability: DrmsDriverAvailability[];
  drms_driver_shifts: DrmsDriverShift[];
  drms_driver_breaks: DrmsDriverBreak[];
  drms_driver_locations: DrmsDriverLocation[];
  drms_driver_performance: DrmsDriverPerformance[];
  drms_driver_ratings: DrmsDriverRating[];
  drms_customer_driver_reviews: DrmsCustomerDriverReview[];
  drms_sla_performance: DrmsSlaPerformance[];
  drms_driver_earnings: DrmsDriverEarning[];
  drms_driver_commissions: DrmsDriverCommission[];
  drms_driver_incentives: DrmsDriverIncentive[];
  drms_driver_penalties: DrmsDriverPenalty[];
  drms_driver_incidents: DrmsDriverIncident[];
  drms_driver_disciplinary_actions: DrmsDriverDisciplinaryAction[];
  drms_driver_compliance_records: DrmsDriverComplianceRecord[];
  drms_driver_suspensions: DrmsDriverSuspension[];
  drms_driver_documents: DrmsDriverDocument[];
  drms_driver_document_verifications: DrmsDriverDocumentVerification[];
  drms_driver_document_history: DrmsDriverDocumentHistory[];
  drms_driver_statistics: DrmsDriverStatistic[];
  drms_driver_productivity_metrics: DrmsDriverProductivityMetric[];
  drms_driver_earnings_metrics: DrmsDriverEarningsMetric[];
  drms_driver_service_metrics: DrmsDriverServiceMetric[];

  // IIPMS Tables (Module 12)
  iipms_pickers: IipmsPicker[];
  iipms_picker_profiles: IipmsPickerProfile[];
  iipms_picker_status_history: IipmsPickerStatusHistory[];
  iipms_picker_contacts: IipmsPickerContact[];
  iipms_picker_accreditations: IipmsPickerAccreditation[];
  iipms_picker_certifications: IipmsPickerCertification[];
  iipms_picker_training_records: IipmsPickerTrainingRecord[];
  iipms_picker_competencies: IipmsPickerCompetency[];
  iipms_picker_employments: IipmsPickerEmployment[];
  iipms_picker_partner_assignments: IipmsPickerPartnerAssignment[];
  iipms_picker_region_assignments: IipmsPickerRegionAssignment[];
  iipms_picker_specialisation_assignments: IipmsPickerSpecialisationAssignment[];
  iipms_inspection_assignments: IipmsInspectionAssignment[];
  iipms_inspection_assignment_history: IipmsInspectionAssignmentHistory[];
  iipms_inspection_acceptance: IipmsInspectionAcceptance[];
  iipms_inspection_reassignments: IipmsInspectionReassignment[];
  iipms_inspections: IipmsInspection[];
  iipms_inspection_items: IipmsInspectionItem[];
  iipms_inspection_checklists: IipmsInspectionChecklist[];
  iipms_inspection_results: IipmsInspectionResult[];
  iipms_inspection_findings: IipmsInspectionFinding[];
  iipms_inspection_media: IipmsInspectionMedia[];
  iipms_inspection_documents: IipmsInspectionDocument[];
  iipms_inspection_signatures: IipmsInspectionSignature[];
  iipms_inspection_evidence_logs: IipmsInspectionEvidenceLog[];
  iipms_picker_performance: IipmsPickerPerformance[];
  iipms_picker_ratings: IipmsPickerRating[];
  iipms_inspection_quality_scores: IipmsInspectionQualityScore[];
  iipms_sla_compliance: IipmsSlaCompliance[];
  iipms_picker_earnings: IipmsPickerEarning[];
  iipms_picker_fee_allocations: IipmsPickerFeeAllocation[];
  iipms_picker_incentives: IipmsPickerIncentive[];
  iipms_picker_penalties: IipmsPickerPenalty[];
  iipms_picker_incidents: IipmsPickerIncident[];
  iipms_picker_compliance_records: IipmsPickerComplianceRecord[];
  iipms_picker_disciplinary_actions: IipmsPickerDisciplinaryAction[];
  iipms_picker_suspensions: IipmsPickerSuspension[];
  iipms_picker_statistics: IipmsPickerStatistic[];
  iipms_inspection_metrics: IipmsInspectionMetric[];
  iipms_quality_metrics: IipmsQualityMetric[];
  iipms_earnings_metrics: IipmsEarningsMetric[];

  // IVOTAS Tables (Module 13)
  ivotas_authentication_methods: IvotasAuthMethod[];
  ivotas_user_authentication_methods: IvotasUserAuthMethod[];
  ivotas_authentication_preferences: IvotasAuthPreference[];
  ivotas_otp_requests: IvotasOtpRequest[];
  ivotas_otp_request_history: IvotasOtpRequestHistory[];
  ivotas_otp_delivery_attempts: IvotasOtpDeliveryAttempt[];
  ivotas_otp_tokens: IvotasOtpToken[];
  ivotas_otp_validation_history: IvotasOtpValidationHistory[];
  ivotas_otp_failures: IvotasOtpFailure[];
  ivotas_authentication_events: IvotasAuthEvent[];
  ivotas_login_verifications: IvotasLoginVerification[];
  ivotas_sensitive_action_verifications: IvotasSensitiveActionVerification[];
  ivotas_trusted_devices: IvotasTrustedDevice[];
  ivotas_device_registrations: IvotasDeviceRegistration[];
  ivotas_device_fingerprints: IvotasDeviceFingerprint[];
  ivotas_device_verification_history: IvotasDeviceVerificationHistory[];
  ivotas_authentication_risk_scores: IvotasAuthRiskScore[];
  ivotas_otp_rate_limits: IvotasOtpRateLimit[];
  ivotas_suspicious_authentication_events: IvotasSuspiciousAuthEvent[];
  ivotas_blocked_authentication_attempts: IvotasBlockedAuthAttempt[];
  ivotas_otp_delivery_channels: IvotasOtpDeliveryChannel[];
  ivotas_sms_gateway_logs: IvotasSmsGatewayLog[];
  ivotas_email_delivery_logs: IvotasEmailDeliveryLog[];
  ivotas_push_delivery_logs: IvotasPushDeliveryLog[];
  ivotas_authentication_settings: IvotasAuthSetting[];
  ivotas_otp_policies: IvotasOtpPolicy[];
  ivotas_security_policies: IvotasSecurityPolicy[];
  ivotas_authentication_statistics: IvotasAuthStatistic[];
  ivotas_otp_usage_metrics: IvotasOtpUsageMetric[];
  ivotas_security_metrics: IvotasSecurityMetric[];
  ivotas_authentication_performance: IvotasAuthPerformance[];

  // CMOE Tables (Module 14)
  cmoe_messages: CmoeMessage[];
  cmoe_message_priorities: CmoeMessagePriority[];
  cmoe_message_categories: CmoeMessageCategory[];
  cmoe_message_status_history: CmoeMessageStatusHistory[];
  cmoe_message_templates: CmoeMessageTemplate[];
  cmoe_template_versions: CmoeTemplateVersion[];
  cmoe_template_localisations: CmoeTemplateLocalisation[];
  cmoe_template_variables: CmoeTemplateVariable[];
  cmoe_sms_gateway_providers: CmoeSmsGatewayProvider[];
  cmoe_sms_gateway_configurations: CmoeSmsGatewayConfiguration[];
  cmoe_sms_messages: CmoeSmsMessage[];
  cmoe_sms_delivery_logs: CmoeSmsDeliveryLog[];
  cmoe_notification_groups: CmoeNotificationGroup[];
  cmoe_notification_preferences: CmoeNotificationPreference[];
  cmoe_platform_notifications: CmoePlatformNotification[];
  cmoe_notification_reads: CmoeNotificationRead[];
  cmoe_email_messages: CmoeEmailMessage[];
  cmoe_email_attachments: CmoeEmailAttachment[];
  cmoe_email_delivery_logs: CmoeEmailDeliveryLog[];
  cmoe_communication_rules: CmoeCommunicationRule[];
  cmoe_delivery_policies: CmoeDeliveryPolicy[];
  cmoe_message_queue: CmoeMessageQueue[];
  cmoe_retry_queue: CmoeRetryQueue[];
  cmoe_dead_letter_queue: CmoeDeadLetterQueue[];
  cmoe_communication_events: CmoeCommunicationEvent[];

  // ENMS Tables (Module 15)
  enms_notifications: EnmsNotification[];
  enms_notification_status_history: EnmsNotificationStatusHistory[];
  enms_notification_categories: EnmsNotificationCategory[];
  enms_notification_priorities: EnmsNotificationPriority[];
  enms_notification_recipients: EnmsNotificationRecipient[];
  enms_notification_groups: EnmsNotificationGroup[];
  enms_department_notifications: EnmsDepartmentNotification[];
  enms_role_notifications: EnmsRoleNotification[];
  enms_user_notifications: EnmsUserNotification[];
  enms_notification_reads: EnmsNotificationRead[];
  enms_notification_acknowledgements: EnmsNotificationAcknowledgement[];
  enms_notification_dismissals: EnmsNotificationDismissal[];
  enms_notification_actions: EnmsNotificationAction[];
  enms_notification_action_history: EnmsNotificationActionHistory[];
  enms_notification_escalations: EnmsNotificationEscalation[];
  enms_escalation_rules: EnmsEscalationRule[];
  enms_escalation_levels: EnmsEscalationLevel[];
  enms_escalation_history: EnmsEscalationHistory[];
  enms_notification_preferences: EnmsNotificationPreference[];
  enms_notification_subscriptions: EnmsNotificationSubscription[];
  enms_notification_quiet_hours: EnmsNotificationQuietHours[];
  enms_notification_events: EnmsNotificationEvent[];
  enms_notification_generators: EnmsNotificationGenerator[];
  enms_notification_templates: EnmsNotificationTemplate[];
  enms_notification_dashboard_widgets: EnmsNotificationDashboardWidget[];
  enms_notification_summary: EnmsNotificationSummary[];
  enms_notification_statistics: EnmsNotificationStatistics[];
  enms_notification_metrics: EnmsNotificationMetrics[];
  enms_notification_response_times: EnmsNotificationResponseTime[];
  enms_notification_resolution_metrics: EnmsNotificationResolutionMetrics[];
  enms_audit_logs: EnmsAuditLog[];

  // TRRIE Tables (Module 16)
  trrie_ratings: TrrieRating[];
  trrie_rating_categories: TrrieRatingCategory[];
  trrie_rating_status_history: TrrieRatingStatusHistory[];
  trrie_rating_sources: TrrieRatingSource[];
  trrie_trust_scores: TrrieTrustScore[];
  trrie_trust_score_history: TrrieTrustScoreHistory[];
  trrie_trust_score_components: TrrieTrustScoreComponent[];
  trrie_product_reviews: TrrieProductReview[];
  trrie_review_media: TrrieReviewMedia[];
  trrie_review_helpfulness: TrrieReviewHelpfulness[];
  trrie_review_responses: TrrieReviewResponse[];
  trrie_service_ratings: TrrieServiceRating[];
  trrie_delivery_ratings: TrrieDeliveryRating[];
  trrie_inspection_ratings: TrrieInspectionRating[];
  trrie_support_ratings: TrrieSupportRating[];
  trrie_reputation_events: TrrieReputationEvent[];
  trrie_reputation_adjustments: TrrieReputationAdjustment[];
  trrie_reputation_penalties: TrrieReputationPenalty[];
  trrie_rating_reports: TrrieRatingReport[];
  trrie_rating_disputes: TrrieRatingDispute[];
  trrie_rating_investigations: TrrieRatingInvestigation[];
  trrie_rating_moderation_actions: TrrieRatingModerationAction[];
  trrie_reputation_rankings: TrrieReputationRanking[];
  trrie_recommendation_scores: TrrieRecommendationScore[];
  trrie_entity_rankings: TrrieEntityRanking[];
  trrie_reputation_badges: TrrieReputationBadge[];
  trrie_badge_awards: TrrieBadgeAward[];
  trrie_achievement_levels: TrrieAchievementLevel[];
  trrie_reputation_statistics: TrrieReputationStatistic[];
  trrie_rating_metrics: TrrieRatingMetric[];
  trrie_trust_score_metrics: TrrieTrustScoreMetric[];

  // ECCRMS Tables (Module 17)
  eccrms_complaint_cases: EccrmsComplaintCase[];
  eccrms_complaint_case_status_history: EccrmsComplaintCaseStatusHistory[];
  eccrms_complaint_categories: EccrmsComplaintCategory[];
  eccrms_complaint_priorities: EccrmsComplaintPriority[];
  eccrms_complaint_case_participants: EccrmsComplaintCaseParticipant[];
  eccrms_case_assignments: EccrmsCaseAssignment[];
  eccrms_case_watchers: EccrmsCaseWatcher[];
  eccrms_complaint_case_notes: EccrmsComplaintCaseNote[];
  eccrms_complaint_updates: EccrmsComplaintUpdate[];
  eccrms_complaint_comments: EccrmsComplaintComment[];
  eccrms_complaint_evidence: EccrmsComplaintEvidence[];
  eccrms_complaint_attachments: EccrmsComplaintAttachment[];
  eccrms_complaint_media: EccrmsComplaintMedia[];
  eccrms_evidence_chain: EccrmsEvidenceChain[];
  eccrms_complaint_workflows: EccrmsComplaintWorkflow[];
  eccrms_workflow_steps: EccrmsWorkflowStep[];
  eccrms_complaint_escalations: EccrmsComplaintEscalation[];
  eccrms_escalation_history: EccrmsEscalationHistory[];
  eccrms_root_cause_categories: EccrmsRootCauseCategory[];
  eccrms_complaint_root_causes: EccrmsComplaintRootCause[];
  eccrms_resolution_actions: EccrmsResolutionAction[];
  eccrms_corrective_actions: EccrmsCorrectiveAction[];
  eccrms_preventive_actions: EccrmsPreventiveAction[];
  eccrms_complaint_feedback: EccrmsComplaintFeedback[];
  eccrms_complaint_resolution_ratings: EccrmsComplaintResolutionRating[];
  eccrms_complaint_satisfaction_surveys: EccrmsComplaintSatisfactionSurvey[];
  eccrms_regulatory_cases: EccrmsRegulatoryCase[];
  eccrms_complaint_reporting: EccrmsComplaintReporting[];
  eccrms_regulatory_notifications: EccrmsRegulatoryNotification[];
  eccrms_complaint_statistics: EccrmsComplaintStatistic[];
  eccrms_complaint_trends: EccrmsComplaintTrend[];
  eccrms_sla_metrics: EccrmsSlaMetric[];
  eccrms_resolution_metrics: EccrmsResolutionMetric[];

  // AGAODIP Tables (Module 18)
  agaodip_ai_agents: AgaodipAiAgent[];
  agaodip_ai_agent_versions: AgaodipAiAgentVersion[];
  agaodip_ai_agent_capabilities: AgaodipAiAgentCapability[];
  agaodip_ai_executions: AgaodipAiExecution[];
  agaodip_ai_execution_steps: AgaodipAiExecutionStep[];
  agaodip_ai_decisions: AgaodipAiDecision[];
  agaodip_ai_prompts: AgaodipAiPrompt[];
  agaodip_ai_human_reviews: AgaodipAiHumanReview[];
  agaodip_ai_models: AgaodipAiModel[];
  agaodip_ai_performance_metrics: AgaodipAiPerformanceMetric[];
  agaodip_ai_incidents: AgaodipAiIncident[];
  agaodip_ai_feedback: AgaodipAiFeedback[];

  // FDIE Tables (Module 19A)
  fdie_fraud_events: FdieFraudEvent[];
  fdie_fraud_rules: FdieFraudRule[];
  fdie_fraud_rule_conditions: FdieFraudRuleCondition[];
  fdie_fraud_rule_actions: FdieFraudRuleAction[];
  fdie_fraud_risk_scores: FdieFraudRiskScore[];
  fdie_behaviour_profiles: FdieBehaviourProfile[];
  fdie_behaviour_baselines: FdieBehaviourBaseline[];
  fdie_behaviour_anomalies: FdieBehaviourAnomaly[];
  fdie_device_intelligence: FdieDeviceIntelligence[];
  fdie_device_blacklist: FdieDeviceBlacklist[];
  fdie_linked_entities: FdieLinkedEntity[];
  fdie_fraud_networks: FdieFraudNetwork[];
  fdie_geo_events: FdieGeoEvent[];
  fdie_location_profiles: FdieLocationProfile[];
  fdie_ai_fraud_predictions: FdieAiFraudPrediction[];
  fdie_fraud_responses: FdieFraudResponse[];
  fdie_performance_metrics: FdiePerformanceMetric[];
  fdie_audit_logs: FdieAuditLog[];

  // EAGPAM Tables (Module 20)
  eagpam_admin_accounts: EagpamAdminAccount[];
  eagpam_admin_status_history: EagpamAdminStatusHistory[];
  eagpam_admin_account_types: EagpamAdminAccountType[];
  eagpam_admin_privileges: EagpamAdminPrivilege[];
  eagpam_admin_privilege_assignments: EagpamAdminPrivilegeAssignment[];
  eagpam_admin_delegations: EagpamAdminDelegation[];
  eagpam_approval_authorities: EagpamApprovalAuthority[];
  eagpam_approval_limits: EagpamApprovalLimit[];
  eagpam_approval_delegations: EagpamApprovalDelegation[];
  eagpam_admin_sessions: EagpamAdminSession[];
  eagpam_privileged_session_history: EagpamPrivilegedSessionHistory[];
  eagpam_admin_login_history: EagpamAdminLoginHistory[];
  eagpam_admin_actions: EagpamAdminAction[];
  eagpam_admin_action_history: EagpamAdminActionHistory[];
  eagpam_admin_action_requests: EagpamAdminActionRequest[];
  eagpam_configuration_changes: EagpamConfigurationChange[];
  eagpam_feature_flag_changes: EagpamFeatureFlagChange[];
  eagpam_policy_changes: EagpamPolicyChange[];
  eagpam_release_approvals: EagpamReleaseApproval[];
  eagpam_admin_security_events: EagpamAdminSecurityEvent[];
  eagpam_privileged_access_reviews: EagpamPrivilegedAccessReview[];
  eagpam_emergency_access_events: EagpamEmergencyAccessEvent[];
  eagpam_admin_workloads: EagpamAdminWorkload[];
  eagpam_admin_performance_metrics: EagpamAdminPerformanceMetric[];
  eagpam_admin_activity_summary: EagpamAdminActivitySummary[];
  eagpam_audit_logs: EagpamAuditLog[];

  // EAPPM Tables (Module 21)
  eappm_permission_groups: EappmPermissionGroup[];
  eappm_permission_categories: EappmPermissionCategory[];
  eappm_permission_status_history: EappmPermissionStatusHistory[];
  eappm_role_permission_history: EappmRolePermissionHistory[];
  eappm_role_permission_overrides: EappmRolePermissionOverride[];
  eappm_user_permissions: EappmUserPermission[];
  eappm_user_permission_overrides: EappmUserPermissionOverride[];
  eappm_temporary_permissions: EappmTemporaryPermission[];
  eappm_access_attributes: EappmAccessAttribute[];
  eappm_attribute_conditions: EappmAttributeCondition[];
  eappm_attribute_assignments: EappmAttributeAssignment[];
  eappm_authorization_policies: EappmAuthorizationPolicy[];
  eappm_policy_rules: EappmPolicyRule[];
  eappm_policy_conditions: EappmPolicyCondition[];
  eappm_policy_actions: EappmPolicyAction[];
  eappm_permission_requests: EappmPermissionRequest[];
  eappm_permission_approvals: EappmPermissionApproval[];
  eappm_permission_reviews: EappmPermissionReview[];
  eappm_authorization_decisions: EappmAuthorizationDecision[];
  eappm_authorization_logs: EappmAuthorizationLog[];
  eappm_authorization_explanations: EappmAuthorizationExplanation[];
  eappm_access_reviews: EappmAccessReview[];
  eappm_review_findings: EappmReviewFinding[];
  eappm_certification_results: EappmCertificationResult[];
  eappm_permission_audit_events: EappmPermissionAuditEvent[];
  eappm_privilege_escalations: EappmPrivilegeEscalation[];
  eappm_segregation_of_duties_violations: EappmSegregationOfDutiesViolation[];

  // EDCSFMP Tables (Module 22)
  edcsfmp_system_settings: EdcsfmpSystemSetting[];
  edcsfmp_setting_categories: EdcsfmpSettingCategory[];
  edcsfmp_setting_groups: EdcsfmpSettingGroup[];
  edcsfmp_setting_types: EdcsfmpSettingType[];
  edcsfmp_setting_versions: EdcsfmpSettingVersion[];
  edcsfmp_setting_change_history: EdcsfmpSettingChangeHistory[];
  edcsfmp_setting_rollbacks: EdcsfmpSettingRollback[];
  edcsfmp_feature_flags: EdcsfmpFeatureFlag[];
  edcsfmp_feature_flag_rules: EdcsfmpFeatureFlagRule[];
  edcsfmp_feature_flag_rollouts: EdcsfmpFeatureFlagRollout[];
  edcsfmp_fee_settings: EdcsfmpFeeSetting[];
  edcsfmp_fee_tiers: EdcsfmpFeeTier[];
  edcsfmp_fee_overrides: EdcsfmpFeeOverride[];
  edcsfmp_business_rules: EdcsfmpBusinessRule[];
  edcsfmp_rule_conditions: EdcsfmpRuleCondition[];
  edcsfmp_rule_actions: EdcsfmpRuleAction[];
  edcsfmp_ai_configurations: EdcsfmpAiConfiguration[];
  edcsfmp_fraud_thresholds: EdcsfmpFraudThreshold[];
  edcsfmp_aml_thresholds: EdcsfmpAmlThreshold[];
  edcsfmp_risk_parameters: EdcsfmpRiskParameter[];
  edcsfmp_notification_settings: EdcsfmpNotificationSetting[];
  edcsfmp_communication_preferences: EdcsfmpCommunicationPreference[];
  edcsfmp_message_templates: EdcsfmpMessageTemplate[];
  edcsfmp_logistics_settings: EdcsfmpLogisticsSetting[];
  edcsfmp_courier_configurations: EdcsfmpCourierConfiguration[];
  edcsfmp_picker_configurations: EdcsfmpPickerConfiguration[];
  edcsfmp_security_settings: EdcsfmpSecuritySetting[];
  edcsfmp_authentication_settings: EdcsfmpAuthenticationSetting[];
  edcsfmp_password_policies: EdcsfmpPasswordPolicy[];
  edcsfmp_ui_settings: EdcsfmpUiSetting[];
  edcsfmp_theme_configurations: EdcsfmpThemeConfiguration[];
  edcsfmp_localisation_settings: EdcsfmpLocalisationSetting[];
  edcsfmp_configuration_requests: EdcsfmpConfigurationRequest[];
  edcsfmp_configuration_approvals: EdcsfmpConfigurationApproval[];
  edcsfmp_configuration_reviews: EdcsfmpConfigurationReview[];
  edcsfmp_configuration_usages: EdcsfmpConfigurationUsage[];
  edcsfmp_configuration_effectiveness: EdcsfmpConfigurationEffectiveness[];
  edcsfmp_feature_adoption_metrics: EdcsfmpFeatureAdoptionMetric[];

  // ERBIDSP Tables (Module 23)
  erbidsp_reports: ErbidspReport[];
  erbidsp_report_categories: ErbidspReportCategory[];
  erbidsp_report_groups: ErbidspReportGroup[];
  erbidsp_report_versions: ErbidspReportVersion[];
  erbidsp_dashboards: ErbidspDashboard[];
  erbidsp_dashboard_widgets: ErbidspDashboardWidget[];
  erbidsp_dashboard_layouts: ErbidspDashboardLayout[];
  erbidsp_kpis: ErbidspKpi[];
  erbidsp_kpi_targets: ErbidspKpiTarget[];
  erbidsp_kpi_results: ErbidspKpiResult[];
  erbidsp_report_schedules: ErbidspReportSchedule[];
  erbidsp_report_recipients: ErbidspReportRecipient[];
  erbidsp_report_delivery_history: ErbidspReportDeliveryHistory[];
  erbidsp_report_parameters: ErbidspReportParameter[];
  erbidsp_parameter_templates: ErbidspParameterTemplate[];
  erbidsp_saved_filters: ErbidspSavedFilter[];
  erbidsp_report_runs: ErbidspReportRun[];
  erbidsp_report_execution_logs: ErbidspReportExecutionLog[];
  erbidsp_report_results: ErbidspReportResult[];
  erbidsp_bi_models: ErbidspBiModel[];
  erbidsp_analytical_views: ErbidspAnalyticalView[];
  erbidsp_trend_analysis: ErbidspTrendAnalysis[];
  erbidsp_forecasting_results: ErbidspForecastingResult[];
  erbidsp_ai_report_summaries: ErbidspAiReportSummary[];
  erbidsp_ai_recommendations: ErbidspAiRecommendation[];
  erbidsp_ai_alerts: ErbidspAiAlert[];
  erbidsp_regulatory_reports: ErbidspRegulatoryReport[];
  erbidsp_regulatory_submissions: ErbidspRegulatorySubmission[];
  erbidsp_submission_history: ErbidspSubmissionHistory[];
  erbidsp_report_exports: ErbidspReportExport[];
  erbidsp_export_formats: ErbidspExportFormat[];
  erbidsp_export_history: ErbidspExportHistory[];
  erbidsp_report_subscriptions: ErbidspReportSubscription[];
  erbidsp_subscription_preferences: ErbidspSubscriptionPreference[];
  erbidsp_report_usage: ErbidspReportUsage[];
  erbidsp_dashboard_usage: ErbidspDashboardUsage[];
  erbidsp_report_feedback: ErbidspReportFeedback[];

  // EICC Tables (Module 24)
  eicc_executive_dashboards: EiccExecutiveDashboard[];
  eicc_dashboard_layouts: EiccDashboardLayout[];
  eicc_dashboard_sections: EiccDashboardSection[];
  eicc_dashboard_widgets: EiccDashboardWidget[];
  eicc_widget_data_sources: EiccWidgetDataSource[];
  eicc_dashboard_templates: EiccDashboardTemplate[];
  eicc_dashboard_themes: EiccDashboardTheme[];
  eicc_executive_alerts: EiccExecutiveAlert[];
  eicc_alert_priorities: EiccAlertPriority[];
  eicc_alert_subscriptions: EiccAlertSubscription[];
  eicc_alert_acknowledgements: EiccAlertAcknowledgement[];
  eicc_ai_executive_briefings: EiccAiExecutiveBriefing[];
  eicc_ai_daily_reports: EiccAiDailyReport[];
  eicc_ai_weekly_reports: EiccAiWeeklyReport[];
  eicc_ai_monthly_reports: EiccAiMonthlyReport[];

  // Guest and Trust-First Widget Entities (Evolved Commerce Platform)
  guest_buyers: Array<{
    id: string;
    name: string;
    phone: string;
    email?: string;
    address?: string;
    delivery_contact_preference?: string;
    created_at: string;
  }>;
  shared_links: Array<{
    id: string;
    product_id: string;
    referrer_id?: string;
    referrer_type?: 'Merchant' | 'Customer' | 'Affiliate' | 'Influencer' | 'Friend' | 'Family';
    short_url: string;
    qr_code_data: string;
    clicks: number;
    shares: number;
    purchases: number;
    created_at: string;
  }>;
  widget_analytics: Array<{
    id: string;
    product_id: string;
    views: number;
    shares: number;
    button_clicks: number;
    qr_scans: number;
    checkout_starts: number;
    reservation_requests: number;
    completed_purchases: number;
    conversion_rate: number;
    traffic_sources: Record<string, number>;
    sharing_channels: Record<string, number>;
    device_types: Record<string, number>;
    geographic_distribution: Record<string, number>;
  }>;
  campaign_overrides: CampaignOverride[];
  product_price_history: ProductPriceHistory[];
  merchant_pricing_rules: MerchantPricingRule[];
  pricing_campaigns: PricingCampaign[];
  pricing_versions: PricingVersion[];
  fee_rules: FeeRule[];
  fee_visibility: FeeVisibility[];
  fee_contracts: FeeContract[];
  fee_schedules: FeeSchedule[];
  fee_history: FeeHistory[];
  pricing_audit_logs: PricingAuditLog[];
}

export interface CampaignOverride {
  id: string;
  product_id: string;
  campaign_name: string;
  discount_percent: number;
  override_price: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

export interface ProductPriceHistory {
  id: string;
  product_id: string;
  old_price: number;
  new_price: number;
  price_type: 'Current' | 'Original' | 'Sale' | 'FlashSale' | 'Reservation';
  changed_by: string;
  changed_at: string;
  reason?: string;
}

export interface MerchantPricingRule {
  id: string;
  merchant_id: string;
  product_id: string;
  rule_type: string;
  discount_percent: number;
  is_active: boolean;
  min_price_allowed: number;
  max_discount_allowed: number;
}

export interface PricingCampaign {
  id: string;
  campaign_name: string;
  product_id: string;
  sale_price: number;
  flash_sale_price: number;
  discount_percent: number;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
}

export interface PricingVersion {
  id: string;
  product_id: string;
  version_number: number;
  price: number;
  original_price: number;
  reservation_price: number;
  created_at: string;
  created_by: string;
  is_active: boolean;
}

export interface FeeRule {
  id: string;
  fee_type: string;
  rule_name: string;
  rate_percent: number;
  fixed_charge: number;
  min_value: number;
  max_value: number;
  payer: 'Buyer' | 'Merchant' | 'Platform' | 'Courier' | 'PSP' | 'Insurance';
  is_active: boolean;
  effective_date: string;
  expiry_date: string | null;
}

export interface FeeVisibility {
  id: string;
  fee_rule_id: string;
  visible_to_buyer: boolean;
  visible_to_merchant: boolean;
  visible_to_finance: boolean;
}

export interface FeeContract {
  id: string;
  partner_name: string;
  partner_type: 'Merchant' | 'PSP' | 'Courier' | 'Insurance';
  contract_ref: string;
  negotiated_rate: number;
  negotiated_fixed: number;
  is_active: boolean;
  effective_from: string;
  effective_to: string;
}

export interface FeeSchedule {
  id: string;
  fee_rule_id: string;
  schedule_name: string;
  starts_at: string;
  ends_at: string;
  override_rate: number;
  is_active: boolean;
}

export interface FeeHistory {
  id: string;
  fee_rule_id: string;
  old_rate: number;
  new_rate: number;
  old_fixed: number;
  new_fixed: number;
  changed_by: string;
  changed_at: string;
  reason: string;
}

export interface PricingAuditLog {
  id: string;
  entity_type: 'Price' | 'Fee' | 'Discount' | 'Campaign' | 'Contract' | 'VisibilityRule';
  entity_id: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'ENABLE' | 'DISABLE' | 'APPROVE' | 'ROLLBACK';
  old_value: string;
  new_value: string;
  performed_by: string;
  timestamp: string;
}

// Database schema node meta for visual ERD
export interface ErdNode {
  tableName: string;
  category: 'core' | 'auth' | 'rbac' | 'compliance' | 'audit' | 'order' | 'wallet' | 'transaction' | 'revenue' | 'lpms' | 'drms' | 'iipms' | 'ivotas' | 'cmoe' | 'enms' | 'trrie' | 'eccrms' | 'agaodip' | 'fdie' | 'eagpam' | 'eappm' | 'edcsfmp' | 'erbidsp' | 'eicc';
  columns: {
    name: string;
    type: string;
    isPk?: boolean;
    isFk?: boolean;
    fkRef?: string;
    isUnique?: boolean;
    isNullable?: boolean;
  }[];
  description: string;
}

export interface DataDictionaryEntry {
  tableName: string;
  columnName: string;
  dataType: string;
  isPk: boolean;
  isFk: boolean;
  fkTable?: string;
  fkColumn?: string;
  isUnique: boolean;
  isNullable: boolean;
  defaultValue: string;
  description: string;
}

// ============================================================================
// BUYER MANAGEMENT SYSTEM (BMS) INTERFACES
// ============================================================================

export interface Buyer {
  id: string;
  user_id: string | null;
  buyer_type: 'Guest' | 'Registered' | 'Corporate' | 'Institutional';
  status: 'Active' | 'Suspended' | 'Closed';
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
  deleted_at: string | null;
}

export interface BuyerProfile {
  id: string;
  buyer_id: string;
  first_name: string;
  last_name: string;
  company_name: string | null;
  tax_id: string | null;
  avatar_url: string | null;
  birth_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface BuyerContact {
  id: string;
  buyer_id: string;
  contact_type: 'Billing' | 'Shipping' | 'Primary' | 'Corporate';
  full_name: string;
  email: string;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface BuyerAddress {
  id: string;
  buyer_id: string;
  address_type: 'Billing' | 'Shipping';
  recipient_name: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string | null;
  country: string;
  zip_code: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface BuyerStatusHistory {
  id: string;
  buyer_id: string;
  previous_status: string;
  new_status: string;
  reason: string;
  changed_by: string;
  created_at: string;
}

export interface BuyerPreference {
  buyer_id: string;
  preferred_language: string;
  preferred_currency: string;
  notification_email: boolean;
  notification_sms: boolean;
  notification_push: boolean;
  updated_at: string;
}

export interface BuyerRecipient {
  id: string;
  buyer_id: string;
  recipient_name: string;
  phone_number: string;
  email: string | null;
  relationship_to_buyer: string | null;
  delivery_instructions: string | null;
  created_at: string;
  updated_at: string;
}

export interface RecipientAddress {
  id: string;
  recipient_id: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string | null;
  country: string;
  zip_code: string | null;
  created_at: string;
  updated_at: string;
}

export interface BuyerWallet {
  id: string;
  buyer_id: string;
  balance: number;
  hold_balance: number;
  currency: string;
  last_reconciliation_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BuyerWalletTransaction {
  id: string;
  wallet_id: string;
  transaction_type: 'Credit' | 'Debit';
  amount: number;
  previous_balance: number;
  current_balance: number;
  reference_type: 'Refund' | 'Promo' | 'Deposit' | 'Purchase' | 'Escrow_Reversal';
  reference_id: string;
  description: string | null;
  created_at: string;
}

export interface BuyerRefund {
  id: string;
  buyer_id: string;
  order_id: string;
  wallet_transaction_id: string | null;
  amount: number;
  refund_status: 'Pending' | 'Approved' | 'Rejected' | 'Processed';
  reason: string;
  processed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BuyerCredit {
  id: string;
  buyer_id: string;
  credit_type: 'Promo' | 'Loyalty' | 'Compensation';
  amount: number;
  expiry_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BuyerVoucher {
  id: string;
  buyer_id: string | null;
  code: string;
  discount_type: 'Percentage' | 'Fixed';
  discount_value: number;
  expiry_date: string;
  is_used: boolean;
  created_at: string;
  updated_at: string;
}

export interface ShoppingCart {
  id: string;
  buyer_id: string;
  created_at: string;
  updated_at: string;
}

export interface ShoppingCartItem {
  id: string;
  cart_id: string;
  product_id: string;
  quantity: number;
  added_at: string;
  override_price: number | null;
}

export interface SavedItem {
  id: string;
  buyer_id: string;
  product_id: string;
  quantity: number;
  saved_at: string;
}

export interface BuyerRecentlyViewed {
  id: string;
  buyer_id: string;
  product_id: string;
  viewed_at: string;
}

export interface ProductComparison {
  id: string;
  buyer_id: string;
  product_ids: string[];
  created_at: string;
}

export interface BuyerOrder {
  id: string;
  buyer_id: string;
  merchant_id: string;
  order_status: 'Pending' | 'Paid' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Returned';
  total_amount: number;
  escrow_status: 'Held' | 'Released' | 'Refunded';
  payment_status: 'Unpaid' | 'Paid' | 'Refunded';
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
  deleted_at: string | null;
}

export interface BuyerOrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  created_at: string;
}

export interface BuyerOrderStatusHistory {
  id: string;
  order_id: string;
  previous_status: string;
  new_status: string;
  reason: string;
  changed_by: string;
  created_at: string;
}

export interface BuyerReturn {
  id: string;
  order_id: string;
  return_status: 'Requested' | 'Approved' | 'Rejected' | 'Received' | 'Processed';
  reason: string;
  refund_amount_allocated: number;
  created_at: string;
  updated_at: string;
}

export interface BuyerCancellation {
  id: string;
  order_id: string;
  cancellation_reason: string;
  cancelled_by: string;
  refund_issued: boolean;
  created_at: string;
  updated_at: string;
}

export interface BuyerReservation {
  id: string;
  buyer_id: string;
  product_id: string;
  reservation_amount: number;
  outstanding_balance: number;
  expiry_date: string;
  status: 'Active' | 'Completed' | 'Expired' | 'Cancelled';
  merchant_approval: 'Pending' | 'Approved' | 'Rejected';
  created_at: string;
  updated_at: string;
}

export interface ReservationPayment {
  id: string;
  reservation_id: string;
  amount: number;
  payment_method: string;
  transaction_reference: string;
  created_at: string;
}

export interface ReservationExtension {
  id: string;
  reservation_id: string;
  extended_days: number;
  previous_expiry: string;
  new_expiry: string;
  fee_paid: number;
  created_at: string;
  updated_at: string;
}

export interface BuyerDispute {
  id: string;
  buyer_id: string;
  order_id: string;
  merchant_id: string;
  reason: string;
  dispute_status: 'Open' | 'UnderInvestigation' | 'Resolved_Refunded' | 'Resolved_MerchantPaid' | 'Closed';
  escrow_hold_active: boolean;
  resolution_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface BuyerDisputeMessage {
  id: string;
  dispute_id: string;
  sender_type: 'Buyer' | 'Merchant' | 'Staff' | 'System';
  sender_id: string;
  message: string;
  created_at: string;
}

export interface BuyerDisputeDocument {
  id: string;
  dispute_id: string;
  document_name: string;
  document_url: string;
  created_at: string;
}

export interface BuyerDisputeOutcome {
  id: string;
  dispute_id: string;
  decision: 'Refund_Full' | 'Refund_Partial' | 'Payout_Merchant' | 'Dismissed';
  reason: string;
  amount_refunded: number;
  closed_at: string;
  created_at: string;
  updated_at: string;
}

export interface BuyerReview {
  id: string;
  buyer_id: string;
  product_id: string;
  rating: number;
  comment: string | null;
  is_verified_purchase: boolean;
  created_at: string;
  updated_at: string;
}

export interface BuyerRating {
  id: string;
  buyer_id: string;
  merchant_id: string;
  rating: number;
  review_text: string | null;
  created_at: string;
  updated_at: string;
}

export interface BuyerTrustScore {
  buyer_id: string;
  trust_score: number;
  total_purchases: number;
  cancelled_orders: number;
  failed_payments: number;
  disputes_filed: number;
  abuse_flags: number;
  updated_at: string;
}

export interface BuyerWarningHistory {
  id: string;
  buyer_id: string;
  warning_level: 'Low' | 'Medium' | 'High' | 'Suspension';
  reason: string;
  issued_by: string;
  created_at: string;
  updated_at: string;
}

export interface BuyerWishlist {
  id: string;
  buyer_id: string;
  name: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface BuyerCampaign {
  id: string;
  buyer_id: string;
  campaign_id: string;
  participation_status: 'Enrolled' | 'Completed';
  joined_at: string;
}

export interface BuyerCouponUsage {
  id: string;
  buyer_id: string;
  coupon_code: string;
  discount_applied: number;
  order_id: string;
  used_at: string;
}

export interface BuyerFlashSaleActivity {
  id: string;
  buyer_id: string;
  campaign_id: string;
  item_id: string;
  purchase_status: 'Success' | 'Attempted' | 'Failed';
  created_at: string;
}

export interface BuyerNotification {
  id: string;
  buyer_id: string;
  title: string;
  message: string;
  notification_type: 'System' | 'Order' | 'Billing' | 'Promo';
  is_read: boolean;
  created_at: string;
}

export interface BuyerPurchaseStatistics {
  buyer_id: string;
  total_spend: number;
  total_orders: number;
  average_order_value: number;
  last_purchase_date: string | null;
}

export interface BuyerSpendingPattern {
  id: string;
  buyer_id: string;
  category_name: string;
  spend_amount: number;
  percentage_of_total: number;
  updated_at: string;
}

export interface BuyerConversionMetrics {
  buyer_id: string;
  cart_additions: number;
  checkouts_initiated: number;
  checkouts_completed: number;
  conversion_rate: number;
  updated_at: string;
}

export interface BuyerLifetimeValue {
  buyer_id: string;
  clv_score: number;
  retention_score: number;
  churn_probability: number;
  updated_at: string;
}

// ==========================================
// PIM TYPE DECLARATIONS (Module 4)
// ==========================================

export interface Product {
  id: string;
  merchant_id: string;
  category_id: string;
  subcategory_id: string | null;
  brand_id: string | null;
  type_id: string;
  sku: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string;
  status: 'Draft' | 'Pending_Verification' | 'Verified' | 'Published' | 'Rejected' | 'Archived';
  listing_tier: 'Standard' | 'Premium' | 'Verified_Only';
  base_price: number;
  compare_at_price: number | null;
  created_at: string;
  updated_at: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ProductSubcategory {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ProductBrand {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  description: string | null;
  is_verified: boolean;
}

export interface ProductType {
  id: string;
  name: string;
  is_physical: boolean;
  requires_inspection: boolean;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  title: string;
  price_override: number | null;
  is_active: boolean;
}

export interface ProductVariantAttribute {
  id: string;
  variant_id: string;
  attribute_name: string;
  attribute_value: string;
}

export interface PimInventory {
  id: string;
  product_id: string | null;
  variant_id: string | null;
  location_id: string;
  quantity_on_hand: number;
  quantity_reserved: number;
  quantity_allocated: number;
  reorder_point: number;
  created_at: string;
  updated_at: string;
}

export interface PimInventoryLocation {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  country: string;
  is_active: boolean;
}

export interface PimInventoryMovement {
  id: string;
  inventory_id: string;
  movement_type: 'Stock_In' | 'Sale' | 'Refund' | 'Damaged' | 'Returned' | 'Adjustment' | 'Reservation_Hold' | 'Reservation_Release';
  quantity: number;
  reference_id: string | null;
  notes: string | null;
  created_at: string;
}

export interface DynamicPricingRule {
  id: string;
  name: string;
  rule_type: 'Time_Based' | 'Stock_Level' | 'Demand_Based' | 'Customer_Segment';
  adjustment_type: 'Percentage_Discount' | 'Percentage_Premium' | 'Fixed_Discount' | 'Fixed_Premium';
  adjustment_value: number;
  trigger_conditions: any;
  is_active: boolean;
}

export interface ProductReservation {
  id: string;
  buyer_id: string;
  product_id: string;
  variant_id: string | null;
  quantity: number;
  reservation_amount: number;
  outstanding_balance: number;
  expiry_date: string;
  status: 'Active' | 'Completed' | 'Expired' | 'Cancelled';
  merchant_approval: 'Pending' | 'Approved' | 'Rejected';
  created_at: string;
  updated_at: string;
}

export interface ProductInspection {
  id: string;
  product_id: string;
  inspection_type: 'Pre-Listing' | 'Pre-Shipping' | 'Spot-Check';
  status: 'Assigned' | 'In_Progress' | 'Completed' | 'Cancelled' | 'Failed_Compliance';
  requested_at: string;
  picker_id: string | null;
  notes: string | null;
}

export interface InspectionReport {
  id: string;
  inspection_id: string;
  overall_rating: number;
  is_counterfeit_risk: boolean;
  structural_integrity: string;
  cosmetic_condition: string;
  inspector_notes: string;
  recommended_action: 'Approve_Verified' | 'Reject_Counterfeit' | 'Request_Information';
  created_at: string;
}

export interface ProductStatistics {
  product_id: string;
  total_views: number;
  total_cart_additions: number;
  total_purchases: number;
  total_revenue: number;
  average_rating: number;
  review_count: number;
}

// ==========================================
// OMS TYPE DECLARATIONS (Module 5)
// ==========================================

export interface OmsOrder {
  id: string;
  order_number: string;
  buyer_id: string;
  merchant_id: string;
  currency: string;
  checkout_channel: 'Web' | 'Mobile_App' | 'Payment_Link' | 'Widget' | 'Social_Store';
  source_link: string | null;
  campaign_id: string | null;
  is_reservation: boolean;
  is_flash_sale: boolean;
  escrow_status: 'Awaiting_Deposit' | 'Held_In_Escrow' | 'Released_To_Merchant' | 'Refunded_To_Buyer' | 'Disputed_Hold';
  payment_status: 'Unpaid' | 'Partially_Paid' | 'Paid' | 'Refunded' | 'Failed';
  logistics_status: 'Pending' | 'Allocated' | 'Awaiting_Pickup' | 'In_Transit' | 'Out_For_Delivery' | 'Delivered' | 'Failed_Delivery' | 'Returned_To_Sender';
  overall_status: 'Draft' | 'Created' | 'Pending_Approval' | 'Processing' | 'Awaiting_Shipment' | 'Shipped' | 'Delivered' | 'Completed' | 'Cancelled' | 'Disputed' | 'Returned';
  created_at: string;
  updated_at: string;
}

export interface OmsOrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string | null;
  quantity: number;
  original_price: number;
  effective_price: number;
  flash_sale_discount: number;
  reservation_discount: number;
  line_total: number;
  fulfillment_status: 'Unfulfilled' | 'Allocated' | 'Picked' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Returned';
  created_at: string;
  updated_at: string;
}

export interface OmsOrderPriceBreakdown {
  order_id: string;
  product_subtotal: number;
  discounts_total: number;
  shipping_total: number;
  insurance_total: number;
  escrow_trust_fee: number;
  platform_service_fee: number;
  merchant_success_fee: number;
  psp_fee: number;
  referral_commission: number;
  tax_total: number;
  total_payable: number;
  is_locked: boolean;
  locked_at: string | null;
  updated_at: string;
}

export interface OmsOrderShipment {
  id: string;
  order_id: string;
  shipment_number: string;
  courier_id: string | null;
  delivery_method: 'Single_Shipment' | 'Multi_Shipment' | 'Buyer_Pickup' | 'Merchant_Delivery' | 'Courier_Marketplace' | 'Collection_Point';
  logistics_status: 'Pending' | 'Label_Created' | 'Ready_For_Pickup' | 'In_Transit' | 'Out_For_Delivery' | 'Delivered' | 'Delivery_Attempt_Failed' | 'Returned_To_Sender';
  estimated_delivery: string | null;
  actual_delivery: string | null;
  weight_kg: number | null;
  volume_cbm: number | null;
  shipping_cost: number;
  created_at: string;
  updated_at: string;
}

export interface OmsOrderReservation {
  id: string;
  order_id: string;
  deposit_amount: number;
  balance_amount: number;
  reservation_status: 'Pending_Deposit' | 'Deposit_Held_Escrow' | 'Balance_Due' | 'Paid_In_Full' | 'Expired_Cancelled' | 'Refunded_Released';
  expires_at: string;
  extended_until: string | null;
  merchant_approved_at: string | null;
  auto_cancelled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OmsCheckoutLink {
  id: string;
  merchant_id: string;
  slug: string;
  title: string;
  custom_price: number | null;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface OmsOrderReturn {
  id: string;
  order_id: string;
  return_number: string;
  return_status: 'Requested' | 'Approved_Awaiting_Shipping' | 'Shipped_To_Merchant' | 'Received_Inspected' | 'Completed_Refunded' | 'Rejected';
  refund_payment_status: 'Held_In_Escrow' | 'Refunded_To_Buyer' | 'Released_To_Merchant' | 'No_Refund';
  refund_amount_total: number;
  merchant_rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface OmsOrderNotification {
  id: string;
  order_id: string | null;
  recipient_user_id: string;
  channel: 'SMS' | 'Email' | 'Push' | 'In-App';
  notification_type: string;
  title: string;
  content: string;
  sent_status: 'Pending' | 'Sent' | 'Delivered' | 'Failed';
  retry_count: number;
  created_at: string;
}

export interface OmsOrderDocument {
  id: string;
  order_id: string;
  document_type: 'Invoice' | 'Receipt' | 'Delivery_Note' | 'Inspection_Report' | 'Proof_Of_Delivery';
  document_number: string;
  file_url: string;
  file_size_bytes: number;
  is_signed: boolean;
  created_at: string;
}

// ==========================================
// ETOE TYPE DECLARATIONS (Module 6)
// ==========================================

export interface EtoeEscrow {
  id: string;
  escrow_number: string;
  order_id: string;
  buyer_id: string;
  merchant_id: string;
  psp_provider: string;
  escrow_type: 'Standard' | 'Reservation' | 'Flash_Sale';
  is_reservation: boolean;
  is_insured: boolean;
  overall_status: 'Awaiting_Funding' | 'Funded' | 'Released' | 'Disputed_Hold' | 'Refunded' | 'Cancelled' | 'Closed';
  funding_status: 'Unfunded' | 'Partially_Funded' | 'Fully_Funded';
  settlement_status: 'Pending' | 'Settled' | 'Partially_Settled';
  dispute_status: 'No_Dispute' | 'Disputed' | 'Under_Review' | 'Resolved_Refunded' | 'Resolved_Released';
  closure_status: 'Open' | 'Closed';
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
}

export interface EtoeEscrowStatusHistory {
  id: string;
  escrow_id: string;
  previous_status: string;
  new_status: string;
  changed_at: string;
  changed_by: string;
  reason: string;
}

export interface EtoeEscrowTimeline {
  id: string;
  escrow_id: string;
  event_type: string;
  title: string;
  description: string;
  created_at: string;
}

export interface EtoeEscrowFunding {
  id: string;
  escrow_id: string;
  funding_source: 'M-Pesa' | 'Airtel_Money' | 'T-Cash' | 'Card' | 'Bank_Transfer' | 'Wallet';
  payment_reference: string;
  psp_reference: string;
  amount: number;
  fees: number;
  funding_time: string;
  confirmation_status: 'Pending' | 'Confirmed' | 'Failed';
}

export interface EtoeEscrowPaymentAttempt {
  id: string;
  escrow_id: string;
  payment_method: string;
  amount: number;
  status: 'Initiated' | 'Processing' | 'Success' | 'Failed';
  error_message: string | null;
  created_at: string;
}

export interface EtoeEscrowLedgerEntry {
  id: string;
  escrow_id: string;
  entry_type: 'Buyer_Payment' | 'Merchant_Receivable' | 'Escrow_Trust_Fee' | 'Platform_Service_Fee' | 'Merchant_Success_Fee' | 'Courier_Allocation' | 'Picker_Allocation' | 'Insurance_Premium' | 'Psp_Charges' | 'Refund' | 'Chargeback' | 'Write_Off';
  debit_amount: number;
  credit_amount: number;
  description: string;
  created_at: string;
  created_by: string;
}

export interface EtoeEscrowBalance {
  escrow_id: string;
  holding_balance: number;
  released_balance: number;
  refunded_balance: number;
  disputed_balance: number;
  updated_at: string;
}

export interface EtoeEscrowFeeRule {
  id: string;
  rule_name: string;
  fee_type: 'Fixed' | 'Percentage' | 'Tiered';
  fee_percentage: number;
  fixed_fee_amount: number;
  min_fee: number;
  max_fee: number;
  target_role: 'Buyer' | 'Merchant' | 'PSP';
  is_active: boolean;
  effective_date: string;
}

export interface EtoeEscrowAllocation {
  id: string;
  escrow_id: string;
  target_entity: 'Merchant' | 'Courier' | 'Picker' | 'Insurance_Provider' | 'PSP' | 'Safe_Buy_Revenue' | 'Refund_Reserve';
  allocated_amount: number;
  settlement_status: 'Pending' | 'Settled' | 'Held' | 'Cancelled';
  created_at: string;
  settled_at: string | null;
}

export interface EtoeEscrowRelease {
  id: string;
  escrow_id: string;
  request_type: 'Auto_Release_On_Delivery' | 'Buyer_Confirmation' | 'OTP_Confirmation' | 'Inspection_Approval' | 'Manual_Finance_Approval';
  amount: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  authorized_by: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface EtoeReservationEscrow {
  id: string;
  escrow_id: string;
  deposit_amount: number;
  balance_amount: number;
  reservation_status: 'Pending_Deposit' | 'Deposit_Held_Escrow' | 'Balance_Due' | 'Paid_In_Full' | 'Expired';
  expires_at: string;
  extended_until: string | null;
  merchant_approved_at: string | null;
  auto_cancelled_at: string | null;
}

export interface EtoeEscrowHold {
  id: string;
  escrow_id: string;
  hold_reason: 'Fraud_Risk' | 'AML_Alert' | 'Buyer_Dispute' | 'Compliance_Audit' | 'Court_Order' | 'Chargeback_Hold';
  hold_status: 'Active' | 'Released' | 'Partially_Released';
  description: string;
  created_by: string;
  created_at: string;
  released_at: string | null;
}

export interface EtoeEscrowRefund {
  id: string;
  escrow_id: string;
  refund_type: 'Full' | 'Partial' | 'Merchant_Initiated' | 'System_Expiry';
  amount: number;
  status: 'Requested' | 'Approved' | 'Disbursed' | 'Failed';
  reason: string;
  created_at: string;
}

export interface EtoeEscrowInsurance {
  id: string;
  escrow_id: string;
  policy_number: string;
  premium_amount: number;
  coverage_amount: number;
  insurer: string;
  is_active: boolean;
  claim_status: 'No_Claim' | 'Claim_Filed' | 'Claim_Under_Investigation' | 'Claim_Approved' | 'Claim_Denied';
}

export interface EtoeTrustEvent {
  id: string;
  user_id: string;
  event_type: 'Successful_Escrow' | 'Failed_Delivery' | 'Fraud_Attempt' | 'Dispute_Incident' | 'Inspection_Pass' | 'Inspection_Fail' | 'Merchant_SLA_Violation';
  score_impact: number;
  description: string;
  created_at: string;
}

export interface EtoeTrustScore {
  id: string;
  user_id: string;
  user_role: 'Buyer' | 'Merchant' | 'Courier';
  current_score: number;
  trust_grade: 'Excellent' | 'Good' | 'Average' | 'Risky' | 'Suspended';
  updated_at: string;
}

// ============================================================================
// MODULE 7: MULTI-WALLET FINANCIAL MANAGEMENT SYSTEM (MWFMS) TYPES
// ============================================================================

export interface MwfmsWalletType {
  id: string;
  type_name: string;
  description: string;
}

export interface MwfmsWallet {
  id: string;
  wallet_number: string;
  wallet_type_id: string;
  owner_id: string;
  owner_type: 'Buyer' | 'Merchant' | 'Courier' | 'Picker' | 'Insurance_Provider' | 'Referral_Partner' | 'Platform' | 'PSP_Bank' | 'Internal_Operations';
  currency: string;
  status: 'Active' | 'Suspended' | 'Frozen' | 'Closed';
  available_balance: number;
  reserved_balance: number;
  ledger_balance: number;
  credit_limit: number;
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
}

export interface MwfmsWalletStatusHistory {
  id: string;
  wallet_id: string;
  previous_status: 'Active' | 'Suspended' | 'Frozen' | 'Closed' | 'None';
  new_status: 'Active' | 'Suspended' | 'Frozen' | 'Closed';
  reason: string;
  changed_by: string;
  created_at: string;
}

export interface MwfmsWalletLimit {
  id: string;
  wallet_id: string;
  daily_withdrawal_limit: number;
  daily_deposit_limit: number;
  single_transaction_limit: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MwfmsWalletLedgerEntry {
  id: string;
  wallet_id: string;
  entry_type: 'Credit' | 'Debit' | 'Hold' | 'Release' | 'Reversal' | 'Adjustment' | 'Fee' | 'Settlement';
  amount: number;
  running_balance: number;
  description: string;
  reference_type: 'Transaction' | 'Transfer' | 'Hold' | 'Payout' | 'Refund' | 'Reconciliation' | 'Adjustment';
  reference_id: string;
  created_at: string;
  created_by: string;
}

export interface MwfmsWalletBalanceHistory {
  id: string;
  wallet_id: string;
  available_balance: number;
  reserved_balance: number;
  ledger_balance: number;
  recorded_at: string;
}

export interface MwfmsWalletTransaction {
  id: string;
  source_wallet_id: string | null;
  destination_wallet_id: string | null;
  transaction_number: string;
  transaction_type: 'Escrow_Funding' | 'Merchant_Settlement' | 'Buyer_Refund' | 'Courier_Payment' | 'Picker_Payment' | 'Referral_Commission' | 'Insurance_Payout' | 'Promotional_Credit' | 'Manual_Adjustment';
  amount: number;
  fee_amount: number;
  currency: string;
  status: 'Pending' | 'Approved' | 'Completed' | 'Failed' | 'Reversing' | 'Reversed';
  description: string;
  payment_reference: string | null;
  psp_reference: string | null;
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
}

export interface MwfmsWalletTransfer {
  id: string;
  source_wallet_id: string;
  destination_wallet_id: string;
  transfer_number: string;
  amount: number;
  purpose: 'Internal_Allocation' | 'Settlement_Reallocation' | 'Correction_Entry' | 'Commission_Distribution';
  status: 'Pending_Approval' | 'Approved' | 'Completed' | 'Rejected' | 'Reversed';
  requires_auth: boolean;
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface MwfmsTransferAuthorization {
  id: string;
  transfer_id: string;
  authorized_by: string;
  authorization_status: 'Approved' | 'Rejected' | 'Pending';
  token_verified: boolean;
  comments: string;
  created_at: string;
}

export interface MwfmsWalletHold {
  id: string;
  wallet_id: string;
  hold_reason: 'Escrow_Hold' | 'Reservation_Hold' | 'Fraud_Hold' | 'AML_Hold' | 'Dispute_Hold' | 'Compliance_Hold';
  status: 'Active' | 'Released' | 'Partially_Released' | 'Cancelled';
  amount: number;
  description: string;
  created_at: string;
  released_at: string | null;
  created_by: string;
  released_by: string | null;
}

export interface MwfmsWalletReserve {
  id: string;
  wallet_id: string;
  reserve_reason: string;
  amount: number;
  is_active: boolean;
  created_at: string;
  released_at: string | null;
}

export interface MwfmsWalletCommission {
  id: string;
  transaction_id: string;
  allocation_type: 'Merchant_Success_Fee' | 'Platform_Service_Fee' | 'Referral_Commission' | 'Courier_Earnings' | 'Picker_Fee' | 'Insurance_Premium' | 'PSP_Fee';
  percentage_rate: number;
  allocated_amount: number;
  recipient_wallet_id: string;
  status: 'Allocated' | 'Pending_Settlement' | 'Paid';
  created_at: string;
}

export interface MwfmsWalletPayoutRequest {
  id: string;
  wallet_id: string;
  payout_number: string;
  channel: 'M-Pesa' | 'Airtel_Money' | 'Bank_Transfer' | 'Card';
  account_number: string;
  amount: number;
  fee_amount: number;
  status: 'Pending_Approval' | 'Approved' | 'Completed' | 'Rejected' | 'Failed';
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface MwfmsWalletPayoutApproval {
  id: string;
  payout_request_id: string;
  approver_id: string;
  approver_role: string;
  status: 'Approved' | 'Rejected';
  comments: string;
  approved_at: string;
}

export interface MwfmsWalletPayout {
  id: string;
  payout_request_id: string;
  wallet_id: string;
  disbursed_amount: number;
  transaction_reference: string;
  settlement_status: 'Settled' | 'Failed' | 'In_Transit';
  completed_at: string;
}

export interface MwfmsWalletRefund {
  id: string;
  wallet_id: string;
  reference_escrow_id: string | null;
  reference_order_id: string | null;
  refund_type: 'Full' | 'Partial' | 'Chargeback' | 'Reversal';
  amount: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Disbursed' | 'Failed';
  created_at: string;
  updated_at: string;
}

export interface MwfmsWalletReversal {
  id: string;
  original_transaction_id: string;
  reversal_transaction_id: string;
  reason: string;
  reversal_amount: number;
  created_at: string;
  created_by: string;
}

export interface MwfmsWalletChargeback {
  id: string;
  wallet_id: string;
  transaction_reference: string;
  chargeback_amount: number;
  fee_amount: number;
  dispute_status: 'Represented' | 'Accepted' | 'Under_Review';
  created_at: string;
  updated_at: string;
}

export interface MwfmsWalletReconciliation {
  id: string;
  reconciliation_batch_id: string;
  wallet_id: string;
  ledger_balance_at_reconcile: number;
  actual_payout_balance: number;
  discrepancy_amount: number;
  reconciliation_status: 'Matched' | 'Exception' | 'Resolved';
  resolution_notes: string | null;
  reconciled_at: string;
  reconciled_by: string;
}

export interface MwfmsReconciliationException {
  id: string;
  reconciliation_id: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  error_code: string;
  exception_description: string;
  resolution_status: 'Open' | 'Investigating' | 'Resolved' | 'Escalated';
  resolved_at: string | null;
  resolved_by: string | null;
}

export interface MwfmsReconciliationBatch {
  id: string;
  batch_number: string;
  reconciliation_date: string;
  total_wallets_scanned: number;
  total_exceptions_found: number;
  status: 'Running' | 'Completed' | 'Completed_With_Exceptions';
  created_at: string;
}

export interface MwfmsWalletStatistics {
  id: string;
  total_available_volume: number;
  total_reserved_volume: number;
  total_commission_revenue: number;
  payout_success_ratio: number;
  active_exceptions_count: number;
  recorded_at: string;
}

export interface MwfmsWalletBalanceSnapshot {
  id: string;
  wallet_id: string;
  ledger_balance: number;
  available_balance: number;
  reserved_balance: number;
  snapshot_date: string;
}

// ==========================================
// MODULE 8: TMOS TYPE DECLARATIONS
// ==========================================

export interface TmosTransaction {
  id: string;
  transaction_number: string;
  order_reference: string | null;
  escrow_reference: string | null;
  wallet_reference_source: string | null;
  wallet_reference_dest: string | null;
  payment_reference: string | null;
  psp_reference: string | null;
  transaction_type: string;
  transaction_status: 'Created' | 'Pending' | 'Authorized' | 'Funded' | 'Held' | 'Released' | 'Settled' | 'Refunded' | 'Reversed' | 'Failed' | 'Cancelled';
  initiating_party_id: string;
  initiating_party_type: 'Buyer' | 'Merchant' | 'Courier' | 'Picker' | 'Insurance_Provider' | 'PSP_Bank' | 'Safe_Buy_Platform' | 'Referral_Partner';
  counterparty_id: string;
  counterparty_type: 'Buyer' | 'Merchant' | 'Courier' | 'Picker' | 'Insurance_Provider' | 'PSP_Bank' | 'Safe_Buy_Platform' | 'Referral_Partner';
  currency: string;
  gross_amount: number;
  net_amount: number;
  fee_amount: number;
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
}

export interface TmosTransactionStatusHistory {
  id: string;
  transaction_id: string;
  previous_status: string;
  new_status: string;
  reason: string;
  changed_by: string;
  created_at: string;
}

export interface TmosPaymentTransaction {
  id: string;
  transaction_id: string;
  provider: 'M-Pesa' | 'Airtel_Money' | 'T-Cash' | 'Bank_Transfer' | 'Card';
  external_reference: string;
  final_status: 'Pending' | 'Success' | 'Failed';
}

export interface TmosSettlementTransaction {
  id: string;
  settlement_batch_id: string | null;
  recipient_id: string;
  recipient_type: 'Merchant' | 'Courier' | 'Referral_Partner' | 'Platform';
  amount: number;
  status: 'Pending' | 'Settled' | 'Failed';
  bank_reference: string | null;
  created_at: string;
}

export interface TmosRefundTransaction {
  id: string;
  original_transaction_id: string;
  refund_number: string;
  refund_type: 'Full' | 'Partial';
  amount: number;
  reason: string;
  status: 'Approved' | 'Failed' | 'Pending';
  created_at: string;
}

export interface TmosReconciliation {
  id: string;
  transaction_id: string;
  external_reference: string;
  internal_amount: number;
  external_amount: number;
  discrepancy_amount: number;
  status: 'Matched' | 'Exception';
  variance_reason: string | null;
  reconciled_at: string;
  reconciled_by: string;
}

export interface TmosRiskScore {
  id: string;
  transaction_id: string;
  risk_score: number;
  fraud_flagged: boolean;
  aml_status: 'Pass' | 'Fail' | 'Under_Review';
  velocity_score: number;
  duplicate_detected: boolean;
  high_value_flag: boolean;
  suspicious_activity_indicators: string[];
  updated_at: string;
}

export interface TmosTransactionStatistics {
  id: string;
  total_volume_count: number;
  total_value_kes: number;
  fee_revenue_kes: number;
  success_rate: number;
  fraud_flag_rate: number;
  recorded_at: string;
}

// ==========================================
// MODULE 9: RPFME TYPE DECLARATIONS
// ==========================================

export interface RpfmeFeeType {
  id: string;
  code: string;
  name: string;
  description: string;
  category_id: string;
  payer: 'Buyer' | 'Merchant' | 'Courier' | 'Picker' | 'Insurance_Provider' | 'Platform' | 'Referral_Partner';
  payee: 'Platform' | 'PSP_Bank' | 'Courier' | 'Picker' | 'Insurance_Provider' | 'Referral_Partner' | 'Merchant';
  status: 'Active' | 'Inactive' | 'Draft';
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
}

export interface RpfmeFeeCategory {
  id: string;
  code: string;
  name: string;
  description: string;
  created_at: string;
}

export interface RpfmeFeeRule {
  id: string;
  fee_type_id: string;
  name: string;
  description: string;
  precedence: number;
  status: 'Active' | 'Draft' | 'Deprecated';
  effective_from: string;
  effective_to: string | null;
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
}

export interface RpfmeFeeRuleVersion {
  id: string;
  fee_rule_id: string;
  version_number: number;
  changes_summary: string;
  rule_definition_json: string;
  status: 'Active' | 'Inactive' | 'Archived';
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
  created_by: string;
}

export interface RpfmeFeeStatusHistory {
  id: string;
  fee_rule_id: string;
  previous_status: string;
  new_status: string;
  changed_by: string;
  reason: string;
  created_at: string;
}

export interface RpfmeFeeCalculationRule {
  id: string;
  fee_rule_id: string;
  calculation_method: 'Fixed' | 'Percentage' | 'Tiered' | 'Min_Max_Cap';
  fixed_amount: number | null;
  percentage_rate: number | null;
  min_fee_applied: number | null;
  max_fee_applied: number | null;
  currency: string;
  created_at: string;
}

export interface RpfmeFeeCondition {
  id: string;
  fee_rule_id: string;
  field_name: string;
  operator: 'Equals' | 'GreaterThan' | 'LessThan' | 'In_List' | 'Between';
  value_string: string;
  created_at: string;
}

export interface RpfmeFeeThreshold {
  id: string;
  fee_rule_id: string;
  min_value: number;
  max_value: number | null;
  fee_amount: number;
  fee_percentage: number | null;
  created_at: string;
}

export interface RpfmeFeeTier {
  id: string;
  fee_rule_id: string;
  tier_number: number;
  lower_limit: number;
  upper_limit: number | null;
  rate: number;
  rate_type: 'Fixed' | 'Percentage';
  created_at: string;
}

export interface RpfmeFeeOverride {
  id: string;
  fee_rule_id: string;
  merchant_id: string | null;
  buyer_id: string | null;
  order_id: string | null;
  override_amount: number | null;
  override_percentage: number | null;
  reason: string;
  approved_by: string;
  created_at: string;
}

export interface RpfmeMerchantFeeAgreement {
  id: string;
  merchant_id: string;
  agreement_number: string;
  negotiated_escrow_fee_rate: number | null;
  negotiated_merchant_success_rate: number | null;
  negotiated_fixed_payout_fee: number | null;
  effective_from: string;
  effective_to: string;
  status: 'Draft' | 'Approved' | 'Expired';
  version: number;
  approved_by: string | null;
  created_at: string;
  created_by: string;
}

export interface RpfmePspFeeAgreement {
  id: string;
  psp_provider_name: string;
  agreement_number: string;
  flat_fee: number;
  percentage_fee: number;
  effective_from: string;
  effective_to: string;
  status: 'Approved' | 'Expired';
  created_at: string;
}

export interface RpfmeCourierFeeAgreement {
  id: string;
  courier_id: string;
  commission_percentage: number;
  flat_fee_per_delivery: number;
  effective_from: string;
  effective_to: string;
  status: 'Approved' | 'Expired';
  created_at: string;
}

export interface RpfmeInsuranceFeeAgreement {
  id: string;
  provider_id: string;
  premium_rate: number;
  min_premium: number;
  effective_from: string;
  effective_to: string;
  status: 'Approved' | 'Expired';
  created_at: string;
}

export interface RpfmeReferralFeeAgreement {
  id: string;
  partner_id: string;
  commission_rate: number;
  effective_from: string;
  effective_to: string;
  status: 'Approved' | 'Expired';
  created_at: string;
}

export interface RpfmeFeeCalculation {
  id: string;
  transaction_id: string;
  source_module: string;
  total_base_amount: number;
  total_fees_calculated: number;
  currency: string;
  calculated_at: string;
  calculated_by: string;
}

export interface RpfmeFeeCalculationItem {
  id: string;
  fee_calculation_id: string;
  fee_type_id: string;
  fee_rule_id: string | null;
  base_amount: number;
  applied_rate: number;
  min_applied: boolean;
  max_applied: boolean;
  final_fee: number;
  currency: string;
  created_at: string;
}

export interface RpfmeFeeBreakdown {
  id: string;
  fee_calculation_id: string;
  breakdown_details_json: string;
  payer_id: string;
  payer_type: string;
  payee_id: string;
  payee_type: string;
}

export interface RpfmeRevenueAllocation {
  id: string;
  fee_calculation_item_id: string;
  allocation_target: 'Platform' | 'PSP_Bank' | 'Merchant' | 'Courier' | 'Picker' | 'Insurance_Provider' | 'Referral_Partner';
  target_id: string;
  amount_allocated: number;
  currency: string;
  status: 'Pending' | 'Distributed' | 'Failed';
  allocated_at: string;
}

export interface RpfmeRevenueDistributionRule {
  id: string;
  fee_type_id: string;
  target_entity: 'Platform' | 'PSP_Bank' | 'Merchant' | 'Courier' | 'Picker' | 'Insurance_Provider' | 'Referral_Partner';
  distribution_percentage: number;
  priority: number;
  status: 'Active' | 'Inactive';
  created_at: string;
}

export interface RpfmeRevenueDistributionHistory {
  id: string;
  revenue_allocation_id: string;
  wallet_ledger_entry_id: string | null;
  disbursed_amount: number;
  disbursed_at: string;
  status: 'Success' | 'Failed';
}

export interface RpfmeDiscountRule {
  id: string;
  code: string;
  name: string;
  discount_type: 'Percentage' | 'Fixed';
  discount_value: number;
  max_discount_limit: number | null;
  min_order_value: number | null;
  campaign_id: string | null;
  effective_from: string;
  effective_to: string;
  status: 'Active' | 'Inactive';
  created_at: string;
}

export interface RpfmePromotionalWaiver {
  id: string;
  fee_type_id: string;
  merchant_id: string | null;
  buyer_id: string | null;
  waiver_type: 'Full' | 'Partial';
  waiver_percentage: number;
  approved_by: string;
  reason: string;
  status: 'Active' | 'Expired';
  created_at: string;
}

export interface RpfmeFeeExemption {
  id: string;
  entity_id: string;
  entity_type: 'Merchant' | 'Buyer';
  fee_type_id: string;
  reason: string;
  effective_from: string;
  effective_to: string | null;
  created_at: string;
}

export interface RpfmeCampaignDiscount {
  id: string;
  campaign_name: string;
  promo_code: string;
  discount_rate: number;
  total_budget: number;
  used_amount: number;
  status: 'Active' | 'Paused' | 'Ended';
  created_at: string;
}

export interface RpfmeFeeEngineSetting {
  id: string;
  setting_key: string;
  setting_value: string;
  description: string;
  updated_at: string;
  updated_by: string;
}

export interface RpfmeCalculationPriority {
  id: string;
  fee_type_id: string;
  execution_order: number;
  is_active: boolean;
}

export interface RpfmeFeeRoundingRule {
  id: string;
  currency: string;
  rounding_method: 'Half_Up' | 'Half_Down' | 'Round_Up' | 'Round_Down' | 'Nearest_Five_Cents';
  decimal_places: number;
  created_at: string;
}

export interface RpfmeCurrencyConversionRule {
  id: string;
  source_currency: string;
  target_currency: string;
  conversion_rate: number;
  markup_percentage: number;
  last_updated: string;
}

export interface RpfmeFeeRuleAudit {
  id: string;
  fee_rule_id: string;
  action_type: 'Create' | 'Modify' | 'Activate' | 'Deactivate' | 'Approve';
  changed_by: string;
  changed_at: string;
  change_detail: string;
}

export interface RpfmeCalculationAuditLog {
  id: string;
  fee_calculation_id: string;
  execution_time_ms: number;
  is_success: boolean;
  error_message: string | null;
  created_at: string;
}

export interface RpfmeFeeStatistics {
  id: string;
  fee_type_id: string;
  total_collected: number;
  total_waived: number;
  transaction_count: number;
  recorded_at: string;
}

export interface RpfmeRevenueStatistics {
  id: string;
  allocation_target: string;
  gross_revenue: number;
  net_revenue: number;
  recorded_at: string;
}

export interface RpfmeFeeUsageMetric {
  id: string;
  fee_type_id: string;
  average_calculation_time_ms: number;
  total_invocations: number;
  last_used_at: string;
}

export interface RpfmeAgreementPerformance {
  id: string;
  agreement_id: string;
  agreement_type: 'Merchant' | 'PSP' | 'Courier' | 'Insurance' | 'Referral';
  total_transactions_processed: number;
  total_fees_generated: number;
  last_analyzed_at: string;
}

// ==========================================
// MODULE 10: LPMS TYPE DECLARATIONS
// ==========================================

export interface LogisticsPartner {
  id: string;
  name: string;
  partner_type: 'National' | 'Regional' | 'Local' | 'Independent_Rider' | 'Fleet_Operator' | 'Merchant_Owned' | '3PL' | 'International' | 'Collection_Point' | 'Locker_Operator';
  registration_number: string;
  tax_pin: string;
  licence_number: string;
  insurance_details: string;
  years_in_operation: number;
  service_level: string;
  verification_status: 'Unverified' | 'Pending' | 'Verified' | 'Rejected';
  status: 'Active' | 'Suspended' | 'Inactive';
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
}

export interface LogisticsBranch {
  id: string;
  partner_id: string;
  name: string;
  code: string;
  type: 'Hub' | 'Branch' | 'Distribution_Centre' | 'Collection_Point';
  operating_region: string;
  coverage_boundaries: string;
  status: 'Active' | 'Inactive';
  created_at: string;
}

export interface LogisticsVehicle {
  id: string;
  partner_id: string;
  vehicle_type: 'Motorcycle' | 'Van' | 'Pickup' | 'Truck' | 'Bicycle' | 'EV' | 'Boat' | 'Drone';
  plate_number: string;
  model: string;
  load_capacity_kg: number;
  insurance_expiry: string;
  status: 'Available' | 'Assigned' | 'Maintenance' | 'OutOfService';
  created_at: string;
}

export interface LogisticsDriver {
  id: string;
  partner_id: string;
  user_id: string; // Ref tocentral Users
  first_name: string;
  last_name: string;
  licence_number: string;
  phone: string;
  background_check_status: 'Passed' | 'Pending' | 'Failed';
  employment_type: 'Employee' | 'Contractor';
  status: 'Available' | 'OnDelivery' | 'Offline' | 'Suspended';
  assigned_vehicle_id: string | null;
  created_at: string;
}

export interface LogisticsContract {
  id: string;
  partner_id: string;
  contract_number: string;
  effective_from: string;
  effective_to: string;
  rate_card_json: string;
  sla_target_percent: number;
  status: 'Draft' | 'Active' | 'Expired' | 'Terminated';
  created_at: string;
}

export interface LogisticsComplianceRecord {
  id: string;
  partner_id: string;
  document_type: 'Business_Licence' | 'Tax_Compliance' | 'Carrier_Insurance' | 'Vehicle_Inspection';
  document_number: string;
  expiry_date: string;
  verification_status: 'Pending' | 'Approved' | 'Rejected' | 'Expired';
  checked_at: string | null;
  checked_by: string | null;
  created_at: string;
}

export interface LogisticsKpi {
  id: string;
  partner_id: string;
  on_time_delivery_rate: number;
  delivery_success_rate: number;
  damage_rate: number;
  customer_satisfaction_rating: number;
  sla_compliance_rate: number;
  avg_delivery_time_hours: number;
  fleet_utilization_rate: number;
  recorded_at: string;
}

// ==========================================
// MODULE 11: DRMS TYPE DECLARATIONS
// ==========================================

export interface DrmsDriver {
  id: string;
  driver_number: string;
  user_id: string;
  verification_status: 'Unverified' | 'Pending' | 'Verified' | 'Rejected';
  current_status: 'Active' | 'Suspended' | 'Inactive';
  created_at: string;
  updated_at: string;
}

export interface DrmsDriverProfile {
  id: string;
  driver_id: string;
  national_id_passport: string;
  full_name: string;
  date_of_birth: string;
  gender: string;
  primary_phone: string;
  email: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  preferred_language: string;
  created_at: string;
}

export interface DrmsDriverStatusHistory {
  id: string;
  driver_id: string;
  previous_status: string;
  new_status: string;
  changed_at: string;
  changed_by: string;
  reason: string;
}

export interface DrmsDriverContact {
  id: string;
  driver_id: string;
  contact_type: string;
  contact_value: string;
  is_primary: boolean;
}

export interface DrmsDriverEmployment {
  id: string;
  driver_id: string;
  employment_type: 'Courier_Employee' | 'Fleet_Contractor' | 'Merchant_Employee' | 'Independent_Contractor' | 'Partner_Contractor';
  employer_partner_id: string | null; // LogisticsPartner ID
  start_date: string;
  end_date: string | null;
  status: 'Active' | 'Terminated' | 'Suspended';
  compensation_model: 'Salary' | 'Per_Delivery' | 'Commission' | 'Hybrid';
}

export interface DrmsDriverContract {
  id: string;
  driver_id: string;
  contract_number: string;
  effective_from: string;
  effective_to: string | null;
  status: 'Draft' | 'Active' | 'Expired' | 'Terminated';
}

export interface DrmsDriverPartnerAssignment {
  id: string;
  driver_id: string;
  partner_id: string;
  assigned_at: string;
  status: 'Active' | 'Inactive';
}

export interface DrmsDriverBranchAssignment {
  id: string;
  driver_id: string;
  branch_id: string;
  assigned_at: string;
  status: 'Active' | 'Inactive';
}

export interface DrmsDriverLicence {
  id: string;
  driver_id: string;
  licence_number: string;
  licence_type: 'Motorcycle' | 'Car' | 'Truck' | 'PSV' | 'Special';
  expiry_date: string;
  issuing_country: string;
  status: 'Valid' | 'Expired' | 'Suspended';
}

export interface DrmsDriverPermit {
  id: string;
  driver_id: string;
  permit_name: string;
  permit_number: string;
  expiry_date: string;
}

export interface DrmsDriverBackgroundCheck {
  id: string;
  driver_id: string;
  check_date: string;
  agency_name: string;
  status: 'Passed' | 'Failed' | 'Pending';
  report_url: string | null;
}

export interface DrmsDriverIdentityVerification {
  id: string;
  driver_id: string;
  verified_at: string;
  verified_by: string;
  method: 'National_ID' | 'Passport' | 'Biometric' | 'Manual_Audit';
}

export interface DrmsDriverTrainingCertification {
  id: string;
  driver_id: string;
  course_name: string;
  completion_date: string;
  expiry_date: string | null;
  certificate_number: string;
}

export interface DrmsDriverVehicleAssignment {
  id: string;
  driver_id: string;
  vehicle_id: string; // Ref to logistics_vehicles
  assigned_at: string;
  released_at: string | null;
  assignment_type: 'Permanent' | 'Temporary' | 'Shared';
  status: 'Active' | 'Released';
}

export interface DrmsVehicleAssignmentHistory {
  id: string;
  driver_id: string;
  vehicle_id: string;
  assigned_at: string;
  released_at: string | null;
  released_reason: string | null;
}

export interface DrmsVehicleUsageLog {
  id: string;
  assignment_id: string;
  start_time: string;
  end_time: string | null;
  start_odometer: number;
  end_odometer: number | null;
}

export interface DrmsDriverAvailability {
  id: string;
  driver_id: string;
  availability_state: 'Online' | 'Offline' | 'Busy' | 'OnDelivery' | 'Break' | 'Suspended' | 'Leave';
  updated_at: string;
  last_ping_at: string;
}

export interface DrmsDriverShift {
  id: string;
  driver_id: string;
  shift_date: string;
  start_time: string;
  end_time: string | null;
  status: 'Scheduled' | 'Clocked_In' | 'Clocked_Out' | 'Missed';
}

export interface DrmsDriverBreak {
  id: string;
  shift_id: string;
  break_start: string;
  break_end: string | null;
  break_type: string;
}

export interface DrmsDriverLocation {
  id: string;
  driver_id: string;
  latitude: number;
  longitude: number;
  recorded_at: string;
}

export interface DrmsDriverPerformance {
  id: string;
  driver_id: string;
  on_time_delivery_rate: number;
  delivery_success_rate: number;
  failed_deliveries: number;
  average_delivery_time_mins: number;
  composite_score: number;
  updated_at: string;
}

export interface DrmsDriverRating {
  id: string;
  driver_id: string;
  average_rating: number;
  total_ratings: number;
}

export interface DrmsCustomerDriverReview {
  id: string;
  driver_id: string;
  order_id: string;
  customer_id: string;
  rating: number;
  review_text: string | null;
  created_at: string;
}

export interface DrmsSlaPerformance {
  id: string;
  driver_id: string;
  sla_target_percent: number;
  sla_actual_percent: number;
  month: string;
}

export interface DrmsDriverEarning {
  id: string;
  driver_id: string;
  order_id: string | null;
  gross_amount: number;
  net_amount: number;
  earning_type: 'Delivery' | 'Bonus' | 'Incentive' | 'Referral' | 'Adjustment';
  payment_status: 'Accrued' | 'Transferred' | 'Held' | 'Paid';
  recorded_at: string;
}

export interface DrmsDriverCommission {
  id: string;
  driver_earning_id: string;
  commission_rate: number;
  commission_amount: number;
}

export interface DrmsDriverIncentive {
  id: string;
  driver_id: string;
  campaign_name: string;
  incentive_amount: number;
  earned_at: string;
}

export interface DrmsDriverPenalty {
  id: string;
  driver_id: string;
  penalty_amount: number;
  reason: string;
  applied_at: string;
}

export interface DrmsDriverIncident {
  id: string;
  driver_id: string;
  incident_type: 'Accident' | 'Customer_Complaint' | 'Traffic_Violation' | 'Fraud' | 'Policy_Breach' | 'Safety_Violation';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  description: string;
  incident_date: string;
  status: 'Reported' | 'Under_Investigation' | 'Resolved' | 'Action_Taken';
}

export interface DrmsDriverDisciplinaryAction {
  id: string;
  incident_id: string;
  action_taken: string;
  applied_date: string;
  resolved_date: string | null;
}

export interface DrmsDriverComplianceRecord {
  id: string;
  driver_id: string;
  compliance_category: string;
  status: 'Compliant' | 'Non_Compliant' | 'Pending_Review';
  checked_at: string;
}

export interface DrmsDriverSuspension {
  id: string;
  driver_id: string;
  suspended_at: string;
  suspended_by: string;
  reason: string;
  expected_reinstatement: string | null;
  reinstated_at: string | null;
}

export interface DrmsDriverDocument {
  id: string;
  driver_id: string;
  document_name: string;
  document_type: 'Driving_Licence' | 'National_ID' | 'Passport' | 'Insurance_Certificate' | 'Medical_Certificate' | 'Police_Clearance' | 'Training_Certificate';
  document_number: string;
  file_url: string;
  expiry_date: string | null;
  verification_status: 'Pending' | 'Approved' | 'Rejected';
}

export interface DrmsDriverDocumentVerification {
  id: string;
  document_id: string;
  verified_at: string;
  verified_by: string;
  status: string;
}

export interface DrmsDriverDocumentHistory {
  id: string;
  document_id: string;
  action: string;
  timestamp: string;
}

export interface DrmsDriverStatistic {
  id: string;
  driver_id: string;
  total_trips: number;
  total_distance_km: number;
  total_online_hours: number;
  total_earnings: number;
  updated_at: string;
}

export interface DrmsDriverProductivityMetric {
  id: string;
  driver_id: string;
  trips_per_online_hour: number;
  idle_time_percentage: number;
}

export interface DrmsDriverEarningsMetric {
  id: string;
  driver_id: string;
  avg_earning_per_trip: number;
  avg_weekly_earnings: number;
}

export interface DrmsDriverServiceMetric {
  id: string;
  driver_id: string;
  customer_rating_average: number;
  dispute_rate: number;
}

// ============================================================================
// INDEPENDENT INSPECTION & PICKER MANAGEMENT SYSTEM (IIPMS) INTERFACES
// ============================================================================

export interface IipmsPicker {
  id: string;
  picker_number: string;
  user_id: string;
  verification_status: 'Unverified' | 'Pending' | 'Verified' | 'Rejected';
  accreditation_level: 'Junior' | 'Senior' | 'Master' | 'Specialist';
  availability_status: 'Active' | 'Offline' | 'Busy' | 'Suspended';
  current_status: 'Active' | 'Inactive' | 'Suspended';
  created_at: string;
  updated_at: string;
}

export interface IipmsPickerProfile {
  id: string;
  picker_id: string;
  national_id_passport: string;
  full_name: string;
  date_of_birth: string;
  primary_phone: string;
  email: string;
  preferred_language: string;
  region_code: string;
  created_at: string;
  updated_at: string;
}

export interface IipmsPickerStatusHistory {
  id: string;
  picker_id: string;
  previous_status: string;
  new_status: string;
  reason: string;
  changed_by: string;
  changed_at: string;
}

export interface IipmsPickerContact {
  id: string;
  picker_id: string;
  contact_type: 'Mobile' | 'Home' | 'WhatsApp' | 'Email_Secondary' | 'Telegram';
  contact_value: string;
  is_primary: boolean;
  created_at: string;
}

export interface IipmsPickerAccreditation {
  id: string;
  picker_id: string;
  category_name: 'General Merchandise' | 'Electronics' | 'Mobile Devices' | 'Furniture' | 'Motor Vehicles' | 'Agricultural Products' | 'Luxury Goods' | 'Industrial Equipment' | 'Property Inspections' | 'Custom Specialist';
  accreditation_status: 'Active' | 'Suspended' | 'Expired';
  granted_at: string;
  expires_at: string | null;
  granted_by: string;
}

export interface IipmsPickerCertification {
  id: string;
  picker_id: string;
  certification_name: string;
  certification_body: string;
  issue_date: string;
  expiry_date: string | null;
  credential_url: string | null;
  created_at: string;
}

export interface IipmsPickerTrainingRecord {
  id: string;
  picker_id: string;
  course_name: string;
  provider: string;
  completed_at: string;
  score_achieved: number | null;
  expiry_date: string | null;
}

export interface IipmsPickerCompetency {
  id: string;
  picker_id: string;
  skill_tag: string;
  competency_level: 'Basic' | 'Intermediate' | 'Expert';
  updated_at: string;
}

export interface IipmsPickerEmployment {
  id: string;
  picker_id: string;
  employment_type: 'Independent' | 'Company_Employed' | 'Merchant_Appointed' | 'Platform_Employed';
  employer_name: string | null;
  hired_at: string;
  contract_url: string | null;
  is_active: boolean;
}

export interface IipmsPickerPartnerAssignment {
  id: string;
  picker_id: string;
  partner_id: string;
  assigned_at: string;
  status: 'Active' | 'Ended';
}

export interface IipmsPickerRegionAssignment {
  id: string;
  picker_id: string;
  region_code: string;
  assigned_at: string;
  status: 'Active' | 'Ended';
}

export interface IipmsPickerSpecialisationAssignment {
  id: string;
  picker_id: string;
  specialisation_tag: string;
  assigned_at: string;
}

export interface IipmsInspectionAssignment {
  id: string;
  assignment_number: string;
  assignment_source: 'Order_Purchase' | 'Dispute_Audit' | 'Random_Sampling' | 'Special_Request';
  order_id: string;
  escrow_id: string | null;
  product_id: string;
  merchant_id: string;
  buyer_id: string;
  picker_id: string | null;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  sla_hours: number;
  scheduled_at: string;
  accepted_at: string | null;
  completed_at: string | null;
  status: 'Unassigned' | 'Assigned' | 'Accepted' | 'Declined' | 'In_Progress' | 'Completed' | 'Overdue' | 'Reassigned';
  created_at: string;
}

export interface IipmsInspectionAssignmentHistory {
  id: string;
  assignment_id: string;
  previous_status: string;
  new_status: string;
  changed_at: string;
  changed_by: string;
  notes: string;
}

export interface IipmsInspectionAcceptance {
  id: string;
  assignment_id: string;
  picker_id: string;
  is_accepted: boolean;
  reason: string | null;
  responded_at: string;
}

export interface IipmsInspectionReassignment {
  id: string;
  assignment_id: string;
  previous_picker_id: string;
  new_picker_id: string | null;
  trigger_reason: 'Decline' | 'Timeout' | 'Conflict_of_Interest' | 'Operations_Overload';
  reassigned_at: string;
  reassigned_by: string;
}

export interface IipmsInspection {
  id: string;
  assignment_id: string;
  inspector_picker_id: string;
  overall_outcome: 'Pass' | 'Fail' | 'Conditional_Pass' | 'Inconclusive';
  defect_severity_major_count: number;
  defect_severity_minor_count: number;
  is_authentic: boolean;
  quantity_verified: boolean;
  gps_latitude: number;
  gps_longitude: number;
  started_at: string;
  completed_at: string;
  inspector_signature_id: string | null;
  created_at: string;
}

export interface IipmsInspectionItem {
  id: string;
  inspection_id: string;
  item_name: string;
  category: string;
  outcome: 'Pass' | 'Fail' | 'N/A';
  severity: 'None' | 'Minor' | 'Major' | 'Critical';
  remarks: string | null;
}

export interface IipmsInspectionChecklist {
  id: string;
  product_category: string;
  checklist_name: string;
  schema_definition: any; // JSON containing checks
  is_active: boolean;
  created_at: string;
}

export interface IipmsInspectionResult {
  id: string;
  inspection_id: string;
  checklist_item_id: string;
  measured_value: string;
  status: 'Pass' | 'Fail' | 'Borderline';
}

export interface IipmsInspectionFinding {
  id: string;
  inspection_id: string;
  finding_type: 'Authenticity_Claim' | 'Defect' | 'Missing_Accessory' | 'Damage' | 'Packaging_Breach' | 'Mismatch';
  description: string;
  severity: 'Minor' | 'Major' | 'Critical';
  reconciliation_recommendation: string | null;
}

export interface IipmsInspectionMedia {
  id: string;
  inspection_id: string;
  media_type: 'Photo' | 'Video' | 'Audio';
  file_url: string;
  checksum: string;
  timestamp: string;
}

export interface IipmsInspectionDocument {
  id: string;
  inspection_id: string;
  document_name: string;
  file_url: string;
  uploaded_at: string;
}

export interface IipmsInspectionSignature {
  id: string;
  inspection_id: string;
  signed_by_name: string;
  signature_url: string;
  timestamp: string;
}

export interface IipmsInspectionEvidenceLog {
  id: string;
  inspection_id: string;
  action_logged: string;
  checksum_sha256: string;
  logged_at: string;
}

export interface IipmsPickerPerformance {
  id: string;
  picker_id: string;
  accuracy_rate: number;
  timeliness_rate: number;
  evidence_completeness_rate: number;
  overall_trust_score: number;
  measured_at: string;
}

export interface IipmsPickerRating {
  id: string;
  inspection_id: string;
  picker_id: string;
  rated_by_buyer_id: string | null;
  rated_by_merchant_id: string | null;
  rating_score: number;
  feedback_text: string | null;
  created_at: string;
}

export interface IipmsInspectionQualityScore {
  id: string;
  inspection_id: string;
  completeness_score: number;
  rigor_score: number;
  final_quality_score: number;
}

export interface IipmsSlaCompliance {
  id: string;
  assignment_id: string;
  picker_id: string;
  sla_limit_hours: number;
  actual_hours_taken: number;
  is_compliant: boolean;
}

export interface IipmsPickerEarning {
  id: string;
  picker_id: string;
  inspection_id: string;
  gross_amount: number;
  fee_deductions: number;
  net_amount: number;
  earning_type: 'Inspection_Fee' | 'SLA_Bonus' | 'Specialist_Premium' | 'Adjustment';
  payment_status: 'Accrued' | 'Held' | 'Paid';
  recorded_at: string;
}

export interface IipmsPickerFeeAllocation {
  id: string;
  picker_earning_id: string;
  alloc_type: string;
  rate: number;
  amount: number;
}

export interface IipmsPickerIncentive {
  id: string;
  picker_id: string;
  campaign_name: string;
  incentive_amount: number;
  earned_at: string;
}

export interface IipmsPickerPenalty {
  id: string;
  picker_id: string;
  inspection_id: string | null;
  penalty_amount: number;
  reason: string;
  applied_at: string;
}

export interface IipmsPickerIncident {
  id: string;
  picker_id: string;
  incident_type: 'Ethical_Breach' | 'Policy_Violation' | 'SLA_Extreme_Failure' | 'Fraud_Suspicion' | 'Conflict_of_Interest' | 'Harassment';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  description: string;
  incident_date: string;
  status: 'Reported' | 'Under_Investigation' | 'Resolved' | 'Disciplinary_Applied';
}

export interface IipmsPickerComplianceRecord {
  id: string;
  picker_id: string;
  compliance_check_name: string;
  status: 'Compliant' | 'Non_Compliant' | 'Pending_Review';
  checked_at: string;
}

export interface IipmsPickerDisciplinaryAction {
  id: string;
  incident_id: string;
  action_type: string;
  effective_date: string;
  expiry_date: string | null;
  status: string;
}

export interface IipmsPickerSuspension {
  id: string;
  picker_id: string;
  suspended_at: string;
  suspended_by: string;
  reason: string;
  expected_reinstatement: string | null;
  reinstated_at: string | null;
}

export interface IipmsPickerStatistic {
  id: string;
  picker_id: string;
  total_inspections: number;
  total_passed: number;
  total_failed: number;
  dispute_involved_count: number;
  updated_at: string;
}

export interface IipmsInspectionMetric {
  id: string;
  avg_inspection_duration_mins: number;
  total_inspections_ytd: number;
  integrity_score: number;
}

export interface IipmsQualityMetric {
  id: string;
  rejection_ratio: number;
  evidence_defect_coverage: number;
}

export interface IipmsEarningsMetric {
  id: string;
  picker_id: string;
  avg_earnings_per_inspection: number;
  total_paid_ytd: number;
}

// ============================================================================
// IVOTAS - MODULE 13: IDENTITY VERIFICATION & ONE-TIME AUTHENTICATION SYSTEM
// ============================================================================

export interface IvotasAuthMethod {
  id: string;
  code: 'SMS_OTP' | 'EMAIL_OTP' | 'TOTP_AUTH' | 'PUSH_APP' | 'BACKUP_CODES' | 'PASSKEY' | 'HARDWARE_KEY';
  name: string;
  description: string;
  is_active: boolean;
  created_at: string;
}

export interface IvotasUserAuthMethod {
  id: string;
  user_id: string;
  method_code: 'SMS_OTP' | 'EMAIL_OTP' | 'TOTP_AUTH' | 'PUSH_APP' | 'BACKUP_CODES' | 'PASSKEY' | 'HARDWARE_KEY';
  priority_order: number;
  status: 'Active' | 'Inactive' | 'Pending_Verification';
  verification_status: 'Unverified' | 'Verified';
  enrolled_at: string;
  last_used_at: string | null;
}

export interface IvotasAuthPreference {
  id: string;
  user_id: string;
  preferred_method_code: string;
  mfa_enforced: boolean;
  default_delivery_channel: 'SMS' | 'Email' | 'Push' | 'App';
  remember_device_days: number;
  updated_at: string;
}

export interface IvotasOtpRequest {
  id: string;
  user_id: string;
  channel: 'SMS' | 'Email' | 'Push';
  purpose: 'Login' | 'PasswordReset' | 'EmailChange' | 'PhoneChange' | 'DeviceRegistration' | 'EscrowRelease' | 'DeliveryConfirmation' | 'WalletPayout' | 'MerchantOnboarding' | 'DriverOnboarding' | 'PickerOnboarding' | 'HighValueTxApproval' | 'AdminOverride';
  destination: string;
  expires_at: string;
  attempt_count: number;
  status: 'Pending' | 'Verified' | 'Expired' | 'Failed_BruteForce';
  device_id: string | null;
  ip_address: string;
  created_at: string;
}

export interface IvotasOtpRequestHistory {
  id: string;
  otp_request_id: string;
  action_taken: 'Created' | 'Sent' | 'Failed_Delivery' | 'Retried' | 'Expired';
  details: string;
  performed_at: string;
}

export interface IvotasOtpDeliveryAttempt {
  id: string;
  otp_request_id: string;
  gateway_name: string;
  status: 'Success' | 'Failed';
  gateway_response: string;
  latency_ms: number;
  retry_count: number;
  attempted_at: string;
}

export interface IvotasOtpToken {
  id: string;
  otp_request_id: string;
  code_hash: string;
  salt: string;
  is_used: boolean;
  validated_at: string | null;
  created_at: string;
  expires_at: string;
}

export interface IvotasOtpValidationHistory {
  id: string;
  otp_request_id: string;
  is_successful: boolean;
  entered_code_hash: string;
  ip_address: string;
  user_agent: string;
  validated_at: string;
}

export interface IvotasOtpFailure {
  id: string;
  user_id: string;
  purpose: string;
  ip_address: string;
  user_agent: string;
  failure_reason: string;
  failed_at: string;
}

export interface IvotasAuthEvent {
  id: string;
  user_id: string;
  event_type: 'Login_Success' | 'Login_Mfa_Required' | 'Mfa_Success' | 'Mfa_Failed' | 'Sensitive_Action_Approved' | 'Sensitive_Action_Denied' | 'Suspicious_Login' | 'Lockout_Triggered';
  severity: 'Info' | 'Warning' | 'Critical';
  ip_address: string;
  user_agent: string;
  correlation_id: string;
  created_at: string;
}

export interface IvotasLoginVerification {
  id: string;
  user_id: string;
  login_attempt_id: string;
  mfa_method_code: string;
  is_completed: boolean;
  completed_at: string | null;
}

export interface IvotasSensitiveActionVerification {
  id: string;
  user_id: string;
  action_type: string;
  resource_id: string;
  security_level: 'Standard' | 'Elevated' | 'Maximum';
  is_verified: boolean;
  otp_request_id: string | null;
  verified_at: string | null;
}

export interface IvotasTrustedDevice {
  id: string;
  user_id: string;
  device_name: string;
  operating_system: string;
  browser: string;
  fingerprint: string;
  trust_status: 'Trusted' | 'Untrusted' | 'Pending_Verification';
  registered_at: string;
  last_activity_at: string;
  expires_at: string;
}

export interface IvotasDeviceRegistration {
  id: string;
  user_id: string;
  device_id: string;
  registration_token: string;
  is_active: boolean;
  registered_at: string;
}

export interface IvotasDeviceFingerprint {
  id: string;
  device_id: string;
  screen_resolution: string;
  fonts_hash: string;
  plugins_hash: string;
  canvas_fingerprint: string;
  calculated_at: string;
}

export interface IvotasDeviceVerificationHistory {
  id: string;
  device_id: string;
  verification_type: 'OTP' | 'Push_Approval' | 'Manual_Admin';
  status: 'Passed' | 'Failed';
  verified_at: string;
}

export interface IvotasAuthRiskScore {
  id: string;
  user_id: string;
  device_id: string | null;
  ip_address: string;
  geographic_location: string;
  impossible_travel_detected: boolean;
  velocity_violation: boolean;
  overall_risk_score: number; // 0 to 100
  risk_classification: 'Low' | 'Medium' | 'High' | 'Critical';
  calculated_at: string;
}

export interface IvotasOtpRateLimit {
  id: string;
  user_id: string;
  ip_address: string;
  action_type: 'OTP_Request' | 'OTP_Validation';
  window_start: string;
  request_count: number;
  max_allowed: number;
  is_blocked: boolean;
}

export interface IvotasSuspiciousAuthEvent {
  id: string;
  user_id: string | null;
  event_description: string;
  risk_factors: string[];
  severity: 'Medium' | 'High' | 'Critical';
  ip_address: string;
  resolved_status: 'Investigating' | 'Dismissed' | 'Confirmed_Fraud' | 'User_Locked';
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
}

export interface IvotasBlockedAuthAttempt {
  id: string;
  ip_address: string;
  user_id: string | null;
  block_reason: string;
  blocked_until: string;
  created_at: string;
}

export interface IvotasOtpDeliveryChannel {
  id: string;
  channel_type: 'SMS' | 'Email' | 'Push';
  provider_name: string;
  priority_weight: number;
  is_enabled: boolean;
  success_rate: number;
  avg_latency_ms: number;
}

export interface IvotasSmsGatewayLog {
  id: string;
  otp_request_id: string;
  phone_number: string;
  sms_body: string;
  gateway_sid: string;
  status: 'Sent' | 'Delivered' | 'Failed';
  error_code: string | null;
  sent_at: string;
}

export interface IvotasEmailDeliveryLog {
  id: string;
  otp_request_id: string;
  email_address: string;
  subject: string;
  status: 'Sent' | 'Delivered' | 'Failed' | 'Bounced';
  error_message: string | null;
  sent_at: string;
}

export interface IvotasPushDeliveryLog {
  id: string;
  otp_request_id: string;
  device_token: string;
  push_payload: string;
  status: 'Sent' | 'Received' | 'Approved' | 'Rejected' | 'Expired';
  sent_at: string;
  responded_at: string | null;
}

export interface IvotasAuthSetting {
  id: string;
  key_name: string;
  value_type: 'integer' | 'string' | 'boolean';
  value_data: string;
  description: string;
  updated_at: string;
}

export interface IvotasOtpPolicy {
  id: string;
  user_role_code: string;
  otp_length: number;
  expiry_seconds: number;
  max_validation_attempts: number;
  lockout_duration_seconds: number;
  updated_at: string;
}

export interface IvotasSecurityPolicy {
  id: string;
  policy_name: string;
  is_enabled: boolean;
  required_factors_count: number;
  allow_backup_codes: boolean;
  enforce_impossible_travel: boolean;
  updated_at: string;
}

export interface IvotasAuthStatistic {
  id: string;
  date_dimension: string;
  total_login_attempts: number;
  total_mfa_requests: number;
  mfa_success_count: number;
  mfa_failure_count: number;
  blocked_attempts_count: number;
}

export interface IvotasOtpUsageMetric {
  id: string;
  method_code: string;
  total_requested: number;
  total_validated_successfully: number;
  total_failed_validation: number;
  success_rate: number;
}

export interface IvotasSecurityMetric {
  id: string;
  incident_type: string;
  occured_count: number;
  last_triggered_at: string;
}

export interface IvotasAuthPerformance {
  id: string;
  channel: string;
  delivery_success_rate: number;
  avg_latency_ms: number;
  sample_size: number;
}

// ============================================================================
// CMOE - MODULE 14: COMMUNICATION & MESSAGING ORCHESTRATION ENGINE (CMOE)
// ============================================================================

export interface CmoeMessagePriority {
  priority_code: string;
  priority_name: string;
  dispatch_sla_seconds: number;
  bypass_queue: boolean;
}

export interface CmoeMessageCategory {
  category_code: string;
  category_name: string;
}

export interface CmoeMessage {
  id: string;
  message_number: string;
  sender_id: string | null;
  recipient_id: string;
  recipient_type: 'Buyer' | 'Merchant' | 'Courier' | 'Picker' | 'Staff' | 'System';
  recipient_address: string;
  channel: 'SMS' | 'Platform_Notification' | 'Email' | 'Push_Notification' | 'WhatsApp' | 'Voice_Call';
  priority_code: string;
  category_code: string;
  template_version_id: string | null;
  subject: string | null;
  body_text: string;
  body_html: string | null;
  status: 'Draft' | 'Queued' | 'In_Transit' | 'Sent' | 'Delivered' | 'Read' | 'Failed' | 'Expired' | 'Cancelled' | 'Retrying' | 'Dead_Letter';
  scheduled_at: string | null;
  expires_at: string | null;
  correlation_id: string;
  created_at: string;
  updated_at: string;
}

export interface CmoeMessageStatusHistory {
  id: string;
  message_id: string;
  status: string;
  changed_at: string;
  reason: string | null;
  performed_by: string | null;
}

export interface CmoeMessageTemplate {
  id: string;
  template_code: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CmoeTemplateVersion {
  id: string;
  template_id: string;
  version_number: number;
  subject_template: string | null;
  body_template: string;
  status: 'Draft' | 'Approved' | 'Archived';
  created_by: string;
  created_at: string;
}

export interface CmoeTemplateLocalisation {
  id: string;
  template_version_id: string;
  language_code: string;
  subject_template: string | null;
  body_template: string;
  created_at: string;
}

export interface CmoeTemplateVariable {
  id: string;
  template_version_id: string;
  variable_name: string;
  is_required: boolean;
  default_value: string | null;
}

export interface CmoeSmsGatewayProvider {
  provider_id: string;
  name: string;
  api_endpoint: string;
  is_active: boolean;
  current_sla_score: number;
  created_at: string;
}

export interface CmoeSmsGatewayConfiguration {
  id: string;
  provider_id: string;
  origin_number: string;
  api_key_hash: string;
  max_throughput_per_sec: number;
  created_at: string;
}

export interface CmoeSmsMessage {
  id: string;
  message_id: string;
  provider_id: string;
  gateway_msg_id: string | null;
  sender_id_used: string;
  segments_count: number;
  cost_charged: number;
  created_at: string;
}

export interface CmoeSmsDeliveryLog {
  id: string;
  sms_message_id: string;
  delivery_status: string;
  error_code: string | null;
  network_carrier: string | null;
  delivered_at: string | null;
}

export interface CmoeNotificationGroup {
  id: string;
  user_id: string;
  group_name: string;
  created_at: string;
}

export interface CmoeNotificationPreference {
  id: string;
  user_id: string;
  category_code: string;
  allow_email: boolean;
  allow_sms: boolean;
  allow_push: boolean;
  allow_platform: boolean;
  updated_at: string;
}

export interface CmoePlatformNotification {
  id: string;
  message_id: string;
  user_id: string;
  title: string;
  payload: any | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface CmoeNotificationRead {
  id: string;
  notification_id: string;
  read_at: string;
  ip_address: string | null;
}

export interface CmoeEmailMessage {
  id: string;
  message_id: string;
  sender_address: string;
  recipient_address: string;
  cc_addresses: string | null;
  bcc_addresses: string | null;
  created_at: string;
}

export interface CmoeEmailAttachment {
  id: string;
  email_message_id: string;
  file_name: string;
  file_size_bytes: number;
  storage_path: string;
  mime_type: string;
}

export interface CmoeEmailDeliveryLog {
  id: string;
  email_message_id: string;
  delivery_status: string;
  response_code: string | null;
  diagnostics: string | null;
  delivered_at: string | null;
}

export interface CmoeCommunicationRule {
  id: string;
  rule_code: string;
  name: string;
  category_code: string;
  recipient_type: string | null;
  channel: string;
  priority_code: string;
  is_enabled: boolean;
}

export interface CmoeDeliveryPolicy {
  id: string;
  rule_id: string;
  policy_key: string;
  policy_value: string;
}

export interface CmoeMessageQueue {
  id: string;
  message_id: string;
  attempts_count: number;
  next_attempt_at: string;
  is_processing: boolean;
  locked_by: string | null;
  locked_until: string | null;
  created_at: string;
}

export interface CmoeRetryQueue {
  id: string;
  queue_item_id: string;
  retry_index: number;
  delay_seconds: number;
  error_snapshot: string | null;
  scheduled_at: string;
}

export interface CmoeDeadLetterQueue {
  id: string;
  message_id: string;
  failed_at: string;
  reason: string;
  payload_snapshot: string;
}

export interface CmoeCommunicationEvent {
  id: string;
  event_type: string;
  severity: 'Info' | 'Warning' | 'Critical';
  channel: string | null;
  provider_id: string | null;
  message_id: string | null;
  details: string;
  ip_address: string | null;
  correlation_id: string;
  created_at: string;
}

// ============================================================================
// ENMS - MODULE 15: ENTERPRISE NOTIFICATION MANAGEMENT SYSTEM (ENMS)
// ============================================================================

export interface EnmsNotificationPriority {
  priority_code: string;
  priority_name: string;
  is_critical: boolean;
}

export interface EnmsNotificationCategory {
  category_code: string;
  category_name: string;
  description: string | null;
}

export interface EnmsNotification {
  id: string;
  notification_number: string;
  title: string;
  message: string;
  source_module: string;
  related_record_id: string | null;
  recipient_id: string;
  priority_code: string;
  category_code: string;
  status: 'New' | 'Unread' | 'Read' | 'Acknowledged' | 'Dismissed' | 'Snoozed' | 'Archived' | 'Escalated' | 'Overdue' | 'Completed';
  due_date: string | null;
  expiry_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface EnmsNotificationStatusHistory {
  id: string;
  notification_id: string;
  status: string;
  changed_at: string;
  reason: string | null;
  performed_by: string | null;
}

export interface EnmsNotificationRecipient {
  id: string;
  notification_id: string;
  recipient_id: string;
  recipient_type: 'Buyer' | 'Merchant' | 'Driver' | 'Picker' | 'Courier_Company' | 'CRM' | 'Finance' | 'Operations' | 'HR' | 'Compliance' | 'Fraud' | 'Business_Intelligence' | 'Executive' | 'System_Administrator';
  delivery_channel: 'Platform' | 'SMS' | 'Email' | 'Push';
  dispatched_at: string | null;
}

export interface EnmsNotificationGroup {
  id: string;
  group_name: string;
  description: string | null;
  created_at: string;
}

export interface EnmsDepartmentNotification {
  id: string;
  notification_id: string;
  department_name: 'CRM' | 'Finance' | 'Operations' | 'HR' | 'Compliance' | 'Fraud' | 'BI' | 'Executives' | 'System_Admins';
  assigned_at: string;
}

export interface EnmsRoleNotification {
  id: string;
  notification_id: string;
  role_id: string;
  assigned_at: string;
}

export interface EnmsUserNotification {
  id: string;
  user_id: string;
  notification_id: string;
  status: 'Unread' | 'Read' | 'Acknowledged' | 'Dismissed' | 'Archived';
  snoozed_until: string | null;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface EnmsNotificationRead {
  id: string;
  notification_id: string;
  user_id: string;
  read_at: string;
  ip_address: string | null;
}

export interface EnmsNotificationAcknowledgement {
  id: string;
  notification_id: string;
  user_id: string;
  acknowledged_at: string;
  signature: string | null;
}

export interface EnmsNotificationDismissal {
  id: string;
  notification_id: string;
  user_id: string;
  dismissed_at: string;
  reason: string | null;
}

export interface EnmsNotificationAction {
  id: string;
  notification_id: string;
  action_type: 'Approve' | 'Reject' | 'Investigate' | 'Resolve' | 'Close' | 'Assign' | 'Escalate' | 'Reopen' | 'Accept' | 'Decline';
  action_url: string;
  is_completed: boolean;
  completed_at: string | null;
  completed_by: string | null;
}

export interface EnmsNotificationActionHistory {
  id: string;
  notification_action_id: string;
  performed_by: string;
  action_taken: string;
  notes: string | null;
  performed_at: string;
}

export interface EnmsNotificationEscalation {
  id: string;
  notification_id: string;
  rule_id: string;
  escalation_level: number;
  assigned_to: string;
  escalated_at: string;
  status: 'Pending' | 'Active' | 'Resolved';
}

export interface EnmsEscalationRule {
  id: string;
  rule_name: string;
  category_code: string;
  priority_code: string;
  threshold_minutes: number;
  max_escalation_level: number;
  is_enabled: boolean;
}

export interface EnmsEscalationLevel {
  id: string;
  rule_id: string;
  level_number: number;
  target_department: string;
  action_required: string;
}

export interface EnmsEscalationHistory {
  id: string;
  escalation_id: string;
  previous_state: string;
  new_state: string;
  notes: string | null;
  recorded_at: string;
}

export interface EnmsNotificationPreference {
  id: string;
  user_id: string;
  category_code: string;
  priority_code: string;
  allow_platform: boolean;
  allow_email: boolean;
  allow_sms: boolean;
  allow_push: boolean;
  is_critical_override: boolean;
  updated_at: string;
}

export interface EnmsNotificationSubscription {
  id: string;
  user_id: string;
  topic_name: string;
  subscribed_at: string;
}

export interface EnmsNotificationQuietHours {
  id: string;
  user_id: string;
  start_time: string;
  end_time: string;
  timezone: string;
  is_enabled: boolean;
}

export interface EnmsNotificationEvent {
  id: string;
  event_type: string;
  source_module: string;
  payload: any;
  processed: boolean;
  created_at: string;
}

export interface EnmsNotificationGenerator {
  id: string;
  generator_name: string;
  source_module: string;
  trigger_event: string;
  is_active: boolean;
}

export interface EnmsNotificationTemplate {
  id: string;
  template_code: string;
  title_template: string;
  body_template: string;
  created_at: string;
}

export interface EnmsNotificationDashboardWidget {
  id: string;
  widget_name: string;
  metric_type: string;
  display_value: string;
  order_index: number;
}

export interface EnmsNotificationSummary {
  status: string;
  count: number;
}

export interface EnmsNotificationStatistics {
  unread_count: number;
  escalated_count: number;
  critical_count: number;
  action_required_count: number;
}

export interface EnmsNotificationMetrics {
  id: string;
  department_name: string;
  total_generated: number;
  total_read: number;
  total_acknowledged: number;
  avg_response_time_seconds: number;
}

export interface EnmsNotificationResponseTime {
  id: string;
  notification_id: string;
  response_type: 'Read' | 'Acknowledge' | 'Action';
  elapsed_seconds: number;
  recorded_at: string;
}

export interface EnmsNotificationResolutionMetrics {
  id: string;
  category_code: string;
  total_resolved: number;
  total_escalated: number;
  avg_resolution_seconds: number;
}

export interface EnmsAuditLog {
  id: string;
  notification_id: string | null;
  action_type: string;
  performed_by: string;
  details: string;
  created_at: string;
}

// ==========================================
// MODULE 16: TRUST, REPUTATION & RATING INTELLIGENCE ENGINE (TRRIE) TYPES
// ==========================================

export interface TrrieRating {
  id: string;
  rating_number: string;
  source_transaction_id: string;
  rater_id: string;
  rated_entity_id: string;
  rated_entity_type: 'Buyer' | 'Merchant' | 'Product' | 'CourierCompany' | 'Driver' | 'Picker' | 'CustomerService' | 'DeliveryExperience' | 'OverallTransaction';
  rating_value: number;
  comments: string;
  category_code: string;
  status: 'Draft' | 'Submitted' | 'UnderReview' | 'Flagged' | 'Published' | 'Hidden';
  created_at: string;
  updated_at: string;
}

export interface TrrieRatingCategory {
  category_code: string;
  category_name: string;
  description: string;
  created_at: string;
}

export interface TrrieRatingStatusHistory {
  id: string;
  rating_id: string;
  previous_status: string;
  new_status: string;
  notes: string | null;
  performed_by: string;
  created_at: string;
}

export interface TrrieRatingSource {
  id: string;
  rating_id: string;
  source_channel: 'App' | 'Web' | 'SMS' | 'Email' | 'API';
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface TrrieTrustScore {
  id: string;
  entity_id: string;
  entity_type: 'Buyer' | 'Merchant' | 'Courier' | 'Driver' | 'Picker';
  overall_trust_score: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  last_recalculation_at: string;
  created_at: string;
  updated_at: string;
}

export interface TrrieTrustScoreHistory {
  id: string;
  trust_score_id: string;
  old_score: number;
  new_score: number;
  recalculation_reason: string;
  recorded_at: string;
}

export interface TrrieTrustScoreComponent {
  id: string;
  trust_score_id: string;
  component_name: 'VerifiedRatings' | 'TransactionSuccessRate' | 'EscrowCompletionRate' | 'InspectionQuality' | 'DeliveryPerformance' | 'ComplaintFrequency' | 'FraudHistory' | 'DisputeOutcomes' | 'AccountAge' | 'KycStatus' | 'ResponseTime' | 'ComplianceRecord';
  weight: number;
  raw_value: string;
  score_contribution: number;
  updated_at: string;
}

export interface TrrieProductReview {
  id: string;
  product_id: string;
  buyer_id: string;
  order_id: string;
  review_text: string;
  rating_value: number;
  is_verified_purchase: boolean;
  is_published: boolean;
  moderation_status: 'Pending' | 'Approved' | 'Flagged' | 'Rejected';
  created_at: string;
  updated_at: string;
}

export interface TrrieReviewMedia {
  id: string;
  review_id: string;
  media_type: 'Image' | 'Video';
  storage_path: string;
  file_size_bytes: number;
  created_at: string;
}

export interface TrrieReviewHelpfulness {
  id: string;
  review_id: string;
  user_id: string;
  is_helpful: boolean;
  voted_at: string;
}

export interface TrrieReviewResponse {
  id: string;
  review_id: string;
  responder_id: string;
  responder_type: 'Merchant' | 'Staff' | 'Admin';
  response_text: string;
  created_at: string;
  updated_at: string;
}

export interface TrrieServiceRating {
  id: string;
  rating_id: string;
  parameter_name: string;
  score: number;
}

export interface TrrieDeliveryRating {
  id: string;
  rating_id: string;
  courier_id: string;
  driver_id: string | null;
  timeliness_score: number;
  handling_score: number;
  notes: string | null;
}

export interface TrrieInspectionRating {
  id: string;
  rating_id: string;
  picker_id: string;
  inspection_accuracy_score: number;
  timeliness_score: number;
  comments: string | null;
}

export interface TrrieSupportRating {
  id: string;
  rating_id: string;
  ticket_id: string;
  resolution_quality_score: number;
  professionalism_score: number;
}

export interface TrrieReputationEvent {
  id: string;
  entity_id: string;
  entity_type: 'Buyer' | 'Merchant' | 'Driver' | 'Picker' | 'Courier';
  event_type: 'FraudConfirmed' | 'DisputeWon' | 'DisputeLost' | 'RepeatedCancellation' | 'SlaBreach' | 'SlaMilestone' | 'ExcellentService' | 'VerifiedComplaint' | 'ComplianceAction';
  description: string;
  impact_score_delta: number;
  reference_record_id: string | null;
  created_at: string;
}

export interface TrrieReputationAdjustment {
  id: string;
  event_id: string;
  adjusted_by: string;
  original_delta: number;
  adjusted_delta: number;
  reason: string;
  created_at: string;
}

export interface TrrieReputationPenalty {
  id: string;
  entity_id: string;
  entity_type: string;
  penalty_type: 'Suspension' | 'VisibilityThrottle' | 'EscrowLock' | 'Fine';
  amount: number | null;
  starts_at: string;
  ends_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface TrrieRatingReport {
  id: string;
  rating_id: string;
  reported_by: string;
  reason: 'Abuse' | 'OffensiveContent' | 'FakeReview' | 'ConflictOfInterest' | 'Spam';
  details: string;
  status: 'Open' | 'Investigating' | 'Resolved' | 'Dismissed';
  created_at: string;
}

export interface TrrieRatingDispute {
  id: string;
  rating_id: string;
  disputed_by: string;
  dispute_reason: string;
  evidence_url: string | null;
  status: 'Pending' | 'Accepted' | 'Rejected';
  resolved_at: string | null;
  resolved_by: string | null;
  resolution_notes: string | null;
}

export interface TrrieRatingInvestigation {
  id: string;
  report_id: string | null;
  dispute_id: string | null;
  investigator_id: string;
  findings: string;
  recommended_action: string;
  status: 'In_Progress' | 'Completed';
  created_at: string;
  completed_at: string | null;
}

export interface TrrieRatingModerationAction {
  id: string;
  rating_id: string;
  action_type: 'Approve' | 'Hide' | 'Modify' | 'BanRater';
  reason: string;
  performed_by: string;
  created_at: string;
}

export interface TrrieReputationRanking {
  id: string;
  entity_type: 'Merchant' | 'Buyer' | 'Driver' | 'Picker' | 'Courier' | 'Product';
  entity_id: string;
  rank_position: number;
  percentile: number;
  updated_at: string;
}

export interface TrrieRecommendationScore {
  id: string;
  entity_id: string;
  entity_type: string;
  score: number;
  matching_priority_weight: number;
  updated_at: string;
}

export interface TrrieEntityRanking {
  id: string;
  ranking_group_name: string;
  entity_id: string;
  score: number;
  rank: number;
}

export interface TrrieReputationBadge {
  code: string;
  badge_name: string;
  description: string;
  icon_name: string;
  criteria_json: string;
}

export interface TrrieBadgeAward {
  id: string;
  badge_code: string;
  entity_id: string;
  entity_type: 'Buyer' | 'Merchant' | 'Courier' | 'Driver' | 'Picker';
  awarded_at: string;
  revoked_at: string | null;
  is_active: boolean;
  audit_evidence: string;
}

export interface TrrieAchievementLevel {
  id: string;
  entity_id: string;
  reputation_level: number;
  experience_points: number;
  unlocked_at: string;
}

export interface TrrieReputationStatistic {
  id: string;
  entity_id: string;
  entity_type: string;
  average_rating: number;
  total_rating_count: number;
  rating_distribution_json: string;
  complaint_ratio: number;
  last_updated_at: string;
}

export interface TrrieRatingMetric {
  id: string;
  recorded_date: string;
  total_reviews_submitted: number;
  flagged_reviews_count: number;
  moderation_backlog: number;
}

export interface TrrieTrustScoreMetric {
  id: string;
  average_merchant_score: number;
  average_buyer_score: number;
  average_driver_score: number;
  unverified_kyc_trust_impact: number;
}

// ECCRMS Interfaces (Module 17)
export interface EccrmsComplaintCase {
  id: string;
  case_number: string;
  complaint_type: 'Customer' | 'Operational' | 'Financial' | 'Technical' | 'Regulatory' | 'Internal' | 'Service_Request';
  source: 'Buyer' | 'Merchant' | 'Logistics' | 'Driver' | 'Picker' | 'Staff' | 'Finance' | 'CRM' | 'Compliance' | 'Fraud' | 'Regulatory_Authority' | 'Automated_Monitoring';
  reporter_id: string;
  reporter_name: string;
  affected_party_id: string;
  affected_party_role: string;
  related_module: string;
  related_record_id: string;
  category_code: string;
  priority_code: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'New' | 'Assigned' | 'Under_Investigation' | 'Awaiting_Customer' | 'Awaiting_Merchant' | 'Awaiting_Logistics' | 'Pending_Finance_Review' | 'Pending_Fraud_Review' | 'Pending_Compliance_Review' | 'Resolved' | 'Closed' | 'Reopened';
  sla_target_hours: number;
  sla_deadline: string;
  sla_paused_at: string | null;
  sla_paused_duration_seconds: number;
  created_at: string;
  closed_at: string | null;
  resolution_summary: string | null;
  root_cause_code: string | null;
}

export interface EccrmsComplaintCaseStatusHistory {
  id: string;
  case_id: string;
  previous_status: string;
  new_status: string;
  changed_by: string;
  reason: string;
  created_at: string;
}

export interface EccrmsComplaintCategory {
  category_code: string;
  category_name: string;
  description: string;
  default_sla_hours: number;
  created_at: string;
}

export interface EccrmsComplaintPriority {
  priority_code: string;
  priority_name: string;
  priority_weight: number;
  color: string;
}

export interface EccrmsComplaintCaseParticipant {
  id: string;
  case_id: string;
  user_id: string;
  role: 'Owner' | 'Investigator' | 'Supervisor' | 'Escalation_Manager' | 'Reviewer' | 'Observer';
  assigned_at: string;
  permissions_json: string;
}

export interface EccrmsCaseAssignment {
  id: string;
  case_id: string;
  assignee_id: string;
  assignor_id: string;
  assigned_at: string;
  unassigned_at: string | null;
  is_active: boolean;
  notes: string;
}

export interface EccrmsCaseWatcher {
  id: string;
  case_id: string;
  user_id: string;
  subscribed_at: string;
}

export interface EccrmsComplaintCaseNote {
  id: string;
  case_id: string;
  author_id: string;
  author_name: string;
  note_text: string;
  is_internal_only: boolean;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface EccrmsComplaintUpdate {
  id: string;
  case_id: string;
  title: string;
  description: string;
  updated_by: string;
  created_at: string;
}

export interface EccrmsComplaintComment {
  id: string;
  case_id: string;
  commenter_id: string;
  commenter_name: string;
  comment_text: string;
  created_at: string;
}

export interface EccrmsComplaintEvidence {
  id: string;
  case_id: string;
  evidence_code: string;
  title: string;
  description: string;
  source: string;
  submitted_by: string;
  hash_signature: string;
  created_at: string;
}

export interface EccrmsComplaintAttachment {
  id: string;
  evidence_id: string;
  file_name: string;
  file_type: string;
  file_size_bytes: number;
  storage_path: string;
  created_at: string;
}

export interface EccrmsComplaintMedia {
  id: string;
  evidence_id: string;
  media_type: 'Photo' | 'Video' | 'Audio' | 'Screenshot';
  url: string;
  duration_seconds: number | null;
  created_at: string;
}

export interface EccrmsEvidenceChain {
  id: string;
  case_id: string;
  evidence_id: string;
  custodian_id: string;
  action_taken: string;
  notes: string;
  signed_at: string;
}

export interface EccrmsComplaintWorkflow {
  id: string;
  workflow_name: string;
  description: string;
  is_active: boolean;
  created_at: string;
}

export interface EccrmsWorkflowStep {
  id: string;
  workflow_id: string;
  step_order: number;
  step_name: string;
  allowed_roles_json: string;
  estimated_duration_hours: number;
}

export interface EccrmsComplaintEscalation {
  id: string;
  case_id: string;
  escalation_level: number;
  reason_code: 'SLA_Breach' | 'Manual_Trigger' | 'High_Severity' | 'Regulatory_Notice';
  escalated_to_id: string;
  escalated_by_id: string;
  status: 'Pending' | 'Acknowledged' | 'Resolved';
  created_at: string;
}

export interface EccrmsEscalationHistory {
  id: string;
  escalation_id: string;
  action_taken: string;
  actor_id: string;
  created_at: string;
}

export interface EccrmsRootCauseCategory {
  category_code: string;
  category_name: string;
  description: string;
}

export interface EccrmsComplaintRootCause {
  root_cause_code: string;
  category_code: string;
  description: string;
  created_at: string;
}

export interface EccrmsResolutionAction {
  id: string;
  case_id: string;
  action_type: 'Refund' | 'Compensation' | 'Apology' | 'Policy_Change' | 'Account_Suspension' | 'Sla_Adjustment' | 'Inspection_Overturn';
  amount: number;
  currency: string;
  status: 'Approved' | 'Executed' | 'Rejected';
  approved_by: string | null;
  executed_at: string | null;
  notes: string;
}

export interface EccrmsCorrectiveAction {
  id: string;
  case_id: string;
  owner_id: string;
  action_details: string;
  target_date: string;
  completion_date: string | null;
  status: 'Pending' | 'In_Progress' | 'Completed' | 'Overdue';
}

export interface EccrmsPreventiveAction {
  id: string;
  case_id: string;
  process_impacted: string;
  proposed_change: string;
  implementation_status: string;
  approved_by: string;
  created_at: string;
}

export interface EccrmsComplaintFeedback {
  id: string;
  case_id: string;
  rating: number;
  feedback_text: string;
  submitted_by: string;
  created_at: string;
}

export interface EccrmsComplaintResolutionRating {
  id: string;
  case_id: string;
  fairness_score: number;
  speed_score: number;
  professionalism_score: number;
}

export interface EccrmsComplaintSatisfactionSurvey {
  id: string;
  case_id: string;
  survey_json: string;
  score_percentage: number;
  created_at: string;
}

export interface EccrmsRegulatoryCase {
  id: string;
  case_id: string;
  regulatory_body_name: string;
  reference_number: string;
  legal_status: 'Active' | 'Under_Review' | 'Dismissed' | 'Settled';
  compliance_deadline: string;
  legal_hold_active: boolean;
  created_at: string;
}

export interface EccrmsComplaintReporting {
  id: string;
  report_name: string;
  report_type: 'Regulatory_Disclosure' | 'Executive_Summary' | 'Sla_Performance_Audit';
  compiled_by: string;
  compiled_at: string;
  payload_json: string;
}

export interface EccrmsRegulatoryNotification {
  id: string;
  regulatory_case_id: string;
  notification_type: 'Inquiry' | 'Notice_of_Violation' | 'Subpoena' | 'Audit_Request';
  received_at: string;
  notes: string;
}

export interface EccrmsComplaintStatistic {
  id: string;
  recorded_date: string;
  total_open_cases: number;
  total_resolved_cases: number;
  average_resolution_time_hours: number;
  sla_compliance_rate_percentage: number;
}

export interface EccrmsComplaintTrend {
  id: string;
  category_code: string;
  month: string;
  case_count: number;
  percentage_change: number;
}

export interface EccrmsSlaMetric {
  id: string;
  case_id: string;
  elapsed_time_seconds: number;
  time_remaining_seconds: number;
  sla_status: 'SLA_Met' | 'Warning' | 'Breached';
}

export interface EccrmsResolutionMetric {
  id: string;
  department_code: string;
  resolved_count: number;
  reopen_count: number;
  customer_satisfaction_average: number;
}

// ==========================================
// MODULE 18: AGAODIP (AI GOVERNANCE, AGENT ORCHESTRATION & DECISION INTELLIGENCE PLATFORM)
// ==========================================

export interface AgaodipAiAgent {
  id: string;
  agent_name: string;
  version_code: string;
  provider: string;
  model_name: string;
  owner_department: string;
  purpose: string;
  status: 'Active' | 'Inactive' | 'Maintenance' | 'Deprecated';
  risk_classification: 'Low' | 'Medium' | 'High' | 'Critical';
  created_at: string;
}

export interface AgaodipAiAgentVersion {
  id: string;
  agent_id: string;
  version_code: string;
  release_notes: string;
  deployed_by: string;
  deployed_at: string;
  is_active: boolean;
}

export interface AgaodipAiAgentCapability {
  id: string;
  agent_id: string;
  capability_name: string;
  description: string;
  is_enabled: boolean;
}

export interface AgaodipAiExecution {
  id: string;
  agent_id: string;
  user_id: string | null;
  session_id: string | null;
  related_module: string;
  trigger_event: string;
  start_time: string;
  end_time: string | null;
  duration_ms: number | null;
  status: 'Pending' | 'Success' | 'Failed' | 'Suspended';
}

export interface AgaodipAiExecutionStep {
  id: string;
  execution_id: string;
  step_name: string;
  status: 'Pending' | 'Success' | 'Failed';
  input_context: string;
  output_context: string;
  duration_ms: number;
  created_at: string;
}

export interface AgaodipAiDecision {
  id: string;
  execution_id: string;
  decision_outcome: string;
  reasoning_summary: string;
  confidence_score: number; // percentage 0-100
  alternative_recommendations: string; // text or JSON
  final_recommendation: string;
  business_rule_references: string;
  risk_assessment: 'Low' | 'Medium' | 'High' | 'Critical';
  requires_human_review: boolean;
  human_review_status: 'Pending' | 'Approved' | 'Rejected' | 'Modified' | 'N/A';
}

export interface AgaodipAiPrompt {
  id: string;
  execution_id: string;
  system_prompt_version_id: string;
  system_prompt_template: string;
  user_prompt_content: string;
  response_content: string;
  token_usage_prompt: number;
  token_usage_completion: number;
  calculated_cost_usd: number;
  latency_ms: number;
  created_at: string;
}

export interface AgaodipAiHumanReview {
  id: string;
  decision_id: string;
  reviewer_id: string;
  review_action: 'Approve' | 'Reject' | 'Modify' | 'Escalate';
  override_reason: string;
  modified_outcome: string | null;
  reviewed_at: string;
}

export interface AgaodipAiModel {
  id: string;
  provider_name: string;
  model_name: string;
  version_code: string;
  release_date: string;
  retirement_date: string | null;
  is_active: boolean;
}

export interface AgaodipAiPerformanceMetric {
  id: string;
  agent_id: string;
  metric_date: string;
  accuracy_rate: number;
  precision_rate: number;
  recall_rate: number;
  hallucination_rate: number;
  average_latency_ms: number;
  total_cost_usd: number;
  total_executions: number;
  human_override_rate: number;
}

export interface AgaodipAiIncident {
  id: string;
  agent_id: string;
  execution_id: string | null;
  incident_type: 'Hallucination' | 'Policy_Violation' | 'Security_Event' | 'Incorrect_Decision' | 'Data_Leak' | 'API_Failure';
  severity_level: 'Low' | 'Medium' | 'High' | 'Critical';
  description: string;
  reported_by: string;
  status: 'Open' | 'Investigating' | 'Mitigated' | 'Resolved' | 'Closed';
  action_taken: string | null;
  created_at: string;
}

export interface AgaodipAiFeedback {
  id: string;
  decision_id: string;
  user_id: string;
  rating_score: number;
  comments: string | null;
  is_helpful: boolean;
  improvement_suggestions: string | null;
  created_at: string;
}

// ==========================================
// MODULE 19A: FDIE (FRAUD DETECTION & INTELLIGENCE ENGINE)
// ==========================================

export interface FdieFraudEvent {
  id: string;
  event_type: string;
  source_system: string;
  actor_type: 'Buyer' | 'Merchant' | 'Driver' | 'Picker' | 'System' | 'User';
  actor_id: string;
  ip_address: string;
  device_fingerprint: string;
  payload: string; // JSON string
  created_at: string;
}

export interface FdieFraudRule {
  id: string;
  rule_code: string;
  rule_name: string;
  description: string;
  priority: number;
  weight: number;
  threshold: number;
  is_active: boolean;
  version: string;
  created_at: string;
}

export interface FdieFraudRuleCondition {
  id: string;
  rule_id: string;
  field_name: string;
  operator: 'EQUALS' | 'GREATER_THAN' | 'LESS_THAN' | 'CONTAINS' | 'MATCHES_REGEX' | 'VELOCITY_LIMIT';
  value: string;
  created_at: string;
}

export interface FdieFraudRuleAction {
  id: string;
  rule_id: string;
  action_type: 'OTP_REQUEST' | 'KYC_BLOCK' | 'FREEZE_WALLET' | 'HOLD_ESCROW' | 'MANUAL_REVIEW' | 'SUSPEND_ACCOUNT' | 'ALLOW';
  parameters: string; // JSON string
  created_at: string;
}

export interface FdieFraudRiskScore {
  id: string;
  entity_type: 'User' | 'Merchant' | 'Buyer' | 'Product' | 'Order' | 'Wallet' | 'Escrow' | 'Device';
  entity_id: string;
  overall_score: number; // 0 to 100
  user_component: number;
  merchant_component: number;
  buyer_component: number;
  product_component: number;
  order_component: number;
  wallet_component: number;
  escrow_component: number;
  device_component: number;
  last_calculated_at: string;
}

export interface FdieBehaviourProfile {
  id: string;
  entity_type: 'Buyer' | 'Merchant';
  entity_id: string;
  login_frequency_daily: number;
  purchase_volume_avg_kes: number;
  average_cancellations_monthly: number;
  baseline_data: string; // JSON string
  last_updated_at: string;
}

export interface FdieBehaviourBaseline {
  id: string;
  profile_id: string;
  metric_name: string;
  avg_value: number;
  std_dev: number;
  created_at: string;
}

export interface FdieBehaviourAnomaly {
  id: string;
  profile_id: string;
  anomaly_type: string;
  deviation_score: number;
  description: string;
  created_at: string;
}

export interface FdieDeviceIntelligence {
  id: string;
  device_fingerprint: string;
  browser_fingerprint: string;
  os: string;
  emulator_detected: boolean;
  root_detected: boolean;
  jailbreak_detected: boolean;
  vpn_detected: boolean;
  proxy_detected: boolean;
  reputation_score: number; // 0 to 100
  created_at: string;
}

export interface FdieDeviceBlacklist {
  id: string;
  device_fingerprint: string;
  reason_blacklisted: string;
  created_at: string;
}

export interface FdieLinkedEntity {
  id: string;
  network_id: string;
  entity_type: 'Buyer' | 'Merchant' | 'Device' | 'Wallet' | 'User';
  entity_id: string;
  link_type: 'Shared_Phone' | 'Shared_Email' | 'Shared_Device' | 'Shared_IP' | 'Shared_Bank_Account' | 'Shared_Wallet' | 'Shared_Address';
  link_value: string;
  created_at: string;
}

export interface FdieFraudNetwork {
  id: string;
  network_name: string;
  risk_level: 'Low' | 'Medium' | 'High' | 'Critical';
  associated_entity_count: number;
  created_at: string;
}

export interface FdieGeoEvent {
  id: string;
  entity_id: string;
  latitude: number;
  longitude: number;
  country: string;
  is_anomaly: boolean;
  created_at: string;
}

export interface FdieLocationProfile {
  id: string;
  entity_id: string;
  home_country: string;
  recent_countries: string; // Comma separated list or JSON
  created_at: string;
}

export interface FdieAiFraudPrediction {
  id: string;
  event_id: string;
  prediction_label: 'Allow' | 'Review' | 'Block';
  confidence_score: number; // 0 to 1
  explanation: string;
  supporting_evidence: string; // JSON string
  recommended_action: string;
  created_at: string;
}

export interface FdieFraudResponse {
  id: string;
  event_id: string;
  action_taken: string;
  reason: string;
  status: 'Active' | 'Released' | 'Archived';
  created_at: string;
}

export interface FdiePerformanceMetric {
  id: string;
  detection_rate: number; // percentage
  precision_score: number; // 0 to 1
  recall_score: number; // 0 to 1
  false_positive_rate: number; // percentage
  avg_response_time_ms: number;
  prevented_loss_kes: number;
  created_at: string;
}

export interface FdieAuditLog {
  id: string;
  action_type: string;
  performed_by: string;
  details: string;
  timestamp: string;
}

// ==========================================
// MODULE 20: EAGPAM INTERFACES
// ==========================================

export interface EagpamAdminAccount {
  id: string;
  admin_number: string;
  user_id: string; // Linked User ID
  role_id: string; // Linked RBAC Role ID
  department: string;
  admin_level: 'Platform' | 'Operations' | 'Finance' | 'Compliance' | 'Fraud' | 'CRM' | 'HR' | 'Merchant Operations' | 'Logistics' | 'Technical' | 'Business Intelligence' | 'Security' | 'Executive';
  employment_status: 'Full-Time' | 'Part-Time' | 'Contractor' | 'Consultant';
  effective_date: string;
  expiry_date: string | null;
  current_status: 'Active' | 'Suspended' | 'Dormant' | 'Pending_Verification' | 'Deactivated';
  created_at: string;
}

export interface EagpamAdminStatusHistory {
  id: string;
  admin_id: string;
  previous_status: string;
  new_status: string;
  changed_by: string;
  reason: string;
  timestamp: string;
}

export interface EagpamAdminAccountType {
  id: string;
  type_code: string;
  type_name: string;
  description: string;
  risk_level: 'Low' | 'Medium' | 'High' | 'Critical';
}

export interface EagpamAdminPrivilege {
  id: string;
  privilege_code: string; // e.g., ESCROW_RELEASE_OVERRIDE, FEE_SCHEDULE_UPDATE
  privilege_name: string;
  category: string;
  description: string;
}

export interface EagpamAdminPrivilegeAssignment {
  id: string;
  admin_id: string;
  privilege_id: string;
  assigned_by: string;
  assigned_at: string;
  is_temporary: boolean;
  expires_at: string | null;
  reason: string;
}

export interface EagpamAdminDelegation {
  id: string;
  delegator_id: string;
  delegatee_id: string;
  privilege_id: string;
  start_date: string;
  end_date: string;
  status: 'Active' | 'Expired' | 'Revoked' | 'Pending';
  approved_by: string | null;
  revocation_reason: string | null;
  created_at: string;
}

export interface EagpamApprovalAuthority {
  id: string;
  admin_id: string;
  level_code: string; // e.g., LEVEL_1, LEVEL_2, BOARD_LEVEL
  description: string;
  active_from: string;
  active_to: string | null;
}

export interface EagpamApprovalLimit {
  id: string;
  admin_id: string;
  activity_type: 'Escrow_Release_Override' | 'Refund_Approval' | 'Wallet_Adjustment' | 'Merchant_Onboarding_Exception' | 'Fee_Configuration_Change' | 'Fraud_Enforcement_Action' | 'Complaint_Escalation' | 'User_Suspension';
  single_transaction_limit_kes: number;
  daily_cumulative_limit_kes: number;
  requires_dual_authorization: boolean;
  created_at: string;
}

export interface EagpamApprovalDelegation {
  id: string;
  delegator_id: string;
  delegatee_id: string;
  activity_type: string;
  limit_percentage: number; // percentage of original limit delegated
  start_time: string;
  end_time: string;
  status: 'Active' | 'Inactive' | 'Revoked';
  created_at: string;
}

export interface EagpamAdminSession {
  id: string;
  admin_id: string;
  login_time: string;
  logout_time: string | null;
  device: string;
  browser: string;
  ip_address: string;
  mfa_status: 'Verified' | 'Skipped' | 'Failed';
  session_duration_seconds: number | null;
  geographic_location: string;
  session_status: 'Active' | 'Logged_Out' | 'Forced_Terminated' | 'Expired';
}

export interface EagpamPrivilegedSessionHistory {
  id: string;
  session_id: string;
  query_command: string;
  impact_level: 'None' | 'Low' | 'Medium' | 'High' | 'Critical';
  affected_row_count: number;
  timestamp: string;
}

export interface EagpamAdminLoginHistory {
  id: string;
  admin_id: string;
  ip_address: string;
  device: string;
  status: 'Success' | 'Failure';
  failure_reason: string | null;
  timestamp: string;
}

export interface EagpamAdminAction {
  id: string;
  admin_id: string;
  session_id: string;
  action_type: string; // USER_MANAGEMENT, MERCHANT_APPROVAL, etc.
  business_object_type: string; // users, wallets, merchants, etc.
  business_object_id: string; // ID of target row
  description: string;
  before_state: string; // JSON snapshot or string
  after_state: string; // JSON snapshot or string
  requires_approval: boolean;
  approval_status: 'Approved' | 'Rejected' | 'Pending' | 'Auto_Approved';
  timestamp: string;
}

export interface EagpamAdminActionHistory {
  id: string;
  action_id: string;
  state_index: number;
  description: string;
  updated_by: string;
  timestamp: string;
}

export interface EagpamAdminActionRequest {
  id: string;
  action_type: string;
  requesting_admin_id: string;
  target_object_type: string;
  target_object_id: string;
  proposed_changes: string; // JSON payload
  status: 'Pending' | 'Approved' | 'Rejected';
  approver_admin_id: string | null;
  comments: string | null;
  created_at: string;
  evaluated_at: string | null;
}

export interface EagpamConfigurationChange {
  id: string;
  admin_id: string;
  setting_key: string;
  previous_value: string;
  new_value: string;
  approval_request_id: string | null;
  rollback_reference_id: string | null;
  is_rolled_back: boolean;
  created_at: string;
}

export interface EagpamFeatureFlagChange {
  id: string;
  admin_id: string;
  flag_name: string;
  is_enabled: boolean;
  scope_rules: string; // JSON configuration rules
  created_at: string;
}

export interface EagpamPolicyChange {
  id: string;
  admin_id: string;
  policy_name: string;
  version: string;
  policy_document_url: string;
  impact_analysis: string;
  created_at: string;
}

export interface EagpamReleaseApproval {
  id: string;
  release_version: string;
  qa_signoff_date: string;
  approved_by_admin_id: string;
  deployment_window_start: string;
  deployment_window_end: string;
  status: 'Scheduled' | 'Completed' | 'Rolled_Back' | 'Aborted';
  created_at: string;
}

export interface EagpamAdminSecurityEvent {
  id: string;
  event_category: 'Dormant_Account_Flag' | 'Privilege_Abuse_Suspicion' | 'Unusual_Login_Pattern' | 'MFA_Bypass_Attempt' | 'Unauthorized_Action_Block' | 'Manual_Intervention';
  admin_id: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  description: string;
  is_resolved: boolean;
  resolved_by: string | null;
  resolution_notes: string | null;
  created_at: string;
}

export interface EagpamPrivilegedAccessReview {
  id: string;
  reviewer_admin_id: string;
  target_admin_id: string;
  target_privilege_id: string;
  review_date: string;
  decision: 'Certify' | 'Revoke' | 'Modify';
  notes: string;
  next_review_due: string;
}

export interface EagpamEmergencyAccessEvent {
  id: string;
  admin_id: string;
  purpose: string; // break-glass reason
  activated_at: string;
  deactivated_at: string | null;
  justification_document_url: string | null;
  audited_by: string | null;
  audit_status: 'Pending' | 'Passed' | 'Violation_Found';
}

export interface EagpamAdminWorkload {
  id: string;
  admin_id: string;
  active_tasks_count: number;
  completed_tasks_today: number;
  pending_approvals_assigned: number;
  last_activity_at: string;
}

export interface EagpamAdminPerformanceMetric {
  id: string;
  admin_id: string;
  metric_period: string; // e.g., '2026-Q2', '2026-W28'
  avg_approval_time_seconds: number;
  accuracy_rate: number; // percentage
  rejections_count: number;
  total_actions_performed: number;
  created_at: string;
}

export interface EagpamAdminActivitySummary {
  id: string;
  summary_period: string;
  total_privileged_users: number;
  active_sessions: number;
  pending_high_risk_approvals: number;
  security_events_count: number;
  emergency_access_triggers: number;
  created_at: string;
}

export interface EagpamAuditLog {
  id: string;
  action_type: string;
  performed_by_admin_id: string;
  target_object: string;
  before_value: string | null;
  after_value: string | null;
  ip_address: string;
  timestamp: string;
}

export interface EappmPermissionGroup {
  id: string;
  name: string;
  description: string;
  created_at: string;
}

export interface EappmPermissionCategory {
  id: string;
  name: string;
  description: string;
  created_at: string;
}

export interface EappmPermissionStatusHistory {
  id: string;
  permission_id: string;
  previous_status: 'Active' | 'Inactive' | 'Deprecated';
  new_status: 'Active' | 'Inactive' | 'Deprecated';
  changed_by: string;
  reason: string;
  changed_at: string;
}

export interface EappmRolePermissionHistory {
  id: string;
  role_id: string;
  permission_id: string;
  action_type: 'Grant' | 'Revoke' | 'Modify';
  performed_by: string;
  reason: string;
  timestamp: string;
}

export interface EappmRolePermissionOverride {
  id: string;
  role_id: string;
  permission_id: string;
  override_type: 'Allow' | 'Deny';
  conditions: string | null;
  created_by: string;
  created_at: string;
}

export interface EappmUserPermission {
  id: string;
  user_id: string;
  permission_id: string;
  access_type: 'Allow' | 'Deny';
  is_temporary: boolean;
  expires_at: string | null;
  justification: string;
  assigned_by: string;
  created_at: string;
}

export interface EappmUserPermissionOverride {
  id: string;
  user_id: string;
  permission_id: string;
  override_type: 'Allow' | 'Deny';
  justification: string;
  created_by: string;
  created_at: string;
}

export interface EappmTemporaryPermission {
  id: string;
  user_id: string;
  permission_id: string;
  granted_at: string;
  expires_at: string;
  justification: string;
  granted_by: string;
  status: 'Active' | 'Expired' | 'Revoked';
  revoked_at: string | null;
}

export interface EappmAccessAttribute {
  id: string;
  name: string;
  category: 'User' | 'Resource' | 'Environment';
  description: string;
  value_type: 'String' | 'Number' | 'Boolean';
  created_at: string;
}

export interface EappmAttributeCondition {
  id: string;
  attribute_id: string;
  operator: 'Equals' | 'GreaterThan' | 'LessThan' | 'Contains' | 'In';
  value: string;
  created_at: string;
}

export interface EappmAttributeAssignment {
  id: string;
  user_id: string;
  attribute_id: string;
  value: string;
  assigned_at: string;
}

export interface EappmAuthorizationPolicy {
  id: string;
  name: string;
  description: string;
  mode: 'RBAC' | 'ABAC' | 'PBAC' | 'Context-Aware';
  status: 'Active' | 'Draft' | 'Archived';
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface EappmPolicyRule {
  id: string;
  policy_id: string;
  rule_name: string;
  effect: 'Allow' | 'Deny';
  description: string;
  created_at: string;
}

export interface EappmPolicyCondition {
  id: string;
  rule_id: string;
  attribute_name: string;
  operator: string;
  value: string;
  created_at: string;
}

export interface EappmPolicyAction {
  id: string;
  rule_id: string;
  action_type: 'Allow' | 'Deny' | 'RequireApproval' | 'Escalate';
  details: string;
  created_at: string;
}

export interface EappmPermissionRequest {
  id: string;
  user_id: string;
  permission_id: string;
  status: 'Requested' | 'Approved' | 'Rejected' | 'Expired' | 'Revoked';
  justification: string;
  requested_by: string;
  requested_at: string;
  approved_by: string | null;
  approved_at: string | null;
  expires_at: string | null;
}

export interface EappmPermissionApproval {
  id: string;
  request_id: string;
  approver_id: string;
  decision: 'Approved' | 'Rejected';
  comments: string;
  decided_at: string;
}

export interface EappmPermissionReview {
  id: string;
  reviewer_id: string;
  reviewed_user_id: string;
  status: 'Pending' | 'Completed';
  started_at: string;
  completed_at: string | null;
}

export interface EappmAuthorizationDecision {
  id: string;
  decision_type: 'Granted' | 'Denied' | 'Override';
  evaluated_policy_id: string | null;
  user_id: string;
  resource: string;
  action: string;
  decision_context: string;
  ai_recommendation: 'Allow' | 'Deny' | 'RequireDualAuth' | 'Flag';
  decision_explanation: string;
  timestamp: string;
}

export interface EappmAuthorizationLog {
  id: string;
  user_id: string;
  resource: string;
  action: string;
  decision: 'Allowed' | 'Denied';
  policy_id: string | null;
  ip_address: string;
  timestamp: string;
}

export interface EappmAuthorizationExplanation {
  id: string;
  decision_id: string;
  reason_code: string;
  explanation_text: string;
  created_at: string;
}

export interface EappmAccessReview {
  id: string;
  reviewer_id: string;
  target_user_id: string;
  review_status: 'Pending' | 'Certified' | 'Revoked';
  scheduled_date: string;
  completed_date: string | null;
  findings: string;
}

export interface EappmReviewFinding {
  id: string;
  review_id: string;
  permission_id: string;
  issue_type: 'Conflicting_Permission' | 'Excessive_Privileges' | 'Dormant_Permission' | 'None';
  status: 'Flagged' | 'Cleared' | 'Revoked';
  remediation_notes: string;
  created_at: string;
}

export interface EappmCertificationResult {
  id: string;
  review_id: string;
  outcome: 'Certified' | 'Revoked' | 'Modified';
  audited_by: string;
  audited_at: string;
}

export interface EappmPermissionAuditEvent {
  id: string;
  event_type: 'Permission_Created' | 'Permission_Updated' | 'Permission_Assigned' | 'Permission_Revoked' | 'Policy_Changed' | 'Decision_Logged' | 'Temp_Grant';
  performed_by: string;
  details: string;
  ip_address: string;
  timestamp: string;
}

export interface EappmPrivilegeEscalation {
  id: string;
  user_id: string;
  target_role_id: string;
  justification: string;
  detection_type: 'Auto' | 'Manual';
  status: 'Active' | 'Resolved' | 'Remediated';
  detected_at: string;
}

export interface EappmSegregationOfDutiesViolation {
  id: string;
  user_id: string;
  conflicting_role_id_1: string;
  conflicting_role_id_2: string;
  description: string;
  status: 'Active' | 'Remediated' | 'Approved_Exception';
  detected_at: string;
}


// ==========================================
// EDCSFMP Table Interfaces (Module 22)
// ==========================================

export interface EdcsfmpSystemSetting {
  id: string;
  setting_code: string;
  setting_name: string;
  description: string;
  category_id: string;
  group_id: string;
  data_type: 'String' | 'Integer' | 'Decimal' | 'Boolean' | 'JSON' | 'Array' | 'Date' | 'Time' | 'Enum';
  default_value: string;
  current_value: string;
  validation_rules: string | null;
  environment: 'Development' | 'UAT' | 'Production';
  effective_date: string;
  expiry_date: string | null;
  status: 'Draft' | 'Active' | 'Inactive' | 'Deprecated';
  created_at: string;
  updated_at: string;
}

export interface EdcsfmpSettingCategory {
  id: string;
  category_code: string;
  category_name: string;
  description: string;
  created_at: string;
}

export interface EdcsfmpSettingGroup {
  id: string;
  category_id: string;
  group_code: string;
  group_name: string;
  description: string;
  created_at: string;
}

export interface EdcsfmpSettingType {
  id: string;
  type_code: string;
  type_name: string;
  description: string;
  created_at: string;
}

export interface EdcsfmpSettingVersion {
  id: string;
  setting_id: string;
  version_number: number;
  value: string;
  changed_by: string;
  change_reason: string;
  approval_reference: string | null;
  created_at: string;
}

export interface EdcsfmpSettingChangeHistory {
  id: string;
  setting_id: string;
  version_id: string;
  previous_value: string;
  new_value: string;
  changed_by: string;
  approval_reference: string | null;
  rollback_reference: string | null;
  deployment_status: 'Pending' | 'Success' | 'Failed';
  created_at: string;
}

export interface EdcsfmpSettingRollback {
  id: string;
  setting_id: string;
  target_version_number: number;
  executed_by: string;
  reason: string;
  previous_value: string;
  new_value: string;
  created_at: string;
}

export interface EdcsfmpFeatureFlag {
  id: string;
  flag_code: string;
  flag_name: string;
  description: string;
  is_globally_enabled: boolean;
  status: 'Development' | 'Active' | 'Deprecated';
  created_at: string;
  updated_at: string;
}

export interface EdcsfmpFeatureFlagRule {
  id: string;
  flag_id: string;
  rule_name: string;
  rule_type: 'Department' | 'Merchant' | 'Buyer' | 'Geographic' | 'Percentage' | 'Beta' | 'TimeLimited';
  target_value: string;
  effect: 'Allow' | 'Deny';
  created_at: string;
}

export interface EdcsfmpFeatureFlagRollout {
  id: string;
  flag_id: string;
  target_type: 'Department' | 'Merchant' | 'Buyer' | 'Geographic' | 'Percentage';
  target_id: string | null;
  percentage: number | null;
  is_enabled: boolean;
  start_at: string | null;
  end_at: string | null;
  created_at: string;
}

export interface EdcsfmpFeeSetting {
  id: string;
  fee_code: string;
  fee_name: string;
  description: string;
  fee_type: 'Percentage' | 'Fixed' | 'Tiered';
  default_value: number;
  status: 'Active' | 'Inactive';
  created_at: string;
  updated_at: string;
}

export interface EdcsfmpFeeTier {
  id: string;
  fee_setting_id: string;
  min_amount: number;
  max_amount: number;
  tier_value: number;
  created_at: string;
}

export interface EdcsfmpFeeOverride {
  id: string;
  fee_setting_id: string;
  merchant_id: string | null;
  campaign_id: string | null;
  override_value: number;
  effective_date: string;
  expiry_date: string | null;
  justification: string;
  created_at: string;
}

export interface EdcsfmpBusinessRule {
  id: string;
  rule_code: string;
  rule_name: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EdcsfmpRuleCondition {
  id: string;
  rule_id: string;
  parameter_name: string;
  operator: 'Equals' | 'NotEquals' | 'GreaterThan' | 'LessThan' | 'Contains' | 'In';
  value: string;
  created_at: string;
}

export interface EdcsfmpRuleAction {
  id: string;
  rule_id: string;
  action_type: 'SetField' | 'TriggerWorkflow' | 'RejectTransaction' | 'RequireApproval';
  action_value: string;
  created_at: string;
}

export interface EdcsfmpAiConfiguration {
  id: string;
  model_name: string;
  setting_code: string;
  value: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface EdcsfmpFraudThreshold {
  id: string;
  score_type: string;
  critical_value: number;
  escalation_action: string;
  created_at: string;
}

export interface EdcsfmpAmlThreshold {
  id: string;
  transaction_limit: number;
  timeframe_seconds: number;
  risk_level: 'Low' | 'Medium' | 'High' | 'Critical';
  created_at: string;
}

export interface EdcsfmpRiskParameter {
  id: string;
  parameter_name: string;
  weight: number;
  description: string;
  created_at: string;
}

export interface EdcsfmpNotificationSetting {
  id: string;
  channel: 'SMS' | 'Email' | 'Push' | 'WhatsApp' | 'InApp';
  is_globally_enabled: boolean;
  retry_limit: number;
  created_at: string;
  updated_at: string;
}

export interface EdcsfmpCommunicationPreference {
  id: string;
  user_id: string;
  channel: 'SMS' | 'Email' | 'Push' | 'WhatsApp' | 'InApp';
  is_enabled: boolean;
  updated_at: string;
}

export interface EdcsfmpMessageTemplate {
  id: string;
  template_code: string;
  channel: 'SMS' | 'Email' | 'Push' | 'WhatsApp' | 'InApp';
  subject: string | null;
  body_template: string;
  created_at: string;
}

export interface EdcsfmpLogisticsSetting {
  id: string;
  setting_code: string;
  setting_name: string;
  value: string;
  created_at: string;
}

export interface EdcsfmpCourierConfiguration {
  id: string;
  assignment_logic_type: string;
  delivery_radius_km: number;
  max_capacity: number;
  created_at: string;
}

export interface EdcsfmpPickerConfiguration {
  id: string;
  assignment_logic_type: string;
  sla_target_minutes: number;
  created_at: string;
}

export interface EdcsfmpSecuritySetting {
  id: string;
  setting_code: string;
  setting_name: string;
  value: string;
  created_at: string;
}

export interface EdcsfmpAuthenticationSetting {
  id: string;
  mfa_required: boolean;
  session_timeout_minutes: number;
  otp_expiry_seconds: number;
  created_at: string;
}

export interface EdcsfmpPasswordPolicy {
  id: string;
  min_length: number;
  require_special: boolean;
  require_number: boolean;
  created_at: string;
}

export interface EdcsfmpUiSetting {
  id: string;
  setting_code: string;
  value: string;
  created_at: string;
}

export interface EdcsfmpThemeConfiguration {
  id: string;
  theme_name: string;
  primary_color: string;
  secondary_color: string;
  background_color: string;
  created_at: string;
}

export interface EdcsfmpLocalisationSetting {
  id: string;
  locale: string;
  currency: string;
  timezone: string;
  created_at: string;
}

export interface EdcsfmpConfigurationRequest {
  id: string;
  requested_by: string;
  request_type: 'Create' | 'Update' | 'Rollback' | 'FeatureToggle';
  details_json: string;
  status: 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Scheduled' | 'Activated' | 'RolledBack';
  created_at: string;
  updated_at: string;
}

export interface EdcsfmpConfigurationApproval {
  id: string;
  request_id: string;
  approved_by: string;
  comments: string;
  decision: 'Approved' | 'Rejected';
  created_at: string;
}

export interface EdcsfmpConfigurationReview {
  id: string;
  reviewed_by: string;
  findings: string;
  status: 'Completed' | 'Pending_Action';
  created_at: string;
}

export interface EdcsfmpConfigurationUsage {
  id: string;
  setting_code: string;
  access_count: number;
  last_accessed_at: string;
}

export interface EdcsfmpConfigurationEffectiveness {
  id: string;
  metric_name: string;
  pre_change_value: string;
  post_change_value: string;
  measured_at: string;
}

export interface EdcsfmpFeatureAdoptionMetric {
  id: string;
  flag_code: string;
  active_users_count: number;
  payout_volume_impact_usd: number;
  measured_at: string;
}

// ============================================================================
// MODULE 23: ENTERPRISE REPORTING, BUSINESS INTELLIGENCE & DECISION SUPPORT PLATFORM (ERBIDSP)
// ============================================================================

export interface ErbidspReport {
  id: string;
  report_code: string;
  report_name: string;
  description: string;
  department: string;
  report_type: 'Operational' | 'Financial' | 'Executive' | 'Compliance' | 'Fraud' | 'AI' | 'Logistics' | 'CRM' | 'HR' | 'Merchant';
  frequency: string;
  output_format: string;
  owner: string;
  status: string;
  version: string;
  created_at: string;
}

export interface ErbidspReportCategory {
  id: string;
  category_name: string;
  category_code: string;
  description: string;
}

export interface ErbidspReportGroup {
  id: string;
  group_name: string;
  group_code: string;
  description: string;
}

export interface ErbidspReportVersion {
  id: string;
  report_id: string;
  version_number: number;
  sql_query: string;
  parameters_config: string;
  updated_by: string;
  created_at: string;
}

export interface ErbidspDashboard {
  id: string;
  name: string;
  code: string;
  description: string;
  department: string;
  is_active: boolean;
  owner_id: string;
  created_at: string;
}

export interface ErbidspDashboardWidget {
  id: string;
  dashboard_id: string;
  title: string;
  widget_type: 'Chart' | 'KPI' | 'Table' | 'Summary';
  data_source: string;
  grid_position: string;
}

export interface ErbidspDashboardLayout {
  id: string;
  dashboard_id: string;
  columns_count: number;
  theme_name: string;
}

export interface ErbidspKpi {
  id: string;
  name: string;
  code: string;
  description: string;
  category: string;
  unit: string;
}

export interface ErbidspKpiTarget {
  id: string;
  kpi_id: string;
  target_value: number;
  timeframe: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Annual';
  effective_date: string;
}

export interface ErbidspKpiResult {
  id: string;
  kpi_id: string;
  actual_value: number;
  variance_value: number;
  measured_at: string;
  status: 'Met' | 'Missed' | 'Warning';
}

export interface ErbidspReportSchedule {
  id: string;
  report_id: string;
  schedule_name: string;
  cron_expression: string;
  frequency: 'Hourly' | 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Annual' | 'Event-triggered';
  next_run_at: string;
  is_active: boolean;
}

export interface ErbidspReportRecipient {
  id: string;
  schedule_id: string;
  user_id: string;
  email: string;
  delivery_channel: 'Email' | 'In-app' | 'Secure download' | 'API' | 'Webhook';
}

export interface ErbidspReportDeliveryHistory {
  id: string;
  schedule_id: string;
  delivered_at: string;
  status: 'Success' | 'Failed';
  error_message: string | null;
}

export interface ErbidspReportParameter {
  id: string;
  report_id: string;
  name: string;
  data_type: string;
  default_value: string;
}

export interface ErbidspParameterTemplate {
  id: string;
  name: string;
  config_json: string;
}

export interface ErbidspSavedFilter {
  id: string;
  user_id: string;
  report_id: string;
  filter_name: string;
  filter_values: string;
}

export interface ErbidspReportRun {
  id: string;
  report_id: string;
  requested_by: string;
  status: 'Pending' | 'Running' | 'Success' | 'Failed';
  started_at: string;
  completed_at: string | null;
  duration_ms: number | null;
}

export interface ErbidspReportExecutionLog {
  id: string;
  run_id: string;
  log_level: 'Info' | 'Warning' | 'Error';
  message: string;
  created_at: string;
}

export interface ErbidspReportResult {
  id: string;
  run_id: string;
  row_count: number;
  data_json: string;
  created_at: string;
}

export interface ErbidspBiModel {
  id: string;
  name: string;
  model_type: string;
  description: string;
}

export interface ErbidspAnalyticalView {
  id: string;
  view_name: string;
  sql_definition: string;
}

export interface ErbidspTrendAnalysis {
  id: string;
  metric_name: string;
  trend_direction: 'Up' | 'Down' | 'Stable';
  measured_over: string;
}

export interface ErbidspForecastingResult {
  id: string;
  metric_name: string;
  forecast_value: number;
  confidence_lower: number;
  confidence_upper: number;
  target_date: string;
}

export interface ErbidspAiReportSummary {
  id: string;
  report_id: string;
  summary_text: string;
  confidence_level: number;
  supporting_metrics: string;
  created_at: string;
}

export interface ErbidspAiRecommendation {
  id: string;
  report_id: string;
  recommendation_text: string;
  priority: 'Low' | 'Medium' | 'High';
}

export interface ErbidspAiAlert {
  id: string;
  alert_title: string;
  alert_description: string;
  anomaly_score: number;
  triggered_at: string;
}

export interface ErbidspRegulatoryReport {
  id: string;
  name: string;
  authority: string;
  frequency: string;
}

export interface ErbidspRegulatorySubmission {
  id: string;
  report_id: string;
  submission_date: string;
  status: 'Draft' | 'Submitted' | 'Accepted' | 'Rejected';
  evidence_url: string;
}

export interface ErbidspSubmissionHistory {
  id: string;
  submission_id: string;
  status_changed_to: string;
  notes: string;
  changed_at: string;
}

export interface ErbidspReportExport {
  id: string;
  report_id: string;
  export_format_id: string;
  file_size_bytes: number;
  download_url: string;
  created_at: string;
}

export interface ErbidspExportFormat {
  id: string;
  format_name: 'PDF' | 'Excel' | 'CSV' | 'JSON' | 'XML';
  mime_type: string;
}

export interface ErbidspExportHistory {
  id: string;
  export_id: string;
  downloaded_by: string;
  downloaded_at: string;
}

export interface ErbidspReportSubscription {
  id: string;
  user_id: string;
  report_id: string;
  subscription_type: 'Personal' | 'Department' | 'Executive' | 'Alert-triggered';
  is_active: boolean;
}

export interface ErbidspSubscriptionPreference {
  id: string;
  subscription_id: string;
  receive_time: string;
  notification_channel: string;
}

export interface ErbidspReportUsage {
  id: string;
  report_id: string;
  user_id: string;
  view_count: number;
  last_accessed_at: string;
}

export interface ErbidspDashboardUsage {
  id: string;
  dashboard_id: string;
  user_id: string;
  view_count: number;
  last_accessed_at: string;
}

export interface ErbidspReportFeedback {
  id: string;
  report_id: string;
  user_id: string;
  rating: number;
  comments: string;
  created_at: string;
}

// Module 24: Executive Intelligence & Command Center (EICC) Types

export interface EiccExecutiveDashboard {
  id: string;
  dashboard_code: string;
  dashboard_name: string;
  description: string;
  department: string;
  audience: string;
  refresh_interval_secs: number;
  status: 'Draft' | 'Active' | 'Deprecated';
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface EiccDashboardLayout {
  id: string;
  dashboard_id: string;
  columns_count: number;
  density_level: 'Compact' | 'Spacious' | 'Standard';
  created_at: string;
}

export interface EiccDashboardSection {
  id: string;
  dashboard_id: string;
  section_name: string;
  display_order: number;
  is_collapsible: boolean;
  created_at: string;
}

export interface EiccDashboardWidget {
  id: string;
  section_id: string;
  widget_code: string;
  title: string;
  widget_type: 'KPI_Metric' | 'Trend_Chart' | 'Heat_Map' | 'Approval_List' | 'Alert_Log';
  size_span: string;
  created_at: string;
}

export interface EiccWidgetDataSource {
  id: string;
  widget_id: string;
  query_type: string;
  sql_query: string;
  refresh_strategy: string;
  created_at: string;
}

export interface EiccDashboardTemplate {
  id: string;
  template_name: string;
  category: string;
  layout_blueprint: string; // JSON stringified
  created_at: string;
}

export interface EiccDashboardTheme {
  id: string;
  theme_name: string;
  primary_color: string;
  background_color: string;
  accent_color: string;
  is_dark_mode: boolean;
  created_at: string;
}

export interface EiccAlertPriority {
  id: string;
  level_name: 'Low' | 'Medium' | 'High' | 'Critical';
  color_hex: string;
  escalation_timeout_mins: number;
}

export interface EiccExecutiveAlert {
  id: string;
  alert_title: string;
  description: string;
  priority_level: 'Low' | 'Medium' | 'High' | 'Critical';
  source_module: string;
  is_acknowledged: boolean;
  assigned_to: string | null;
  triggered_at: string;
}

export interface EiccAlertSubscription {
  id: string;
  user_id: string;
  alert_channel: 'In_App_Banner' | 'SMS_Critical' | 'Secure_Email' | 'PagerDuty_API';
  minimum_priority: 'Low' | 'Medium' | 'High' | 'Critical';
  is_active: boolean;
  created_at: string;
}

export interface EiccAlertAcknowledgement {
  id: string;
  alert_id: string;
  acknowledged_by: string;
  notes: string;
  acknowledged_at: string;
}

export interface EiccAiExecutiveBriefing {
  id: string;
  briefing_title: string;
  briefing_type: 'Morning_Briefing' | 'Daily_Summary' | 'Weekly_Review' | 'Monthly_Board_Report';
  narrative_summary: string;
  achievements: string; // JSON stringified
  risks_identified: string; // JSON stringified
  confidence_score: number;
  created_at: string;
}

export interface EiccAiDailyReport {
  id: string;
  briefing_id: string;
  generated_date: string;
  kpi_deltas: string; // JSON stringified
  created_at: string;
}

export interface EiccAiWeeklyReport {
  id: string;
  briefing_id: string;
  start_date: string;
  end_date: string;
  strategic_opportunities: string; // JSON stringified
  created_at: string;
}

export interface EiccAiMonthlyReport {
  id: string;
  briefing_id: string;
  reported_month: string;
  governance_audit_summary: string;
  created_at: string;
}






