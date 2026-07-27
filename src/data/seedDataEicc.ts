import {
  DbState,
  EiccExecutiveDashboard,
  EiccDashboardLayout,
  EiccDashboardSection,
  EiccDashboardWidget,
  EiccWidgetDataSource,
  EiccDashboardTemplate,
  EiccDashboardTheme,
  EiccAlertPriority,
  EiccExecutiveAlert,
  EiccAlertSubscription,
  EiccAlertAcknowledgement,
  EiccAiExecutiveBriefing,
  EiccAiDailyReport,
  EiccAiWeeklyReport,
  EiccAiMonthlyReport
} from '../types';

export const seedExecutiveDashboards: EiccExecutiveDashboard[] = [
  {
    id: 'eicc-db-01',
    dashboard_code: 'EICC_EXEC_CTRL_ROOM',
    dashboard_name: 'C-Suite Executive Intelligence Room',
    description: 'Central command board displaying live Gross Merchandise Value, wallet liquidity reserves, active litigation dispute rates, and service SLA percentages.',
    department: 'Executive Board',
    audience: 'Board & Executives',
    refresh_interval_secs: 30,
    status: 'Active',
    owner_id: 'user-01',
    created_at: '2026-07-01T08:00:00Z',
    updated_at: '2026-07-16T00:00:00Z'
  },
  {
    id: 'eicc-db-02',
    dashboard_code: 'EICC_OPS_CONTROL',
    dashboard_name: 'Ecosystem Operations Center',
    description: 'Real-time telemetry pipeline monitoring couriers, active picker queues, dispatch delays, and last-mile SLA delivery thresholds.',
    department: 'Global Operations',
    audience: 'Operations Directors',
    refresh_interval_secs: 15,
    status: 'Active',
    owner_id: 'user-02',
    created_at: '2026-07-02T10:00:00Z',
    updated_at: '2026-07-16T02:00:00Z'
  }
];

export const seedDashboardLayouts: EiccDashboardLayout[] = [
  {
    id: 'eicc-lay-01',
    dashboard_id: 'eicc-db-01',
    columns_count: 12,
    density_level: 'Compact',
    created_at: '2026-07-01T08:05:00Z'
  }
];

export const seedDashboardSections: EiccDashboardSection[] = [
  {
    id: 'eicc-sec-01',
    dashboard_id: 'eicc-db-01',
    section_name: 'Financial Liquidity & Volume Traces',
    display_order: 1,
    is_collapsible: false,
    created_at: '2026-07-01T08:10:00Z'
  },
  {
    id: 'eicc-sec-02',
    dashboard_id: 'eicc-db-01',
    section_name: 'Trust Score & AI Risk Safeguards',
    display_order: 2,
    is_collapsible: true,
    created_at: '2026-07-01T08:15:00Z'
  }
];

export const seedDashboardWidgets: EiccDashboardWidget[] = [
  {
    id: 'eicc-wdg-01',
    section_id: 'eicc-sec-01',
    widget_code: 'WDG_LIVE_GMV',
    title: 'Gross Merchandise Value Velocity',
    widget_type: 'KPI_Metric',
    size_span: 'col-span-4',
    created_at: '2026-07-01T08:20:00Z'
  },
  {
    id: 'eicc-wdg-02',
    section_id: 'eicc-sec-01',
    widget_code: 'WDG_ESCROW_RATIO',
    title: 'Escrow Pool Release Timeline',
    widget_type: 'Trend_Chart',
    size_span: 'col-span-8',
    created_at: '2026-07-01T08:25:00Z'
  }
];

export const seedWidgetDataSources: EiccWidgetDataSource[] = [
  {
    id: 'eicc-wds-01',
    widget_id: 'eicc-wdg-01',
    query_type: 'PostgreSQL_Query',
    sql_query: 'SELECT SUM(settled_amount) FROM daily_escrow_flows WHERE status = \'-Settled-\';',
    refresh_strategy: 'Auto_Interval',
    created_at: '2026-07-01T08:30:00Z'
  }
];

export const seedDashboardTemplates: EiccDashboardTemplate[] = [
  {
    id: 'eicc-tmpl-01',
    template_name: 'C-Suite Operational Sentinel',
    category: 'Operations',
    layout_blueprint: JSON.stringify({ widgets: ['WDG_LIVE_GMV', 'WDG_ESCROW_RATIO'] }),
    created_at: '2026-07-01T08:35:00Z'
  }
];

export const seedDashboardThemes: EiccDashboardTheme[] = [
  {
    id: 'eicc-thm-01',
    theme_name: 'Slate-Premium-Executive',
    primary_color: '#0D9488',
    background_color: '#0F172A',
    accent_color: '#8B5CF6',
    is_dark_mode: true,
    created_at: '2026-07-01T08:40:00Z'
  }
];

export const seedAlertPriorities: EiccAlertPriority[] = [
  { id: 'ap-01', level_name: 'Low', color_hex: '#10B981', escalation_timeout_mins: 120 },
  { id: 'ap-02', level_name: 'Medium', color_hex: '#F59E0B', escalation_timeout_mins: 60 },
  { id: 'ap-03', level_name: 'High', color_hex: '#EF4444', escalation_timeout_mins: 30 },
  { id: 'ap-04', level_name: 'Critical', color_hex: '#7F1D1D', escalation_timeout_mins: 15 }
];

