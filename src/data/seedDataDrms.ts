import { DbState, DrmsDriver, DrmsDriverProfile, DrmsDriverStatusHistory, DrmsDriverContact, DrmsDriverEmployment, DrmsDriverContract, DrmsDriverPartnerAssignment, DrmsDriverBranchAssignment, DrmsDriverLicence, DrmsDriverPermit, DrmsDriverBackgroundCheck, DrmsDriverIdentityVerification, DrmsDriverTrainingCertification, DrmsDriverVehicleAssignment, DrmsVehicleAssignmentHistory, DrmsVehicleUsageLog, DrmsDriverAvailability, DrmsDriverShift, DrmsDriverBreak, DrmsDriverLocation, DrmsDriverPerformance, DrmsDriverRating, DrmsCustomerDriverReview, DrmsSlaPerformance, DrmsDriverEarning, DrmsDriverCommission, DrmsDriverIncentive, DrmsDriverPenalty, DrmsDriverIncident, DrmsDriverDisciplinaryAction, DrmsDriverComplianceRecord, DrmsDriverSuspension, DrmsDriverDocument, DrmsDriverDocumentVerification, DrmsDriverDocumentHistory, DrmsDriverStatistic, DrmsDriverProductivityMetric, DrmsDriverEarningsMetric, DrmsDriverServiceMetric } from '../types';

