import {
  DbState,
  EdcsfmpSystemSetting,
  EdcsfmpSettingCategory,
  EdcsfmpSettingGroup,
  EdcsfmpSettingType,
  EdcsfmpSettingVersion,
  EdcsfmpSettingChangeHistory,
  EdcsfmpSettingRollback,
  EdcsfmpFeatureFlag,
  EdcsfmpFeatureFlagRule,
  EdcsfmpFeatureFlagRollout,
  EdcsfmpFeeSetting,
  EdcsfmpFeeTier,
  EdcsfmpFeeOverride,
  EdcsfmpBusinessRule,
  EdcsfmpRuleCondition,
  EdcsfmpRuleAction,
  EdcsfmpAiConfiguration,
  EdcsfmpFraudThreshold,
  EdcsfmpAmlThreshold,
  EdcsfmpRiskParameter,
  EdcsfmpNotificationSetting,
  EdcsfmpCommunicationPreference,
  EdcsfmpMessageTemplate,
  EdcsfmpLogisticsSetting,
  EdcsfmpCourierConfiguration,
  EdcsfmpPickerConfiguration,
  EdcsfmpSecuritySetting,
  EdcsfmpAuthenticationSetting,
  EdcsfmpPasswordPolicy,
  EdcsfmpUiSetting,
  EdcsfmpThemeConfiguration,
  EdcsfmpLocalisationSetting,
  EdcsfmpConfigurationRequest,
  EdcsfmpConfigurationApproval,
  EdcsfmpConfigurationReview,
  EdcsfmpConfigurationUsage,
  EdcsfmpConfigurationEffectiveness,
  EdcsfmpFeatureAdoptionMetric
} from '../types';
import { generateId } from './seedData';

