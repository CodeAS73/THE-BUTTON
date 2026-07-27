import {
  DbState,
  ErbidspReport,
  ErbidspReportCategory,
  ErbidspReportGroup,
  ErbidspDashboard,
  ErbidspDashboardWidget,
  ErbidspKpi,
  ErbidspKpiTarget,
  ErbidspKpiResult,
  ErbidspReportSchedule,
  ErbidspAiReportSummary,
  ErbidspAiRecommendation,
  ErbidspAiAlert,
  ErbidspReportRun,
  ErbidspReportResult,
  ErbidspReportSubscription,
  ErbidspReportUsage,
  ErbidspDashboardUsage,
  ErbidspReportFeedback,
  ErbidspRegulatoryReport,
  ErbidspRegulatorySubmission,
  ErbidspExportFormat,
  ErbidspReportExport
} from '../types';

export const seedReportCategories: ErbidspReportCategory[] = [
  {
    id: 'rc-cat-01',
    category_code: 'FIN',
    category_name: 'Financial Ledger Reporting',
    description: 'Balance reconciliation, revenue breakdown, merchant service fees and settlements.'
  },
  {
    id: 'rc-cat-02',
    category_code: 'OPS',
    category_name: 'Operational Throughput',
    description: 'Fulfillment times, courier performance, warehousing latency, and order transition logs.'
  },
  {
    id: 'rc-cat-03',
    category_code: 'FRD',
    category_name: 'Risk & Counter-Fraud',
    description: 'AI model logs, blocked addresses, reputation signals, and velocity check audits.'
  },
  {
    id: 'rc-cat-04',
    category_code: 'COMP',
    category_name: 'Compliance & Audits',
    description: 'Anti-money laundering submissions, consumer protection registries, and SOC-2 scope logs.'
  }
];

export const seedReportGroups: ErbidspReportGroup[] = [
  {
    id: 'rg-grp-01',
    group_code: 'EXEC',
    group_name: 'Executive Leadership Summaries',
    description: 'Highly aggregated strategic metrics geared towards Board and C-Suite analysis.'
  },
  {
    id: 'rg-grp-02',
    group_code: 'LINE',
    group_name: 'Line Operations & Logistics',
    description: 'Granular logs and performance reviews for depot managers and logistics operators.'
  }
];

export const seedReports: ErbidspReport[] = [
  {
    id: 'rep-01',
    report_code: 'FIN_SETTLE_01',
    report_name: 'Escrow Settlement Performance',
    description: 'Full audit of daily buyer deposit hold periods, actual release latency, and total merchant payout volumes.',
    department: 'Finance',
    report_type: 'Financial',
    frequency: 'Daily',
    output_format: 'Excel',
    owner: 'Chief Financial Officer',
    status: 'Active',
    version: '1.2.0',
    created_at: '2026-07-01T08:00:00Z'
  },
  {
    id: 'rep-02',
    report_code: 'OPS_COURIER_02',
    report_name: 'Courier Dispatch and SLA Violations',
    description: 'Analysis of transit durations, last-mile delay frequencies, and contractual SLA penalties for shipping partners.',
    department: 'Operations',
    report_type: 'Logistics',
    frequency: 'Weekly',
    output_format: 'PDF',
    owner: 'VP of Global Logistics',
    status: 'Active',
    version: '2.0.1',
    created_at: '2026-07-03T09:00:00Z'
  },
  {
    id: 'rep-03',
    report_code: 'FRD_VELOCITY_03',
    report_name: 'AI Model Drift & False Positive Ratios',
    description: 'Measures telemetry rules engine accuracy, drift metrics for travel velocity assessments, and overrides triggered by operators.',
    department: 'Risk Management',
    report_type: 'Fraud',
    frequency: 'Real-time',
    output_format: 'JSON',
    owner: 'Head of Information Security',
    status: 'Active',
    version: '1.0.0',
    created_at: '2026-07-05T10:00:00Z'
  },
  {
    id: 'rep-04',
    report_code: 'COMP_AML_04',
    report_name: 'AML Suspicious Activity Log (SAR)',
    description: 'Legally required tracker log of transactions exceeding limit boundaries or exhibiting structured multi-wallet layout markers.',
    department: 'Compliance',
    report_type: 'Compliance',
    frequency: 'Monthly',
    output_format: 'XML',
    owner: 'Chief Compliance Officer',
    status: 'Active',
    version: '3.1.2',
    created_at: '2026-07-06T11:00:00Z'
  }
];

