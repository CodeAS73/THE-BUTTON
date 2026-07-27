import { DataDictionaryEntry } from '../types';

export const dataDictionaryEicc: DataDictionaryEntry[] = [
  // eicc_executive_dashboards
  {
    tableName: 'eicc_executive_dashboards',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Unique identifier for the executive dashboard cockpit configuration.'
  },
  {
    tableName: 'eicc_executive_dashboards',
    columnName: 'dashboard_code',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique mnemonic code representing the dashboard layout (e.g. EXEC_CTRL_ROOM).'
  },
  {
    tableName: 'eicc_executive_dashboards',
    columnName: 'dashboard_name',
    dataType: 'VARCHAR(200)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Corporate business intelligence display title.'
  },
  {
    tableName: 'eicc_executive_dashboards',
    columnName: 'department',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Ecosystem business department owning the dashboard analytics context.'
  },

  // eicc_executive_alerts
  {
    tableName: 'eicc_executive_alerts',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Unique identifier of the executive live incident alert.'
  },
  {
    tableName: 'eicc_executive_alerts',
    columnName: 'alert_title',
    dataType: 'VARCHAR(200)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'High-level title summarizing the live system exception or revenue anomaly.'
  },
  {
    tableName: 'eicc_executive_alerts',
    columnName: 'priority_level',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'High',
    description: 'Urgency tier of the executive alert (Low, Medium, High, Critical).'
  },
  {
    tableName: 'eicc_executive_alerts',
    columnName: 'is_acknowledged',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'false',
    description: 'Tracks whether the alert has been acknowledged and mitigated by active command staff.'
  },

  // eicc_ai_executive_briefings
  {
    tableName: 'eicc_ai_executive_briefings',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Unique surrogate key identifying the generated AI executive briefing.'
  },
  {
    tableName: 'eicc_ai_executive_briefings',
    columnName: 'briefing_title',
    dataType: 'VARCHAR(200)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Human-readable title of the AI executive intelligence report.'
  },
  {
    tableName: 'eicc_ai_executive_briefings',
    columnName: 'briefing_type',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Daily_Summary',
    description: 'Report schedule and depth classification (Morning_Briefing, Daily_Summary, etc).'
  }
];
