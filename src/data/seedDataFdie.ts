import { DbState, FdieFraudEvent, FdieFraudRule, FdieFraudRuleCondition, FdieFraudRuleAction, FdieFraudRiskScore, FdieBehaviourProfile, FdieBehaviourBaseline, FdieBehaviourAnomaly, FdieDeviceIntelligence, FdieDeviceBlacklist, FdieLinkedEntity, FdieFraudNetwork, FdieGeoEvent, FdieLocationProfile, FdieAiFraudPrediction, FdieFraudResponse, FdiePerformanceMetric, FdieAuditLog } from '../types';

export const seedFdieFraudRules: FdieFraudRule[] = [
  {
    id: 'rule-01',
    rule_code: 'OTP_MAX_FAILURES',
    rule_name: 'OTP Threshold Violations',
    description: 'Triggered when an IP, phone, or account fails OTP confirmation more than 5 times consecutively.',
    priority: 1,
    weight: 35,
    threshold: 5,
    is_active: true,
    version: '1.0.0',
    created_at: '2026-07-01T10:00:00Z'
  },
  {
    id: 'rule-02',
    rule_code: 'IMPOSSIBLE_TRAVEL_GEO',
    rule_name: 'Impossible Geolocation Travel Velocity',
    description: 'Triggers when sequential logins originate from physical locations separated by distance that implies > 800 km/h velocity.',
    priority: 2,
    weight: 45,
    threshold: 800,
    is_active: true,
    version: '1.2.0',
    created_at: '2026-07-01T11:15:00Z'
  },
  {
    id: 'rule-03',
    rule_code: 'DEVICE_CLONING_DETECTED',
    rule_name: 'Simultaneous Unique Session Clones',
    description: 'Triggers when a single device fingerprint is authorized concurrently across 3+ unrelated customer accounts.',
    priority: 1,
    weight: 50,
    threshold: 3,
    is_active: true,
    version: '1.0.1',
    created_at: '2026-07-02T08:30:00Z'
  },
  {
    id: 'rule-04',
    rule_code: 'WALLET_VELOCITY_ANOMALY',
    rule_name: 'Extreme Wallet Outflow Velocity',
    description: 'Detects sudden ledger outflow spikes exceeding 150,000 KES within a 10-minute window.',
    priority: 2,
    weight: 40,
    threshold: 150000,
    is_active: true,
    version: '2.1.0',
    created_at: '2026-07-03T09:00:00Z'
  },
  {
    id: 'rule-05',
    rule_code: 'ESCROW_BYPASS_ATTEMPT',
    rule_name: 'Direct Settlement Escrow Bypass',
    description: 'Triggers when a buyer/merchant pattern attempts to settle transactions out-of-band via circular wallet transfers.',
    priority: 1,
    weight: 60,
    threshold: 85,
    is_active: true,
    version: '1.0.0',
    created_at: '2026-07-04T14:20:00Z'
  },
  {
    id: 'rule-06',
    rule_code: 'FAKE_RATINGS_SUBMISSION',
    rule_name: 'Reciprocal Reputation Pump',
    description: 'Detects coordinated 5-star rating submission circles between specific buyers and merchants within 5 minutes of escrow release.',
    priority: 3,
    weight: 25,
    threshold: 90,
    is_active: true,
    version: '1.1.0',
    created_at: '2026-07-05T16:45:00Z'
  }
];

export const seedFdieFraudRuleConditions: FdieFraudRuleCondition[] = [
  { id: 'cond-01', rule_id: 'rule-01', field_name: 'failed_otp_attempts', operator: 'GREATER_THAN', value: '5', created_at: '2026-07-01T10:05:00Z' },
  { id: 'cond-02', rule_id: 'rule-02', field_name: 'geodesic_velocity_kmh', operator: 'GREATER_THAN', value: '800', created_at: '2026-07-01T11:20:00Z' },
  { id: 'cond-03', rule_id: 'rule-03', field_name: 'distinct_user_accounts', operator: 'GREATER_THAN', value: '3', created_at: '2026-07-02T08:35:00Z' },
  { id: 'cond-04', rule_id: 'rule-04', field_name: 'wallet_outflow_kes_10m', operator: 'GREATER_THAN', value: '150000', created_at: '2026-07-03T09:05:00Z' }
];