export function enrichDbStateWithDrms(state: DbState): DbState {
  // Driver IDs
  const d1Id = 'drv-kibe';
  const d2Id = 'drv-fatuma';
  const d3Id = 'drv-mwangi';
  const d4Id = 'drv-atieno';
  const d5Id = 'drv-mutua';

  // 1. Drivers Index
  const drivers: DrmsDriver[] = [
    {
      id: d1Id,
      driver_number: 'DRV-2026-0001',
      user_id: 'usr-buyer-kibe', // Link to central verified user (using a logical ID)
      verification_status: 'Verified',
      current_status: 'Active',
      created_at: '2026-07-01T08:00:00Z',
      updated_at: '2026-07-12T14:30:00Z'
    },
    {
      id: d2Id,
      driver_number: 'DRV-2026-0002',
      user_id: 'usr-buyer-fatuma',
      verification_status: 'Verified',
      current_status: 'Active',
      created_at: '2026-07-01T09:00:00Z',
      updated_at: '2026-07-13T11:20:00Z'
    },
    {
      id: d3Id,
      driver_number: 'DRV-2026-0003',
      user_id: 'usr-buyer-mwangi',
      verification_status: 'Verified',
      current_status: 'Active',
      created_at: '2026-07-02T10:00:00Z',
      updated_at: '2026-07-02T10:00:00Z'
    },
    {
      id: d4Id,
      driver_number: 'DRV-2026-0004',
      user_id: 'usr-buyer-atieno',
      verification_status: 'Verified',
      current_status: 'Suspended',
      created_at: '2026-07-03T11:00:00Z',
      updated_at: '2026-07-14T08:00:00Z'
    },
    {
      id: d5Id,
      driver_number: 'DRV-2026-0005',
      user_id: 'usr-buyer-mutua',
      verification_status: 'Pending',
      current_status: 'Inactive',
      created_at: '2026-07-10T12:00:00Z',
      updated_at: '2026-07-10T12:00:00Z'
    }
  ];

  // 2. Driver Profiles
  const profiles: DrmsDriverProfile[] = [
    {
      id: 'prof-kibe',
      driver_id: d1Id,
      national_id_passport: '32094821',
      full_name: 'Francis Kibe Kamau',
      date_of_birth: '1994-08-14',
      gender: 'Male',
      primary_phone: '+254 711 203040',
      email: 'francis.kibe@amana.internal',
      emergency_contact_name: 'Mary Kamau',
      emergency_contact_phone: '+254 722 990011',
      preferred_language: 'English',
      created_at: '2026-07-01T08:15:00Z'
    },
    {
      id: 'prof-fatuma',
      driver_id: d2Id,
      national_id_passport: '29834120',
      full_name: 'Fatuma Hassan Ali',
      date_of_birth: '1996-03-25',
      gender: 'Female',
      primary_phone: '+254 722 304050',
      email: 'fatuma.hassan@ncc.internal',
      emergency_contact_name: 'Hassan Ali',
      emergency_contact_phone: '+254 733 889900',
      preferred_language: 'Swahili',
      created_at: '2026-07-01T09:15:00Z'
    },
    {
      id: 'prof-mwangi',
      driver_id: d3Id,
      national_id_passport: '34102938',
      full_name: 'John Mwangi Githinji',
      date_of_birth: '1992-11-05',
      gender: 'Male',
      primary_phone: '+254 701 405060',
      email: 'john.mwangi@bodaswift.internal',
      emergency_contact_name: 'Grace Githinji',
      emergency_contact_phone: '+254 715 445566',
      preferred_language: 'English',
      created_at: '2026-07-02T10:15:00Z'
    },
    {
      id: 'prof-atieno',
      driver_id: d4Id,
      national_id_passport: '31029384',
      full_name: 'Mercy Atieno Ochieng',
      date_of_birth: '1995-07-12',
      gender: 'Female',
      primary_phone: '+254 712 506070',
      email: 'mercy.atieno@bodaswift.internal',
      emergency_contact_name: 'Peter Ochieng',
      emergency_contact_phone: '+254 723 112233',
      preferred_language: 'English',
      created_at: '2026-07-03T11:15:00Z'
    },
    {
      id: 'prof-mutua',
      driver_id: d5Id,
      national_id_passport: '36504938',
      full_name: 'Davis Mutua Nzioka',
      date_of_birth: '1998-05-18',
      gender: 'Male',
      primary_phone: '+254 734 607080',
      email: 'davis.mutua@gmail.com',
      emergency_contact_name: 'Eunice Nzioka',
      emergency_contact_phone: '+254 701 223344',
      preferred_language: 'Swahili',
      created_at: '2026-07-10T12:15:00Z'
    }
  ];

  // 3. Status History
  const statusHistory: DrmsDriverStatusHistory[] = [
    {
      id: 'sh-1',
      driver_id: d1Id,
      previous_status: 'Inactive',
      new_status: 'Active',
      reason: 'Driver onboarded, licensing verified, and training course completed successfully.',
      changed_by: 'compliance_officer',
      changed_at: '2026-07-02T10:00:00Z'
    },
    {
      id: 'sh-2',
      driver_id: d4Id,
      previous_status: 'Active',
      new_status: 'Suspended',
      reason: 'Automatic suspension triggered due to excessive speed and traffic rules violation during order delivery.',
      changed_by: 'system_compliance',
      changed_at: '2026-07-14T08:00:00Z'
    }
  ];

  // 4. Contacts
  const contacts: DrmsDriverContact[] = [
    { id: 'dc-1', driver_id: d1Id, contact_type: 'Mobile', contact_value: '+254 711 203040', is_primary: true },
    { id: 'dc-2', driver_id: d1Id, contact_type: 'WhatsApp', contact_value: '+254 711 203040', is_primary: false },
    { id: 'dc-3', driver_id: d2Id, contact_type: 'Mobile', contact_value: '+254 722 304050', is_primary: true },
    { id: 'dc-4', driver_id: d3Id, contact_type: 'Mobile', contact_value: '+254 701 405060', is_primary: true }
  ];

  // 5. Employments
  const employments: DrmsDriverEmployment[] = [
    {
      id: 'emp-kibe',
      driver_id: d1Id,
      employment_type: 'Courier_Employee',
      employer_partner_id: 'lp-amana', // Amana Express
      start_date: '2026-07-01',
      end_date: null,
      status: 'Active',
      compensation_model: 'Salary'
    },
    {
      id: 'emp-fatuma',
      driver_id: d2Id,
      employment_type: 'Fleet_Contractor',
      employer_partner_id: 'lp-ncc', // Nairobi Courier Collective
      start_date: '2026-07-01',
      end_date: null,
      status: 'Active',
      compensation_model: 'Hybrid'
    },
    {
      id: 'emp-mwangi',
      driver_id: d3Id,
      employment_type: 'Partner_Contractor',
      employer_partner_id: 'lp-boda', // BodaBoda Swift
      start_date: '2026-07-02',
      end_date: null,
      status: 'Active',
      compensation_model: 'Per_Delivery'
    },
    {
      id: 'emp-atieno',
      driver_id: d4Id,
      employment_type: 'Partner_Contractor',
      employer_partner_id: 'lp-boda',
      start_date: '2026-07-03',
      end_date: null,
      status: 'Suspended',
      compensation_model: 'Per_Delivery'
    }
  ];

  // 6. Contracts
  const contracts: DrmsDriverContract[] = [
    {
      id: 'contr-kibe',
      driver_id: d1Id,
      contract_number: 'CON-DRV-AMN-001',
      effective_from: '2026-07-01',
      effective_to: '2027-07-01',
      status: 'Active'
    },
    {
      id: 'contr-fatuma',
      driver_id: d2Id,
      contract_number: 'CON-DRV-NCC-002',
      effective_from: '2026-07-01',
      effective_to: '2027-01-01',
      status: 'Active'
    },
    {
      id: 'contr-mwangi',
      driver_id: d3Id,
      contract_number: 'CON-DRV-BDS-003',
      effective_from: '2026-07-02',
      effective_to: null,
      status: 'Active'
    }
  ];

  // 7. Partner Assignments
  const partnerAssignments: DrmsDriverPartnerAssignment[] = [
    { id: 'pa-1', driver_id: d1Id, partner_id: 'lp-amana', assigned_at: '2026-07-01T08:30:00Z', status: 'Active' },
    { id: 'pa-2', driver_id: d2Id, partner_id: 'lp-ncc', assigned_at: '2026-07-01T09:30:00Z', status: 'Active' },
    { id: 'pa-3', driver_id: d3Id, partner_id: 'lp-boda', assigned_at: '2026-07-02T10:30:00Z', status: 'Active' },
    { id: 'pa-4', driver_id: d4Id, partner_id: 'lp-boda', assigned_at: '2026-07-03T11:30:00Z', status: 'Active' }
  ];

  // 8. Branch Assignments
  const branchAssignments: DrmsDriverBranchAssignment[] = [
    { id: 'ba-1', driver_id: d1Id, branch_id: 'lb-amana-westlands', assigned_at: '2026-07-01T08:30:00Z', status: 'Active' },
    { id: 'ba-2', driver_id: d2Id, branch_id: 'lb-ncc-eastlands', assigned_at: '2026-07-01T09:30:00Z', status: 'Active' },
    { id: 'ba-3', driver_id: d3Id, branch_id: 'lb-boda-cbd', assigned_at: '2026-07-02T10:30:00Z', status: 'Active' }
  ];

  // 9. Licenses
  const licences: DrmsDriverLicence[] = [
    {
      id: 'lic-kibe',
      driver_id: d1Id,
      licence_number: 'DL-KEN-89302A',
      licence_type: 'Car',
      expiry_date: '2028-12-14',
      issuing_country: 'Kenya',
      status: 'Valid'
    },
    {
      id: 'lic-fatuma',
      driver_id: d2Id,
      licence_number: 'DL-KEN-50293C',
      licence_type: 'Truck',
      expiry_date: '2027-09-22',
      issuing_country: 'Kenya',
      status: 'Valid'
    },
    {
      id: 'lic-mwangi',
      driver_id: d3Id,
      licence_number: 'DL-KEN-11029X',
      licence_type: 'Motorcycle',
      expiry_date: '2026-11-05',
      issuing_country: 'Kenya',
      status: 'Valid'
    },
    {
      id: 'lic-atieno',
      driver_id: d4Id,
      licence_number: 'DL-KEN-30492M',
      licence_type: 'Motorcycle',
      expiry_date: '2027-03-12',
      issuing_country: 'Kenya',
      status: 'Valid'
    }
  ];

  // 10. Permits
  const permits: DrmsDriverPermit[] = [
    { id: 'prm-kibe', driver_id: d1Id, permit_name: 'NCC Parking/Logistics Permit', permit_number: 'PK-99482', expiry_date: '2026-12-31' },
    { id: 'prm-mwangi', driver_id: d3Id, permit_name: 'Municipal Courier Permit', permit_number: 'MCP-5022', expiry_date: '2027-06-30' }
  ];

  // 11. Background Checks
  const backgroundChecks: DrmsDriverBackgroundCheck[] = [
    { id: 'bc-1', driver_id: d1Id, check_date: '2026-06-20', agency_name: 'DCI Criminal Records Division', status: 'Passed', report_url: 'https://cdn.safebuy.internal/reports/bc_kibe.pdf' },
    { id: 'bc-2', driver_id: d2Id, check_date: '2026-06-25', agency_name: 'DCI Criminal Records Division', status: 'Passed', report_url: 'https://cdn.safebuy.internal/reports/bc_fatuma.pdf' },
    { id: 'bc-3', driver_id: d3Id, check_date: '2026-06-28', agency_name: 'DCI Criminal Records Division', status: 'Passed', report_url: null },
    { id: 'bc-4', driver_id: d4Id, check_date: '2026-06-28', agency_name: 'DCI Criminal Records Division', status: 'Passed', report_url: null }
  ];

  // 12. Identity Verifications
  const identityVerifications: DrmsDriverIdentityVerification[] = [
    { id: 'iv-1', driver_id: d1Id, verified_at: '2026-07-01T10:00:00Z', verified_by: 'system_audit', method: 'National_ID' },
    { id: 'iv-2', driver_id: d2Id, verified_at: '2026-07-01T11:00:00Z', verified_by: 'system_audit', method: 'Passport' },
    { id: 'iv-3', driver_id: d3Id, verified_at: '2026-07-02T12:00:00Z', verified_by: 'compliance_officer', method: 'Biometric' }
  ];

  // 13. Training Certifications
  const trainingCertifications: DrmsDriverTrainingCertification[] = [
    { id: 'tc-1', driver_id: d1Id, course_name: 'Safe Buy Escrow Delivery Standard Protocols', completion_date: '2026-06-28', expiry_date: '2027-06-28', certificate_number: 'SBC-TRAIN-0921' },
    { id: 'tc-2', driver_id: d2Id, course_name: 'Defensive Driving & Cold-Chain Management', completion_date: '2026-06-29', expiry_date: '2028-06-29', certificate_number: 'SBC-TRAIN-0988' },
    { id: 'tc-3', driver_id: d3Id, course_name: 'Safe Buy Escrow Delivery Standard Protocols', completion_date: '2026-06-30', expiry_date: '2027-06-30', certificate_number: 'SBC-TRAIN-1011' }
  ];

  // 14. Vehicle Assignments
  const vehicleAssignments: DrmsDriverVehicleAssignment[] = [
    { id: 'vas-kibe', driver_id: d1Id, vehicle_id: 'lv-van-1', assigned_at: '2026-07-02T08:00:00Z', released_at: null, assignment_type: 'Permanent', status: 'Active' },
    { id: 'vas-mwangi', driver_id: d3Id, vehicle_id: 'lv-bike-1', assigned_at: '2026-07-02T08:30:00Z', released_at: null, assignment_type: 'Permanent', status: 'Active' }
  ];

  // 15. Vehicle Assignment History
  const vehicleAssignmentHistory: DrmsVehicleAssignmentHistory[] = [];

  // 16. Vehicle Usage Logs
  const vehicleUsageLogs: DrmsVehicleUsageLog[] = [
    { id: 'vul-1', assignment_id: 'vas-kibe', start_time: '2026-07-13T07:00:00Z', end_time: '2026-07-13T17:00:00Z', start_odometer: 10450, end_odometer: 10595 }
  ];

  // 17. Driver Availability (Live)
  const availability: DrmsDriverAvailability[] = [
    { id: 'da-kibe', driver_id: d1Id, availability_state: 'Online', updated_at: '2026-07-14T08:12:00Z', last_ping_at: '2026-07-14T08:12:00Z' },
    { id: 'da-fatuma', driver_id: d2Id, availability_state: 'Busy', updated_at: '2026-07-14T08:05:00Z', last_ping_at: '2026-07-14T08:05:00Z' },
    { id: 'da-mwangi', driver_id: d3Id, availability_state: 'OnDelivery', updated_at: '2026-07-14T08:14:00Z', last_ping_at: '2026-07-14T08:14:00Z' },
    { id: 'da-atieno', driver_id: d4Id, availability_state: 'Suspended', updated_at: '2026-07-14T08:00:00Z', last_ping_at: '2026-07-14T08:00:00Z' },
    { id: 'da-mutua', driver_id: d5Id, availability_state: 'Offline', updated_at: '2026-07-10T12:00:00Z', last_ping_at: '2026-07-10T12:00:00Z' }
  ];

  // 18. Shifts
  const shifts: DrmsDriverShift[] = [
    { id: 'ds-1', driver_id: d1Id, shift_date: '2026-07-14', start_time: '2026-07-14T06:00:00Z', end_time: null, status: 'Clocked_In' },
    { id: 'ds-2', driver_id: d2Id, shift_date: '2026-07-14', start_time: '2026-07-14T07:00:00Z', end_time: null, status: 'Clocked_In' },
    { id: 'ds-3', driver_id: d3Id, shift_date: '2026-07-14', start_time: '2026-07-14T08:00:00Z', end_time: null, status: 'Clocked_In' }
  ];

  // 19. Breaks
  const breaks: DrmsDriverBreak[] = [];

  // 20. Locations
  const locations: DrmsDriverLocation[] = [
    { id: 'loc-1', driver_id: d1Id, latitude: -1.2625, longitude: 36.8041, recorded_at: '2026-07-14T08:12:00Z' }, // Westlands
    { id: 'loc-2', driver_id: d2Id, latitude: -1.2921, longitude: 36.8219, recorded_at: '2026-07-14T08:05:00Z' }, // Nairobi CBD
    { id: 'loc-3', driver_id: d3Id, latitude: -1.2842, longitude: 36.7892, recorded_at: '2026-07-14T08:14:00Z' }  // Kilimani
  ];

  // 21. Performance Metrics
  const performance: DrmsDriverPerformance[] = [
    { id: 'perf-1', driver_id: d1Id, on_time_delivery_rate: 98.50, delivery_success_rate: 100.00, failed_deliveries: 0, average_delivery_time_mins: 28, composite_score: 4.85, updated_at: '2026-07-13T18:00:00Z' },
    { id: 'perf-2', driver_id: d2Id, on_time_delivery_rate: 95.20, delivery_success_rate: 98.10, failed_deliveries: 2, average_delivery_time_mins: 34, composite_score: 4.52, updated_at: '2026-07-13T18:00:00Z' },
    { id: 'perf-3', driver_id: d3Id, on_time_delivery_rate: 99.10, delivery_success_rate: 99.50, failed_deliveries: 1, average_delivery_time_mins: 22, composite_score: 4.92, updated_at: '2026-07-13T18:00:00Z' },
    { id: 'perf-4', driver_id: d4Id, on_time_delivery_rate: 85.00, delivery_success_rate: 90.00, failed_deliveries: 4, average_delivery_time_mins: 41, composite_score: 3.20, updated_at: '2026-07-14T08:00:00Z' }
  ];

  // 22. Ratings
  const ratings: DrmsDriverRating[] = [
    { id: 'rt-1', driver_id: d1Id, average_rating: 4.90, total_ratings: 125 },
    { id: 'rt-2', driver_id: d2Id, average_rating: 4.65, total_ratings: 80 },
    { id: 'rt-3', driver_id: d3Id, average_rating: 4.95, total_ratings: 204 },
    { id: 'rt-4', driver_id: d4Id, average_rating: 3.80, total_ratings: 30 }
  ];

  // 23. Customer Reviews
  const customerReviews: DrmsCustomerDriverReview[] = [
    { id: 'crv-1', driver_id: d1Id, order_id: 'ord-escrow-1', customer_id: 'usr-buyer-fatuma', rating: 5, review_text: 'Polite driver, handled fragile items extremely carefully and verified OTP smoothly.', created_at: '2026-07-12T15:20:00Z' },
    { id: 'crv-2', driver_id: d3Id, order_id: 'ord-escrow-2', customer_id: 'usr-buyer-kibe', rating: 5, review_text: 'Amazingly fast delivery! Less than 15 minutes to my doorstep.', created_at: '2026-07-13T11:45:00Z' }
  ];

  // 24. SLA Monthly Logs
  const slaLogs: DrmsSlaPerformance[] = [
    { id: 'sla-1', driver_id: d1Id, sla_target_percent: 95.00, sla_actual_percent: 98.50, month: '2026-07' },
    { id: 'sla-2', driver_id: d2Id, sla_target_percent: 95.00, sla_actual_percent: 95.20, month: '2026-07' },
    { id: 'sla-3', driver_id: d3Id, sla_target_percent: 95.00, sla_actual_percent: 99.10, month: '2026-07' }
  ];

  // 25. Earnings
  const earnings: DrmsDriverEarning[] = [
    { id: 'earn-1', driver_id: d1Id, order_id: 'ord-escrow-1', gross_amount: 350.00, net_amount: 315.00, earning_type: 'Delivery', payment_status: 'Paid', recorded_at: '2026-07-12T15:30:00Z' },
    { id: 'earn-2', driver_id: d3Id, order_id: 'ord-escrow-2', gross_amount: 180.00, net_amount: 162.00, earning_type: 'Delivery', payment_status: 'Paid', recorded_at: '2026-07-13T12:00:00Z' },
    { id: 'earn-3', driver_id: d1Id, order_id: null, gross_amount: 1500.00, net_amount: 1500.00, earning_type: 'Bonus', payment_status: 'Transferred', recorded_at: '2026-07-13T20:00:00Z' }
  ];

  // 26. Commission Splits
  const commissions: DrmsDriverCommission[] = [
    { id: 'com-1', driver_earning_id: 'earn-1', commission_rate: 10.00, commission_amount: 35.00 },
    { id: 'com-2', driver_earning_id: 'earn-2', commission_rate: 10.00, commission_amount: 18.00 }
  ];

  // 27. Incentives
  const incentives: DrmsDriverIncentive[] = [
    { id: 'inc-1', driver_id: d1Id, campaign_name: 'July SafeBuy Delivery Champion', incentive_amount: 1500.00, earned_at: '2026-07-13T20:00:00Z' }
  ];

  // 28. Penalties
  const penalties: DrmsDriverPenalty[] = [
    { id: 'pen-1', driver_id: d4Id, penalty_amount: 500.00, reason: 'Violating municipal speed rules while holding cargo', applied_at: '2026-07-14T08:00:00Z' }
  ];

  // 29. Incidents
  const incidents: DrmsDriverIncident[] = [
    { id: 'incid-1', driver_id: d4Id, incident_type: 'Traffic_Violation', severity: 'High', description: 'Overspeeding along Ngong Road, reported by fleet speed sensors.', incident_date: '2026-07-14', status: 'Action_Taken' }
  ];

  // 30. Disciplinary Actions
  const disciplinaryActions: DrmsDriverDisciplinaryAction[] = [
    { id: 'da-act-1', incident_id: 'incid-1', action_taken: 'Imposed 500 KES contract penalty and suspended driver profile for 3 days.', applied_date: '2026-07-14', resolved_date: null }
  ];

  // 31. Compliance records
  const complianceRecords: DrmsDriverComplianceRecord[] = [
    { id: 'cr-1', driver_id: d1Id, compliance_category: 'Insurance Certificate Check', status: 'Compliant', checked_at: '2026-07-02T10:00:00Z' },
    { id: 'cr-2', driver_id: d2Id, compliance_category: 'Insurance Certificate Check', status: 'Compliant', checked_at: '2026-07-02T10:00:00Z' },
    { id: 'cr-3', driver_id: d3Id, compliance_category: 'Insurance Certificate Check', status: 'Compliant', checked_at: '2026-07-03T10:00:00Z' }
  ];

  // 32. Suspensions
  const suspensions: DrmsDriverSuspension[] = [
    { id: 'susp-1', driver_id: d4Id, suspended_at: '2026-07-14T08:00:00Z', suspended_by: 'system_compliance', reason: 'High-speed reckless operation triggering compliance sensors.', expected_reinstatement: '2026-07-17T08:00:00Z', reinstated_at: null }
  ];

  // 33. Documents
  const documents: DrmsDriverDocument[] = [
    { id: 'doc-kibe-dl', driver_id: d1Id, document_name: 'National Driving License', document_type: 'Driving_Licence', document_number: 'DL-KEN-89302A', file_url: 'https://cdn.safebuy.internal/docs/dl_kibe.jpg', expiry_date: '2028-12-14', verification_status: 'Approved' },
    { id: 'doc-mwangi-dl', driver_id: d3Id, document_name: 'Class A Motorcycle License', document_type: 'Driving_Licence', document_number: 'DL-KEN-11029X', file_url: 'https://cdn.safebuy.internal/docs/dl_mwangi.jpg', expiry_date: '2026-11-05', verification_status: 'Approved' }
  ];

  // 34. Doc verifications
  const documentVerifications: DrmsDriverDocumentVerification[] = [
    { id: 'dv-1', document_id: 'doc-kibe-dl', verified_at: '2026-07-02T09:30:00Z', verified_by: 'compliance_officer', status: 'Approved' }
  ];

  // 35. Doc history
  const documentHistory: DrmsDriverDocumentHistory[] = [
    { id: 'dh-1', document_id: 'doc-kibe-dl', action: 'Uploaded', timestamp: '2026-07-01T08:30:00Z' }
  ];

  // 36. Statistics
  const statistics: DrmsDriverStatistic[] = [
    { id: 'stat-1', driver_id: d1Id, total_trips: 125, total_distance_km: 1450.50, total_online_hours: 180.20, total_earnings: 32540.00, updated_at: '2026-07-13T18:00:00Z' },
    { id: 'stat-2', driver_id: d2Id, total_trips: 82, total_distance_km: 980.20, total_online_hours: 110.50, total_earnings: 20120.00, updated_at: '2026-07-13T18:00:00Z' },
    { id: 'stat-3', driver_id: d3Id, total_trips: 204, total_distance_km: 2240.10, total_online_hours: 290.40, total_earnings: 58950.00, updated_at: '2026-07-13T18:00:00Z' },
    { id: 'stat-4', driver_id: d4Id, total_trips: 30, total_distance_km: 340.00, total_online_hours: 45.00, total_earnings: 6800.00, updated_at: '2026-07-14T08:00:00Z' }
  ];

  // 37. Productivity
  const productivityMetrics: DrmsDriverProductivityMetric[] = [
    { id: 'pm-1', driver_id: d1Id, trips_per_online_hour: 0.69, idle_time_percentage: 22.40 },
    { id: 'pm-2', driver_id: d2Id, trips_per_online_hour: 0.74, idle_time_percentage: 18.90 },
    { id: 'pm-3', driver_id: d3Id, trips_per_online_hour: 0.70, idle_time_percentage: 25.10 }
  ];

  // 38. Earnings trend metrics
  const earningsMetrics: DrmsDriverEarningsMetric[] = [
    { id: 'em-1', driver_id: d1Id, avg_earning_per_trip: 260.32, avg_weekly_earnings: 8135.00 },
    { id: 'em-2', driver_id: d2Id, avg_earning_per_trip: 245.36, avg_weekly_earnings: 5030.00 },
    { id: 'em-3', driver_id: d3Id, avg_earning_per_trip: 288.97, avg_weekly_earnings: 14737.50 }
  ];

  // 39. Service metrics
  const serviceMetrics: DrmsDriverServiceMetric[] = [
    { id: 'sm-1', driver_id: d1Id, customer_rating_average: 4.90, dispute_rate: 0.00 },
    { id: 'sm-2', driver_id: d2Id, customer_rating_average: 4.65, dispute_rate: 1.20 },
    { id: 'sm-3', driver_id: d3Id, customer_rating_average: 4.95, dispute_rate: 0.40 }
  ];


  // Inject into DbState
  return {
    ...state,
    drms_drivers: drivers,
    drms_driver_profiles: profiles,
    drms_driver_status_history: statusHistory,
    drms_driver_contacts: contacts,
    drms_driver_employments: employments,
    drms_driver_contracts: contracts,
    drms_driver_partner_assignments: partnerAssignments,
    drms_driver_branch_assignments: branchAssignments,
    drms_driver_licences: licences,
    drms_driver_permits: permits,
    drms_driver_background_checks: backgroundChecks,
    drms_driver_identity_verifications: identityVerifications,
    drms_driver_training_certifications: trainingCertifications,
    drms_driver_vehicle_assignments: vehicleAssignments,
    drms_vehicle_assignment_history: vehicleAssignmentHistory,
    drms_vehicle_usage_logs: vehicleUsageLogs,
    drms_driver_availability: availability,
    drms_driver_shifts: shifts,
    drms_driver_breaks: breaks,
    drms_driver_locations: locations,
    drms_driver_performance: performance,
    drms_driver_ratings: ratings,
    drms_customer_driver_reviews: customerReviews,
    drms_sla_performance: slaLogs,
    drms_driver_earnings: earnings,
    drms_driver_commissions: commissions,
    drms_driver_incentives: incentives,
    drms_driver_penalties: penalties,
    drms_driver_incidents: incidents,
    drms_driver_disciplinary_actions: disciplinaryActions,
    drms_driver_compliance_records: complianceRecords,
    drms_driver_suspensions: suspensions,
    drms_driver_documents: documents,
    drms_driver_document_verifications: documentVerifications,
    drms_driver_document_history: documentHistory,
    drms_driver_statistics: statistics,
    drms_driver_productivity_metrics: productivityMetrics,
    drms_driver_earnings_metrics: earningsMetrics,
    drms_driver_service_metrics: serviceMetrics
  };
}