export const seedDashboards: ErbidspDashboard[] = [
  {
    id: 'dash-01',
    name: 'Executive Performance Control Room',
    code: 'EXEC_CTRL_DB',
    description: 'Unified operational cockpit summarizing revenue stream, user retention spikes, and platform risk ratios.',
    department: 'Executive Board',
    is_active: true,
    owner_id: 'user-01',
    created_at: '2026-07-01T08:30:00Z'
  },
  {
    id: 'dash-02',
    name: 'Logistics & Courier Delivery Dashboard',
    code: 'LOG_COURIER_DB',
    description: 'Real-time tracking of failed pickups, delivery conversion statistics, and geographic distribution hot spots.',
    department: 'Operations',
    is_active: true,
    owner_id: 'user-02',
    created_at: '2026-07-04T12:00:00Z'
  },
  {
    id: 'dash-03',
    name: 'AI Sentinel Risk Prevention Desk',
    code: 'AI_SENTINEL_DB',
    description: 'Continuous monitoring of fraud defense systems, anomalous traveler checks, and chargeback claims ratios.',
    department: 'Security Operations',
    is_active: true,
    owner_id: 'user-03',
    created_at: '2026-07-05T14:30:00Z'
  }
];

export const seedDashboardWidgets: ErbidspDashboardWidget[] = [
  {
    id: 'dwg-01',
    dashboard_id: 'dash-01',
    title: 'Daily Platform Escrow Pool (USD)',
    widget_type: 'KPI',
    data_source: 'SELECT SUM(balance) FROM escrow_pools',
    grid_position: 'col-span-4'
  },
  {
    id: 'dwg-02',
    dashboard_id: 'dash-01',
    title: 'Platform Transaction Volume Trend',
    widget_type: 'Chart',
    data_source: 'SELECT day, volume_usd FROM daily_aggregated_txs',
    grid_position: 'col-span-8'
  },
  {
    id: 'dwg-03',
    dashboard_id: 'dash-02',
    title: 'First-Attempt Courier Success Ratio',
    widget_type: 'KPI',
    data_source: 'SELECT count_met / count_all FROM courier_delivery_logs',
    grid_position: 'col-span-6'
  },
  {
    id: 'dwg-04',
    dashboard_id: 'dash-03',
    title: 'AI Automated Defensive Holds Triggered',
    widget_type: 'Table',
    data_source: 'SELECT count(id), rule_code FROM active_holds GROUP BY rule_code',
    grid_position: 'col-span-12'
  }
];

export const seedKpis: ErbidspKpi[] = [
  {
    id: 'kpi-01',
    name: 'Escrow Success and Settlement Rate',
    code: 'ESCROW_SETTLE_PCT',
    description: 'Percentage of initiated escrow holds successfully cleared and settled without operational mediation or active dispute triggers.',
    category: 'Escrow Performance',
    unit: 'Percentage'
  },
  {
    id: 'kpi-02',
    name: 'Average Last-Mile Dispatch SLA Deflection',
    code: 'LAST_MILE_DISPATCH_MINS',
    description: 'Average delay time in minutes measured from warehouse inventory checkout to actual shipping partner scanning event.',
    category: 'Logistics',
    unit: 'Minutes'
  },
  {
    id: 'kpi-03',
    name: 'AI Fraud Block Confidence Accuracy',
    code: 'AI_FRAUD_ACCURACY_PCT',
    description: 'Evaluated accuracy percentage of AI defense algorithms in preventing authentic account balance takeovers.',
    category: 'Risk Prevention',
    unit: 'Percentage'
  }
];