export const enrichDbStateWithEdcsfmp = (dbState: DbState): DbState => {
  // 1. Categories
  const categories: EdcsfmpSettingCategory[] = [
    { id: generateId(), category_code: 'FIN', category_name: 'Financial & Fees', description: 'Escrow rates, service commissions and tier definitions.', created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), category_code: 'SEC', category_name: 'Platform Security', description: 'MFA thresholds, session timeouts, and lockout controls.', created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), category_code: 'AI_RISK', category_name: 'AI Models & Fraud', description: 'Confidence scales, AML check levels, and risk parameters.', created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), category_code: 'LOG', category_name: 'Logistics Orchestration', description: 'Courier radiuses, assign patterns, and picker SLAs.', created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), category_code: 'NOTIF', category_name: 'System Notifications', description: 'SMS retries, template identifiers, and alert preferences.', created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), category_code: 'UX', category_name: 'User Experience & Branding', description: 'Active templates, localization preferences, and UI colors.', created_at: '2026-07-01T00:00:00Z' }
  ];

  // 2. Groups
  const groups: EdcsfmpSettingGroup[] = [
    { id: generateId(), category_id: categories[0].id, group_code: 'COMM', group_name: 'Ecosystem Commissions', description: 'Platform fee distributions and tier boundaries.', created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), category_id: categories[1].id, group_code: 'MFA', group_name: 'Authentication Requirements', description: 'MFA variables and OTP security controls.', created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), category_id: categories[2].id, group_code: 'COGNITIVE', group_name: 'AI Assist Variables', description: 'In-context thresholds and review bypass limits.', created_at: '2026-07-01T00:00:00Z' }
  ];

  // 3. Types
  const types: EdcsfmpSettingType[] = [
    { id: generateId(), type_code: 'STR', type_name: 'String Setting', description: 'Simple text parameter settings.', created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), type_code: 'NUM', type_name: 'Numeric Value', description: 'Integer or float settings.', created_at: '2026-07-01T00:00:00Z' },
    { id: generateId(), type_code: 'JSON_STRUCT', type_name: 'Structured JSON', description: 'Nested complex configurations.', created_at: '2026-07-01T00:00:00Z' }
  ];

  // 4. System Settings
  const settings: EdcsfmpSystemSetting[] = [
    {
      id: generateId(),
      setting_code: 'escrow.trust_rate',
      setting_name: 'Ecosystem Escrow Service Rate',
      description: 'Platform percentage cut of completed escrow operations.',
      category_id: categories[0].id,
      group_id: groups[0].id,
      data_type: 'Decimal',
      default_value: '0.0150',
      current_value: '0.0150',
      validation_rules: '{"min": 0, "max": 0.05}',
      environment: 'Production',
      effective_date: '2026-07-15T00:00:00Z',
      expiry_date: null,
      status: 'Active',
      created_at: '2026-07-15T00:00:00Z',
      updated_at: '2026-07-15T00:00:00Z'
    },
    {
      id: generateId(),
      setting_code: 'auth.mfa_forced',
      setting_name: 'Enforce MFA Globally',
      description: 'Require MFA validation step during login events.',
      category_id: categories[1].id,
      group_id: groups[1].id,
      data_type: 'Boolean',
      default_value: 'true',
      current_value: 'true',
      validation_rules: 'None',
      environment: 'Production',
      effective_date: '2026-07-15T00:00:00Z',
      expiry_date: null,
      status: 'Active',
      created_at: '2026-07-15T00:00:00Z',
      updated_at: '2026-07-15T00:00:00Z'
    },
    {
      id: generateId(),
      setting_code: 'ai.review_confidence_floor',
      setting_name: 'AI Confidence Score Bottom Floor',
      description: 'Lowest confidence margin allowed before escalation is triggered.',
      category_id: categories[2].id,
      group_id: groups[2].id,
      data_type: 'Decimal',
      default_value: '0.8500',
      current_value: '0.8500',
      validation_rules: '{"min": 0.5, "max": 1.0}',
      environment: 'Production',
      effective_date: '2026-07-15T00:00:00Z',
      expiry_date: null,
      status: 'Active',
      created_at: '2026-07-15T00:00:00Z',
      updated_at: '2026-07-15T00:00:00Z'
    }
  ];

  // 5. Feature Flags
  const featureFlags: EdcsfmpFeatureFlag[] = [
    { id: generateId(), flag_code: 'FEAT_FLASH_SALE', flag_name: 'Flash Sale Campaign Engine', description: 'Supports triggering automatic inventory allocations for timed discounts.', is_globally_enabled: true, status: 'Active', created_at: '2026-07-10T00:00:00Z', updated_at: '2026-07-15T00:00:00Z' },
    { id: generateId(), flag_code: 'FEAT_ESCROW_NEW_WF', flag_name: 'Multi-signature Dual Escrow Release', description: 'Dual approval requirement before payout release on high-value items.', is_globally_enabled: false, status: 'Development', created_at: '2026-07-12T00:00:00Z', updated_at: '2026-07-12T00:00:00Z' },
    { id: generateId(), flag_code: 'FEAT_AI_CHECKOUT', flag_name: 'AI Checkout Personal Assistant', description: 'Conversational help assist during checkout sequences.', is_globally_enabled: false, status: 'Active', created_at: '2026-07-14T00:00:00Z', updated_at: '2026-07-15T00:00:00Z' }
  ];

  // 6. Feature Flag Rules & Rollouts
  const featureFlagRules: EdcsfmpFeatureFlagRule[] = [
    { id: generateId(), flag_id: featureFlags[2].id, rule_name: 'Beta Group Priority', rule_type: 'Percentage', target_value: '20', effect: 'Allow', created_at: '2026-07-15T00:00:00Z' },
    { id: generateId(), flag_id: featureFlags[1].id, rule_name: 'Merchant Whitelist', rule_type: 'Merchant', target_value: 'allow_only_certified', effect: 'Allow', created_at: '2026-07-15T00:00:00Z' }
  ];

  const featureFlagRollouts: EdcsfmpFeatureFlagRollout[] = [
    { id: generateId(), flag_id: featureFlags[0].id, target_type: 'Percentage', target_id: null, percentage: 100, is_enabled: true, start_at: '2026-07-15T00:00:00Z', end_at: null, created_at: '2026-07-15T00:00:00Z' },
    { id: generateId(), flag_id: featureFlags[2].id, target_type: 'Percentage', target_id: null, percentage: 20, is_enabled: true, start_at: '2026-07-15T00:00:00Z', end_at: null, created_at: '2026-07-15T00:00:00Z' }
  ];

  // 7. Fee Settings & Tiers
  const feeSettings: EdcsfmpFeeSetting[] = [
    { id: generateId(), fee_code: 'ESCROW_FEE', fee_name: 'Base Escrow Trust Fee', description: 'Percentage cut processed per standard client order transaction.', fee_type: 'Percentage', default_value: 0.015, status: 'Active', created_at: '2026-07-10T00:00:00Z', updated_at: '2026-07-15T00:00:00Z' },
    { id: generateId(), fee_code: 'INS_PREMIUM', fee_name: 'Logistics Safety Insurance', description: 'Fixed price added when courier insurance is verified.', fee_type: 'Fixed', default_value: 5.0, status: 'Active', created_at: '2026-07-10T00:00:00Z', updated_at: '2026-07-15T00:00:00Z' }
  ];

  const feeTiers: EdcsfmpFeeTier[] = [
    { id: generateId(), fee_setting_id: feeSettings[0].id, min_amount: 0, max_amount: 1000, tier_value: 0.02, created_at: '2026-07-10T00:00:00Z' },
    { id: generateId(), fee_setting_id: feeSettings[0].id, min_amount: 1000, max_amount: 100000, tier_value: 0.015, created_at: '2026-07-10T00:00:00Z' }
  ];

  const feeOverrides: EdcsfmpFeeOverride[] = [
    { id: generateId(), fee_setting_id: feeSettings[0].id, merchant_id: null, campaign_id: null, override_value: 0.01, effective_date: '2026-07-15T00:00:00Z', expiry_date: '2026-08-15T00:00:00Z', justification: 'Global Summer Promotion Discount', created_at: '2026-07-15T00:00:00Z' }
  ];

  // 8. Business Rules
  const businessRules: EdcsfmpBusinessRule[] = [
    { id: generateId(), rule_code: 'RULE_ESCROW_VAL', rule_name: 'Escrow High Value Review Limit', description: 'Force review verification if order total surpasses specific budget threshold.', is_active: true, created_at: '2026-07-15T00:00:00Z', updated_at: '2026-07-15T00:00:00Z' }
  ];

  const ruleConditions: EdcsfmpRuleCondition[] = [
    { id: generateId(), rule_id: businessRules[0].id, parameter_name: 'order_total', operator: 'GreaterThan', value: '5000', created_at: '2026-07-15T00:00:00Z' }
  ];

  const ruleActions: EdcsfmpRuleAction[] = [
    { id: generateId(), rule_id: businessRules[0].id, action_type: 'RequireApproval', action_value: 'FINANCE_GOVERNANCE', created_at: '2026-07-15T00:00:00Z' }
  ];

  // 9. Operational Settings (AI, Notifications, Logistics, Security, UI)
  const aiConfigurations: EdcsfmpAiConfiguration[] = [
    { id: generateId(), model_name: 'gemini-2.5-flash', setting_code: 'temp', value: '0.4', description: 'Temperature controls for creative responses.', created_at: '2026-07-15T00:00:00Z', updated_at: '2026-07-15T00:00:00Z' }
  ];

  const fraudThresholds: EdcsfmpFraudThreshold[] = [
    { id: generateId(), score_type: 'device_reputation', critical_value: 75.0, escalation_action: 'LockSessionAndMFA', created_at: '2026-07-15T00:00:00Z' }
  ];

  const amlThresholds: EdcsfmpAmlThreshold[] = [
    { id: generateId(), transaction_limit: 10000.0, timeframe_seconds: 86400, risk_level: 'Critical', created_at: '2026-07-15T00:00:00Z' }
  ];

  const riskParameters: EdcsfmpRiskParameter[] = [
    { id: generateId(), parameter_name: 'velocity_risk_score', weight: 0.45, description: 'Weight ratio of geolocations travel intervals.', created_at: '2026-07-15T00:00:00Z' }
  ];

  const notificationSettings: EdcsfmpNotificationSetting[] = [
    { id: generateId(), channel: 'SMS', is_globally_enabled: true, retry_limit: 3, created_at: '2026-07-15T00:00:00Z', updated_at: '2026-07-15T00:00:00Z' },
    { id: generateId(), channel: 'Email', is_globally_enabled: true, retry_limit: 5, created_at: '2026-07-15T00:00:00Z', updated_at: '2026-07-15T00:00:00Z' }
  ];

  const communicationPreferences: EdcsfmpCommunicationPreference[] = [];

  const messageTemplates: EdcsfmpMessageTemplate[] = [
    { id: generateId(), template_code: 'ALERT_MFA_CODE', channel: 'SMS', subject: null, body_template: 'Safe Buy Security Code: {{code}}. Valid for 5 minutes. Do not share.', created_at: '2026-07-15T00:00:00Z' }
  ];

  const logisticsSettings: EdcsfmpLogisticsSetting[] = [
    { id: generateId(), setting_code: 'dispatch.cooldown_sec', setting_name: 'Courier Dispatch Cooldown Seconds', value: '300', created_at: '2026-07-15T00:00:00Z' }
  ];

  const courierConfigurations: EdcsfmpCourierConfiguration[] = [
    { id: generateId(), assignment_logic_type: 'ShortestPathAndLoadMetric', delivery_radius_km: 15.0, max_capacity: 5, created_at: '2026-07-15T00:00:00Z' }
  ];

  const pickerConfigurations: EdcsfmpPickerConfiguration[] = [
    { id: generateId(), assignment_logic_type: 'StoreProximityPriority', sla_target_minutes: 20, created_at: '2026-07-15T00:00:00Z' }
  ];

  const securitySettings: EdcsfmpSecuritySetting[] = [
    { id: generateId(), setting_code: 'auth.lockout_attempts', setting_name: 'Failed Signin Max Attempts', value: '5', created_at: '2026-07-15T00:00:00Z' }
  ];

  const authenticationSettings: EdcsfmpAuthenticationSetting[] = [
    { id: generateId(), mfa_required: true, session_timeout_minutes: 15, otp_expiry_seconds: 300, created_at: '2026-07-15T00:00:00Z' }
  ];

  const passwordPolicies: EdcsfmpPasswordPolicy[] = [
    { id: generateId(), min_length: 12, require_special: true, require_number: true, created_at: '2026-07-15T00:00:00Z' }
  ];

  const uiSettings: EdcsfmpUiSetting[] = [
    { id: generateId(), setting_code: 'branding.logo_align', value: 'Left', created_at: '2026-07-15T00:00:00Z' }
  ];

  const themeConfigurations: EdcsfmpThemeConfiguration[] = [
    { id: generateId(), theme_name: 'SafeBuy Classic Slate', primary_color: '#0f172a', secondary_color: '#ec4899', background_color: '#f8fafc', created_at: '2026-07-15T00:00:00Z' }
  ];

  const localisationSettings: EdcsfmpLocalisationSetting[] = [
    { id: generateId(), locale: 'en-GB', currency: 'GBP', timezone: 'Europe/London', created_at: '2026-07-15T00:00:00Z' }
  ];

  // 10. Approvals workflow
  const configurationRequests: EdcsfmpConfigurationRequest[] = [
    { id: generateId(), requested_by: generateId(), request_type: 'Update', details_json: '{"escrow.trust_rate": "0.0125"}', status: 'Submitted', created_at: '2026-07-16T04:30:00Z', updated_at: '2026-07-16T04:30:00Z' }
  ];

  const configurationApprovals: EdcsfmpConfigurationApproval[] = [];
  const configurationReviews: EdcsfmpConfigurationReview[] = [];

  // 11. Analytics
  const configurationUsages: EdcsfmpConfigurationUsage[] = [
    { id: generateId(), setting_code: 'escrow.trust_rate', access_count: 34021, last_accessed_at: '2026-07-16T04:55:00Z' }
  ];

  const configurationEffectiveness: EdcsfmpConfigurationEffectiveness[] = [
    { id: generateId(), metric_name: 'A/B Escrow Rate Conversion', pre_change_value: '1.5% commission', post_change_value: '1.2% commission (+11% Checkout conversions)', measured_at: '2026-07-15T18:00:00Z' }
  ];

  const featureAdoptionMetrics: EdcsfmpFeatureAdoptionMetric[] = [
    { id: generateId(), flag_code: 'FEAT_FLASH_SALE', active_users_count: 1240, payout_volume_impact_usd: 450000.0, measured_at: '2026-07-16T04:00:00Z' }
  ];

  const settingVersions: EdcsfmpSettingVersion[] = [
    { id: generateId(), setting_id: settings[0].id, version_number: 1, value: '0.0150', changed_by: generateId(), change_reason: 'Genesis System Initializer', approval_reference: null, created_at: '2026-07-15T00:00:00Z' }
  ];

  const settingChangeHistory: EdcsfmpSettingChangeHistory[] = [
    { id: generateId(), setting_id: settings[0].id, version_id: settingVersions[0].id, previous_value: '0.0150', new_value: '0.0150', changed_by: generateId(), approval_reference: null, rollback_reference: null, deployment_status: 'Success', created_at: '2026-07-15T00:00:00Z' }
  ];

  const settingRollbacks: EdcsfmpSettingRollback[] = [];

  return {
    ...dbState,
    edcsfmp_system_settings: settings,
    edcsfmp_setting_categories: categories,
    edcsfmp_setting_groups: groups,
    edcsfmp_setting_types: types,
    edcsfmp_setting_versions: settingVersions,
    edcsfmp_setting_change_history: settingChangeHistory,
    edcsfmp_setting_rollbacks: settingRollbacks,
    edcsfmp_feature_flags: featureFlags,
    edcsfmp_feature_flag_rules: featureFlagRules,
    edcsfmp_feature_flag_rollouts: featureFlagRollouts,
    edcsfmp_fee_settings: feeSettings,
    edcsfmp_fee_tiers: feeTiers,
    edcsfmp_fee_overrides: feeOverrides,
    edcsfmp_business_rules: businessRules,
    edcsfmp_rule_conditions: ruleConditions,
    edcsfmp_rule_actions: ruleActions,
    edcsfmp_ai_configurations: aiConfigurations,
    edcsfmp_fraud_thresholds: fraudThresholds,
    edcsfmp_aml_thresholds: amlThresholds,
    edcsfmp_risk_parameters: riskParameters,
    edcsfmp_notification_settings: notificationSettings,
    edcsfmp_communication_preferences: communicationPreferences,
    edcsfmp_message_templates: messageTemplates,
    edcsfmp_logistics_settings: logisticsSettings,
    edcsfmp_courier_configurations: courierConfigurations,
    edcsfmp_picker_configurations: pickerConfigurations,
    edcsfmp_security_settings: securitySettings,
    edcsfmp_authentication_settings: authenticationSettings,
    edcsfmp_password_policies: passwordPolicies,
    edcsfmp_ui_settings: uiSettings,
    edcsfmp_theme_configurations: themeConfigurations,
    edcsfmp_localisation_settings: localisationSettings,
    edcsfmp_configuration_requests: configurationRequests,
    edcsfmp_configuration_approvals: configurationApprovals,
    edcsfmp_configuration_reviews: configurationReviews,
    edcsfmp_configuration_usages: configurationUsages,
    edcsfmp_configuration_effectiveness: configurationEffectiveness,
    edcsfmp_feature_adoption_metrics: featureAdoptionMetrics
  };
};