export const seedExecutiveAlerts: EiccExecutiveAlert[] = [
  {
    id: 'eicc-al-01',
    alert_title: 'Anomalous High-Value Escrow Release Backlog Detected',
    description: 'PostgreSQL operational telemetry reports 28 high-value ($20k+) transactions are pending manual dual-signature security clearance past the standard 4-hour SLA buffer.',
    priority_level: 'High',
    source_module: 'Safe Buy Escrow Isolator',
    is_acknowledged: false,
    assigned_to: 'user-01',
    triggered_at: '2026-07-16T01:00:00Z'
  },
  {
    id: 'eicc-al-02',
    alert_title: 'Mombasa Warehouse Depot Dispatch Saturation',
    description: 'SLA delivery threshold drop recorded in Mombasa Depot. Live courier queues exceed 45 minutes with a corresponding increase in delivery exception reports.',
    priority_level: 'Medium',
    source_module: 'Safe Buy Logistics Command',
    is_acknowledged: false,
    assigned_to: 'user-02',
    triggered_at: '2026-07-16T02:30:00Z'
  },
  {
    id: 'eicc-al-03',
    alert_title: 'PSP Network Outage - Settlement Delay Exception',
    description: 'API gateway detected socket timeouts communicating with primary settlement PSP. 142 bulk merchant payments currently rerouted to backup liquidity reserve wallet.',
    priority_level: 'Critical',
    source_module: 'Safe Buy Settlement Registry',
    is_acknowledged: false,
    assigned_to: null,
    triggered_at: '2026-07-16T04:45:00Z'
  }
];

export const seedAlertSubscriptions: EiccAlertSubscription[] = [
  {
    id: 'eicc-sub-01',
    user_id: 'user-01',
    alert_channel: 'In_App_Banner',
    minimum_priority: 'High',
    is_active: true,
    created_at: '2026-07-01T09:00:00Z'
  }
];

export const seedAlertAcknowledgements: EiccAlertAcknowledgement[] = [
  {
    id: 'eicc-ack-01',
    alert_id: 'eicc-al-01',
    acknowledged_by: 'user-01',
    notes: 'Manually expedited auditing procedures for the top 5 largest pending holdings. Initiated ledger release verification.',
    acknowledged_at: '2026-07-16T01:35:00Z'
  }
];

export const seedAiExecutiveBriefings: EiccAiExecutiveBriefing[] = [
  {
    id: 'eicc-br-01',
    briefing_title: 'Safe Buy Strategic Board Briefing',
    briefing_type: 'Morning_Briefing',
    narrative_summary: 'Platform performance indicators remain positive with an aggregated GMV inflow of $4.1M across enterprise nodes. Last-mile carrier integration has optimized average release buffers from 3.2 days to 2.9 days. However, the Mombasa logistics hub is showing signs of buffer stress, with dispatch times deteriorating from 12 minutes to 34 minutes. We recommend selective incentive multipliers for couriers in the Mombasa sector to clear the queuing backlog.',
    achievements: JSON.stringify(['Aggregated GMV exceeded $4.1M targets', 'Courier completion rate reached 99.4%', 'Fraud alerts decreased by 14%']),
    risks_identified: JSON.stringify(['Mombasa depot latency exceeded SLA threshold', 'API payment gateway socket failures (PSP Outage)', 'High-value manual release backlog']),
    confidence_score: 98.50,
    created_at: '2026-07-16T05:00:00Z'
  }
];

export const seedAiDailyReports: EiccAiDailyReport[] = [
  {
    id: 'eicc-rep-01',
    briefing_id: 'eicc-br-01',
    generated_date: '2026-07-16',
    kpi_deltas: JSON.stringify({ gmv_change_pct: 14.2, dispute_change_pct: -4.8, active_buyers_change_pct: 8.9 }),
    created_at: '2026-07-16T05:05:00Z'
  }
];

export const seedAiWeeklyReports: EiccAiWeeklyReport[] = [
  {
    id: 'eicc-wk-01',
    briefing_id: 'eicc-br-01',
    start_date: '2026-07-10',
    end_date: '2026-07-16',
    strategic_opportunities: JSON.stringify(['Introduce instant escrow release options for Platinum-tier merchants', 'Orchestrate multi-carrier dispatch routing logic in Nairobi region']),
    created_at: '2026-07-16T05:10:00Z'
  }
];

export const seedAiMonthlyReports: EiccAiMonthlyReport[] = [
  {
    id: 'eicc-mo-01',
    briefing_id: 'eicc-br-01',
    reported_month: 'July 2026',
    governance_audit_summary: 'Ecosystem security audits confirm 100% policy compliance on multi-signature admin actions. No un-authorized privilege escalations detected across user identity tables.',
    created_at: '2026-07-16T05:15:00Z'
  }
];

export const enrichDbStateWithEicc = (dbState: DbState): DbState => {
  return {
    ...dbState,
    eicc_executive_dashboards: [...seedExecutiveDashboards],
    eicc_dashboard_layouts: [...seedDashboardLayouts],
    eicc_dashboard_sections: [...seedDashboardSections],
    eicc_dashboard_widgets: [...seedDashboardWidgets],
    eicc_widget_data_sources: [...seedWidgetDataSources],
    eicc_dashboard_templates: [...seedDashboardTemplates],
    eicc_dashboard_themes: [...seedDashboardThemes],
    eicc_executive_alerts: [...seedExecutiveAlerts],
    eicc_alert_priorities: [...seedAlertPriorities],
    eicc_alert_subscriptions: [...seedAlertSubscriptions],
    eicc_alert_acknowledgements: [...seedAlertAcknowledgements],
    eicc_ai_executive_briefings: [...seedAiExecutiveBriefings],
    eicc_ai_daily_reports: [...seedAiDailyReports],
    eicc_ai_weekly_reports: [...seedAiWeeklyReports],
    eicc_ai_monthly_reports: [...seedAiMonthlyReports]
  };
};