export const seedKpiTargets: ErbidspKpiTarget[] = [
  {
    id: 'kpt-01',
    kpi_id: 'kpi-01',
    target_value: 99.25,
    timeframe: 'Monthly',
    effective_date: '2026-07-01'
  },
  {
    id: 'kpt-02',
    kpi_id: 'kpi-02',
    target_value: 15.00,
    timeframe: 'Weekly',
    effective_date: '2026-07-01'
  },
  {
    id: 'kpt-03',
    kpi_id: 'kpi-03',
    target_value: 98.75,
    timeframe: 'Quarterly',
    effective_date: '2026-07-01'
  }
];

export const seedKpiResults: ErbidspKpiResult[] = [
  {
    id: 'kpr-01',
    kpi_id: 'kpi-01',
    actual_value: 99.42,
    variance_value: 0.17,
    measured_at: '2026-07-15T23:59:00Z',
    status: 'Met'
  },
  {
    id: 'kpr-02',
    kpi_id: 'kpi-02',
    actual_value: 23.40,
    variance_value: -8.40,
    measured_at: '2026-07-14T23:59:00Z',
    status: 'Warning'
  },
  {
    id: 'kpr-03',
    kpi_id: 'kpi-03',
    actual_value: 98.81,
    variance_value: 0.06,
    measured_at: '2026-07-12T23:59:00Z',
    status: 'Met'
  }
];

export const seedReportSchedules: ErbidspReportSchedule[] = [
  {
    id: 'rsc-01',
    report_id: 'rep-01',
    schedule_name: 'Daily Escrow Settlement Cron',
    cron_expression: '0 0 * * *',
    frequency: 'Daily',
    next_run_at: '2026-07-17T00:00:00Z',
    is_active: true
  },
  {
    id: 'rsc-02',
    report_id: 'rep-02',
    schedule_name: 'Weekly Courier Dispatch Audit',
    cron_expression: '0 8 * * 1',
    frequency: 'Weekly',
    next_run_at: '2026-07-20T08:00:00Z',
    is_active: true
  }
];

export const seedReportRuns: ErbidspReportRun[] = [
  {
    id: 'run-01',
    report_id: 'rep-01',
    requested_by: 'user-01',
    status: 'Success',
    started_at: '2026-07-16T01:00:00Z',
    completed_at: '2026-07-16T01:00:05Z',
    duration_ms: 5410
  },
  {
    id: 'run-02',
    report_id: 'rep-02',
    requested_by: 'user-02',
    status: 'Success',
    started_at: '2026-07-15T08:00:00Z',
    completed_at: '2026-07-15T08:00:12Z',
    duration_ms: 12150
  },
  {
    id: 'run-03',
    report_id: 'rep-03',
    requested_by: 'user-03',
    status: 'Failed',
    started_at: '2026-07-16T04:12:00Z',
    completed_at: '2026-07-16T04:12:02Z',
    duration_ms: 2100
  }
];

export const seedReportResults: ErbidspReportResult[] = [
  {
    id: 'res-01',
    run_id: 'run-01',
    row_count: 324,
    data_json: JSON.stringify([
      { date: '2026-07-15', total_escrow_held: 1250400, settled_amount: 1198500, status: 'Completed' },
      { date: '2026-07-16', total_escrow_held: 1342000, settled_amount: 1210000, status: 'In-progress' }
    ]),
    created_at: '2026-07-16T01:00:05Z'
  },
  {
    id: 'res-02',
    run_id: 'run-02',
    row_count: 45,
    data_json: JSON.stringify([
      { courier: 'FlashExpress', total_packages: 1200, delay_rate: '1.4%', sla_violations: 2 },
      { courier: 'DirectShip', total_packages: 890, delay_rate: '4.8%', sla_violations: 11 }
    ]),
    created_at: '2026-07-15T08:00:12Z'
  }
];

