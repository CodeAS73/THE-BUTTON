import { DataDictionaryEntry } from '../types';

export const dataDictionaryIipms: DataDictionaryEntry[] = [
  // iipms_pickers
  {
    tableName: 'iipms_pickers',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Surrogate primary key identifying an independent accredited picker/inspector.'
  },
  {
    tableName: 'iipms_pickers',
    columnName: 'picker_number',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique human-readable identifier assigned to the picker (e.g., PKR-202607-0012).'
  },
  {
    tableName: 'iipms_pickers',
    columnName: 'user_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'users',
    fkColumn: 'id',
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key referencing the master identity profile users table.'
  },
  {
    tableName: 'iipms_pickers',
    columnName: 'verification_status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: "'Unverified'",
    description: 'Verification status of credentials (Unverified, Pending, Verified, Rejected).'
  },
  {
    tableName: 'iipms_pickers',
    columnName: 'accreditation_level',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: "'Junior'",
    description: 'Professional experience tier (Junior, Senior, Master, Specialist).'
  },
  {
    tableName: 'iipms_pickers',
    columnName: 'availability_status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: "'Offline'",
    description: 'Live dispatch availability tracker (Active, Offline, Busy, Suspended).'
  },
  {
    tableName: 'iipms_pickers',
    columnName: 'current_status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: "'Inactive'",
    description: 'Administrative account status (Active, Inactive, Suspended).'
  },

  // iipms_picker_profiles
  {
    tableName: 'iipms_picker_profiles',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Surrogate primary key identifying the picker personal details card.'
  },
  {
    tableName: 'iipms_picker_profiles',
    columnName: 'picker_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'iipms_pickers',
    fkColumn: 'id',
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'One-to-one foreign key referencing the picker master entry.'
  },
  {
    tableName: 'iipms_picker_profiles',
    columnName: 'full_name',
    dataType: 'VARCHAR(255)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Official legal name of the verified inspection professional.'
  },
  {
    tableName: 'iipms_picker_profiles',
    columnName: 'region_code',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Assigned geographic operation territory region code.'
  },

  // iipms_inspection_assignments
  {
    tableName: 'iipms_inspection_assignments',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Primary key for an assigned inspection schedule order.'
  },
  {
    tableName: 'iipms_inspection_assignments',
    columnName: 'assignment_number',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Human-readable code referencing this inspection (e.g. INSP-2026-9043).'
  },
  {
    tableName: 'iipms_inspection_assignments',
    columnName: 'order_id',
    dataType: 'UUID',
    isPk: false,
    isFk: false, // logically references order but standard mock
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key to the active customer order ticket.'
  },
  {
    tableName: 'iipms_inspection_assignments',
    columnName: 'picker_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'iipms_pickers',
    fkColumn: 'id',
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Assigned picker; remains null during pending and unassigned periods.'
  },
  {
    tableName: 'iipms_inspection_assignments',
    columnName: 'status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: "'Unassigned'",
    description: 'Current status state (Unassigned, Assigned, Accepted, Declined, In_Progress, Completed, Overdue, Reassigned).'
  },

  // iipms_inspections
  {
    tableName: 'iipms_inspections',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Surrogate primary key identifying a completed execution session.'
  },
  {
    tableName: 'iipms_inspections',
    columnName: 'assignment_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'iipms_inspection_assignments',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Links the executed session back to the requested inspection order.'
  },
  {
    tableName: 'iipms_inspections',
    columnName: 'overall_outcome',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Inspection outcome (Pass, Fail, Conditional_Pass, Inconclusive).'
  },
  {
    tableName: 'iipms_inspections',
    columnName: 'is_authentic',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'true',
    description: 'Flag indicating whether the item passed anti-counterfeiting authenticity standards.'
  },

  // iipms_picker_performance
  {
    tableName: 'iipms_picker_performance',
    columnName: 'picker_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'iipms_pickers',
    fkColumn: 'id',
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique identification mapping to performance metrics of an accredited picker.'
  },
  {
    tableName: 'iipms_picker_performance',
    columnName: 'overall_trust_score',
    dataType: 'NUMERIC(5,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '5.00',
    description: 'Weighted system composite trust rating of the picker (0.00 to 5.00).'
  },

  // iipms_picker_earnings
  {
    tableName: 'iipms_picker_earnings',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Surrogate primary key identifying the financial payout ledger record.'
  },
  {
    tableName: 'iipms_picker_earnings',
    columnName: 'picker_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'iipms_pickers',
    fkColumn: 'id',
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Referenced picker recipient of the compensation ledger.'
  },
  {
    tableName: 'iipms_picker_earnings',
    columnName: 'net_amount',
    dataType: 'NUMERIC(12,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Actual amount payout scheduled (gross amount after any fee deductions/allocations).'
  }
];