export const seedFdieFraudRuleActions: FdieFraudRuleAction[] = [
  { id: 'act-01', rule_id: 'rule-01', action_type: 'OTP_REQUEST', parameters: '{"lock_duration_seconds": 600, "force_mfa": true}', created_at: '2026-07-01T10:05:00Z' },
  { id: 'act-02', rule_id: 'rule-02', action_type: 'MANUAL_REVIEW', parameters: '{"suspend_auto_payout": true, "notify_officer": true}', created_at: '2026-07-01T11:20:00Z' },
  { id: 'act-03', rule_id: 'rule-03', action_type: 'SUSPEND_ACCOUNT', parameters: '{"revoke_auth_tokens": true, "blacklist_device": true}', created_at: '2026-07-02T08:35:00Z' },
  { id: 'act-04', rule_id: 'rule-04', action_type: 'FREEZE_WALLET', parameters: '{"freeze_reason": "Outflow Velocity Anomaly Detected", "auto_escalate_aml": true}', created_at: '2026-07-03T09:05:00Z' },
  { id: 'act-05', rule_id: 'rule-05', action_type: 'HOLD_ESCROW', parameters: '{"hold_days": 14, "audit_escalation": true}', created_at: '2026-07-04T14:25:00Z' }
];

export const seedFdieFraudEvents: FdieFraudEvent[] = [
  {
    id: 'evt-01',
    event_type: 'User Login',
    source_system: 'Authentication Gateway',
    actor_type: 'Buyer',
    actor_id: 'buyer-alice',
    ip_address: '102.135.210.4',
    device_fingerprint: 'dev-fingerprint-993d',
    payload: '{"browser": "Chrome/114.0", "os": "Android", "gps_spoofing_check": "Passed", "vpn_detected": false}',
    created_at: '2026-07-15T12:00:00Z'
  },
  {
    id: 'evt-02',
    event_type: 'Wallet Transfer',
    source_system: 'Ledger Engine',
    actor_type: 'Merchant',
    actor_id: 'merch-karanja',
    ip_address: '197.248.33.102',
    device_fingerprint: 'dev-fingerprint-aa82',
    payload: '{"destination_wallet": "wallet-mule-098", "amount_kes": 185000.00, "currency": "KES"}',
    created_at: '2026-07-15T12:15:00Z'
  },
  {
    id: 'evt-03',
    event_type: 'Escrow Funding',
    source_system: 'Escrow Controller',
    actor_type: 'Buyer',
    actor_id: 'buyer-bob',
    ip_address: '41.89.22.18',
    device_fingerprint: 'dev-fingerprint-bc44',
    payload: '{"escrow_id": "esc-10293", "order_id": "ord-29381", "amount_funded_kes": 75000.00}',
    created_at: '2026-07-15T12:30:00Z'
  },
  {
    id: 'evt-04',
    event_type: 'OTP Verification Failure',
    source_system: 'MFA Service',
    actor_type: 'User',
    actor_id: 'user-suspicious-01',
    ip_address: '196.201.218.45',
    device_fingerprint: 'dev-fingerprint-emu7',
    payload: '{"attempt_number": 6, "auth_method": "SMS_OTP", "entered_value": "4421"}',
    created_at: '2026-07-15T12:45:00Z'
  },
  {
    id: 'evt-05',
    event_type: 'Product Creation',
    source_system: 'PIM Service',
    actor_type: 'Merchant',
    actor_id: 'merch-scammer-02',
    ip_address: '102.140.2.19',
    device_fingerprint: 'dev-fingerprint-root9',
    payload: '{"product_id": "prod-fake-phone", "title": "Brand New iPhone 15 Pro - 5,000 KES", "unusual_pricing": true}',
    created_at: '2026-07-15T13:00:00Z'
  }
];

