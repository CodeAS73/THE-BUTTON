import { DbState, IvotasAuthMethod, IvotasUserAuthMethod, IvotasAuthPreference, IvotasOtpRequest, IvotasOtpRequestHistory, IvotasOtpDeliveryAttempt, IvotasOtpToken, IvotasOtpValidationHistory, IvotasOtpFailure, IvotasAuthEvent, IvotasLoginVerification, IvotasSensitiveActionVerification, IvotasTrustedDevice, IvotasDeviceRegistration, IvotasDeviceFingerprint, IvotasDeviceVerificationHistory, IvotasAuthRiskScore, IvotasOtpRateLimit, IvotasSuspiciousAuthEvent, IvotasBlockedAuthAttempt, IvotasOtpDeliveryChannel, IvotasSmsGatewayLog, IvotasEmailDeliveryLog, IvotasPushDeliveryLog, IvotasAuthSetting, IvotasOtpPolicy, IvotasSecurityPolicy, IvotasAuthStatistic, IvotasOtpUsageMetric, IvotasSecurityMetric, IvotasAuthPerformance } from '../types';

export function enrichDbStateWithIvotas(state: DbState): DbState {
  const methods: IvotasAuthMethod[] = [
    { id: 'm-sms', code: 'SMS_OTP', name: 'SMS One-Time Password', description: 'Standard 6-digit passcode sent to the verified mobile device.', is_active: true, created_at: '2026-07-01T00:00:00Z' },
    { id: 'm-email', code: 'EMAIL_OTP', name: 'Email One-Time Password', description: 'Secure 6-digit passcode dispatched to the registered electronic mail address.', is_active: true, created_at: '2026-07-01T00:00:00Z' },
    { id: 'm-totp', code: 'TOTP_AUTH', name: 'Authenticator App (TOTP)', description: 'Time-based OTP generated via standard applications like Google Authenticator or Duo.', is_active: true, created_at: '2026-07-01T00:00:00Z' },
    { id: 'm-push', code: 'PUSH_APP', name: 'Push Notification Approval', description: 'Direct secure visual dialog authorization prompted on the verified mobile application.', is_active: true, created_at: '2026-07-01T00:00:00Z' },
    { id: 'm-backup', code: 'BACKUP_CODES', name: 'Backup Recovery Codes', description: 'Preregistered secure single-use 8-digit codes for emergency account lockouts.', is_active: true, created_at: '2026-07-01T00:00:00Z' },
    { id: 'm-passkey', code: 'PASSKEY', name: 'Passkeys FIDO2 / WebAuthn', description: 'Cryptographic biometric validation leveraging local hardware authenticators.', is_active: true, created_at: '2026-07-01T00:00:00Z' },
    { id: 'm-hardware', code: 'HARDWARE_KEY', name: 'Hardware Security Key (YubiKey)', description: 'Physical hardware cryptoprocessor requiring physical tap validation.', is_active: true, created_at: '2026-07-01T00:00:00Z' }
  ];

  // User list from core: we map a few key users:
  // - System Admin (id: 'system-root' or similar, let's map user-admin)
  // - Merchant (id: 'user-merchant')
  // - Buyer (id: 'user-buyer')
  const userMethods: IvotasUserAuthMethod[] = [
    { id: 'um-1', user_id: 'user-merchant', method_code: 'SMS_OTP', priority_order: 1, status: 'Active', verification_status: 'Verified', enrolled_at: '2026-07-02T10:00:00Z', last_used_at: '2026-07-14T08:00:00Z' },
    { id: 'um-2', user_id: 'user-merchant', method_code: 'EMAIL_OTP', priority_order: 2, status: 'Active', verification_status: 'Verified', enrolled_at: '2026-07-02T10:05:00Z', last_used_at: '2026-07-13T15:20:00Z' },
    { id: 'um-3', user_id: 'user-merchant', method_code: 'TOTP_AUTH', priority_order: 3, status: 'Inactive', verification_status: 'Unverified', enrolled_at: '2026-07-02T10:10:00Z', last_used_at: null },
    { id: 'um-4', user_id: 'user-buyer', method_code: 'SMS_OTP', priority_order: 1, status: 'Active', verification_status: 'Verified', enrolled_at: '2026-07-10T11:00:00Z', last_used_at: '2026-07-14T07:45:00Z' },
    { id: 'um-5', user_id: 'user-buyer', method_code: 'BACKUP_CODES', priority_order: 2, status: 'Active', verification_status: 'Verified', enrolled_at: '2026-07-10T11:15:00Z', last_used_at: null },
    { id: 'um-6', user_id: 'user-compliance', method_code: 'TOTP_AUTH', priority_order: 1, status: 'Active', verification_status: 'Verified', enrolled_at: '2026-07-01T09:00:00Z', last_used_at: '2026-07-14T08:30:00Z' }
  ];

  const preferences: IvotasAuthPreference[] = [
    { id: 'pref-1', user_id: 'user-merchant', preferred_method_code: 'SMS_OTP', mfa_enforced: true, default_delivery_channel: 'SMS', remember_device_days: 30, updated_at: '2026-07-02T10:00:00Z' },
    { id: 'pref-2', user_id: 'user-buyer', preferred_method_code: 'SMS_OTP', mfa_enforced: false, default_delivery_channel: 'SMS', remember_device_days: 14, updated_at: '2026-07-10T11:00:00Z' },
    { id: 'pref-3', user_id: 'user-compliance', preferred_method_code: 'TOTP_AUTH', mfa_enforced: true, default_delivery_channel: 'App', remember_device_days: 1, updated_at: '2026-07-01T09:00:00Z' }
  ];

  const otpRequests: IvotasOtpRequest[] = [
    {
      id: 'req-ot-101',
      user_id: 'user-merchant',
      channel: 'SMS',
      purpose: 'EscrowRelease',
      destination: '+254 711 223 344',
      expires_at: '2026-07-14T08:45:00Z',
      attempt_count: 1,
      status: 'Pending',
      device_id: 'dev-safari-mac',
      ip_address: '197.232.4.15',
      created_at: '2026-07-14T08:40:00Z'
    },
    {
      id: 'req-ot-102',
      user_id: 'user-buyer',
      channel: 'Email',
      purpose: 'PasswordReset',
      destination: 'alice.wanjiku@retail.co.ke',
      expires_at: '2026-07-14T08:00:00Z',
      attempt_count: 0,
      status: 'Expired',
      device_id: 'dev-chrome-android',
      ip_address: '41.80.20.141',
      created_at: '2026-07-14T07:55:00Z'
    },
    {
      id: 'req-ot-103',
      user_id: 'user-merchant',
      channel: 'SMS',
      purpose: 'WalletPayout',
      destination: '+254 711 223 344',
      expires_at: '2026-07-14T08:15:00Z',
      attempt_count: 1,
      status: 'Verified',
      device_id: 'dev-safari-mac',
      ip_address: '197.232.4.15',
      created_at: '2026-07-14T08:10:00Z'
    },
    {
      id: 'req-ot-104',
      user_id: 'user-buyer',
      channel: 'SMS',
      purpose: 'Login',
      destination: '+254 722 889 900',
      expires_at: '2026-07-13T20:30:00Z',
      attempt_count: 5,
      status: 'Failed_BruteForce',
      device_id: 'dev-unknown-attacker',
      ip_address: '103.45.191.22',
      created_at: '2026-07-13T20:25:00Z'
    }
  ];

  const otpRequestHistory: IvotasOtpRequestHistory[] = [
    { id: 'orh-1', otp_request_id: 'req-ot-101', action_taken: 'Created', details: 'Escrow release validation triggered. SMS code request initiated.', performed_at: '2026-07-14T08:40:01Z' },
    { id: 'orh-2', otp_request_id: 'req-ot-101', action_taken: 'Sent', details: 'SMS successfully dispatched to AfricaTalking Gateway.', performed_at: '2026-07-14T08:40:05Z' },
    { id: 'orh-3', otp_request_id: 'req-ot-104', action_taken: 'Created', details: 'Login attempt from untrusted IP requested SMS challenge.', performed_at: '2026-07-13T20:25:01Z' },
    { id: 'orh-4', otp_request_id: 'req-ot-104', action_taken: 'Expired', details: 'Token deactivated early due to exceeding maximum allowed retries.', performed_at: '2026-07-13T20:30:00Z' }
  ];

  const otpDeliveryAttempts: IvotasOtpDeliveryAttempt[] = [
    { id: 'oda-1', otp_request_id: 'req-ot-101', gateway_name: 'AfricaTalking SMS Gateway', status: 'Success', gateway_response: '{"id": "AT_MSG_192083", "status": "Success", "cost": "0.85 KES"}', latency_ms: 180, retry_count: 0, attempted_at: '2026-07-14T08:40:04Z' },
    { id: 'oda-2', otp_request_id: 'req-ot-102', gateway_name: 'SendGrid Web SMTP API', status: 'Success', gateway_response: '{"message": "Queued", "id": "SG_EMAIL_90123"}', latency_ms: 92, retry_count: 0, attempted_at: '2026-07-14T07:55:02Z' },
    { id: 'oda-3', otp_request_id: 'req-ot-104', gateway_name: 'Infobip Dispatch Engine', status: 'Success', gateway_response: '{"status": "Sent"}', latency_ms: 210, retry_count: 0, attempted_at: '2026-07-13T20:25:03Z' }
  ];

  const otpTokens: IvotasOtpToken[] = [
    { id: 'tkn-1', otp_request_id: 'req-ot-101', code_hash: 'f5d12ef3223f66c8d76d654129bb8b8ab72e909a80fa4a90f1ea8977922d99c4', salt: 'salt_f18e90a8', is_used: false, validated_at: null, created_at: '2026-07-14T08:40:00Z', expires_at: '2026-07-14T08:45:00Z' },
    { id: 'tkn-2', otp_request_id: 'req-ot-103', code_hash: '9211a8c3d8eef0019fa761c7782b1cde92a7e1f18df01bf192ef9f129fa8c130', salt: 'salt_b2190cc1', is_used: true, validated_at: '2026-07-14T08:12:00Z', created_at: '2026-07-14T08:10:00Z', expires_at: '2026-07-14T08:15:00Z' }
  ];

  const otpValidationHistory: IvotasOtpValidationHistory[] = [
    { id: 'ovh-1', otp_request_id: 'req-ot-103', is_successful: true, entered_code_hash: '9211a8c3d8eef0019fa761c7782b1cde92a7e1f18df01bf192ef9f129fa8c130', ip_address: '197.232.4.15', user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', validated_at: '2026-07-14T08:12:00Z' },
    { id: 'ovh-2', otp_request_id: 'req-ot-104', is_successful: false, entered_code_hash: 'badhash991a02b3df300e00f91a27e8d', ip_address: '103.45.191.22', user_agent: 'Python-requests/2.28.1', validated_at: '2026-07-13T20:26:15Z' },
    { id: 'ovh-3', otp_request_id: 'req-ot-104', is_successful: false, entered_code_hash: 'anotherbadhash82b1600c39f10a8d', ip_address: '103.45.191.22', user_agent: 'Python-requests/2.28.1', validated_at: '2026-07-13T20:26:40Z' }
  ];

  const otpFailures: IvotasOtpFailure[] = [
    { id: 'ofl-1', user_id: 'user-buyer', purpose: 'Login', ip_address: '103.45.191.22', user_agent: 'Python-requests/2.28.1', failure_reason: 'MFA Validation Failure: Invalid code submission.', failed_at: '2026-07-13T20:26:15Z' },
    { id: 'ofl-2', user_id: 'user-buyer', purpose: 'Login', ip_address: '103.45.191.22', user_agent: 'Python-requests/2.28.1', failure_reason: 'Brute-force lockout triggered: 5 failed validation trials.', failed_at: '2026-07-13T20:28:00Z' }
  ];

  const authEvents: IvotasAuthEvent[] = [
    { id: 'ae-1', user_id: 'user-merchant', event_type: 'Mfa_Success', severity: 'Info', ip_address: '197.232.4.15', user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', correlation_id: 'c-8821903a', created_at: '2026-07-14T08:12:02Z' },
    { id: 'ae-2', user_id: 'user-buyer', event_type: 'Lockout_Triggered', severity: 'Critical', ip_address: '103.45.191.22', user_agent: 'Python-requests/2.28.1', correlation_id: 'c-0912ab02', created_at: '2026-07-13T20:28:05Z' },
    { id: 'ae-3', user_id: 'user-compliance', event_type: 'Login_Success', severity: 'Info', ip_address: '197.232.10.99', user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', correlation_id: 'c-190abf02', created_at: '2026-07-14T08:30:15Z' }
  ];

  const loginVerifications: IvotasLoginVerification[] = [
    { id: 'lv-1', user_id: 'user-compliance', login_attempt_id: 'la-901', mfa_method_code: 'TOTP_AUTH', is_completed: true, completed_at: '2026-07-14T08:30:15Z' }
  ];

  const sensitiveActionVerifications: IvotasSensitiveActionVerification[] = [
    { id: 'sav-1', user_id: 'user-merchant', action_type: 'EscrowRelease', resource_id: 'esc-90123', security_level: 'Elevated', is_verified: false, otp_request_id: 'req-ot-101', verified_at: null },
    { id: 'sav-2', user_id: 'user-merchant', action_type: 'WalletPayout', resource_id: 'wtx-44122', security_level: 'Maximum', is_verified: true, otp_request_id: 'req-ot-103', verified_at: '2026-07-14T08:12:00Z' }
  ];

  const trustedDevices: IvotasTrustedDevice[] = [
    { id: 'td-1', user_id: 'user-merchant', device_name: "Joe's MacBook Pro", operating_system: 'macOS 14.2', browser: 'Safari 17.2', fingerprint: 'fp_mac_joe_9210aa827fbc1', trust_status: 'Trusted', registered_at: '2026-07-02T10:15:00Z', last_activity_at: '2026-07-14T08:40:00Z', expires_at: '2026-10-02T10:15:00Z' },
    { id: 'td-2', user_id: 'user-buyer', device_name: "Alice's Samsung S23 Ultra", operating_system: 'Android 14', browser: 'Chrome Mobile', fingerprint: 'fp_android_alice_819abef9039cc', trust_status: 'Trusted', registered_at: '2026-07-10T11:20:00Z', last_activity_at: '2026-07-14T07:45:00Z', expires_at: '2026-10-10T11:20:00Z' }
  ];

  const deviceRegistrations: IvotasDeviceRegistration[] = [
    { id: 'dr-1', user_id: 'user-merchant', device_id: 'td-1', registration_token: 'tok_apns_merchant_joe_8819002ab92d', is_active: true, registered_at: '2026-07-02T10:15:00Z' }
  ];

  const deviceFingerprints: IvotasDeviceFingerprint[] = [
    { id: 'df-1', device_id: 'td-1', screen_resolution: '3024x1964', fonts_hash: 'fh_9210abcf820', plugins_hash: 'ph_null', canvas_fingerprint: 'cv_992100ae812cbbcc992', calculated_at: '2026-07-02T10:15:00Z' }
  ];

  const deviceVerificationHistory: IvotasDeviceVerificationHistory[] = [
    { id: 'dvh-1', device_id: 'td-1', verification_type: 'OTP', status: 'Passed', verified_at: '2026-07-02T10:15:00Z' }
  ];

  const riskScores: IvotasAuthRiskScore[] = [
    { id: 'rk-1', user_id: 'user-merchant', device_id: 'td-1', ip_address: '197.232.4.15', geographic_location: 'Nairobi, Kenya', impossible_travel_detected: false, velocity_violation: false, overall_risk_score: 5, risk_classification: 'Low', calculated_at: '2026-07-14T08:40:00Z' },
    { id: 'rk-2', user_id: 'user-buyer', device_id: null, ip_address: '103.45.191.22', geographic_location: 'Vladivostok, Russia', impossible_travel_detected: true, velocity_violation: true, overall_risk_score: 85, risk_classification: 'High', calculated_at: '2026-07-13T20:25:00Z' }
  ];

  const rateLimits: IvotasOtpRateLimit[] = [
    { id: 'rl-1', user_id: 'user-merchant', ip_address: '197.232.4.15', action_type: 'OTP_Request', window_start: '2026-07-14T08:40:00Z', request_count: 1, max_allowed: 5, is_blocked: false },
    { id: 'rl-2', user_id: 'user-buyer', ip_address: '103.45.191.22', action_type: 'OTP_Validation', window_start: '2026-07-13T20:25:00Z', request_count: 5, max_allowed: 5, is_blocked: true }
  ];

  const suspiciousEvents: IvotasSuspiciousAuthEvent[] = [
    { id: 'se-1', user_id: 'user-buyer', event_description: 'Impossible physical travel: Session active in Nairobi, Kenya, followed 5 minutes later by a password reset challenge originating from Vladivostok, Russia.', risk_factors: ['IP_Anomalous_Country', 'Impossible_Velocity_Over_Speed_Of_Sound', 'Untrusted_Device'], severity: 'Critical', ip_address: '103.45.191.22', resolved_status: 'User_Locked', resolved_by: 'system_fraud_guard', resolved_at: '2026-07-13T20:28:00Z', created_at: '2026-07-13T20:25:10Z' }
  ];

  const blockedAttempts: IvotasBlockedAuthAttempt[] = [
    { id: 'ba-1', ip_address: '103.45.191.22', user_id: 'user-buyer', block_reason: 'Exceeded maximum allowed authentication failure velocity. Suspicious Russian IP ban.', blocked_until: '2026-07-14T20:25:00Z', created_at: '2026-07-13T20:28:00Z' }
  ];

  const deliveryChannels: IvotasOtpDeliveryChannel[] = [
    { id: 'dc-1', channel_type: 'SMS', provider_name: 'AfricaTalking SMS Gateway', priority_weight: 1, is_enabled: true, success_rate: 98.45, avg_latency_ms: 1845 },
    { id: 'dc-2', channel_type: 'Email', provider_name: 'SendGrid Web SMTP API', priority_weight: 1, is_enabled: true, success_rate: 99.12, avg_latency_ms: 1120 },
    { id: 'dc-3', channel_type: 'Push', provider_name: 'Firebase Cloud Messaging (FCM)', priority_weight: 1, is_enabled: true, success_rate: 95.80, avg_latency_ms: 820 }
  ];

  const smsLogs: IvotasSmsGatewayLog[] = [
    { id: 'sl-1', otp_request_id: 'req-ot-101', phone_number: '+254 711 223 344', sms_body: '[Safe Buy] Your verification code is 192083. Valid for 5 minutes. NEVER share this code.', gateway_sid: 'AT_SMS_9918231', status: 'Sent', error_code: null, sent_at: '2026-07-14T08:40:05Z' }
  ];

  const emailLogs: IvotasEmailDeliveryLog[] = [
    { id: 'el-1', otp_request_id: 'req-ot-102', email_address: 'alice.wanjiku@retail.co.ke', subject: 'Reset Your Safe Buy Security Password', status: 'Delivered', error_message: null, sent_at: '2026-07-14T07:55:02Z' }
  ];

  const pushLogs: IvotasPushDeliveryLog[] = [
    { id: 'pl-1', otp_request_id: 'req-ot-101', device_token: 'tok_apns_merchant_joe_8819002ab92d', push_payload: '{"title": "Verify Action", "body": "Are you trying to release escrow for order esc-90123?"}', status: 'Sent', sent_at: '2026-07-14T08:40:03Z', responded_at: null }
  ];

  const settings: IvotasAuthSetting[] = [
    { id: 'set-1', key_name: 'MFA_MAX_FAILURES_LIMIT', value_type: 'integer', value_data: '5', description: 'Count of failed verifications tolerated before user-lockout kicks in.', updated_at: '2026-07-01T00:00:00Z' },
    { id: 'set-2', key_name: 'MFA_OTP_TIMEOUT_SECONDS', value_type: 'integer', value_data: '300', description: 'Expiration buffer in seconds for active generated one-time passcodes.', updated_at: '2026-07-01T00:00:00Z' },
    { id: 'set-3', key_name: 'ENFORCE_GEOGRAPHIC_VELOCITY_CHECK', value_type: 'boolean', value_data: 'true', description: 'Triggers alarm and locks session if geolocation changes faster than 800km/h.', updated_at: '2026-07-01T00:00:00Z' }
  ];

  const otpPolicies: IvotasOtpPolicy[] = [
    { id: 'pol-1', user_role_code: 'BUYER', otp_length: 6, expiry_seconds: 300, max_validation_attempts: 5, lockout_duration_seconds: 1800, updated_at: '2026-07-01T00:00:00Z' },
    { id: 'pol-2', user_role_code: 'MERCHANT', otp_length: 6, expiry_seconds: 300, max_validation_attempts: 5, lockout_duration_seconds: 3600, updated_at: '2026-07-01T00:00:00Z' },
    { id: 'pol-3', user_role_code: 'SYS_ADMIN', otp_length: 8, expiry_seconds: 120, max_validation_attempts: 3, lockout_duration_seconds: 7200, updated_at: '2026-07-01T00:00:00Z' }
  ];

  const securityPolicies: IvotasSecurityPolicy[] = [
    { id: 'sp-1', policy_name: 'High-Value Escrow Release MFA Enforcement', is_enabled: true, required_factors_count: 2, allow_backup_codes: true, enforce_impossible_travel: true, updated_at: '2026-07-01T00:00:00Z' },
    { id: 'sp-2', policy_name: 'Administrative Action Dual-Control Review Gate', is_enabled: true, required_factors_count: 2, allow_backup_codes: false, enforce_impossible_travel: true, updated_at: '2026-07-01T00:00:00Z' }
  ];

  const statistics: IvotasAuthStatistic[] = [
    { id: 'st-1', date_dimension: '2026-07-10', total_login_attempts: 1204, total_mfa_requests: 980, mfa_success_count: 960, mfa_failure_count: 20, blocked_attempts_count: 2 },
    { id: 'st-2', date_dimension: '2026-07-11', total_login_attempts: 1450, total_mfa_requests: 1100, mfa_success_count: 1085, mfa_failure_count: 15, blocked_attempts_count: 1 },
    { id: 'st-3', date_dimension: '2026-07-12', total_login_attempts: 1890, total_mfa_requests: 1620, mfa_success_count: 1590, mfa_failure_count: 30, blocked_attempts_count: 4 },
    { id: 'st-4', date_dimension: '2026-07-13', total_login_attempts: 2105, total_mfa_requests: 1850, mfa_success_count: 1810, mfa_failure_count: 40, blocked_attempts_count: 6 },
    { id: 'st-5', date_dimension: '2026-07-14', total_login_attempts: 840, total_mfa_requests: 760, mfa_success_count: 752, mfa_failure_count: 8, blocked_attempts_count: 0 }
  ];

  const usageMetrics: IvotasOtpUsageMetric[] = [
    { id: 'umr-1', method_code: 'SMS_OTP', total_requested: 5410, total_validated_successfully: 5120, total_failed_validation: 290, success_rate: 94.63 },
    { id: 'umr-2', method_code: 'EMAIL_OTP', total_requested: 2190, total_validated_successfully: 2110, total_failed_validation: 80, success_rate: 96.34 },
    { id: 'umr-3', method_code: 'TOTP_AUTH', total_requested: 890, total_validated_successfully: 885, total_failed_validation: 5, success_rate: 99.43 }
  ];

  const securityMetrics: IvotasSecurityMetric[] = [
    { id: 'sm-1', incident_type: 'Brute-Force OTP Flood Detected', occured_count: 12, last_triggered_at: '2026-07-13T20:25:00Z' },
    { id: 'sm-2', incident_type: 'Impossible Velocity Travel Alarm', occured_count: 3, last_triggered_at: '2026-07-13T20:25:00Z' },
    { id: 'sm-3', incident_type: 'Multiple IP Block List Match', occured_count: 18, last_triggered_at: '2026-07-14T01:45:00Z' }
  ];

  const performance: IvotasAuthPerformance[] = [
    { id: 'perf-ch-1', channel: 'SMS AfricaTalking', delivery_success_rate: 98.45, avg_latency_ms: 1845, sample_size: 500 },
    { id: 'perf-ch-2', channel: 'Email SendGrid', delivery_success_rate: 99.12, avg_latency_ms: 1120, sample_size: 400 },
    { id: 'perf-ch-3', channel: 'Push Firebase FCM', delivery_success_rate: 95.80, avg_latency_ms: 820, sample_size: 300 }
  ];

  return {
    ...state,
    ivotas_authentication_methods: methods,
    ivotas_user_authentication_methods: userMethods,
    ivotas_authentication_preferences: preferences,
    ivotas_otp_requests: otpRequests,
    ivotas_otp_request_history: otpRequestHistory,
    ivotas_otp_delivery_attempts: otpDeliveryAttempts,
    ivotas_otp_tokens: otpTokens,
    ivotas_otp_validation_history: otpValidationHistory,
    ivotas_otp_failures: otpFailures,
    ivotas_authentication_events: authEvents,
    ivotas_login_verifications: loginVerifications,
    ivotas_sensitive_action_verifications: sensitiveActionVerifications,
    ivotas_trusted_devices: trustedDevices,
    ivotas_device_registrations: deviceRegistrations,
    ivotas_device_fingerprints: deviceFingerprints,
    ivotas_device_verification_history: deviceVerificationHistory,
    ivotas_authentication_risk_scores: riskScores,
    ivotas_otp_rate_limits: rateLimits,
    ivotas_suspicious_authentication_events: suspiciousEvents,
    ivotas_blocked_authentication_attempts: blockedAttempts,
    ivotas_otp_delivery_channels: deliveryChannels,
    ivotas_sms_gateway_logs: smsLogs,
    ivotas_email_delivery_logs: emailLogs,
    ivotas_push_delivery_logs: pushLogs,
    ivotas_authentication_settings: settings,
    ivotas_otp_policies: otpPolicies,
    ivotas_security_policies: securityPolicies,
    ivotas_authentication_statistics: statistics,
    ivotas_otp_usage_metrics: usageMetrics,
    ivotas_security_metrics: securityMetrics,
    ivotas_authentication_performance: performance
  };
}
