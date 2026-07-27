export interface SqlSection {
  title: string;
  sql: string;
}

export const sqlSectionsEicc: SqlSection[] = [
  {
    title: "1. Executive Dashboard Layouts & Sections",
    sql: `-- Module 24: Executive Intelligence & Command Center (EICC)

-- 1. Executive Dashboards Registry
CREATE TABLE IF NOT EXISTS eicc_executive_dashboards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dashboard_code VARCHAR(100) UNIQUE NOT NULL,
    dashboard_name VARCHAR(200) NOT NULL,
    description TEXT,
    department VARCHAR(100) NOT NULL,
    audience VARCHAR(100) NOT NULL, -- Board, Executive, Partner
    refresh_interval_secs INT NOT NULL DEFAULT 60,
    status VARCHAR(30) NOT NULL DEFAULT 'Active' CHECK (status IN ('Draft', 'Active', 'Deprecated')),
    owner_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. Dashboard Layout Configurations
CREATE TABLE IF NOT EXISTS eicc_dashboard_layouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dashboard_id UUID NOT NULL REFERENCES eicc_executive_dashboards(id) ON DELETE CASCADE,
    columns_count INT NOT NULL DEFAULT 12,
    density_level VARCHAR(30) NOT NULL DEFAULT 'Compact' CHECK (density_level IN ('Compact', 'Spacious', 'Standard')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 3. Dashboard Grid Sections
CREATE TABLE IF NOT EXISTS eicc_dashboard_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dashboard_id UUID NOT NULL REFERENCES eicc_executive_dashboards(id) ON DELETE CASCADE,
    section_name VARCHAR(150) NOT NULL,
    display_order INT NOT NULL DEFAULT 1,
    is_collapsible BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "2. Dashboard Widgets & Live Sources",
    sql: `-- 4. Dashboard Visual Widgets
CREATE TABLE IF NOT EXISTS eicc_dashboard_widgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID NOT NULL REFERENCES eicc_dashboard_sections(id) ON DELETE CASCADE,
    widget_code VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(150) NOT NULL,
    widget_type VARCHAR(30) NOT NULL CHECK (widget_type IN ('KPI_Metric', 'Trend_Chart', 'Heat_Map', 'Approval_List', 'Alert_Log')),
    size_span VARCHAR(50) NOT NULL DEFAULT 'col-span-4',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 5. Widget Live Data Sources
CREATE TABLE IF NOT EXISTS eicc_widget_data_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    widget_id UUID NOT NULL REFERENCES eicc_dashboard_widgets(id) ON DELETE CASCADE,
    query_type VARCHAR(50) NOT NULL DEFAULT 'PostgreSQL_Query',
    sql_query TEXT NOT NULL,
    refresh_strategy VARCHAR(50) NOT NULL DEFAULT 'Auto_Interval',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 6. Dashboard Templates Master
CREATE TABLE IF NOT EXISTS eicc_dashboard_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_name VARCHAR(150) NOT NULL UNIQUE,
    category VARCHAR(50) NOT NULL, -- Operations, Finance, Risk, Growth
    layout_blueprint JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 7. Visual Themes Configuration
CREATE TABLE IF NOT EXISTS eicc_dashboard_themes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    theme_name VARCHAR(100) UNIQUE NOT NULL,
    primary_color VARCHAR(20) NOT NULL,
    background_color VARCHAR(20) NOT NULL,
    accent_color VARCHAR(20) NOT NULL,
    is_dark_mode BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "3. Executive Incident & Alert Command",
    sql: `-- 8. Alert Severity Levels
CREATE TABLE IF NOT EXISTS eicc_alert_priorities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    level_name VARCHAR(30) UNIQUE NOT NULL CHECK (level_name IN ('Low', 'Medium', 'High', 'Critical')),
    color_hex VARCHAR(10) NOT NULL,
    escalation_timeout_mins INT NOT NULL DEFAULT 30
);

-- 9. Active Alerts Feed
CREATE TABLE IF NOT EXISTS eicc_executive_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    priority_level VARCHAR(30) NOT NULL REFERENCES eicc_alert_priorities(level_name),
    source_module VARCHAR(100) NOT NULL, -- Escrow, Compliance, Fraud, Wallet
    is_acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
    assigned_to UUID,
    triggered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 10. Alert Subscriptions Registry
CREATE TABLE IF NOT EXISTS eicc_alert_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    alert_channel VARCHAR(30) NOT NULL CHECK (alert_channel IN ('In_App_Banner', 'SMS_Critical', 'Secure_Email', 'PagerDuty_API')),
    minimum_priority VARCHAR(30) NOT NULL REFERENCES eicc_alert_priorities(level_name),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 11. Alerts Acknowledgement Log
CREATE TABLE IF NOT EXISTS eicc_alert_acknowledgements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_id UUID NOT NULL REFERENCES eicc_executive_alerts(id) ON DELETE CASCADE,
    acknowledged_by UUID NOT NULL,
    notes TEXT,
    acknowledged_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "4. AI Intelligence Briefings & Reports",
    sql: `-- 12. Master AI briefings
CREATE TABLE IF NOT EXISTS eicc_ai_executive_briefings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    briefing_title VARCHAR(200) NOT NULL,
    briefing_type VARCHAR(30) NOT NULL CHECK (briefing_type IN ('Morning_Briefing', 'Daily_Summary', 'Weekly_Review', 'Monthly_Board_Report')),
    narrative_summary TEXT NOT NULL,
    achievements JSONB NOT NULL,
    risks_identified JSONB NOT NULL,
    confidence_score DECIMAL(5,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 13. Daily Executive Briefings History
CREATE TABLE IF NOT EXISTS eicc_ai_daily_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    briefing_id UUID NOT NULL REFERENCES eicc_ai_executive_briefings(id) ON DELETE CASCADE,
    generated_date DATE UNIQUE NOT NULL,
    kpi_deltas JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 14. Weekly Executive Analytical Reviews
CREATE TABLE IF NOT EXISTS eicc_ai_weekly_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    briefing_id UUID NOT NULL REFERENCES eicc_ai_executive_briefings(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    strategic_opportunities JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 15. Monthly Board Reports Storage
CREATE TABLE IF NOT EXISTS eicc_ai_monthly_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    briefing_id UUID NOT NULL REFERENCES eicc_ai_executive_briefings(id) ON DELETE CASCADE,
    reported_month VARCHAR(30) NOT NULL, -- e.g. 'July 2026'
    governance_audit_summary TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
`
  },
  {
    title: "5. Real-Time Operations Views & Queries",
    sql: `-- View: Enterprise Health summary aggregation
CREATE OR REPLACE VIEW v_eicc_enterprise_health_summary AS
SELECT 
    'Safe Buy Platform Core' AS ecosystem_label,
    COUNT(DISTINCT d.id) AS active_dashboards_count,
    COUNT(DISTINCT a.id) AS pending_critical_alerts_count,
    COUNT(DISTINCT b.id) AS total_ai_briefings_generated
FROM eicc_executive_dashboards d
LEFT JOIN eicc_executive_alerts a ON a.is_acknowledged = FALSE AND a.priority_level = 'Critical'
LEFT JOIN eicc_ai_executive_briefings b ON 1=1;

-- Stored Function: Refresh and load EICC main telemetry
CREATE OR REPLACE FUNCTION eicc_refresh_dashboard_telemetry(
    p_dashboard_id UUID
) RETURNS BOOLEAN AS $$
BEGIN
    -- This simulates real-time cache sweeps of the telemetry views
    INSERT INTO audit_logs (actor_id, action, target_table, remarks)
    VALUES (gen_random_uuid(), 'EICC_REFRESH_TELEMETRY', 'eicc_executive_dashboards', 'Triggered live dashboard state refresh.');
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;
`
  }
];