export const seedFdieFraudRiskScores: FdieFraudRiskScore[] = [
  {
    id: 'rs-01',
    entity_type: 'User',
    entity_id: 'buyer-alice',
    overall_score: 12,
    user_component: 5,
    merchant_component: 0,
    buyer_component: 10,
    product_component: 0,
    order_component: 15,
    wallet_component: 5,
    escrow_component: 10,
    device_component: 8,
    last_calculated_at: '2026-07-15T12:05:00Z'
  },
  {
    id: 'rs-02',
    entity_type: 'Merchant',
    entity_id: 'merch-karanja',
    overall_score: 78,
    user_component: 60,
    merchant_component: 85,
    buyer_component: 0,
    product_component: 40,
    order_component: 65,
    wallet_component: 90,
    escrow_component: 50,
    device_component: 75,
    last_calculated_at: '2026-07-15T12:20:00Z'
  },
  {
    id: 'rs-03',
    entity_type: 'Device',
    entity_id: 'dev-fingerprint-emu7',
    overall_score: 95,
    user_component: 0,
    merchant_component: 0,
    buyer_component: 0,
    product_component: 0,
    order_component: 0,
    wallet_component: 0,
    escrow_component: 0,
    device_component: 95,
    last_calculated_at: '2026-07-15T12:50:00Z'
  }
];

export const seedFdieBehaviourProfiles: FdieBehaviourProfile[] = [
  {
    id: 'bp-01',
    entity_type: 'Buyer',
    entity_id: 'buyer-alice',
    login_frequency_daily: 2.4,
    purchase_volume_avg_kes: 12500.00,
    average_cancellations_monthly: 0.5,
    baseline_data: '{"countries": ["KE"], "devices": ["Android"], "active_hours": "07:00-22:00"}',
    last_updated_at: '2026-07-14T18:00:00Z'
  },
  {
    id: 'bp-02',
    entity_type: 'Merchant',
    entity_id: 'merch-karanja',
    login_frequency_daily: 12.0,
    purchase_volume_avg_kes: 0.00,
    average_cancellations_monthly: 8.5,
    baseline_data: '{"countries": ["KE", "UA"], "devices": ["Linux", "Windows"], "active_hours": "00:00-23:59"}',
    last_updated_at: '2026-07-15T12:20:00Z'
  }
];

export const seedFdieBehaviourBaselines: FdieBehaviourBaseline[] = [
  { id: 'bbl-01', profile_id: 'bp-01', metric_name: 'hourly_transaction_rate', avg_value: 0.15, std_dev: 0.05, created_at: '2026-07-01T00:00:00Z' },
  { id: 'bbl-02', profile_id: 'bp-02', metric_name: 'daily_cancellation_rate', avg_value: 0.20, std_dev: 0.35, created_at: '2026-07-01T00:00:00Z' }
];

export const seedFdieBehaviourAnomalies: FdieBehaviourAnomaly[] = [
  {
    id: 'ban-01',
    profile_id: 'bp-02',
    anomaly_type: 'Geographic Login Deviation',
    deviation_score: 4.8,
    description: 'Login recorded from Kiev, Ukraine when baseline location is strictly Nairobi, Kenya.',
    created_at: '2026-07-15T11:45:00Z'
  },
  {
    id: 'ban-02',
    profile_id: 'bp-02',
    anomaly_type: 'Abrupt Payout Spike',
    deviation_score: 5.2,
    description: 'Attempted release and immediate withdrawal of 185,000 KES, representing 8x standard daily baseline.',
    created_at: '2026-07-15T12:16:00Z'
  }
];

