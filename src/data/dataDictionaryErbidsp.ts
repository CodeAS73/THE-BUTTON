import { DataDictionaryEntry } from '../types';

export const dataDictionaryErbidsp: DataDictionaryEntry[] = [
  // erbidsp_reports
  {
    tableName: 'erbidsp_reports',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Surrogate primary key identifying the report catalog definition.'
  },
  {
    tableName: 'erbidsp_reports',
    columnName: 'report_code',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique mnemonic code for the report type, e.g. FIN_REV_FOR_01.'
  },
  {
    tableName: 'erbidsp_reports',
    columnName: 'report_name',
    dataType: 'VARCHAR(200)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Human-readable descriptive title for the business report.'
  },
  {
    tableName: 'erbidsp_reports',
    columnName: 'report_type',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Classification of the report, e.g., Operational, Financial, Compliance, AI.'
  },
  {
    tableName: 'erbidsp_reports',
    columnName: 'department',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Owner department responsible for governance and access approval of this report.'
  },

  // erbidsp_dashboards
  {
    tableName: 'erbidsp_dashboards',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary identifier of the executive BI analytical dashboard.'
  },
  {
    tableName: 'erbidsp_dashboards',
    columnName: 'code',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique dashboard shortcut mnemonic, e.g. EXEC_PERF_DB.'
  },
  {
    tableName: 'erbidsp_dashboards',
    columnName: 'name',
    dataType: 'VARCHAR(200)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Descriptive name of the executive dashboard layout.'
  },

  // erbidsp_kpis
  {
    tableName: 'erbidsp_kpis',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Primary identifier of the Key Performance Indicator definition.'
  },
  {
    tableName: 'erbidsp_kpis',
    columnName: 'code',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique code identifying the KPI variable across the ecosystem.'
  },
  {
    tableName: 'erbidsp_kpis',
    columnName: 'name',
    dataType: 'VARCHAR(150)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'User-friendly name of the performance indicator.'
  },
  {
    tableName: 'erbidsp_kpis',
    columnName: 'unit',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Reporting unit of measurement, e.g. Percentage, USD, Hours, Count.'
  },

  // erbidsp_kpi_targets
  {
    tableName: 'erbidsp_kpi_targets',
    columnName: 'target_value',
    dataType: 'DECIMAL(18,4)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Target numeric goal set for the KPI.'
  },

  // erbidsp_report_schedules
  {
    tableName: 'erbidsp_report_schedules',
    columnName: 'cron_expression',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Standard cron string defining execution periodicity.'
  },

  // erbidsp_report_runs
  {
    tableName: 'erbidsp_report_runs',
    columnName: 'status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Pending',
    description: 'Lifecycle execution status of the query generation run, e.g., Pending, Running, Success, Failed.'
  },

  // erbidsp_ai_report_summaries
  {
    tableName: 'erbidsp_ai_report_summaries',
    columnName: 'summary_text',
    dataType: 'TEXT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'AI-generated executive narrative of the raw metrics.'
  },
  {
    tableName: 'erbidsp_ai_report_summaries',
    columnName: 'confidence_level',
    dataType: 'DECIMAL(5,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Mathematical confidence level on semantic insights accuracy.'
  },

  // erbidsp_report_subscriptions
  {
    tableName: 'erbidsp_report_subscriptions',
    columnName: 'subscription_type',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Personal',
    description: 'Subscription class defining access scope, e.g., Personal, Department, Executive.'
  }
];
