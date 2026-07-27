import { DbState } from '../types';
import { generateId } from './seedData';

export function enrichDbStateWithRpfme(state: DbState): DbState {
  // 1. Fee Categories
  const categories = [
    { id: 'cat-escrow', code: 'ESCROW_TRUST', name: 'Escrow & Trust Fees', description: 'Covers protective secure deposit holding overheads.', created_at: '2026-07-01T00:00:00Z' },
    { id: 'cat-platform', code: 'PLATFORM_SVC', name: 'Platform Services', description: 'Standard service platform commission cuts.', created_at: '2026-07-01T00:00:00Z' },
    { id: 'cat-fulfillment', code: 'FULFILLMENT', name: 'Courier & Fulfilment Commissions', description: 'Logistics delivery commissions and picker fees.', created_at: '2026-07-01T00:00:00Z' },
    { id: 'cat-third-party', code: 'THIRD_PARTY_PROVIDER', name: 'Third-Party Agreements', description: 'Insurance premiums, PSP bank fees, and referral payouts.', created_at: '2026-07-01T00:00:00Z' },
    { id: 'cat-exceptions', code: 'EXCEPTIONS_CHARGE', name: 'Overhead & Penalty Fees', description: 'Refund processing, chargeback penalties, and late charges.', created_at: '2026-07-01T00:00:00Z' }
  ];

  // 2. Fee Types
  const feeTypes = [
    { id: 'ft-escrow', code: 'ESCROW_TRUST_FEE', name: 'Escrow Trust Fee', description: 'Fee for safeguarding checkout deposits in trust.', category_id: 'cat-escrow', payer: 'Buyer', payee: 'Platform', status: 'Active', created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' },
    { id: 'ft-platform', code: 'PLATFORM_SVC_FEE', name: 'Platform Service Fee', description: 'General platform infrastructure fee.', category_id: 'cat-platform', payer: 'Merchant', payee: 'Platform', status: 'Active', created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' },
    { id: 'ft-merchant', code: 'MERCHANT_SUCCESS_FEE', name: 'Merchant Success Fee', description: 'Commission debited on successful transactions.', category_id: 'cat-platform', payer: 'Merchant', payee: 'Platform', status: 'Active', created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' },
    { id: 'ft-courier', code: 'COURIER_COMMISSION', name: 'Courier Commission Fee', description: 'Cut collected from delivery rider earnings.', category_id: 'cat-fulfillment', payer: 'Courier', payee: 'Platform', status: 'Active', created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' },
    { id: 'ft-picker', code: 'PICKER_INSPECTION_FEE', name: 'Picker Inspection Fee', description: 'Flat payout dispatched to verified pickers.', category_id: 'cat-fulfillment', payer: 'Buyer', payee: 'Picker', status: 'Active', created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' },
    { id: 'ft-insurance', code: 'INSURANCE_PREMIUM', name: 'Cargo Insurance Premium', description: 'Dispute protection and damage premium cover.', category_id: 'cat-third-party', payer: 'Buyer', payee: 'Insurance_Provider', status: 'Active', created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' },
    { id: 'ft-referral', code: 'REFERRAL_COMMISSION', name: 'Referral Partner Commission', description: 'Payout dispatched to promotional affiliates.', category_id: 'cat-third-party', payer: 'Platform', payee: 'Referral_Partner', status: 'Active', created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' },
    { id: 'ft-psp', code: 'PSP_TRANS_FEE', name: 'PSP Gateway processing Fee', description: 'Inbound checkout processing costs.', category_id: 'cat-third-party', payer: 'Platform', payee: 'PSP_Bank', status: 'Active', created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' },
    { id: 'ft-chargeback', code: 'CHARGEBACK_PENALTY', name: 'Chargeback Overhead Penalty', description: 'Overhead levied due to contested payment failures.', category_id: 'cat-exceptions', payer: 'Merchant', payee: 'Platform', status: 'Active', created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' }
  ] as any[];

  // 3. Fee Rules
  const feeRules = [
    { id: 'rule-escrow-std', fee_type_id: 'ft-escrow', name: 'Standard Escrow Protective Rule', description: 'Levies 1.5% with a minimum 50 KES cap for standard buyers.', precedence: 10, status: 'Active', effective_from: '2026-07-01T00:00:00Z', effective_to: null, created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' },
    { id: 'rule-platform-std', fee_type_id: 'ft-platform', name: 'Standard General Infrastructure cut', description: 'Flat 100 KES transaction infrastructure overhead.', precedence: 20, status: 'Active', effective_from: '2026-07-01T00:00:00Z', effective_to: null, created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' },
    { id: 'rule-merchant-std', fee_type_id: 'ft-merchant', name: 'Standard Merchant Success Fee', description: 'Levies flat 2.5% on retail checkouts.', precedence: 15, status: 'Active', effective_from: '2026-07-01T00:00:00Z', effective_to: null, created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' },
    { id: 'rule-courier-std', fee_type_id: 'ft-courier', name: 'Courier Commission Cut Rule', description: 'Collects 5% on logistics delivery rider payments.', precedence: 30, status: 'Active', effective_from: '2026-07-01T00:00:00Z', effective_to: null, created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' },
    { id: 'rule-picker-std', fee_type_id: 'ft-picker', name: 'Standard Picker inspection fee', description: 'Flat 300 KES fee paid to picker inspections.', precedence: 25, status: 'Active', effective_from: '2026-07-01T00:00:00Z', effective_to: null, created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' },
    { id: 'rule-insurance-std', fee_type_id: 'ft-insurance', name: 'Standard Cargo Premium Rule', description: 'Levies 0.5% protective insurance premium.', precedence: 40, status: 'Active', effective_from: '2026-07-01T00:00:00Z', effective_to: null, created_at: '2026-07-01T00:00:00Z', updated_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin', updated_by: 'finance_admin' }
  ] as any[];

  // 4. Calculation Rules
  const calculationRules = [
    { id: 'cr-escrow', fee_rule_id: 'rule-escrow-std', calculation_method: 'Min_Max_Cap', fixed_amount: null, percentage_rate: 1.5, min_fee_applied: 50, max_fee_applied: 1500, currency: 'KES', created_at: '2026-07-01T00:00:00Z' },
    { id: 'cr-platform', fee_rule_id: 'rule-platform-std', calculation_method: 'Fixed', fixed_amount: 100, percentage_rate: null, min_fee_applied: null, max_fee_applied: null, currency: 'KES', created_at: '2026-07-01T00:00:00Z' },
    { id: 'cr-merchant', fee_rule_id: 'rule-merchant-std', calculation_method: 'Percentage', fixed_amount: null, percentage_rate: 2.5, min_fee_applied: 10, max_fee_applied: 5000, currency: 'KES', created_at: '2026-07-01T00:00:00Z' },
    { id: 'cr-courier', fee_rule_id: 'rule-courier-std', calculation_method: 'Percentage', fixed_amount: null, percentage_rate: 5.0, min_fee_applied: 5, max_fee_applied: 200, currency: 'KES', created_at: '2026-07-01T00:00:00Z' },
    { id: 'cr-picker', fee_rule_id: 'rule-picker-std', calculation_method: 'Fixed', fixed_amount: 300, percentage_rate: null, min_fee_applied: null, max_fee_applied: null, currency: 'KES', created_at: '2026-07-01T00:00:00Z' },
    { id: 'cr-insurance', fee_rule_id: 'rule-insurance-std', calculation_method: 'Percentage', fixed_amount: null, percentage_rate: 0.5, min_fee_applied: 10, max_fee_applied: 1000, currency: 'KES', created_at: '2026-07-01T00:00:00Z' }
  ] as any[];

  // 5. Merchant Fee Agreements
  const merchantAgreements = [
    { id: 'mag-1', merchant_id: 'merchant-juma', agreement_number: 'SB-AGR-JUMA-0092', negotiated_escrow_fee_rate: 1.0, negotiated_merchant_success_rate: 2.0, negotiated_fixed_payout_fee: 50, effective_from: '2026-07-01T00:00:00Z', effective_to: '2027-07-01T00:00:00Z', status: 'Approved', version: 1, approved_by: 'finance_admin', created_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin' },
    { id: 'mag-2', merchant_id: 'merchant-wanjiku', agreement_number: 'SB-AGR-WANJ-0812', negotiated_escrow_fee_rate: 1.2, negotiated_merchant_success_rate: 1.8, negotiated_fixed_payout_fee: 45, effective_from: '2026-07-01T00:00:00Z', effective_to: '2027-07-01T00:00:00Z', status: 'Approved', version: 1, approved_by: 'finance_admin', created_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin' }
  ] as any[];

  // 6. PSP Fee Agreements
  const pspAgreements = [
    { id: 'pag-1', psp_provider_name: 'M-Pesa Safaricom', agreement_number: 'SB-PSP-MPESA-2026', flat_fee: 15.00, percentage_fee: 0.8, effective_from: '2026-07-01T00:00:00Z', effective_to: '2028-07-01T00:00:00Z', status: 'Approved', created_at: '2026-07-01T00:00:00Z' },
    { id: 'pag-2', psp_provider_name: 'Equity Bank PLC', agreement_number: 'SB-PSP-EQUITY-2026', flat_fee: 50.00, percentage_fee: 0.0, effective_from: '2026-07-01T00:00:00Z', effective_to: '2028-07-01T00:00:00Z', status: 'Approved', created_at: '2026-07-01T00:00:00Z' }
  ] as any[];

  // 7. Discount Rules
  const discountRules = [
    { id: 'disc-first', code: 'WELCOME100', name: 'First Time Buyer Payout Bonus', discount_type: 'Fixed', discount_value: 100.0, max_discount_limit: 100.0, min_order_value: 1000.0, campaign_id: null, effective_from: '2026-07-01T00:00:00Z', effective_to: '2026-12-31T23:59:59Z', status: 'Active', created_at: '2026-07-01T00:00:00Z' },
    { id: 'disc-flash', code: 'MIDMONTH5', name: 'Mid-Month Platform Commission Discount', discount_type: 'Percentage', discount_value: 50.0, max_discount_limit: 500.0, min_order_value: 500.0, campaign_id: null, effective_from: '2026-07-10T00:00:00Z', effective_to: '2026-07-20T23:59:59Z', status: 'Active', created_at: '2026-07-01T00:00:00Z' }
  ] as any[];

  // 8. Rule Versions
  const ruleVersions = [
    { id: 'ver-1', fee_rule_id: 'rule-escrow-std', version_number: 1, changes_summary: 'Initial deployment of standard protective buyer escrow rules.', rule_definition_json: '{"rate": 1.5, "min": 50, "max": 1500}', status: 'Active', approved_by: 'finance_admin', approved_at: '2026-07-01T10:00:00Z', created_at: '2026-07-01T00:00:00Z', created_by: 'finance_admin' }
  ] as any[];

  // 9. Fee Rounding Rules
  const roundingRules = [
    { id: 'rr-kes', currency: 'KES', rounding_method: 'Half_Up', decimal_places: 2, created_at: '2026-07-01T00:00:00Z' },
    { id: 'rr-usd', currency: 'USD', rounding_method: 'Half_Up', decimal_places: 2, created_at: '2026-07-01T00:00:00Z' }
  ] as any[];

  // 10. Fee Status History
  const statusHistory = [
    { id: 'fsh-1', fee_rule_id: 'rule-escrow-std', previous_status: 'Draft', new_status: 'Active', changed_by: 'finance_admin', reason: 'Initial release validation of standard protective escrow rules.', created_at: '2026-07-01T10:00:00Z' }
  ] as any[];

  // 11. Initial calculations
  const feeCalculations = [
    { id: 'calc-1', transaction_id: 'tx-001', source_module: 'ETOE', total_base_amount: 15000.00, total_fees_calculated: 575.00, currency: 'KES', calculated_at: '2026-07-13T10:30:00Z', calculated_by: 'Fee_Engine_Daemon' },
    { id: 'calc-2', transaction_id: 'tx-002', source_module: 'OMS', total_base_amount: 5000.00, total_fees_calculated: 225.00, currency: 'KES', calculated_at: '2026-07-13T14:15:00Z', calculated_by: 'Fee_Engine_Daemon' }
  ] as any[];

  const feeCalculationItems = [
    // calc-1 breakdown items (total 575)
    { id: 'fci-1', fee_calculation_id: 'calc-1', fee_type_id: 'ft-escrow', fee_rule_id: 'rule-escrow-std', base_amount: 15000.00, applied_rate: 1.5, min_applied: false, max_applied: false, final_fee: 225.00, currency: 'KES', created_at: '2026-07-13T10:30:00Z' },
    { id: 'fci-2', fee_calculation_id: 'calc-1', fee_type_id: 'ft-merchant', fee_rule_id: 'rule-merchant-std', base_amount: 15000.00, applied_rate: 2.5, min_applied: false, max_applied: false, final_fee: 350.00, currency: 'KES', created_at: '2026-07-13T10:30:00Z' },
    // calc-2 breakdown items (total 225)
    { id: 'fci-3', fee_calculation_id: 'calc-2', fee_type_id: 'ft-escrow', fee_rule_id: 'rule-escrow-std', base_amount: 5000.00, applied_rate: 1.5, min_applied: false, max_applied: false, final_fee: 75.00, currency: 'KES', created_at: '2026-07-13T14:15:00Z' },
    { id: 'fci-4', fee_calculation_id: 'calc-2', fee_type_id: 'ft-merchant', fee_rule_id: 'rule-merchant-std', base_amount: 5000.00, applied_rate: 2.5, min_applied: false, max_applied: false, final_fee: 150.00, currency: 'KES', created_at: '2026-07-13T14:15:00Z' }
  ] as any[];

  const revenueAllocations = [
    { id: 'ra-1', fee_calculation_item_id: 'fci-1', allocation_target: 'Platform', target_id: 'platform-operating-wallet', amount_allocated: 225.00, currency: 'KES', status: 'Distributed', allocated_at: '2026-07-13T10:31:00Z' },
    { id: 'ra-2', fee_calculation_item_id: 'fci-2', allocation_target: 'Platform', target_id: 'platform-operating-wallet', amount_allocated: 350.00, currency: 'KES', status: 'Distributed', allocated_at: '2026-07-13T10:31:00Z' },
    { id: 'ra-3', fee_calculation_item_id: 'fci-3', allocation_target: 'Platform', target_id: 'platform-operating-wallet', amount_allocated: 75.00, currency: 'KES', status: 'Distributed', allocated_at: '2026-07-13T14:16:00Z' },
    { id: 'ra-4', fee_calculation_item_id: 'fci-4', allocation_target: 'Platform', target_id: 'platform-operating-wallet', amount_allocated: 150.00, currency: 'KES', status: 'Distributed', allocated_at: '2026-07-13T14:16:00Z' }
  ] as any[];

  const feeEngineSettings = [
    { id: 'set-1', setting_key: 'FEE_ENGINE_ACTIVE', setting_value: 'TRUE', description: 'Global master kill switch governing automatic fee execution.', updated_at: '2026-07-01T00:00:00Z', updated_by: 'finance_admin' },
    { id: 'set-2', setting_key: 'DEFAULT_ROUNDING_METHOD', setting_value: 'Half_Up', description: 'Rounding mode parameter default fallbacks.', updated_at: '2026-07-01T00:00:00Z', updated_by: 'finance_admin' },
    { id: 'set-3', setting_key: 'PLATFORM_BASE_CURRENCY', setting_value: 'KES', description: 'Base clearing currency of the platform.', updated_at: '2026-07-01T00:00:00Z', updated_by: 'finance_admin' }
  ] as any[];

  const calculationPriorities = [
    { id: 'cp-1', fee_type_id: 'ft-escrow', execution_order: 1, is_active: true },
    { id: 'cp-2', fee_type_id: 'ft-platform', execution_order: 2, is_active: true },
    { id: 'cp-3', fee_type_id: 'ft-merchant', execution_order: 3, is_active: true }
  ] as any[];

  const feeRuleAudit = [
    { id: 'aud-1', fee_rule_id: 'rule-escrow-std', action_type: 'Create', changed_by: 'finance_admin', changed_at: '2026-07-01T09:00:00Z', change_detail: 'Rule deployed containing base 1.5% with minimum 50 cap.' }
  ] as any[];

  const calculationAuditLogs = [
    { id: 'cal-aud-1', fee_calculation_id: 'calc-1', execution_time_ms: 12, is_success: true, error_message: null, created_at: '2026-07-13T10:30:00Z' },
    { id: 'cal-aud-2', fee_calculation_id: 'calc-2', execution_time_ms: 8, is_success: true, error_message: null, created_at: '2026-07-13T14:15:00Z' }
  ] as any[];

  const feeStatistics = [
    { id: 'fstat-1', fee_type_id: 'ft-escrow', total_collected: 300.00, total_waived: 0.00, transaction_count: 2, recorded_at: '2026-07-14T00:00:00Z' },
    { id: 'fstat-2', fee_type_id: 'ft-merchant', total_collected: 500.00, total_waived: 50.00, transaction_count: 2, recorded_at: '2026-07-14T00:00:00Z' }
  ] as any[];

  const revenueStatistics = [
    { id: 'rstat-1', allocation_target: 'Platform', gross_revenue: 800.00, net_revenue: 735.00, recorded_at: '2026-07-14T00:00:00Z' }
  ] as any[];

  const feeUsageMetrics = [
    { id: 'fum-1', fee_type_id: 'ft-escrow', average_calculation_time_ms: 10.5, total_invocations: 42, last_used_at: '2026-07-14T06:12:00Z' }
  ] as any[];

  const agreementPerformance = [
    { id: 'ap-1', agreement_id: 'mag-1', agreement_type: 'Merchant', total_transactions_processed: 15, total_fees_generated: 4500.00, last_analyzed_at: '2026-07-14T05:00:00Z' }
  ] as any[];

  return {
    ...state,
    rpfme_fee_categories: categories,
    rpfme_fee_types: feeTypes,
    rpfme_fee_rules: feeRules,
    rpfme_fee_rule_versions: ruleVersions,
    rpfme_fee_status_history: statusHistory,
    rpfme_fee_calculation_rules: calculationRules,
    rpfme_fee_conditions: [],
    rpfme_fee_thresholds: [],
    rpfme_fee_tiers: [],
    rpfme_fee_overrides: [],
    rpfme_merchant_fee_agreements: merchantAgreements,
    rpfme_psp_fee_agreements: pspAgreements,
    rpfme_courier_fee_agreements: [],
    rpfme_insurance_fee_agreements: [],
    rpfme_referral_fee_agreements: [],
    rpfme_fee_calculations: feeCalculations,
    rpfme_fee_calculation_items: feeCalculationItems,
    rpfme_fee_breakdowns: [],
    rpfme_revenue_allocations: revenueAllocations,
    rpfme_revenue_distribution_rules: [],
    rpfme_revenue_distribution_history: [],
    rpfme_discount_rules: discountRules,
    rpfme_promotional_waivers: [],
    rpfme_fee_exemptions: [],
    rpfme_campaign_discounts: [],
    rpfme_fee_engine_settings: feeEngineSettings,
    rpfme_calculation_priorities: calculationPriorities,
    rpfme_fee_rounding_rules: roundingRules,
    rpfme_currency_conversion_rules: [],
    rpfme_fee_rule_audit: feeRuleAudit,
    rpfme_calculation_audit_logs: calculationAuditLogs,
    rpfme_fee_statistics: feeStatistics,
    rpfme_revenue_statistics: revenueStatistics,
    rpfme_fee_usage_metrics: feeUsageMetrics,
    rpfme_agreement_performance: agreementPerformance
  };
}
