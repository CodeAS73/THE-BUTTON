import { DbState, LogisticsPartner, LogisticsBranch, LogisticsVehicle, LogisticsDriver, LogisticsContract, LogisticsComplianceRecord, LogisticsKpi } from '../types';

export function enrichDbStateWithLpms(state: DbState): DbState {
  // 1. Logistics Partners
  const partners: LogisticsPartner[] = [
    {
      id: 'lp-amana',
      name: 'Amana Express Delivery Ltd',
      partner_type: '3PL',
      registration_number: 'CPR/2018/109342',
      tax_pin: 'P051283921D',
      licence_number: 'NTSA-L-8821',
      insurance_details: 'Standard Cargo Protection Cover (Policy #SB-3PL-9921)',
      years_in_operation: 8,
      service_level: 'Premium',
      verification_status: 'Verified',
      status: 'Active',
      created_at: '2026-07-01T10:00:00Z',
      updated_at: '2026-07-12T12:00:00Z',
      created_by: 'system_onboard',
      updated_by: 'compliance_officer'
    },
    {
      id: 'lp-ncc',
      name: 'Nairobi Courier Collective',
      partner_type: 'Regional',
      registration_number: 'CPR/2021/882103',
      tax_pin: 'P072239401G',
      licence_number: 'NTSA-L-5042',
      insurance_details: 'East Africa Logistics Indemnity Policy',
      years_in_operation: 5,
      service_level: 'Standard',
      verification_status: 'Verified',
      status: 'Active',
      created_at: '2026-07-01T11:00:00Z',
      updated_at: '2026-07-10T14:30:00Z',
      created_by: 'system_onboard',
      updated_by: 'compliance_officer'
    },
    {
      id: 'lp-boda',
      name: 'BodaBoda Swift Logistics',
      partner_type: 'Local',
      registration_number: 'CPR/2023/992019',
      tax_pin: 'P091238491J',
      licence_number: 'NTSA-L-4041',
      insurance_details: 'Third-Party Motorcycle Fleet Cover',
      years_in_operation: 3,
      service_level: 'Standard',
      verification_status: 'Verified',
      status: 'Active',
      created_at: '2026-07-02T09:00:00Z',
      updated_at: '2026-07-02T09:00:00Z',
      created_by: 'system_onboard',
      updated_by: 'compliance_officer'
    },
    {
      id: 'lp-flyover',
      name: 'FlyOver Drone Delivery Inc',
      partner_type: 'National',
      registration_number: 'CPR/2025/110293',
      tax_pin: 'P010293848A',
      licence_number: 'KCAA-DRN-0052',
      insurance_details: 'Unmanned Aerial Cargo Liability Policy',
      years_in_operation: 1,
      service_level: 'Express',
      verification_status: 'Pending',
      status: 'Inactive',
      created_at: '2026-07-10T08:00:00Z',
      updated_at: '2026-07-10T08:00:00Z',
      created_by: 'system_onboard',
      updated_by: 'system_onboard'
    },
    {
      id: 'lp-john',
      name: 'Independent Rider - John Kamau',
      partner_type: 'Independent_Rider',
      registration_number: 'ID-32948210',
      tax_pin: 'A009384920X',
      licence_number: 'NTSA-DL-9938A',
      insurance_details: 'Single Operator Comprehensive Cover',
      years_in_operation: 2,
      service_level: 'Standard',
      verification_status: 'Verified',
      status: 'Suspended',
      created_at: '2026-07-05T14:00:00Z',
      updated_at: '2026-07-13T16:00:00Z',
      created_by: 'rider_portal',
      updated_by: 'compliance_officer'
    }
  ];

  // 2. Logistics Branches
  const branches: LogisticsBranch[] = [
    {
      id: 'lb-amana-westlands',
      partner_id: 'lp-amana',
      name: 'Amana Westlands Sorting Hub',
      code: 'AMN-WLD-01',
      type: 'Hub',
      operating_region: 'Nairobi West',
      coverage_boundaries: 'Kilimani, Lavington, Westlands, Kileleshwa, Riverside',
      status: 'Active',
      created_at: '2026-07-01T10:30:00Z'
    },
    {
      id: 'lb-amana-mombasa',
      partner_id: 'lp-amana',
      name: 'Amana Mombasa Distribution Center',
      code: 'AMN-MSA-02',
      type: 'Distribution_Centre',
      operating_region: 'Coast Region',
      coverage_boundaries: 'Mombasa Island, Nyali, Changamwe, Likoni, Mtwapa',
      status: 'Active',
      created_at: '2026-07-01T11:45:00Z'
    },
    {
      id: 'lb-ncc-cbd',
      partner_id: 'lp-ncc',
      name: 'Nairobi Central Hub',
      code: 'NCC-CBD-01',
      type: 'Hub',
      operating_region: 'Nairobi CBD',
      coverage_boundaries: 'Nairobi Central Business District, Ngara, Pangani, Upperhill',
      status: 'Active',
      created_at: '2026-07-01T12:00:00Z'
    },
    {
      id: 'lb-boda-kilimani',
      partner_id: 'lp-boda',
      name: 'BodaBoda Kilimani Collection Station',
      code: 'BDS-KLM-05',
      type: 'Collection_Point',
      operating_region: 'Kilimani',
      coverage_boundaries: 'Kilimani, Adams Arcade, Yaya Centre, Hurlingham',
      status: 'Active',
      created_at: '2026-07-02T09:30:00Z'
    }
  ];

  // 3. Logistics Vehicles
  const vehicles: LogisticsVehicle[] = [
    {
      id: 'lv-bike-1',
      partner_id: 'lp-amana',
      vehicle_type: 'Motorcycle',
      plate_number: 'KMCD 104Y',
      model: 'Honda Ace 125',
      load_capacity_kg: 120.00,
      insurance_expiry: '2027-05-14',
      status: 'Available',
      created_at: '2026-07-01T10:45:00Z'
    },
    {
      id: 'lv-van-1',
      partner_id: 'lp-amana',
      vehicle_type: 'Van',
      plate_number: 'KDM 520Z',
      model: 'Toyota Probox 2018',
      load_capacity_kg: 450.00,
      insurance_expiry: '2026-11-20',
      status: 'Assigned',
      created_at: '2026-07-01T10:45:00Z'
    },
    {
      id: 'lv-truck-1',
      partner_id: 'lp-ncc',
      vehicle_type: 'Truck',
      plate_number: 'KDK 777B',
      model: 'Isuzu FRR 4-Ton',
      load_capacity_kg: 4000.00,
      insurance_expiry: '2027-01-15',
      status: 'Available',
      created_at: '2026-07-01T12:15:00Z'
    },
    {
      id: 'lv-drone-1',
      partner_id: 'lp-flyover',
      vehicle_type: 'Drone',
      plate_number: 'DRN-FLY-001',
      model: 'DJI FlyCart 30 Delivery Drone',
      load_capacity_kg: 30.00,
      insurance_expiry: '2027-07-01',
      status: 'Maintenance',
      created_at: '2026-07-10T08:15:00Z'
    }
  ];

  // 4. Logistics Drivers
  const drivers: LogisticsDriver[] = [
    {
      id: 'ldr-stephen',
      partner_id: 'lp-amana',
      user_id: 'u-courier-stephen', // Ref central Users if mapped, or mock UUID
      first_name: 'Stephen',
      last_name: 'Onyango',
      licence_number: 'DL-A1-29482J',
      phone: '+254712345678',
      background_check_status: 'Passed',
      employment_type: 'Employee',
      status: 'Available',
      assigned_vehicle_id: 'lv-bike-1',
      created_at: '2026-07-01T11:00:00Z'
    },
    {
      id: 'ldr-mary',
      partner_id: 'lp-amana',
      user_id: 'u-courier-mary',
      first_name: 'Mary',
      last_name: 'Wambui',
      licence_number: 'DL-B-88390X',
      phone: '+254722334455',
      background_check_status: 'Passed',
      employment_type: 'Contractor',
      status: 'OnDelivery',
      assigned_vehicle_id: 'lv-van-1',
      created_at: '2026-07-01T11:15:00Z'
    },
    {
      id: 'ldr-peter',
      partner_id: 'lp-ncc',
      user_id: 'u-courier-peter',
      first_name: 'Peter',
      last_name: 'Kiprono',
      licence_number: 'DL-G-99021Y',
      phone: '+254733445566',
      background_check_status: 'Passed',
      employment_type: 'Contractor',
      status: 'Offline',
      assigned_vehicle_id: null,
      created_at: '2026-07-01T12:30:00Z'
    },
    {
      id: 'ldr-grace',
      partner_id: 'lp-john',
      user_id: 'u-courier-grace',
      first_name: 'Grace',
      last_name: 'Atieno',
      licence_number: 'DL-A1-11029X',
      phone: '+254744556677',
      background_check_status: 'Failed',
      employment_type: 'Contractor',
      status: 'Suspended',
      assigned_vehicle_id: null,
      created_at: '2026-07-05T14:15:00Z'
    }
  ];

  // 5. Commercial Agreements / Contracts
  const contracts: LogisticsContract[] = [
    {
      id: 'lcn-std-amana',
      partner_id: 'lp-amana',
      contract_number: 'SB-CON-AMANA-2026',
      effective_from: '2026-07-01T00:00:00Z',
      effective_to: '2027-07-01T00:00:00Z',
      rate_card_json: JSON.stringify({
        base_fee_kes: 150,
        per_km_kes: 35,
        per_kg_excess_kes: 15,
        zones: ['Nairobi West', 'Coast Region']
      }),
      sla_target_percent: 98.50,
      status: 'Active',
      created_at: '2026-07-01T10:15:00Z'
    },
    {
      id: 'lcn-std-ncc',
      partner_id: 'lp-ncc',
      contract_number: 'SB-CON-NCC-2026',
      effective_from: '2026-07-01T00:00:00Z',
      effective_to: '2027-07-01T00:00:00Z',
      rate_card_json: JSON.stringify({
        base_fee_kes: 250,
        per_km_kes: 45,
        per_kg_excess_kes: 20,
        zones: ['Nairobi CBD', 'Nairobi East']
      }),
      sla_target_percent: 95.00,
      status: 'Active',
      created_at: '2026-07-01T11:15:00Z'
    },
    {
      id: 'lcn-std-boda',
      partner_id: 'lp-boda',
      contract_number: 'SB-CON-BODABODA-2026',
      effective_from: '2026-07-02T00:00:00Z',
      effective_to: '2026-12-31T23:59:59Z',
      rate_card_json: JSON.stringify({
        base_fee_kes: 100,
        per_km_kes: 25,
        per_kg_excess_kes: 10,
        zones: ['Kilimani', 'Nairobi Central']
      }),
      sla_target_percent: 92.00,
      status: 'Active',
      created_at: '2026-07-02T09:15:00Z'
    }
  ];

  // 6. Compliance Records
  const complianceRecords: LogisticsComplianceRecord[] = [
    {
      id: 'lcr-lic-amana',
      partner_id: 'lp-amana',
      document_type: 'Business_Licence',
      document_number: 'LIC-NBI-2026-993812',
      expiry_date: '2027-06-30',
      verification_status: 'Approved',
      checked_at: '2026-07-01T12:00:00Z',
      checked_by: 'compliance_officer_root',
      created_at: '2026-07-01T10:10:00Z'
    },
    {
      id: 'lcr-tax-amana',
      partner_id: 'lp-amana',
      document_type: 'Tax_Compliance',
      document_number: 'KRA-TCC-2026-0039281',
      expiry_date: '2026-12-31',
      verification_status: 'Approved',
      checked_at: '2026-07-01T12:10:00Z',
      checked_by: 'compliance_officer_root',
      created_at: '2026-07-01T10:12:00Z'
    },
    {
      id: 'lcr-ins-ncc',
      partner_id: 'lp-ncc',
      document_type: 'Carrier_Insurance',
      document_number: 'APA-INS-CARGO-99201',
      expiry_date: '2026-08-15', // Near expiry
      verification_status: 'Approved',
      checked_at: '2026-07-01T13:00:00Z',
      checked_by: 'compliance_officer_root',
      created_at: '2026-07-01T11:10:00Z'
    },
    {
      id: 'lcr-lic-flyover',
      partner_id: 'lp-flyover',
      document_type: 'Business_Licence',
      document_number: 'LIC-DRN-2026-00491',
      expiry_date: '2027-07-10',
      verification_status: 'Pending',
      checked_at: null,
      checked_by: null,
      created_at: '2026-07-10T08:10:00Z'
    },
    {
      id: 'lcr-lic-john',
      partner_id: 'lp-john',
      document_type: 'Business_Licence',
      document_number: 'LIC-SME-2026-11832',
      expiry_date: '2026-07-01', // Expired!
      verification_status: 'Expired',
      checked_at: '2026-07-05T15:00:00Z',
      checked_by: 'compliance_officer_root',
      created_at: '2026-07-05T14:10:00Z'
    }
  ];

  // 7. Performance KPIs
  const kpis: LogisticsKpi[] = [
    {
      id: 'lkpi-amana',
      partner_id: 'lp-amana',
      on_time_delivery_rate: 98.40,
      delivery_success_rate: 99.20,
      damage_rate: 0.15,
      customer_satisfaction_rating: 4.85,
      sla_compliance_rate: 99.00,
      avg_delivery_time_hours: 1.8,
      fleet_utilization_rate: 85.00,
      recorded_at: '2026-07-14T07:00:00Z'
    },
    {
      id: 'lkpi-ncc',
      partner_id: 'lp-ncc',
      on_time_delivery_rate: 94.80,
      delivery_success_rate: 96.50,
      damage_rate: 0.80,
      customer_satisfaction_rating: 4.35,
      sla_compliance_rate: 95.20,
      avg_delivery_time_hours: 3.5,
      fleet_utilization_rate: 72.50,
      recorded_at: '2026-07-14T07:00:00Z'
    },
    {
      id: 'lkpi-boda',
      partner_id: 'lp-boda',
      on_time_delivery_rate: 91.20,
      delivery_success_rate: 94.00,
      damage_rate: 0.30,
      customer_satisfaction_rating: 4.10,
      sla_compliance_rate: 91.80,
      avg_delivery_time_hours: 0.9,
      fleet_utilization_rate: 92.00,
      recorded_at: '2026-07-14T07:00:00Z'
    }
  ];

  // Merge everything back into state safely
  return {
    ...state,
    logistics_partners: partners,
    logistics_partner_profiles: [],
    logistics_partner_status_history: [],
    logistics_partner_contacts: [],
    logistics_branches: branches,
    logistics_hubs: [],
    logistics_operating_regions: [],
    logistics_service_areas: [],
    logistics_partner_users: [],
    logistics_department_users: [],
    logistics_branch_users: [],
    logistics_fleets: [],
    logistics_vehicles: vehicles,
    logistics_vehicle_types: [],
    logistics_vehicle_documents: [],
    logistics_vehicle_status: [],
    logistics_drivers: drivers,
    driver_licences: [],
    driver_verifications: [],
    driver_assignments: [],
    logistics_services: [],
    delivery_service_levels: [],
    delivery_zones: [],
    delivery_pricing_profiles: [],
    logistics_contracts: contracts,
    logistics_fee_agreements: [],
    logistics_sla_agreements: [],
    logistics_rate_cards: [],
    logistics_compliance_records: complianceRecords,
    logistics_documents: [],
    logistics_audits: [],
    logistics_incidents: [],
    logistics_kpis: kpis,
    logistics_performance_scores: [],
    logistics_customer_ratings: [],
    logistics_service_reviews: [],
    logistics_statistics: [],
    logistics_delivery_metrics: [],
    logistics_capacity_metrics: [],
    logistics_financial_metrics: []
  };
}
