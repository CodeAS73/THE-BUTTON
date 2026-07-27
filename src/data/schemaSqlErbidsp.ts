export interface SqlSection {
  title: string;
  sql: string;
}

export const sqlSectionsErbidsp: SqlSection[] = [
  {
    title: "1. Report Catalog Schema",
    sql: `-- Module 23: Enterprise Reporting, Business Intelligence & Decision Support Platform (ERBIDSP)

-- 1. Report Categories
CREATE TABLE IF NOT EXISTS erbidsp_report_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_code VARCHAR(100) UNIQUE NOT NULL,
    category_name VARCHAR(150) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. Report Groups
CREATE TABLE IF NOT EXISTS erbidsp_report_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_code VARCHAR(100) UNIQUE NOT NULL,
    group_name VARCHAR(150) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 3. Report Catalog
CREATE TABLE IF NOT EXISTS erbidsp_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_code VARCHAR(100) UNIQUE NOT NULL,
    report_name VARCHAR(200) NOT NULL,
    description TEXT,
    department VARCHAR(100) NOT NULL,
    report_type VARCHAR(30) NOT NULL CHECK (report_type IN ('Operational', 'Financial', 'Executive', 'Compliance', 'Fraud', 'AI', 'Logistics', 'CRM', 'HR', 'Merchant')),
    frequency VARCHAR(50) NOT NULL, -- e.g. Real-time, Daily, Weekly, Ad-hoc
    output_format VARCHAR(50) NOT NULL, -- e.g. PDF, Excel, HTML, JSON
    owner VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Active' CHECK (status IN ('Draft', 'Active', 'Deprecated')),
    version VARCHAR(30) NOT NULL DEFAULT '1.0.0',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 4. Report Versions
CREATE TABLE IF NOT EXISTS erbidsp_report_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES erbidsp_reports(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    sql_query TEXT NOT NULL,
    parameters_config JSONB NOT NULL,
    updated_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE (report_id, version_number)
);

CREATE INDEX IF NOT EXISTS idx_erbidsp_reports_code ON erbidsp_reports(report_code);
CREATE INDEX IF NOT EXISTS idx_erbidsp_reports_type ON erbidsp_reports(report_type);
`
  },
  {
    title: "2. Dashboards & Widget Configuration",
    sql: `-- 5. Dashboards Master
CREATE TABLE IF NOT EXISTS erbidsp_dashboards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    code VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    department VARCHAR(100) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    owner_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 6. Dashboard Widgets Config
CREATE TABLE IF NOT EXISTS erbidsp_dashboard_widgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dashboard_id UUID NOT NULL REFERENCES erbidsp_dashboards(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    widget_type VARCHAR(30) NOT NULL CHECK (widget_type IN ('Chart', 'KPI', 'Table', 'Summary')),
    data_source VARCHAR(250) NOT NULL,
    grid_position VARCHAR(50) NOT NULL, -- e.g., 'A1', 'col-span-6'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 7. Dashboard Layouts
CREATE TABLE IF NOT EXISTS erbidsp_dashboard_layouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dashboard_id UUID NOT NULL REFERENCES erbidsp_dashboards(id) ON DELETE CASCADE,
    columns_count INT NOT NULL DEFAULT 12,
    theme_name VARCHAR(100) DEFAULT 'Dark-Slate' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "3. KPI Management & Goals",
    sql: `-- 8. KPIs Definition
CREATE TABLE IF NOT EXISTS erbidsp_kpis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    code VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL, -- Recovery, Escrow, Delivery, Fraud, SLA
    unit VARCHAR(30) NOT NULL, -- Percentage, USD, Hours, Count
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 9. KPI Targets
CREATE TABLE IF NOT EXISTS erbidsp_kpi_targets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kpi_id UUID NOT NULL REFERENCES erbidsp_kpis(id) ON DELETE CASCADE,
    target_value DECIMAL(18,4) NOT NULL,
    timeframe VARCHAR(30) NOT NULL CHECK (timeframe IN ('Daily', 'Weekly', 'Monthly', 'Quarterly', 'Annual')),
    effective_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 10. KPI Results log
CREATE TABLE IF NOT EXISTS erbidsp_kpi_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kpi_id UUID NOT NULL REFERENCES erbidsp_kpis(id) ON DELETE CASCADE,
    actual_value DECIMAL(18,4) NOT NULL,
    variance_value DECIMAL(18,4) NOT NULL,
    measured_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(30) NOT NULL CHECK (status IN ('Met', 'Missed', 'Warning')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_erbidsp_kpi_code ON erbidsp_kpis(code);
`
  },
  {
    title: "4. Report Scheduling & Subscriptions",
    sql: `-- 11. Report Schedules
CREATE TABLE IF NOT EXISTS erbidsp_report_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES erbidsp_reports(id) ON DELETE CASCADE,
    schedule_name VARCHAR(150) NOT NULL,
    cron_expression VARCHAR(100) NOT NULL,
    frequency VARCHAR(30) NOT NULL CHECK (frequency IN ('Hourly', 'Daily', 'Weekly', 'Monthly', 'Quarterly', 'Annual', 'Event-triggered')),
    next_run_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 12. Report Recipients
CREATE TABLE IF NOT EXISTS erbidsp_report_recipients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    schedule_id UUID NOT NULL REFERENCES erbidsp_report_schedules(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    email VARCHAR(255) NOT NULL,
    delivery_channel VARCHAR(30) NOT NULL CHECK (delivery_channel IN ('Email', 'In-app', 'Secure download', 'API', 'Webhook')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 13. Report Delivery History
CREATE TABLE IF NOT EXISTS erbidsp_report_delivery_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    schedule_id UUID NOT NULL REFERENCES erbidsp_report_schedules(id) ON DELETE CASCADE,
    delivered_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(30) NOT NULL CHECK (status IN ('Success', 'Failed')),
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "5. Report Run Execution & Parameters",
    sql: `-- 14. Report Parameters
CREATE TABLE IF NOT EXISTS erbidsp_report_parameters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES erbidsp_reports(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    data_type VARCHAR(50) NOT NULL, -- Date, VARCHAR, INT, etc.
    default_value TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 15. Parameter Templates
CREATE TABLE IF NOT EXISTS erbidsp_parameter_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL UNIQUE,
    config_json JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 16. Saved Filters
CREATE TABLE IF NOT EXISTS erbidsp_saved_filters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    report_id UUID NOT NULL REFERENCES erbidsp_reports(id) ON DELETE CASCADE,
    filter_name VARCHAR(150) NOT NULL,
    filter_values JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 17. Report Runs / Executions
CREATE TABLE IF NOT EXISTS erbidsp_report_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES erbidsp_reports(id) ON DELETE CASCADE,
    requested_by UUID NOT NULL,
    status VARCHAR(30) NOT NULL CHECK (status IN ('Pending', 'Running', 'Success', 'Failed')),
    started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE,
    duration_ms INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 18. Report Run Logs
CREATE TABLE IF NOT EXISTS erbidsp_report_execution_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id UUID NOT NULL REFERENCES erbidsp_report_runs(id) ON DELETE CASCADE,
    log_level VARCHAR(20) NOT NULL CHECK (log_level IN ('Info', 'Warning', 'Error')),
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 19. Report Results Cached Storage
CREATE TABLE IF NOT EXISTS erbidsp_report_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id UUID NOT NULL REFERENCES erbidsp_report_runs(id) ON DELETE CASCADE,
    row_count INT NOT NULL,
    data_json JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "6. Business Intelligence & Predictions",
    sql: `-- 20. BI Analytical Models
CREATE TABLE IF NOT EXISTS erbidsp_bi_models (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    model_type VARCHAR(100) NOT NULL, -- LinearRegression, SARIMA, XGBoost
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 21. Analytical Views Registry
CREATE TABLE IF NOT EXISTS erbidsp_analytical_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    view_name VARCHAR(150) UNIQUE NOT NULL,
    sql_definition TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 22. Historical Trend Analysis
CREATE TABLE IF NOT EXISTS erbidsp_trend_analysis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    metric_name VARCHAR(150) NOT NULL,
    trend_direction VARCHAR(20) NOT NULL CHECK (trend_direction IN ('Up', 'Down', 'Stable')),
    measured_over VARCHAR(100) NOT NULL, -- e.g. 'Last 30 Days'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 23. Analytical Forecasting Results
CREATE TABLE IF NOT EXISTS erbidsp_forecasting_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    metric_name VARCHAR(150) NOT NULL,
    forecast_value DECIMAL(18,4) NOT NULL,
    confidence_lower DECIMAL(18,4) NOT NULL,
    confidence_upper DECIMAL(18,4) NOT NULL,
    target_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "7. AI Reporting Summaries & Recommendations",
    sql: `-- 24. AI Report Summaries
CREATE TABLE IF NOT EXISTS erbidsp_ai_report_summaries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES erbidsp_reports(id) ON DELETE CASCADE,
    summary_text TEXT NOT NULL,
    confidence_level DECIMAL(5,2) NOT NULL, -- e.g., 94.50
    supporting_metrics JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 25. AI Prescriptive Recommendations
CREATE TABLE IF NOT EXISTS erbidsp_ai_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES erbidsp_reports(id) ON DELETE CASCADE,
    recommendation_text TEXT NOT NULL,
    priority VARCHAR(20) NOT NULL CHECK (priority IN ('Low', 'Medium', 'High')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 26. AI Anomaly Alerts
CREATE TABLE IF NOT EXISTS erbidsp_ai_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_title VARCHAR(200) NOT NULL,
    alert_description TEXT NOT NULL,
    anomaly_score DECIMAL(5,2) NOT NULL, -- scale 0.00 to 100.00
    triggered_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "8. Regulatory Submissions History",
    sql: `-- 27. Regulatory Master list
CREATE TABLE IF NOT EXISTS erbidsp_regulatory_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    authority VARCHAR(150) NOT NULL, -- e.g., SEC, FCA, Central Bank
    frequency VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 28. Submissions List
CREATE TABLE IF NOT EXISTS erbidsp_regulatory_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES erbidsp_regulatory_reports(id) ON DELETE CASCADE,
    submission_date DATE NOT NULL,
    status VARCHAR(30) NOT NULL CHECK (status IN ('Draft', 'Submitted', 'Accepted', 'Rejected')),
    evidence_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 29. Submissions workflow log
CREATE TABLE IF NOT EXISTS erbidsp_submission_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL REFERENCES erbidsp_regulatory_submissions(id) ON DELETE CASCADE,
    status_changed_to VARCHAR(50) NOT NULL,
    notes TEXT,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "9. Report Exports & Subscriptions Management",
    sql: `-- 30. Formats Supported
CREATE TABLE IF NOT EXISTS erbidsp_export_formats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    format_name VARCHAR(20) UNIQUE NOT NULL CHECK (format_name IN ('PDF', 'Excel', 'CSV', 'JSON', 'XML')),
    mime_type VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 31. Generated Exports log
CREATE TABLE IF NOT EXISTS erbidsp_report_exports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES erbidsp_reports(id) ON DELETE CASCADE,
    export_format_id UUID NOT NULL REFERENCES erbidsp_export_formats(id),
    file_size_bytes INT NOT NULL,
    download_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 32. Export Downloads Audit Tracker
CREATE TABLE IF NOT EXISTS erbidsp_export_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    export_id UUID NOT NULL REFERENCES erbidsp_report_exports(id) ON DELETE CASCADE,
    downloaded_by UUID NOT NULL,
    downloaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 33. Report Subscriptions
CREATE TABLE IF NOT EXISTS erbidsp_report_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    report_id UUID NOT NULL REFERENCES erbidsp_reports(id) ON DELETE CASCADE,
    subscription_type VARCHAR(30) NOT NULL CHECK (subscription_type IN ('Personal', 'Department', 'Executive', 'Alert-triggered')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 34. Subscription Preferences Config
CREATE TABLE IF NOT EXISTS erbidsp_subscription_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id UUID NOT NULL REFERENCES erbidsp_report_subscriptions(id) ON DELETE CASCADE,
    receive_time TIME NOT NULL DEFAULT '08:00:00',
    notification_channel VARCHAR(50) NOT NULL, -- e.g. Email, SMS, Slack, Webhook
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "10. Analytics Adoption & Feedback",
    sql: `-- 35. Report Usage Metrics
CREATE TABLE IF NOT EXISTS erbidsp_report_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES erbidsp_reports(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    view_count INT NOT NULL DEFAULT 1,
    last_accessed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE (report_id, user_id)
);

-- 36. Dashboard Usage Metrics
CREATE TABLE IF NOT EXISTS erbidsp_dashboard_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dashboard_id UUID NOT NULL REFERENCES erbidsp_dashboards(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    view_count INT NOT NULL DEFAULT 1,
    last_accessed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE (dashboard_id, user_id)
);

-- 37. BI User Feedback
CREATE TABLE IF NOT EXISTS erbidsp_report_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES erbidsp_reports(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "11. Stored Procedures & Business Rules Triggering",
    sql: `-- Calculate KPI Variance and Status
CREATE OR REPLACE FUNCTION erbidsp_calculate_kpi_status(
    p_kpi_id UUID,
    p_actual DECIMAL
) RETURNS VARCHAR(30) AS $$
DECLARE
    v_target DECIMAL;
    v_variance DECIMAL;
    v_status VARCHAR(30);
BEGIN
    SELECT target_value INTO v_target
    FROM erbidsp_kpi_targets
    WHERE kpi_id = p_kpi_id
    ORDER BY effective_date DESC LIMIT 1;

    IF v_target IS NULL THEN
        RETURN 'Met';
    END IF;

    v_variance := p_actual - v_target;
    
    IF p_actual >= v_target THEN
        v_status := 'Met';
    ELSIF p_actual >= (v_target * 0.90) THEN
        v_status := 'Warning';
    ELSE
        v_status := 'Missed';
    END IF;

    RETURN v_status;
END;
$$ LANGUAGE plpgsql;

-- Stored Procedure to Execute and Log a Report Run
CREATE OR REPLACE FUNCTION erbidsp_execute_report_run(
    p_report_id UUID,
    p_user_id UUID
) RETURNS UUID AS $$
DECLARE
    v_run_id UUID;
BEGIN
    INSERT INTO erbidsp_report_runs (report_id, requested_by, status, started_at)
    VALUES (p_report_id, p_user_id, 'Running', CURRENT_TIMESTAMP)
    RETURNING id INTO v_run_id;

    -- Log Execution initialization
    INSERT INTO erbidsp_report_execution_logs (run_id, log_level, message)
    VALUES (v_run_id, 'Info', 'Initiating report execution sequence in Safe Buy telemetry pipeline.');

    RETURN v_run_id;
END;
$$ LANGUAGE plpgsql;
`
  },
  {
    title: "12. Row-Level Security (RLS) & Subspace View",
    sql: `-- Enable RLS on main tables
ALTER TABLE erbidsp_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE erbidsp_dashboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE erbidsp_kpis ENABLE ROW LEVEL SECURITY;

-- Creating standard security RLS policies
CREATE POLICY erbidsp_report_rbac ON erbidsp_reports
    FOR SELECT
    USING (
        -- Admins, executives, audit teams have global visibility
        department = 'Global' OR 
        department = 'Executive' OR
        EXISTS (
            -- Check user has specific report roles or department permission assignments
            SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role_id IN (
                'admin-role-uuid', 'exec-role-uuid', 'compliance-role-uuid'
            )
        )
    );

CREATE POLICY erbidsp_dashboard_rbac ON erbidsp_dashboards
    FOR SELECT
    USING (
        is_active = TRUE OR owner_id = auth.uid()
    );
`
  }
];
