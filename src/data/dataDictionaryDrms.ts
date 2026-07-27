import { DataDictionaryEntry } from '../types';

export const dataDictionaryDrms: DataDictionaryEntry[] = [
  // drivers
  {
    tableName: 'drivers',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique surrogate primary key identifying a delivery rider or driver.'
  },
  {
    tableName: 'drivers',
    columnName: 'driver_number',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'A unique human-readable identifier assigned to the driver (e.g. DRV-2026-0034).'
  },
  {
    tableName: 'drivers',
    columnName: 'user_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'users',
    fkColumn: 'id',
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key to the core Identity users table, binding credentials and authentication profiles.'
  },
  {
    tableName: 'drivers',
    columnName: 'verification_status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Unverified',
    description: 'Identity verification phase status (Unverified, Pending, Verified, Rejected).'
  },
  {
    tableName: 'drivers',
    columnName: 'current_status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Inactive',
    description: 'The overall administrative status of the driver (Active, Suspended, Inactive).'
  },

  // driver_profiles
  {
    tableName: 'driver_profiles',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Surrogate primary key for the extended driver profile.'
  },
  {
    tableName: 'driver_profiles',
    columnName: 'driver_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'drivers',
    fkColumn: 'id',
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'One-to-one foreign key referencing the main drivers registry.'
  },
  {
    tableName: 'driver_profiles',
    columnName: 'full_name',
    dataType: 'VARCHAR(255)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The driver\'s legal full name matching national credentials.'
  },
  {
    tableName: 'driver_profiles',
    columnName: 'date_of_birth',
    dataType: 'DATE',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Legal date of birth of the driver (strictly validated to enforce age limits of 18+).'
  },
  {
    tableName: 'driver_profiles',
    columnName: 'primary_phone',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The driver\'s primary active contact mobile number for telemetry/SMS dispatch.'
  },

  // driver_employments
  {
    tableName: 'driver_employments',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Primary key for employment contract terms.'
  },
  {
    tableName: 'driver_employments',
    columnName: 'employment_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The operational employment model (Courier_Employee, Fleet_Contractor, Merchant_Employee, Independent_Contractor).'
  },
  {
    tableName: 'driver_employments',
    columnName: 'employer_partner_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'logistics_partners',
    fkColumn: 'id',
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Foreign key to logistics partners. Null if independent rider.'
  },
  {
    tableName: 'driver_employments',
    columnName: 'compensation_model',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The contract pay structure (Salary, Per_Delivery, Commission, Hybrid).'
  },

  // driver_licences
  {
    tableName: 'driver_licences',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Primary key identifying a specific licence certificate.'
  },
  {
    tableName: 'driver_licences',
    columnName: 'licence_number',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Legal driving permit registration number issued by national transport agency.'
  },
  {
    tableName: 'driver_licences',
    columnName: 'licence_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Class type of the licence (Motorcycle, Car, Truck, PSV).'
  },
  {
    tableName: 'driver_licences',
    columnName: 'expiry_date',
    dataType: 'DATE',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Licence validity deadline date. System prevents order dispatch if current date exceeds this.'
  },

  // driver_availability
  {
    tableName: 'driver_availability',
    columnName: 'driver_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'drivers',
    fkColumn: 'id',
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'The driver identifier associated with this active state.'
  },
  {
    tableName: 'driver_availability',
    columnName: 'availability_state',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Offline',
    description: 'The current real-time state of the driver (Online, Offline, Busy, OnDelivery, Break, Suspended, Leave).'
  },
  {
    tableName: 'driver_availability',
    columnName: 'last_ping_at',
    dataType: 'TIMESTAMPTZ',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'CURRENT_TIMESTAMP',
    description: 'Timestamp of the latest telemetry coordinates ping or app interaction.'
  },

  // driver_performance
  {
    tableName: 'driver_performance',
    columnName: 'driver_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    fkTable: 'drivers',
    fkColumn: 'id',
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Primary link to driver identifier for this aggregate KPI card.'
  },
  {
    tableName: 'driver_performance',
    columnName: 'composite_score',
    dataType: 'DECIMAL(4,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '5.00',
    description: 'A dynamic rating between 1.00 and 5.00 generated from SLA on-time metrics and customer ratings.'
  },
  {
    tableName: 'driver_performance',
    columnName: 'on_time_delivery_rate',
    dataType: 'DECIMAL(5,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '100.00',
    description: 'Percentage of orders delivered strictly within SLA promised time.'
  },

  // driver_earnings
  {
    tableName: 'driver_earnings',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Surrogate primary key of the earning entry.'
  },
  {
    tableName: 'driver_earnings',
    columnName: 'gross_amount',
    dataType: 'DECIMAL(12,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'The baseline pre-commission and pre-tax pay amount credited for the assignment.'
  },
  {
    tableName: 'driver_earnings',
    columnName: 'net_amount',
    dataType: 'DECIMAL(12,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.00',
    description: 'Actual pocketable balance credited to the driver wallet (gross minus splits and taxes).'
  },
  {
    tableName: 'driver_earnings',
    columnName: 'earning_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Delivery',
    description: 'The category classification of this payout (Delivery, Bonus, Incentive, Referral, Adjustment).'
  },

  // driver_incidents
  {
    tableName: 'driver_incidents',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Surrogate primary key identifying the report.'
  },
  {
    tableName: 'driver_incidents',
    columnName: 'incident_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Incident classification (Accident, Customer_Complaint, Traffic_Violation, Fraud, Policy_Breach, Safety_Violation).'
  },
  {
    tableName: 'driver_incidents',
    columnName: 'severity',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Criticality index (Low, Medium, High, Critical). Critical triggers automatic suspension.'
  },
  {
    tableName: 'driver_incidents',
    columnName: 'status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Reported',
    description: 'Resolution phase status (Reported, Under_Investigation, Resolved, Action_Taken).'
  }
];