export const seedAiReportSummaries: ErbidspAiReportSummary[] = [
  {
    id: 'ais-01',
    report_id: 'rep-01',
    summary_text: 'The platform escrow settlement rate remains highly robust, operating with 0.17% positive variance over our baseline target. A slight 2.1% spike in release latency was observed on Tuesday, likely correlated with high volume checkout loads from the Flash Sale Campaign. Core ledger accuracy is measured at 100%.',
    confidence_level: 98.50,
    supporting_metrics: JSON.stringify({ accuracy_score: 1.0, data_points_evaluated: 2450, variance: '+0.17%' }),
    created_at: '2026-07-16T01:05:00Z'
  },
  {
    id: 'ais-02',
    report_id: 'rep-02',
    summary_text: 'Courier dispatch statistics indicate that DirectShip has crossed our Warning threshold with a 4.8% SLA delay frequency. Operational recommendation is to route 15% of suburban zone orders to FlashExpress until dispatch velocity stabilizes.',
    confidence_level: 92.10,
    supporting_metrics: JSON.stringify({ delay_deviation: '+3.4%', critical_regions: ['Zone B-4', 'Zone S-1'] }),
    created_at: '2026-07-15T08:10:00Z'
  }
];

export const seedAiRecommendations: ErbidspAiRecommendation[] = [
  {
    id: 'rec-01',
    report_id: 'rep-01',
    recommendation_text: 'Optimize the automated cron script that triggers release queries. Distribute payload checks across three distinct hours to prevent DB lock queues.',
    priority: 'Low'
  },
  {
    id: 'rec-02',
    report_id: 'rep-02',
    recommendation_text: 'Reduce volume allocation to DirectShip in Southern sectors by 10% next Monday to enforce service quality guidelines.',
    priority: 'High'
  }
];

export const seedAiAlerts: ErbidspAiAlert[] = [
  {
    id: 'alt-01',
    alert_title: 'Anomalous Transaction Grouping Detected',
    alert_description: 'An AI-triggered alert found 8 distinct buyer accounts making rapid escrow payments to the same merchant within 45 seconds.',
    anomaly_score: 94.20,
    triggered_at: '2026-07-16T04:30:00Z'
  },
  {
    id: 'alt-02',
    alert_title: 'Last-Mile SLA Spike Event',
    alert_description: 'A sudden warehouse congestion event at Hub 4 has delayed 85 dispatches beyond the standard 2-hour queue limit.',
    anomaly_score: 78.50,
    triggered_at: '2026-07-15T18:15:00Z'
  }
];

export const seedReportSubscriptions: ErbidspReportSubscription[] = [
  {
    id: 'sub-01',
    user_id: 'user-01',
    report_id: 'rep-01',
    subscription_type: 'Executive',
    is_active: true
  },
  {
    id: 'sub-02',
    user_id: 'user-02',
    report_id: 'rep-02',
    subscription_type: 'Department',
    is_active: true
  }
];

export const seedReportUsage: ErbidspReportUsage[] = [
  {
    id: 'usg-rep-01',
    report_id: 'rep-01',
    user_id: 'user-01',
    view_count: 142,
    last_accessed_at: '2026-07-16T04:45:00Z'
  },
  {
    id: 'usg-rep-02',
    report_id: 'rep-02',
    user_id: 'user-02',
    view_count: 89,
    last_accessed_at: '2026-07-15T14:30:00Z'
  }
];

export const seedDashboardUsage: ErbidspDashboardUsage[] = [
  {
    id: 'usg-dash-01',
    dashboard_id: 'dash-01',
    user_id: 'user-01',
    view_count: 310,
    last_accessed_at: '2026-07-16T05:00:00Z'
  },
  {
    id: 'usg-dash-02',
    dashboard_id: 'dash-02',
    user_id: 'user-02',
    view_count: 185,
    last_accessed_at: '2026-07-16T03:30:00Z'
  }
];

