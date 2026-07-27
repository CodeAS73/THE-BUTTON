import {
  DbState,
  EnmsNotificationPriority,
  EnmsNotificationCategory,
  EnmsNotification,
  EnmsNotificationStatusHistory,
  EnmsNotificationRecipient,
  EnmsNotificationGroup,
  EnmsDepartmentNotification,
  EnmsRoleNotification,
  EnmsUserNotification,
  EnmsNotificationRead,
  EnmsNotificationAcknowledgement,
  EnmsNotificationDismissal,
  EnmsNotificationAction,
  EnmsNotificationActionHistory,
  EnmsNotificationEscalation,
  EnmsEscalationRule,
  EnmsEscalationLevel,
  EnmsEscalationHistory,
  EnmsNotificationPreference,
  EnmsNotificationSubscription,
  EnmsNotificationQuietHours,
  EnmsNotificationEvent,
  EnmsNotificationGenerator,
  EnmsNotificationTemplate,
  EnmsNotificationDashboardWidget,
  EnmsNotificationMetrics,
  EnmsNotificationResponseTime,
  EnmsNotificationResolutionMetrics,
  EnmsAuditLog
} from '../types';

export function enrichDbStateWithEnms(state: DbState): DbState {
  const priorities: EnmsNotificationPriority[] = [
    { priority_code: 'CRITICAL', priority_name: 'Immediate Life/Fund Emergency Threat', is_critical: true },
    { priority_code: 'HIGH', priority_name: 'High Critical Business Operations SLA', is_critical: true },
    { priority_code: 'MEDIUM', priority_name: 'Medium Standard Lifecycle Management', is_critical: false },
    { priority_code: 'LOW', priority_name: 'Low General Activity & Promotions', is_critical: false }
  ];

  const categories: EnmsNotificationCategory[] = [
    { category_code: 'SECURITY', category_name: 'Identity Theft, Fraud & Security Threats', description: 'Triggered upon multi-factor bypass, velocity alert breaches, or blacklisted IP events.' },
    { category_code: 'FINANCE', category_name: 'Financial Ledger & Ledger Dispute Alerts', description: 'Triggers when a disbursement errors, or wallet threshold breaches occurs.' },
    { category_code: 'ESCROW', category_name: 'Escrow Lock & Multi-Signature Operations', description: 'Triggers when funds are confirmed locked or ready for mutual dispute releases.' },
    { category_code: 'LOGISTICS', category_name: 'Logistics Courier Telemetry Incidents', description: 'Triggered when a rider diverges from geo-routing or reports structural packet damage.' },
    { category_code: 'CRM', category_name: 'CRM Customer Case Case & Ticket Escapes', description: 'Triggers when standard user queries exceed SLA timelines without resolution.' }
  ];

  const rules: EnmsEscalationRule[] = [
    { id: 'er-sec-1', rule_name: 'Fraud AML SLA Escalation Rule', category_code: 'SECURITY', priority_code: 'CRITICAL', threshold_minutes: 10, max_escalation_level: 3, is_enabled: true },
    { id: 'er-fin-1', rule_name: 'Failed Settlement Operational Routing', category_code: 'FINANCE', priority_code: 'HIGH', threshold_minutes: 30, max_escalation_level: 2, is_enabled: true }
  ];

  const levels: EnmsEscalationLevel[] = [
    { id: 'el-sec-1-1', rule_id: 'er-sec-1', level_number: 1, target_department: 'Fraud', action_required: 'Initial investigator verification check.' },
    { id: 'el-sec-1-2', rule_id: 'er-sec-1', level_number: 2, target_department: 'Compliance', action_required: 'Manual account suspension override action.' },
    { id: 'el-sec-1-3', rule_id: 'er-sec-1', level_number: 3, target_department: 'Executives', action_required: 'Legal block & law enforcement report submission.' },
    { id: 'el-fin-1-1', rule_id: 'er-fin-1', level_number: 1, target_department: 'Finance', action_required: 'Settle attempt retries with failover provider.' },
    { id: 'el-fin-1-2', rule_id: 'er-fin-1', level_number: 2, target_department: 'Operations', action_required: 'Bank relationship manager escalation wire.' }
  ];

  const templates: EnmsNotificationTemplate[] = [
    { id: 'et-fraud-1', template_code: 'FRAUD_GEO_ALERT', title_template: 'IMMEDIATE Action Required: Speed Velocity Alert', body_template: 'A login request for user {{user_name}} was requested from {{country}} within {{minutes}} minutes of previous activity.', created_at: '2026-07-15T00:00:00Z' },
    { id: 'et-escrow-1', template_code: 'ESCROW_COMPROMISED', title_template: 'CRITICAL: Mutual Release Escrow Arbitration Needed', body_template: 'Escrow #{{escrow_id}} has been marked as disputed by both Merchant and Buyer. Active mediator assigned.', created_at: '2026-07-15T00:00:00Z' }
  ];

  const notifications: EnmsNotification[] = [
    {
      id: 'enms-n-101',
      notification_number: 'N-20260715-0001',
      title: 'CRITICAL: Impossible Velocity Attack Flagged',
      message: 'Impossible velocity transaction detected for User Alice Wanjiku. Account registered from Lagos, Nigeria within 4 minutes of a Nairobi transaction.',
      source_module: 'FRAUD',
      related_record_id: 'user-buyer',
      recipient_id: 'system-root',
      priority_code: 'CRITICAL',
      category_code: 'SECURITY',
      status: 'Escalated',
      due_date: '2026-07-15T13:10:00Z',
      expiry_date: '2026-07-22T00:00:00Z',
      created_at: '2026-07-15T12:50:00Z',
      updated_at: '2026-07-15T13:00:00Z'
    },
    {
      id: 'enms-n-102',
      notification_number: 'N-20260715-0002',
      title: 'Action Needed: Escrow Locked OMS-90123',
      message: 'Escrow locked for Order #OMS-90123. Total secured: KES 45,000. Merchant must ship within 24 hours to fulfill the delivery SLA.',
      source_module: 'ESCROW',
      related_record_id: 'OMS-9012301',
      recipient_id: 'user-merchant',
      priority_code: 'HIGH',
      category_code: 'ESCROW',
      status: 'New',
      due_date: '2026-07-16T12:00:00Z',
      expiry_date: '2026-08-15T00:00:00Z',
      created_at: '2026-07-15T12:45:00Z',
      updated_at: '2026-07-15T12:45:00Z'
    },
    {
      id: 'enms-n-103',
      notification_number: 'N-20260715-0003',
      title: 'Settlement Error: Bank Transfer Code #782',
      message: 'Payout settlement to Merchant branch #44 failed due to invalid swift routing format. Manual check verification is queued.',
      source_module: 'FINANCE',
      related_record_id: 'settlement-9811',
      recipient_id: 'system-root',
      priority_code: 'HIGH',
      category_code: 'FINANCE',
      status: 'Unread',
      due_date: null,
      expiry_date: null,
      created_at: '2026-07-15T12:30:00Z',
      updated_at: '2026-07-15T12:30:00Z'
    }
  ];

  const statusHistories: EnmsNotificationStatusHistory[] = [
    { id: 'nsh-1', notification_id: 'enms-n-101', status: 'New', changed_at: '2026-07-15T12:50:00Z', reason: 'Automatic rule trigger from Fraud Engine API', performed_by: 'fraud_sentinel' },
    { id: 'nsh-2', notification_id: 'enms-n-101', status: 'Escalated', changed_at: '2026-07-15T13:00:00Z', reason: 'SLA Limit of 10 minutes exceeded for Unread Critical security alerts.', performed_by: 'enms_escalator_cron' }
  ];

  const recipients: EnmsNotificationRecipient[] = [
    { id: 'nr-1', notification_id: 'enms-n-101', recipient_id: 'user-staff', recipient_type: 'Fraud', delivery_channel: 'Platform', dispatched_at: '2026-07-15T12:50:02Z' },
    { id: 'nr-2', notification_id: 'enms-n-101', recipient_id: 'user-staff', recipient_type: 'Fraud', delivery_channel: 'SMS', dispatched_at: '2026-07-15T12:50:05Z' }
  ];

  const departmentNotifications: EnmsDepartmentNotification[] = [
    { id: 'dn-1', notification_id: 'enms-n-101', department_name: 'Fraud', assigned_at: '2026-07-15T12:50:00Z' }
  ];

  const actions: EnmsNotificationAction[] = [
    { id: 'na-1', notification_id: 'enms-n-101', action_type: 'Investigate', action_url: '/security/anti-fraud/impossible-velocity/user-buyer', is_completed: false, completed_at: null, completed_by: null },
    { id: 'na-2', notification_id: 'enms-n-102', action_type: 'Resolve', action_url: '/escrow/OMS-9012301', is_completed: false, completed_at: null, completed_by: null }
  ];

  const preferences: EnmsNotificationPreference[] = [
    { id: 'np-enms-1', user_id: 'user-buyer', category_code: 'SECURITY', priority_code: 'CRITICAL', allow_platform: true, allow_email: true, allow_sms: true, allow_push: true, is_critical_override: true, updated_at: '2026-07-01T00:00:00Z' }
  ];

  const quietHours: EnmsNotificationQuietHours[] = [
    { id: 'qh-1', user_id: 'user-buyer', start_time: '22:00', end_time: '06:00', timezone: 'Africa/Nairobi', is_enabled: true }
  ];

  const widgets: EnmsNotificationDashboardWidget[] = [
    { id: 'w-1', widget_name: 'New Alerts', metric_type: 'NEW', display_value: '2', order_index: 0 },
    { id: 'w-2', widget_name: 'Escalated Issues', metric_type: 'ESCALATED', display_value: '1', order_index: 1 }
  ];

  const metrics: EnmsNotificationMetrics[] = [
    { id: 'm-1', department_name: 'Fraud', total_generated: 45, total_read: 44, total_acknowledged: 42, avg_response_time_seconds: 124 },
    { id: 'm-2', department_name: 'Finance', total_generated: 120, total_read: 115, total_acknowledged: 98, avg_response_time_seconds: 450 }
  ];

  const resolutionMetrics: EnmsNotificationResolutionMetrics[] = [
    { id: 'rm-1', category_code: 'SECURITY', total_resolved: 40, total_escalated: 5, avg_resolution_seconds: 520 }
  ];

  const enmsAudits: EnmsAuditLog[] = [
    { id: 'ea-1', notification_id: 'enms-n-101', action_type: 'CREATE', performed_by: 'fraud_sentinel', details: 'Notification N-20260715-0001 auto-generated from fraud payload.', created_at: '2026-07-15T12:50:00Z' },
    { id: 'ea-2', notification_id: 'enms-n-101', action_type: 'ESCALATE', performed_by: 'enms_escalator_cron', details: 'Escalated security notification #N-20260715-0001 to Level 1 Fraud Investigation.', created_at: '2026-07-15T13:00:00Z' }
  ];

  return {
    ...state,
    enms_notifications: notifications,
    enms_notification_status_history: statusHistories,
    enms_notification_categories: categories,
    enms_notification_priorities: priorities,
    enms_notification_recipients: recipients,
    enms_notification_groups: [],
    enms_department_notifications: departmentNotifications,
    enms_role_notifications: [],
    enms_user_notifications: [],
    enms_notification_reads: [],
    enms_notification_acknowledgements: [],
    enms_notification_dismissals: [],
    enms_notification_actions: actions,
    enms_notification_action_history: [],
    enms_notification_escalations: [],
    enms_escalation_rules: rules,
    enms_escalation_levels: levels,
    enms_escalation_history: [],
    enms_notification_preferences: preferences,
    enms_notification_subscriptions: [],
    enms_notification_quiet_hours: quietHours,
    enms_notification_events: [],
    enms_notification_generators: [],
    enms_notification_templates: templates,
    enms_notification_dashboard_widgets: widgets,
    enms_notification_summary: [],
    enms_notification_statistics: [],
    enms_notification_metrics: metrics,
    enms_notification_response_times: [],
    enms_notification_resolution_metrics: resolutionMetrics,
    enms_audit_logs: enmsAudits
  };
}
