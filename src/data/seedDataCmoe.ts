import {
  DbState,
  CmoeMessagePriority,
  CmoeMessageCategory,
  CmoeMessage,
  CmoeMessageStatusHistory,
  CmoeMessageTemplate,
  CmoeTemplateVersion,
  CmoeTemplateLocalisation,
  CmoeTemplateVariable,
  CmoeSmsGatewayProvider,
  CmoeSmsGatewayConfiguration,
  CmoeSmsMessage,
  CmoeSmsDeliveryLog,
  CmoeNotificationGroup,
  CmoeNotificationPreference,
  CmoePlatformNotification,
  CmoeNotificationRead,
  CmoeEmailMessage,
  CmoeEmailAttachment,
  CmoeEmailDeliveryLog,
  CmoeCommunicationRule,
  CmoeDeliveryPolicy,
  CmoeMessageQueue,
  CmoeRetryQueue,
  CmoeDeadLetterQueue,
  CmoeCommunicationEvent
} from '../types';

export function enrichDbStateWithCmoe(state: DbState): DbState {
  const priorities: CmoeMessagePriority[] = [
    { priority_code: 'OTP', priority_name: 'One-Time Passcode Priority', dispatch_sla_seconds: 5, bypass_queue: true },
    { priority_code: 'HIGH', priority_name: 'High Critical Operational Priority', dispatch_sla_seconds: 30, bypass_queue: false },
    { priority_code: 'MEDIUM', priority_name: 'Medium Standard Operational Priority', dispatch_sla_seconds: 300, bypass_queue: false },
    { priority_code: 'LOW', priority_name: 'Low Priority / Marketing Broadcasts', dispatch_sla_seconds: 3600, bypass_queue: false }
  ];

  const categories: CmoeMessageCategory[] = [
    { category_code: 'AUTH', category_name: 'Identity & Authentication Challenges' },
    { category_code: 'ESCROW', category_name: 'Escrow Operations & Financial Security' },
    { category_code: 'ORDER', category_name: 'Order Lifecycle & Purchases' },
    { category_code: 'LOGISTICS', category_name: 'Logistics, Shipping & Tracking updates' },
    { category_code: 'MARKETING', category_name: 'Promotional, Vouchers & Campaigns' },
    { category_code: 'LEGAL', category_name: 'Terms of Service, Policy updates & Security Notifications' }
  ];

  const smsProviders: CmoeSmsGatewayProvider[] = [
    { provider_id: 'onfon', name: 'Onfon Media Group', api_endpoint: 'https://api.onfonmedia.co.ke/v1/sms', is_active: true, current_sla_score: 98.54, created_at: '2026-07-01T00:00:00Z' },
    { provider_id: 'africastalking', name: 'Africa\'s Talking Ltd', api_endpoint: 'https://api.africastalking.com/version1/messaging', is_active: true, current_sla_score: 99.12, created_at: '2026-07-01T00:00:00Z' },
    { provider_id: 'twilio', name: 'Twilio Inc Global Gateway', api_endpoint: 'https://api.twilio.com/2010-04-01/Accounts', is_active: false, current_sla_score: 99.88, created_at: '2026-07-01T00:00:00Z' }
  ];

  const smsConfigs: CmoeSmsGatewayConfiguration[] = [
    { id: 'sc-1', provider_id: 'onfon', origin_number: 'SAFEBUY_SMS', api_key_hash: 'sha256_hashed_onfon_key', max_throughput_per_sec: 100, created_at: '2026-07-01T00:00:00Z' },
    { id: 'sc-2', provider_id: 'africastalking', origin_number: '20880', api_key_hash: 'sha256_hashed_at_key', max_throughput_per_sec: 50, created_at: '2026-07-01T00:00:00Z' }
  ];

  const templates: CmoeMessageTemplate[] = [
    { id: 't-otp', template_code: 'OTP_CHALLENGE', name: 'OTP Verification Challenge', description: 'Template used for sending 6-digit MFA codes to users.', is_active: true, created_at: '2026-07-02T00:00:00Z', updated_at: '2026-07-02T00:00:00Z' },
    { id: 't-escrow-hold', template_code: 'ESCROW_FUNDS_LOCKED', name: 'Escrow Funds Locked Alert', description: 'Informs merchant and buyer that funds have been secured in escrow.', is_active: true, created_at: '2026-07-02T00:00:00Z', updated_at: '2026-07-02T00:00:00Z' },
    { id: 't-order-shipped', template_code: 'ORDER_TRANSIT_UPDATE', name: 'Order Dispatched Update', description: 'Notifies buyer that courier has claimed the parcel and is in transit.', is_active: true, created_at: '2026-07-02T00:00:00Z', updated_at: '2026-07-02T00:00:00Z' }
  ];

  const templateVersions: CmoeTemplateVersion[] = [
    { id: 'tv-otp-1', template_id: 't-otp', version_number: 1, subject_template: 'Safe Buy Verification Code', body_template: 'Your security OTP code is {{otp_code}}. It will expire in {{expiry_minutes}} minutes. Do not share this code.', status: 'Approved', created_by: 'system', created_at: '2026-07-02T00:00:00Z' },
    { id: 'tv-esc-1', template_id: 't-escrow-hold', version_number: 1, subject_template: 'Funds Secured: Order {{order_number}}', body_template: 'Hello {{user_name}}, we have successfully locked {{currency}} {{amount}} in escrow for Order #{{order_number}}. The Merchant will dispatch soon.', status: 'Approved', created_by: 'staff-compliance', created_at: '2026-07-02T10:00:00Z' }
  ];

  const localisations: CmoeTemplateLocalisation[] = [
    { id: 'tl-otp-en', template_version_id: 'tv-otp-1', language_code: 'en', subject_template: 'Safe Buy Verification Code', body_template: 'Your security OTP code is {{otp_code}}. It will expire in {{expiry_minutes}} minutes. Do not share this code.', created_at: '2026-07-02T00:00:00Z' },
    { id: 'tl-otp-sw', template_version_id: 'tv-otp-1', language_code: 'sw', subject_template: 'Nambari ya Siri ya Safe Buy', body_template: 'Nambari yako ya siri ni {{otp_code}}. Itaisha baada ya dakika {{expiry_minutes}}. Usishiriki nambari hii na mtu yeyote.', created_at: '2026-07-02T00:05:00Z' }
  ];

  const templateVariables: CmoeTemplateVariable[] = [
    { id: 'v-otp-code', template_version_id: 'tv-otp-1', variable_name: 'otp_code', is_required: true, default_value: null },
    { id: 'v-otp-exp', template_version_id: 'tv-otp-1', variable_name: 'expiry_minutes', is_required: false, default_value: '5' }
  ];

  const messages: CmoeMessage[] = [
    {
      id: 'msg-cmoe-101',
      message_number: 'MSG-20260714-000101',
      sender_id: null,
      recipient_id: 'user-merchant',
      recipient_type: 'Merchant',
      recipient_address: '+254711223344',
      channel: 'SMS',
      priority_code: 'OTP',
      category_code: 'AUTH',
      template_version_id: 'tv-otp-1',
      subject: null,
      body_text: 'Your security OTP code is 192083. It will expire in 5 minutes. Do not share this code.',
      body_html: null,
      status: 'Delivered',
      scheduled_at: null,
      expires_at: '2026-07-14T08:45:00Z',
      correlation_id: 'c-8821903a',
      created_at: '2026-07-14T08:40:00Z',
      updated_at: '2026-07-14T08:40:10Z'
    },
    {
      id: 'msg-cmoe-102',
      message_number: 'MSG-20260714-000102',
      sender_id: null,
      recipient_id: 'user-buyer',
      recipient_type: 'Buyer',
      recipient_address: 'alice.wanjiku@retail.co.ke',
      channel: 'Email',
      priority_code: 'HIGH',
      category_code: 'ESCROW',
      template_version_id: 'tv-esc-1',
      subject: 'Funds Secured: Order OMS-9012301',
      body_text: 'Hello Alice, we have successfully locked KES 45,000 in escrow for Order #OMS-9012301. The Merchant will dispatch soon.',
      body_html: '<p>Hello Alice,</p><p>We have successfully locked <strong>KES 45,000</strong> in escrow for Order #OMS-9012301.</p><p>The merchant has been notified to pack and ship.</p>',
      status: 'Sent',
      scheduled_at: null,
      expires_at: null,
      correlation_id: 'c-901230ea',
      created_at: '2026-07-14T09:00:00Z',
      updated_at: '2026-07-14T09:00:15Z'
    },
    {
      id: 'msg-cmoe-103',
      message_number: 'MSG-20260714-000103',
      sender_id: null,
      recipient_id: 'user-buyer',
      recipient_type: 'Buyer',
      recipient_address: 'alice-push-token-123',
      channel: 'Push_Notification',
      priority_code: 'MEDIUM',
      category_code: 'ORDER',
      template_version_id: null,
      subject: 'Package Out For Delivery',
      body_text: 'Your Rider John is heading your way with your parcel! Reach him at +254700111222.',
      body_html: null,
      status: 'Queued',
      scheduled_at: null,
      expires_at: null,
      correlation_id: 'c-log-0912',
      created_at: '2026-07-14T09:15:00Z',
      updated_at: '2026-07-14T09:15:00Z'
    }
  ];

  const statusHistories: CmoeMessageStatusHistory[] = [
    { id: 'msh-1', message_id: 'msg-cmoe-101', status: 'Draft', changed_at: '2026-07-14T08:40:00Z', reason: 'Initial message assembly from OTP trigger.', performed_by: 'system' },
    { id: 'msh-2', message_id: 'msg-cmoe-101', status: 'Queued', changed_at: '2026-07-14T08:40:01Z', reason: 'High-priority bypass; queued for immediate dispatch.', performed_by: 'system' },
    { id: 'msh-3', message_id: 'msg-cmoe-101', status: 'Sent', changed_at: '2026-07-14T08:40:05Z', reason: 'Dispatched to Onfon Gateway Provider.', performed_by: 'gateway-onfon' },
    { id: 'msh-4', message_id: 'msg-cmoe-101', status: 'Delivered', changed_at: '2026-07-14T08:40:10Z', reason: 'Received delivery network report.', performed_by: 'gateway-onfon' }
  ];

  const smsMessages: CmoeSmsMessage[] = [
    { id: 'sms-m-1', message_id: 'msg-cmoe-101', provider_id: 'onfon', gateway_msg_id: 'ONFON_M_190012', sender_id_used: 'SAFEBUY', segments_count: 1, cost_charged: 0.8000, created_at: '2026-07-14T08:40:05Z' }
  ];

  const smsLogs: CmoeSmsDeliveryLog[] = [
    { id: 'sms-dl-1', sms_message_id: 'sms-m-1', delivery_status: 'Delivered', error_code: null, network_carrier: 'Safaricom Kenya', delivered_at: '2026-07-14T08:40:10Z' }
  ];

  const notificationGroups: CmoeNotificationGroup[] = [
    { id: 'ng-1', user_id: 'user-buyer', group_name: 'Purchases', created_at: '2026-07-02T00:00:00Z' }
  ];

  const notificationPreferences: CmoeNotificationPreference[] = [
    { id: 'np-1', user_id: 'user-merchant', category_code: 'AUTH', allow_email: true, allow_sms: true, allow_push: true, allow_platform: true, updated_at: '2026-07-02T10:00:00Z' },
    { id: 'np-2', user_id: 'user-buyer', category_code: 'MARKETING', allow_email: true, allow_sms: false, allow_push: false, allow_platform: true, updated_at: '2026-07-10T11:00:00Z' }
  ];

  const platformNotifications: CmoePlatformNotification[] = [
    { id: 'pn-1', message_id: 'msg-cmoe-102', user_id: 'user-buyer', title: 'Funds Secured in Escrow!', payload: { order_id: 'OMS-9012301', amount: 45000 }, is_read: false, read_at: null, created_at: '2026-07-14T09:00:15Z' }
  ];

  const notificationReads: CmoeNotificationRead[] = [];

  const emailMessages: CmoeEmailMessage[] = [
    { id: 'em-1', message_id: 'msg-cmoe-102', sender_address: 'escrow@safebuy.co.ke', recipient_address: 'alice.wanjiku@retail.co.ke', cc_addresses: null, bcc_addresses: null, created_at: '2026-07-14T09:00:00Z' }
  ];

  const emailAttachments: CmoeEmailAttachment[] = [
    { id: 'ea-1', email_message_id: 'em-1', file_name: 'escrow_receipt_OMS-9012301.pdf', file_size_bytes: 142050, storage_path: 'billing/receipts/2026/07/OMS-9012301.pdf', mime_type: 'application/pdf' }
  ];

  const emailDeliveryLogs: CmoeEmailDeliveryLog[] = [
    { id: 'em-dl-1', email_message_id: 'em-1', delivery_status: 'Delivered', response_code: '250 2.0.0 OK', diagnostics: 'SendGrid SMTPS Connection Completed', delivered_at: '2026-07-14T09:00:15Z' }
  ];

  const commRules: CmoeCommunicationRule[] = [
    { id: 'r-1', rule_code: 'R_OTP', name: 'OTP Multi-Channel Failover', category_code: 'AUTH', recipient_type: null, channel: 'SMS', priority_code: 'OTP', is_enabled: true },
    { id: 'r-2', rule_code: 'R_ESCROW', name: 'Escrow Lock Email & Push Policy', category_code: 'ESCROW', recipient_type: 'Buyer', channel: 'Email', priority_code: 'HIGH', is_enabled: true }
  ];

  const deliveryPolicies: CmoeDeliveryPolicy[] = [
    { id: 'dp-1', rule_id: 'r-1', policy_key: 'failover_channel_1', policy_value: 'Email' },
    { id: 'dp-2', rule_id: 'r-1', policy_key: 'max_retries', policy_value: '3' }
  ];

  const messageQueues: CmoeMessageQueue[] = [
    { id: 'mq-1', message_id: 'msg-cmoe-103', attempts_count: 0, next_attempt_at: '2026-07-14T09:15:10Z', is_processing: false, locked_by: null, locked_until: null, created_at: '2026-07-14T09:15:00Z' }
  ];

  const retryQueues: CmoeRetryQueue[] = [];
  const deadLetterQueues: CmoeDeadLetterQueue[] = [];

  const commEvents: CmoeCommunicationEvent[] = [
    { id: 'ce-1', event_type: 'Gateway_Performance_Log', severity: 'Info', channel: 'SMS', provider_id: 'onfon', message_id: 'msg-cmoe-101', details: 'SMS successfully routed to network operator Safaricom. Cost: 0.80 KES.', ip_address: '127.0.0.1', correlation_id: 'c-8821903a', created_at: '2026-07-14T08:40:10Z' }
  ];

  return {
    ...state,
    cmoe_messages: messages,
    cmoe_message_priorities: priorities,
    cmoe_message_categories: categories,
    cmoe_message_status_history: statusHistories,
    cmoe_message_templates: templates,
    cmoe_template_versions: templateVersions,
    cmoe_template_localisations: localisations,
    cmoe_template_variables: templateVariables,
    cmoe_sms_gateway_providers: smsProviders,
    cmoe_sms_gateway_configurations: smsConfigs,
    cmoe_sms_messages: smsMessages,
    cmoe_sms_delivery_logs: smsLogs,
    cmoe_notification_groups: notificationGroups,
    cmoe_notification_preferences: notificationPreferences,
    cmoe_platform_notifications: platformNotifications,
    cmoe_notification_reads: notificationReads,
    cmoe_email_messages: emailMessages,
    cmoe_email_attachments: emailAttachments,
    cmoe_email_delivery_logs: emailDeliveryLogs,
    cmoe_communication_rules: commRules,
    cmoe_delivery_policies: deliveryPolicies,
    cmoe_message_queue: messageQueues,
    cmoe_retry_queue: retryQueues,
    cmoe_dead_letter_queue: deadLetterQueues,
    cmoe_communication_events: commEvents
  };
}