export const seedReportFeedback: ErbidspReportFeedback[] = [
  {
    id: 'fdb-01',
    report_id: 'rep-01',
    user_id: 'user-01',
    rating: 5,
    comments: 'Perfect resolution of escrow pools, provides quick look into active funds.',
    created_at: '2026-07-10T14:00:00Z'
  },
  {
    id: 'fdb-02',
    report_id: 'rep-02',
    user_id: 'user-02',
    rating: 4,
    comments: 'Very detailed breakdown. Adding historical chart comparisons would be even better.',
    created_at: '2026-07-12T09:30:00Z'
  }
];

export const seedRegulatoryReports: ErbidspRegulatoryReport[] = [
  {
    id: 'reg-01',
    name: 'Platform Anti-Money Laundering & Limit Audits',
    authority: 'Financial Conduct Authority (FCA)',
    frequency: 'Quarterly'
  },
  {
    id: 'reg-02',
    name: 'Consumer Escrow Protection Ledger Evidence',
    authority: 'Consumer Protection Bureau (CPB)',
    frequency: 'Semi-Annually'
  }
];

export const seedRegulatorySubmissions: ErbidspRegulatorySubmission[] = [
  {
    id: 'subm-01',
    report_id: 'reg-01',
    submission_date: '2026-06-30',
    status: 'Accepted',
    evidence_url: 'https://telemetry.safebuy.internal/compliance/fca_q2_2026.pdf'
  },
  {
    id: 'subm-02',
    report_id: 'reg-02',
    submission_date: '2026-07-15',
    status: 'Submitted',
    evidence_url: 'https://telemetry.safebuy.internal/compliance/cpb_hold_evidence_2026.pdf'
  }
];

export const seedExportFormats: ErbidspExportFormat[] = [
  { id: 'fmt-01', format_name: 'PDF', mime_type: 'application/pdf' },
  { id: 'fmt-02', format_name: 'Excel', mime_type: 'application/vnd.ms-excel' },
  { id: 'fmt-03', format_name: 'CSV', mime_type: 'text/csv' },
  { id: 'fmt-04', format_name: 'JSON', mime_type: 'application/json' },
  { id: 'fmt-05', format_name: 'XML', mime_type: 'application/xml' }
];

export const seedReportExports: ErbidspReportExport[] = [
  {
    id: 'exp-01',
    report_id: 'rep-01',
    export_format_id: 'fmt-02',
    file_size_bytes: 412000,
    download_url: '/api/v1/erbidsp/exports/rep_01_escrow_july15.xlsx',
    created_at: '2026-07-16T01:05:00Z'
  },
  {
    id: 'exp-02',
    report_id: 'rep-02',
    export_format_id: 'fmt-01',
    file_size_bytes: 1850000,
    download_url: '/api/v1/erbidsp/exports/rep_02_couriers_week28.pdf',
    created_at: '2026-07-15T08:15:00Z'
  }
];