export const seedFdieDeviceIntelligence: FdieDeviceIntelligence[] = [
  {
    id: 'di-01',
    device_fingerprint: 'dev-fingerprint-993d',
    browser_fingerprint: 'browser-bf-01a',
    os: 'Android 13',
    emulator_detected: false,
    root_detected: false,
    jailbreak_detected: false,
    vpn_detected: false,
    proxy_detected: false,
    reputation_score: 98,
    created_at: '2026-07-15T12:00:00Z'
  },
  {
    id: 'di-02',
    device_fingerprint: 'dev-fingerprint-emu7',
    browser_fingerprint: 'browser-bf-f9e',
    os: 'Linux x86_64',
    emulator_detected: true,
    root_detected: true,
    jailbreak_detected: false,
    vpn_detected: true,
    proxy_detected: true,
    reputation_score: 5,
    created_at: '2026-07-15T12:45:00Z'
  }
];

export const seedFdieDeviceBlacklist: FdieDeviceBlacklist[] = [
  { id: 'dbl-01', device_fingerprint: 'dev-fingerprint-emu7', reason_blacklisted: 'Confirmed Emulator, Rooted access, VPN / proxy pooling with continuous OTP brute forcing.', created_at: '2026-07-15T12:48:00Z' }
];

export const seedFdieLinkedEntities: FdieLinkedEntity[] = [
  { id: 'le-01', network_id: 'net-ring-01', entity_type: 'Merchant', entity_id: 'merch-karanja', link_type: 'Shared_IP', link_value: '196.201.218.45', created_at: '2026-07-15T12:20:00Z' },
  { id: 'le-02', network_id: 'net-ring-01', entity_type: 'User', entity_id: 'user-suspicious-01', link_type: 'Shared_IP', link_value: '196.201.218.45', created_at: '2026-07-15T12:45:00Z' },
  { id: 'le-03', network_id: 'net-ring-01', entity_type: 'Device', entity_id: 'dev-fingerprint-emu7', link_type: 'Shared_Device', link_value: 'dev-fingerprint-emu7', created_at: '2026-07-15T12:45:00Z' }
];

export const seedFdieFraudNetworks: FdieFraudNetwork[] = [
  { id: 'net-ring-01', network_name: 'Coordinated OTP/Mule Ring - Mombasa Road', risk_level: 'Critical', associated_entity_count: 5, created_at: '2026-07-15T12:50:00Z' }
];

export const seedFdieGeoEvents: FdieGeoEvent[] = [
  { id: 'geo-01', entity_id: 'buyer-alice', latitude: -1.2921, longitude: 36.8219, country: 'Kenya', is_anomaly: false, created_at: '2026-07-15T12:00:00Z' },
  { id: 'geo-02', entity_id: 'merch-karanja', latitude: 50.4501, longitude: 30.5234, country: 'Ukraine', is_anomaly: true, created_at: '2026-07-15T11:45:00Z' }
];

export const seedFdieLocationProfiles: FdieLocationProfile[] = [
  { id: 'lp-01', entity_id: 'buyer-alice', home_country: 'Kenya', recent_countries: 'Kenya,Uganda', created_at: '2026-07-01T00:00:00Z' },
  { id: 'lp-02', entity_id: 'merch-karanja', home_country: 'Kenya', recent_countries: 'Kenya,Ukraine', created_at: '2026-07-01T00:00:00Z' }
];

