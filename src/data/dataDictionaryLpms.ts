import { DataDictionaryEntry } from '../types';

export const dataDictionaryLpms: DataDictionaryEntry[] = [
  // logistics_partners
  {
    tableName: 'logistics_partners',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique surrogate primary key for the logistics organization or courier.'
  },
  {
    tableName: 'logistics_partners',
    columnName: 'name',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Official corporate registration name or brand name of the logistics partner.'
  },
  {
    tableName: 'logistics_partners',
    columnName: 'partner_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The operating classification (e.g., National, Regional, Local, Independent_Rider, 3PL).'
  },
  {
    tableName: 'logistics_partners',
    columnName: 'registration_number',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Corporate business registration number issued by regulatory authorities.'
  },
  {
    tableName: 'logistics_partners',
    columnName: 'tax_pin',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Tax PIN identifier used for invoicing, VAT reporting, and corporate splits.'
  },
  {
    tableName: 'logistics_partners',
    columnName: 'verification_status',
    dataType: 'VARCHAR(20)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Unverified',
    description: 'Indicates background clearance (Unverified, Pending, Verified, Rejected).'
  },
  {
    tableName: 'logistics_partners',
    columnName: 'status',
    dataType: 'VARCHAR(20)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Inactive',
    description: 'Current operational eligibility (Active, Suspended, Inactive).'
  },

  // logistics_branches
  {
    tableName: 'logistics_branches',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Primary key for the physical corporate branch or logistics sorting hub.'
  },
  {
    tableName: 'logistics_branches',
    columnName: 'partner_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key referencing the parent logistics organization.'
  },
  {
    tableName: 'logistics_branches',
    columnName: 'name',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Descriptive title of the branch (e.g. Westlands Central Sorting Hub).'
  },
  {
    tableName: 'logistics_branches',
    columnName: 'type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Branch classification (Hub, Branch, Distribution_Centre, Collection_Point).'
  },

  // logistics_vehicles
  {
    tableName: 'logistics_vehicles',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique surrogate key for a single dispatch vehicle.'
  },
  {
    tableName: 'logistics_vehicles',
    columnName: 'vehicle_type',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Mode of transit (Motorcycle, Van, Pickup, Truck, Bicycle, EV, Drone).'
  },
  {
    tableName: 'logistics_vehicles',
    columnName: 'plate_number',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Official registration license plate identifier.'
  },
  {
    tableName: 'logistics_vehicles',
    columnName: 'status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Available',
    description: 'Real-time allocation status (Available, Assigned, Maintenance, OutOfService).'
  },

  // logistics_drivers
  {
    tableName: 'logistics_drivers',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Unique primary key for an authorized courier agent/driver.'
  },
  {
    tableName: 'logistics_drivers',
    columnName: 'user_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key referencing central Users & Identity credentials.'
  },
  {
    tableName: 'logistics_drivers',
    columnName: 'background_check_status',
    dataType: 'VARCHAR(20)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Pending',
    description: 'Licensing safety check status (Passed, Pending, Failed).'
  },
  {
    tableName: 'logistics_drivers',
    columnName: 'status',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Offline',
    description: 'Availability status (Available, OnDelivery, Offline, Suspended).'
  },

  // logistics_contracts
  {
    tableName: 'logistics_contracts',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Primary identifier for active or historical corporate commercial agreements.'
  },
  {
    tableName: 'logistics_contracts',
    columnName: 'rate_card_json',
    dataType: 'JSONB',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Self-contained structured JSON of active transit pricing bounds and zones.'
  },
  {
    tableName: 'logistics_contracts',
    columnName: 'sla_target_percent',
    dataType: 'DECIMAL(5,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '95.00',
    description: 'Negotiated on-time SLA commitment threshold.'
  },

  // logistics_compliance_records
  {
    tableName: 'logistics_compliance_records',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'uuid_generate_v4()',
    description: 'Surrogate primary key for corporate and vehicle compliance credentials.'
  },
  {
    tableName: 'logistics_compliance_records',
    columnName: 'document_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Document classification (Business_Licence, Tax_Compliance, Carrier_Insurance, Vehicle_Inspection).'
  },
  {
    tableName: 'logistics_compliance_records',
    columnName: 'expiry_date',
    dataType: 'DATE',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Expiration date of the document.'
  },
  {
    tableName: 'logistics_compliance_records',
    columnName: 'verification_status',
    dataType: 'VARCHAR(20)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'Pending',
    description: 'Review clearance status (Pending, Approved, Rejected, Expired).'
  }
];