export const enrichDbStateWithErbidsp = (dbState: DbState): DbState => {
  return {
    ...dbState,
    erbidsp_reports: [...seedReports],
    erbidsp_report_categories: [...seedReportCategories],
    erbidsp_report_groups: [...seedReportGroups],
    erbidsp_report_versions: [
      {
        id: 'ver-01',
        report_id: 'rep-01',
        version_number: 1,
        sql_query: 'SELECT date, total_escrow_held, settled_amount, status FROM daily_escrow_flows;',
        parameters_config: '{}',
        updated_by: 'user-admin',
        created_at: '2026-07-16T01:00:00Z'
      }
    ],
    erbidsp_dashboards: [...seedDashboards],
    erbidsp_dashboard_widgets: [...seedDashboardWidgets],
    erbidsp_dashboard_layouts: [
      {
        id: 'lay-01',
        dashboard_id: 'dash-01',
        columns_count: 12,
        theme_name: 'Slate-Premium'
      }
    ],
    erbidsp_kpis: [...seedKpis],
    erbidsp_kpi_targets: [...seedKpiTargets],
    erbidsp_kpi_results: [...seedKpiResults],
    erbidsp_report_schedules: [...seedReportSchedules],
    erbidsp_report_recipients: [
      {
        id: 'recip-01',
        schedule_id: 'rsc-01',
        user_id: 'user-admin',
        email: 'andrewsiyoi@gmail.com',
        delivery_channel: 'Email'
      }
    ],
    erbidsp_report_delivery_history: [
      {
        id: 'dh-01',
        schedule_id: 'rsc-01',
        delivered_at: '2026-07-16T00:00:00Z',
        status: 'Success',
        error_message: null
      }
    ],
    erbidsp_report_parameters: [
      {
        id: 'prm-01',
        report_id: 'rep-01',
        name: 'start_date',
        data_type: 'Date',
        default_value: '2026-07-01'
      }
    ],
    erbidsp_parameter_templates: [
      {
        id: 'tmpl-01',
        name: 'Standard Financial Filter',
        config_json: JSON.stringify({ dates: 'last_30_days', department: 'Finance' })
      }
    ],
    erbidsp_saved_filters: [
      {
        id: 'svf-01',
        user_id: 'user-admin',
        report_id: 'rep-01',
        filter_name: 'July Escrows',
        filter_values: JSON.stringify({ start_date: '2026-07-01', end_date: '2026-07-31' })
      }
    ],
    erbidsp_report_runs: [...seedReportRuns],
    erbidsp_report_execution_logs: [
      {
        id: 'runlog-01',
        run_id: 'run-01',
        log_level: 'Info',
        message: 'Successfully finished mapping records from ledger telemetry.',
        created_at: '2026-07-16T01:00:05Z'
      }
    ],
    erbidsp_report_results: [...seedReportResults],
    erbidsp_bi_models: [
      {
        id: 'bm-01',
        name: 'Escrow Volume Autoregressive Forecast',
        model_type: 'SARIMAX',
        description: 'Time-series model predicting daily escrow pool sizes with 95% confidence intervals.'
      }
    ],
    erbidsp_analytical_views: [
      {
        id: 'anv-01',
        view_name: 'v_escrow_settlement_summary',
        sql_definition: 'CREATE VIEW v_escrow_settlement_summary AS SELECT ...'
      }
    ],
    erbidsp_trend_analysis: [
      {
        id: 'ta-01',
        metric_name: 'Total Daily Active Escrow Volume',
        trend_direction: 'Up',
        measured_over: 'Last 30 Days'
      }
    ],
    erbidsp_forecasting_results: [
      {
        id: 'fc-01',
        metric_name: 'Expected Escrow Inflow',
        forecast_value: 1450000.00,
        confidence_lower: 1390000.00,
        confidence_upper: 1510000.00,
        target_date: '2026-07-20'
      }
    ],
    erbidsp_ai_report_summaries: [...seedAiReportSummaries],
    erbidsp_ai_recommendations: [...seedAiRecommendations],
    erbidsp_ai_alerts: [...seedAiAlerts],
    erbidsp_regulatory_reports: [...seedRegulatoryReports],
    erbidsp_regulatory_submissions: [...seedRegulatorySubmissions],
    erbidsp_submission_history: [
      {
        id: 'sh-01',
        submission_id: 'subm-02',
        status_changed_to: 'Submitted',
        notes: 'Signed and transmitted with escrow audit attachment.',
        changed_at: '2026-07-15T10:00:00Z'
      }
    ],
    erbidsp_report_exports: [...seedReportExports],
    erbidsp_export_formats: [...seedExportFormats],
    erbidsp_export_history: [
      {
        id: 'eh-01',
        export_id: 'exp-01',
        downloaded_by: 'user-admin',
        downloaded_at: '2026-07-16T01:10:00Z'
      }
    ],
    erbidsp_report_subscriptions: [...seedReportSubscriptions],
    erbidsp_subscription_preferences: [
      {
        id: 'sp-01',
        subscription_id: 'sub-01',
        receive_time: '08:00:00',
        notification_channel: 'Email'
      }
    ],
    erbidsp_report_usage: [...seedReportUsage],
    erbidsp_dashboard_usage: [...seedDashboardUsage],
    erbidsp_report_feedback: [...seedReportFeedback]
  };
};