export const seedFdieAiFraudPredictions: FdieAiFraudPrediction[] = [
  {
    id: 'ap-01',
    event_id: 'evt-04',
    prediction_label: 'Block',
    confidence_score: 0.98,
    explanation: 'High confidence indicator of account takeover (ATO). 6 sequential OTP failures from a known blacklisted emulator and VPN IP address.',
    supporting_evidence: '{"blacklisted_ip": true, "rooted_device": true, "otp_failure_count": 6}',
    recommended_action: 'Lock User Account immediately, terminate all active browser sessions, flag associated wallet.',
    created_at: '2026-07-15T12:46:00Z'
  },
  {
    id: 'ap-02',
    event_id: 'evt-02',
    prediction_label: 'Review',
    confidence_score: 0.74,
    explanation: 'Suspicious direct transfer of large volume KES to an unverified wallet, combined with login locations flagging geo-travel impossibility.',
    supporting_evidence: '{"payout_spike_multiplier": 8.0, "ukraine_login_ip": true}',
    recommended_action: 'Enforce Escrow payout freeze and route transaction details to Compliance AML desk.',
    created_at: '2026-07-15T12:16:00Z'
  }
];

export const seedFdieFraudResponses: FdieFraudResponse[] = [
  {
    id: 'fresp-01',
    event_id: 'evt-04',
    action_taken: 'Freeze Wallet & Lock Account',
    reason: 'AI prediction Block with 0.98 confidence triggered auto-mitigation workflow.',
    status: 'Active',
    created_at: '2026-07-15T12:47:00Z'
  },
  {
    id: 'fresp-02',
    event_id: 'evt-02',
    action_taken: 'Escrow Release Hold & KYC Review',
    reason: 'Circular payout pattern from merchant karanja flagged as potential Escrow Bypass.',
    status: 'Active',
    created_at: '2026-07-15T12:18:00Z'
  }
];

export const seedFdiePerformanceMetrics: FdiePerformanceMetric[] = [
  {
    id: 'pm-01',
    detection_rate: 98.4,
    precision_score: 0.94,
    recall_score: 0.91,
    false_positive_rate: 0.08,
    avg_response_time_ms: 12,
    prevented_loss_kes: 3450000.00,
    created_at: '2026-07-15T00:00:00Z'
  }
];

export const seedFdieAuditLogs: FdieAuditLog[] = [
  {
    id: 'al-01',
    action_type: 'AUTO_BLOCK',
    performed_by: 'FDIE Engine Rule OTP_MAX_FAILURES',
    details: 'Automatically suspended actor user-suspicious-01 and held active wallet withdrawals.',
    timestamp: '2026-07-15T12:47:00Z'
  },
  {
    id: 'al-02',
    action_type: 'AI_DETECTION_LOGGED',
    performed_by: 'Gemini-3.5 Anomaly Predictor',
    details: 'Generated anomaly alerts and computed overall risk score 78 for merch-karanja.',
    timestamp: '2026-07-15T12:16:00Z'
  }
];

export const enrichDbStateWithFdie = (state: DbState): DbState => {
  return {
    ...state,
    fdie_fraud_events: [...seedFdieFraudEvents],
    fdie_fraud_rules: [...seedFdieFraudRules],
    fdie_fraud_rule_conditions: [...seedFdieFraudRuleConditions],
    fdie_fraud_rule_actions: [...seedFdieFraudRuleActions],
    fdie_fraud_risk_scores: [...seedFdieFraudRiskScores],
    fdie_behaviour_profiles: [...seedFdieBehaviourProfiles],
    fdie_behaviour_baselines: [...seedFdieBehaviourBaselines],
    fdie_behaviour_anomalies: [...seedFdieBehaviourAnomalies],
    fdie_device_intelligence: [...seedFdieDeviceIntelligence],
    fdie_device_blacklist: [...seedFdieDeviceBlacklist],
    fdie_linked_entities: [...seedFdieLinkedEntities],
    fdie_fraud_networks: [...seedFdieFraudNetworks],
    fdie_geo_events: [...seedFdieGeoEvents],
    fdie_location_profiles: [...seedFdieLocationProfiles],
    fdie_ai_fraud_predictions: [...seedFdieAiFraudPredictions],
    fdie_fraud_responses: [...seedFdieFraudResponses],
    fdie_performance_metrics: [...seedFdiePerformanceMetrics],
    fdie_audit_logs: [...seedFdieAuditLogs]
  };
};
