import { 
  DbState, 
  IipmsPicker, 
  IipmsPickerProfile, 
  IipmsPickerStatusHistory, 
  IipmsPickerContact, 
  IipmsPickerAccreditation, 
  IipmsPickerCertification, 
  IipmsPickerTrainingRecord, 
  IipmsPickerCompetency, 
  IipmsPickerEmployment, 
  IipmsPickerPartnerAssignment, 
  IipmsPickerRegionAssignment, 
  IipmsPickerSpecialisationAssignment, 
  IipmsInspectionAssignment, 
  IipmsInspectionAssignmentHistory, 
  IipmsInspectionAcceptance, 
  IipmsInspectionReassignment, 
  IipmsInspection, 
  IipmsInspectionItem, 
  IipmsInspectionChecklist, 
  IipmsInspectionResult, 
  IipmsInspectionFinding, 
  IipmsInspectionMedia, 
  IipmsInspectionDocument, 
  IipmsInspectionSignature, 
  IipmsInspectionEvidenceLog, 
  IipmsPickerPerformance, 
  IipmsPickerRating, 
  IipmsInspectionQualityScore, 
  IipmsSlaCompliance, 
  IipmsPickerEarning, 
  IipmsPickerFeeAllocation, 
  IipmsPickerIncentive, 
  IipmsPickerPenalty, 
  IipmsPickerIncident, 
  IipmsPickerComplianceRecord, 
  IipmsPickerDisciplinaryAction, 
  IipmsPickerSuspension, 
  IipmsPickerStatistic, 
  IipmsInspectionMetric, 
  IipmsQualityMetric, 
  IipmsEarningsMetric 
} from '../types';

export function enrichDbStateWithIipms(state: DbState): DbState {
  const p1Id = 'pkr-david-njogu';
  const p2Id = 'pkr-grace-mumbi';
  const p3Id = 'pkr-omari-abu';
  const p4Id = 'pkr-lucy-atieno';

  // 1. Pickers Registry
  const iipms_pickers: IipmsPicker[] = [
    {
      id: p1Id,
      picker_number: 'PKR-202607-0001',
      user_id: 'user-compliance', // Reuse standard user ID logically or logical name
      verification_status: 'Verified',
      accreditation_level: 'Master',
      availability_status: 'Active',
      current_status: 'Active',
      created_at: '2026-07-01T09:00:00Z',
      updated_at: '2026-07-12T16:00:00Z'
    },
    {
      id: p2Id,
      picker_number: 'PKR-202607-0002',
      user_id: 'user-admin',
      verification_status: 'Verified',
      accreditation_level: 'Senior',
      availability_status: 'Active',
      current_status: 'Active',
      created_at: '2026-07-01T10:00:00Z',
      updated_at: '2026-07-13T12:00:00Z'
    },
    {
      id: p3Id,
      picker_number: 'PKR-202607-0003',
      user_id: 'user-merchant',
      verification_status: 'Verified',
      accreditation_level: 'Specialist',
      availability_status: 'Busy',
      current_status: 'Active',
      created_at: '2026-07-02T11:30:00Z',
      updated_at: '2026-07-14T09:00:00Z'
    },
    {
      id: p4Id,
      picker_number: 'PKR-202607-0004',
      user_id: 'user-buyer',
      verification_status: 'Pending',
      accreditation_level: 'Junior',
      availability_status: 'Offline',
      current_status: 'Inactive',
      created_at: '2026-07-10T14:00:00Z',
      updated_at: '2026-07-10T14:00:00Z'
    }
  ];

  // 2. Picker Profiles
  const iipms_picker_profiles: IipmsPickerProfile[] = [
    {
      id: 'prof-david',
      picker_id: p1Id,
      national_id_passport: '29871034',
      full_name: 'David Njogu Kamau',
      date_of_birth: '1989-05-12',
      primary_phone: '+254 711 506070',
      email: 'david.njogu@safebuy.com',
      preferred_language: 'English',
      region_code: 'KE-NBO',
      created_at: '2026-07-01T09:10:00Z',
      updated_at: '2026-07-01T09:10:00Z'
    },
    {
      id: 'prof-grace',
      picker_id: p2Id,
      national_id_passport: '30492817',
      full_name: 'Grace Mumbi Mwangi',
      date_of_birth: '1993-11-20',
      primary_phone: '+254 722 809010',
      email: 'grace.mumbi@safebuy.com',
      preferred_language: 'English',
      region_code: 'KE-NBO',
      created_at: '2026-07-01T10:15:00Z',
      updated_at: '2026-07-01T10:15:00Z'
    },
    {
      id: 'prof-omari',
      picker_id: p3Id,
      national_id_passport: '27649102',
      full_name: 'Omari Abu Juma',
      date_of_birth: '1985-04-03',
      primary_phone: '+254 733 990022',
      email: 'omari.juma@safebuy.com',
      preferred_language: 'Swahili',
      region_code: 'KE-MSA',
      created_at: '2026-07-02T11:45:00Z',
      updated_at: '2026-07-02T11:45:00Z'
    },
    {
      id: 'prof-lucy',
      picker_id: p4Id,
      national_id_passport: '31049281',
      full_name: 'Lucy Atieno Ochieng',
      date_of_birth: '1995-09-17',
      primary_phone: '+254 701 223344',
      email: 'lucy.atieno@safebuy.com',
      preferred_language: 'English',
      region_code: 'KE-KIS',
      created_at: '2026-07-10T14:10:00Z',
      updated_at: '2026-07-10T14:10:00Z'
    }
  ];

  // 3. Status History
  const iipms_picker_status_history: IipmsPickerStatusHistory[] = [
    {
      id: 'sh-1',
      picker_id: p1Id,
      previous_status: 'Inactive',
      new_status: 'Active',
      reason: 'Onboarded successfully after credentials and identity audit.',
      changed_by: 'compliance-officer-1',
      changed_at: '2026-07-01T09:30:00Z'
    },
    {
      id: 'sh-2',
      picker_id: p2Id,
      previous_status: 'Inactive',
      new_status: 'Active',
      reason: 'Standard onboarding certification approval.',
      changed_by: 'compliance-officer-1',
      changed_at: '2026-07-01T10:30:00Z'
    }
  ];

  // 4. Contacts
  const iipms_picker_contacts: IipmsPickerContact[] = [
    { id: 'c-1', picker_id: p1Id, contact_type: 'Mobile', contact_value: '+254711506070', is_primary: true, created_at: '2026-07-01T09:00:00Z' },
    { id: 'c-2', picker_id: p1Id, contact_type: 'WhatsApp', contact_value: '+254711506070', is_primary: false, created_at: '2026-07-01T09:00:00Z' },
    { id: 'c-3', picker_id: p2Id, contact_type: 'Mobile', contact_value: '+254722809010', is_primary: true, created_at: '2026-07-01T10:00:00Z' }
  ];

  // 5. Accreditations
  const iipms_picker_accreditations: IipmsPickerAccreditation[] = [
    { id: 'acc-1', picker_id: p1Id, category_name: 'Luxury Goods', accreditation_status: 'Active', granted_at: '2026-07-01T09:00:00Z', expires_at: '2027-07-01T09:00:00Z', granted_by: 'cert-officer-alpha' },
    { id: 'acc-2', picker_id: p1Id, category_name: 'Electronics', accreditation_status: 'Active', granted_at: '2026-07-01T09:00:00Z', expires_at: '2027-07-01T09:00:00Z', granted_by: 'cert-officer-alpha' },
    { id: 'acc-3', picker_id: p2Id, category_name: 'Motor Vehicles', accreditation_status: 'Active', granted_at: '2026-07-01T10:00:00Z', expires_at: '2027-07-01T10:00:00Z', granted_by: 'cert-officer-alpha' },
    { id: 'acc-4', picker_id: p3Id, category_name: 'Agricultural Products', accreditation_status: 'Active', granted_at: '2026-07-02T11:30:00Z', expires_at: '2027-07-02T11:30:00Z', granted_by: 'cert-officer-beta' }
  ];

  // 6. Certifications
  const iipms_picker_certifications: IipmsPickerCertification[] = [
    { id: 'cert-1', picker_id: p1Id, certification_name: 'Accredited Luxury Authenticator', certification_body: 'Global Authentication Bureau', issue_date: '2025-01-15', expiry_date: '2028-01-15', credential_url: 'https://credentials.safebuy.internal/david-njogu-1092', created_at: '2026-07-01T09:00:00Z' },
    { id: 'cert-2', picker_id: p2Id, certification_name: 'Certified Vehicle Inspector (Level 2)', certification_body: 'National Automotive Safety Association', issue_date: '2024-06-10', expiry_date: '2027-06-10', credential_url: null, created_at: '2026-07-01T10:00:00Z' }
  ];

  // 7. Training Records
  const iipms_picker_training_records: IipmsPickerTrainingRecord[] = [
    { id: 'tr-1', picker_id: p1Id, course_name: 'Safe Buy Protocol for Electronic Verification', provider: 'Safe Buy Academy', completed_at: '2026-06-25', score_achieved: 98.50, expiry_date: '2028-06-25' },
    { id: 'tr-2', picker_id: p2Id, course_name: 'Conflict of Interest & Ethical Integrity for Field Officers', provider: 'Safe Buy Compliance Team', completed_at: '2026-06-28', score_achieved: 100.00, expiry_date: null }
  ];

  // 8. Competencies
  const iipms_picker_competencies: IipmsPickerCompetency[] = [
    { id: 'comp-1', picker_id: p1Id, skill_tag: 'Watch Authentication', competency_level: 'Expert', updated_at: '2026-07-01T09:00:00Z' },
    { id: 'comp-2', picker_id: p1Id, skill_tag: 'Smartphones Diagnostics', competency_level: 'Expert', updated_at: '2026-07-01T09:00:00Z' },
    { id: 'comp-3', picker_id: p2Id, skill_tag: 'Engine Diagnostics', competency_level: 'Expert', updated_at: '2026-07-01T10:00:00Z' }
  ];

  // 9. Employments
  const iipms_picker_employments: IipmsPickerEmployment[] = [
    { id: 'emp-1', picker_id: p1Id, employment_type: 'Independent', employer_name: null, hired_at: '2026-07-01T09:00:00Z', contract_url: 'https://contracts.safebuy.internal/pkr-david.pdf', is_active: true },
    { id: 'emp-2', picker_id: p2Id, employment_type: 'Platform_Employed', employer_name: 'Safe Buy Logistics Corp', hired_at: '2026-07-01T10:00:00Z', contract_url: 'https://contracts.safebuy.internal/pkr-grace.pdf', is_active: true }
  ];

  // 10. Partner Assignments
  const iipms_picker_partner_assignments: IipmsPickerPartnerAssignment[] = [
    { id: 'pa-1', picker_id: p1Id, partner_id: 'part-boda-swift', assigned_at: '2026-07-01T09:15:00Z', status: 'Active' }
  ];

  // 11. Region Assignments
  const iipms_picker_region_assignments: IipmsPickerRegionAssignment[] = [
    { id: 'ra-1', picker_id: p1Id, region_code: 'KE-NBO', assigned_at: '2026-07-01T09:00:00Z', status: 'Active' },
    { id: 'ra-2', picker_id: p2Id, region_code: 'KE-NBO', assigned_at: '2026-07-01T10:00:00Z', status: 'Active' },
    { id: 'ra-3', picker_id: p3Id, region_code: 'KE-MSA', assigned_at: '2026-07-02T11:30:00Z', status: 'Active' }
  ];

  // 12. Specialisation Assignments
  const iipms_picker_specialisation_assignments: IipmsPickerSpecialisationAssignment[] = [
    { id: 'sa-1', picker_id: p1Id, specialisation_tag: 'Luxury Rolex Watches', assigned_at: '2026-07-01T09:00:00Z' }
  ];

  // 13. Inspection Assignments
  const a1Id = 'asg-luxury-watch-1';
  const a2Id = 'asg-toyota-vitz-2';
  const a3Id = 'asg-phone-diagnostic-3';

  const iipms_inspection_assignments: IipmsInspectionAssignment[] = [
    {
      id: a1Id,
      assignment_number: 'INSP-2026-0001',
      assignment_source: 'Order_Purchase',
      order_id: 'order-1',
      escrow_id: 'escrow-1',
      product_id: 'prod-macbook', // logical mock references
      merchant_id: 'merchant-amana',
      buyer_id: 'user-buyer-kibe',
      picker_id: p1Id,
      priority: 'High',
      sla_hours: 12,
      scheduled_at: '2026-07-12T10:00:00Z',
      accepted_at: '2026-07-12T10:15:00Z',
      completed_at: '2026-07-12T12:30:00Z',
      status: 'Completed',
      created_at: '2026-07-12T10:00:00Z'
    },
    {
      id: a2Id,
      assignment_number: 'INSP-2026-0002',
      assignment_source: 'Dispute_Audit',
      order_id: 'order-2',
      escrow_id: 'escrow-2',
      product_id: 'prod-iphone',
      merchant_id: 'merchant-ncc',
      buyer_id: 'user-buyer-fatuma',
      picker_id: p2Id,
      priority: 'Critical',
      sla_hours: 6,
      scheduled_at: '2026-07-13T09:00:00Z',
      accepted_at: '2026-07-13T09:05:00Z',
      completed_at: '2026-07-13T11:45:00Z',
      status: 'Completed',
      created_at: '2026-07-13T09:00:00Z'
    },
    {
      id: a3Id,
      assignment_number: 'INSP-2026-0003',
      assignment_source: 'Random_Sampling',
      order_id: 'order-3',
      escrow_id: null,
      product_id: 'prod-fertilizer',
      merchant_id: 'merchant-amana',
      buyer_id: 'user-buyer-mwangi',
      picker_id: p1Id,
      priority: 'Medium',
      sla_hours: 24,
      scheduled_at: '2026-07-14T08:00:00Z',
      accepted_at: '2026-07-14T08:20:00Z',
      completed_at: null,
      status: 'In_Progress',
      created_at: '2026-07-14T08:00:00Z'
    }
  ];

  // 14. Assignment History
  const iipms_inspection_assignment_history: IipmsInspectionAssignmentHistory[] = [
    { id: 'ah-1', assignment_id: a1Id, previous_status: 'Unassigned', new_status: 'Assigned', changed_at: '2026-07-12T10:00:00Z', changed_by: 'System Dispatch Engine', notes: 'Automated dispatch based on location and luxury tag accreditation.' },
    { id: 'ah-2', assignment_id: a1Id, previous_status: 'Assigned', new_status: 'Accepted', changed_at: '2026-07-12T10:15:00Z', changed_by: 'PKR-202607-0001', notes: 'Task accepted via mobile dashboard applet.' },
    { id: 'ah-3', assignment_id: a1Id, previous_status: 'Accepted', new_status: 'Completed', changed_at: '2026-07-12T12:30:00Z', changed_by: 'PKR-202607-0001', notes: 'Inspection uploaded and certified.' }
  ];

  // 15. Acceptances
  const iipms_inspection_acceptance: IipmsInspectionAcceptance[] = [
    { id: 'accp-1', assignment_id: a1Id, picker_id: p1Id, is_accepted: true, reason: null, responded_at: '2026-07-12T10:15:00Z' },
    { id: 'accp-2', assignment_id: a2Id, picker_id: p2Id, is_accepted: true, reason: null, responded_at: '2026-07-13T09:05:00Z' }
  ];

  // 16. Reassignments
  const iipms_inspection_reassignments: IipmsInspectionReassignment[] = [];

  // 17. Inspections Sessions
  const insp1Id = 'insp-luxury-rolex';
  const insp2Id = 'insp-vitz-320';

  const iipms_inspections: IipmsInspection[] = [
    {
      id: insp1Id,
      assignment_id: a1Id,
      inspector_picker_id: p1Id,
      overall_outcome: 'Pass',
      defect_severity_major_count: 0,
      defect_severity_minor_count: 1,
      is_authentic: true,
      quantity_verified: true,
      gps_latitude: -1.286389,
      gps_longitude: 36.817223,
      started_at: '2026-07-12T11:00:00Z',
      completed_at: '2026-07-12T12:30:00Z',
      inspector_signature_id: 'sig-david-1',
      created_at: '2026-07-12T11:00:00Z'
    },
    {
      id: insp2Id,
      assignment_id: a2Id,
      inspector_picker_id: p2Id,
      overall_outcome: 'Fail',
      defect_severity_major_count: 3,
      defect_severity_minor_count: 4,
      is_authentic: false, // Counterfeit / mismatched parts detected
      quantity_verified: true,
      gps_latitude: -1.2921,
      gps_longitude: 36.8219,
      started_at: '2026-07-13T09:30:00Z',
      completed_at: '2026-07-13T11:45:00Z',
      inspector_signature_id: 'sig-grace-2',
      created_at: '2026-07-13T09:30:00Z'
    }
  ];

  // 18. Inspection Items
  const iipms_inspection_items: IipmsInspectionItem[] = [
    { id: 'ii-1', inspection_id: insp1Id, item_name: 'Holographic Serial Etching', category: 'Authenticity', outcome: 'Pass', severity: 'None', remarks: 'Laser-etched serial numbers match manufacturer registrar ledger.' },
    { id: 'ii-2', inspection_id: insp1Id, item_name: 'Escapement Wheel Alignment', category: 'Diagnostics', outcome: 'Pass', severity: 'None', remarks: 'Movement parameters operating cleanly.' },
    { id: 'ii-3', inspection_id: insp1Id, item_name: 'Bezel Surface Coating', category: 'Physical Condition', outcome: 'Pass', severity: 'Minor', remarks: 'Subtle hairline scratch on edge of rotating bezel.' },
    { id: 'ii-4', inspection_id: insp2Id, item_name: 'Engine Combustion Sound', category: 'Mechanical', outcome: 'Fail', severity: 'Major', remarks: 'Abnormal low-pitch knocking detected during cold-start diagnostic sweep.' },
    { id: 'ii-5', inspection_id: insp2Id, item_name: 'Odometer Telemetry Check', category: 'Authenticity', outcome: 'Fail', severity: 'Critical', remarks: 'Electronic logging chip shows 200,000km, but cluster dash reads 85,000km.' }
  ];

  // 19. Checklists Templates
  const iipms_inspection_checklists: IipmsInspectionChecklist[] = [
    {
      id: 'chk-lux-1',
      product_category: 'Luxury Goods',
      checklist_name: 'High-End Horology Validation Template',
      schema_definition: {
        checks: [
          { code: 'LUX-01', text: 'Serial Check', required: true },
          { code: 'LUX-02', text: 'Dial Printing Accuracy', required: true },
          { code: 'LUX-03', text: 'Weight Variance', required: true }
        ]
      },
      is_active: true,
      created_at: '2026-07-01T09:00:00Z'
    }
  ];

  // 20. Inspection Results (checklist parameters)
  const iipms_inspection_results: IipmsInspectionResult[] = [
    { id: 'res-1', inspection_id: insp1Id, checklist_item_id: 'LUX-01', measured_value: 'Matched Model 116610LN', status: 'Pass' },
    { id: 'res-2', inspection_id: insp1Id, checklist_item_id: 'LUX-02', measured_value: 'Zero micro-bleed under 10x magnification', status: 'Pass' }
  ];

  // 21. Findings
  const iipms_inspection_findings: IipmsInspectionFinding[] = [
    { id: 'find-1', inspection_id: insp2Id, finding_type: 'Mismatch', description: 'Dash odometer mileage does not match internal ECU system flash memory registers.', severity: 'Critical', reconciliation_recommendation: 'Decline escrow disbursement; trigger dispute resolution protocol.' }
  ];

  // 22. Media Vault
  const iipms_inspection_media: IipmsInspectionMedia[] = [
    { id: 'med-1', inspection_id: insp1Id, media_type: 'Photo', file_url: 'https://vault.safebuy.com/evidence/lux-dial-1.png', checksum: 'd3b07384d113edec49eaa6238ad5ff00', timestamp: '2026-07-12T11:20:00Z' },
    { id: 'med-2', inspection_id: insp1Id, media_type: 'Photo', file_url: 'https://vault.safebuy.com/evidence/lux-bezel-2.png', checksum: '87f3b890a221fccbba814092ffc92929', timestamp: '2026-07-12T11:25:00Z' }
  ];

  // 23. Documents
  const iipms_inspection_documents: IipmsInspectionDocument[] = [
    { id: 'doc-1', inspection_id: insp1Id, document_name: 'Manufacturer Certificate of Origin Scans', file_url: 'https://vault.safebuy.com/docs/coa-rolex-112.pdf', uploaded_at: '2026-07-12T11:15:00Z' }
  ];

  // 24. Signatures
  const iipms_inspection_signatures: IipmsInspectionSignature[] = [
    { id: 'sig-david-1', inspection_id: insp1Id, signed_by_name: 'David Njogu Kamau', signature_url: 'https://vault.safebuy.com/signatures/david-njogu-1.png', timestamp: '2026-07-12T12:28:00Z' },
    { id: 'sig-grace-2', inspection_id: insp2Id, signed_by_name: 'Grace Mumbi Mwangi', signature_url: 'https://vault.safebuy.com/signatures/grace-mumbi-2.png', timestamp: '2026-07-13T11:42:00Z' }
  ];

  // 25. Evidence logs
  const iipms_inspection_evidence_logs: IipmsInspectionEvidenceLog[] = [
    { id: 'el-1', inspection_id: insp1Id, action_logged: 'Evidence Photo Upload', checksum_sha256: 'd3b07384d113edec49eaa6238ad5ff00', logged_at: '2026-07-12T11:20:00Z' }
  ];

  // 26. Performance Index
  const iipms_picker_performance: IipmsPickerPerformance[] = [
    { id: 'perf-david', picker_id: p1Id, accuracy_rate: 99.50, timeliness_rate: 98.20, evidence_completeness_rate: 100.00, overall_trust_score: 4.95, measured_at: '2026-07-14T10:00:00Z' },
    { id: 'perf-grace', picker_id: p2Id, accuracy_rate: 95.00, timeliness_rate: 94.80, evidence_completeness_rate: 97.50, overall_trust_score: 4.60, measured_at: '2026-07-14T10:00:00Z' }
  ];

  // 27. Ratings
  const iipms_picker_ratings: IipmsPickerRating[] = [
    { id: 'rat-1', inspection_id: insp1Id, picker_id: p1Id, rated_by_buyer_id: 'user-buyer-kibe', rated_by_merchant_id: null, rating_score: 5, feedback_text: 'Excellent focus! David pointed out scratches that were barely visible. Truly trusted specialist.', created_at: '2026-07-12T15:00:00Z' }
  ];

  // 28. SLA Compliance
  const iipms_sla_compliance: IipmsSlaCompliance[] = [
    { id: 'sla-1', assignment_id: a1Id, picker_id: p1Id, sla_limit_hours: 12, actual_hours_taken: 2.50, is_compliant: true },
    { id: 'sla-2', assignment_id: a2Id, picker_id: p2Id, sla_limit_hours: 6, actual_hours_taken: 2.75, is_compliant: true }
  ];

  // 29. Quality Scores
  const iipms_inspection_quality_scores: IipmsInspectionQualityScore[] = [
    { id: 'qs-1', inspection_id: insp1Id, completeness_score: 100.00, rigor_score: 95.00, final_quality_score: 97.50 },
    { id: 'qs-2', inspection_id: insp2Id, completeness_score: 95.00, rigor_score: 98.00, final_quality_score: 96.50 }
  ];

  // 30. Earnings
  const iipms_picker_earnings: IipmsPickerEarning[] = [
    { id: 'earn-1', picker_id: p1Id, inspection_id: insp1Id, gross_amount: 1500.00, fee_deductions: 75.00, net_amount: 1425.00, earning_type: 'Inspection_Fee', payment_status: 'Paid', recorded_at: '2026-07-12T13:00:00Z' },
    { id: 'earn-2', picker_id: p2Id, inspection_id: insp2Id, gross_amount: 2500.00, fee_deductions: 125.00, net_amount: 2375.00, earning_type: 'Specialist_Premium', payment_status: 'Accrued', recorded_at: '2026-07-13T12:00:00Z' }
  ];

  // 31. Fee Allocations
  const iipms_picker_fee_allocations: IipmsPickerFeeAllocation[] = [
    { id: 'alloc-pkr-1', picker_earning_id: 'earn-1', alloc_type: 'Safe Buy Service Fee', rate: 5.00, amount: 75.00 }
  ];

  // 32. Incentives
  const iipms_picker_incentives: IipmsPickerIncentive[] = [
    { id: 'inc-pkr-1', picker_id: p1Id, campaign_name: 'Weekend Peak Verification Surge', incentive_amount: 300.00, earned_at: '2026-07-12T13:00:00Z' }
  ];

  // 33. Penalties
  const iipms_picker_penalties: IipmsPickerPenalty[] = [];

  // 34. Incidents
  const iipms_picker_incidents: IipmsPickerIncident[] = [];

  // 35. Compliance records
  const iipms_picker_compliance_records: IipmsPickerComplianceRecord[] = [
    { id: 'cr-pkr-1', picker_id: p1Id, compliance_check_name: 'Anti-Collusion Verification Audit', status: 'Compliant', checked_at: '2026-07-10T10:00:00Z' }
  ];

  // 36. Disciplinary
  const iipms_picker_disciplinary_actions: IipmsPickerDisciplinaryAction[] = [];

  // 37. Suspensions
  const iipms_picker_suspensions: IipmsPickerSuspension[] = [];

  // 38. Statistics
  const iipms_picker_statistics: IipmsPickerStatistic[] = [
    { id: 'stat-pkr-1', picker_id: p1Id, total_inspections: 24, total_passed: 18, total_failed: 6, dispute_involved_count: 0, updated_at: '2026-07-14T10:00:00Z' },
    { id: 'stat-pkr-2', picker_id: p2Id, total_inspections: 11, total_passed: 8, total_failed: 3, dispute_involved_count: 1, updated_at: '2026-07-14T10:00:00Z' }
  ];

  // 39. Inspection metrics
  const iipms_inspection_metrics: IipmsInspectionMetric[] = [
    { id: 'm-1', avg_inspection_duration_mins: 84.50, total_inspections_ytd: 245, integrity_score: 99.20 }
  ];

  // 40. Quality metrics
  const iipms_quality_metrics: IipmsQualityMetric[] = [
    { id: 'qm-1', rejection_ratio: 24.30, evidence_defect_coverage: 95.80 }
  ];

  // 41. Earnings metrics
  const iipms_earnings_metrics: IipmsEarningsMetric[] = [
    { id: 'em-1', picker_id: p1Id, avg_earnings_per_inspection: 1450.00, total_paid_ytd: 34800.00 }
  ];

  return {
    ...state,
    iipms_pickers,
    iipms_picker_profiles,
    iipms_picker_status_history,
    iipms_picker_contacts,
    iipms_picker_accreditations,
    iipms_picker_certifications,
    iipms_picker_training_records,
    iipms_picker_competencies,
    iipms_picker_employments,
    iipms_picker_partner_assignments,
    iipms_picker_region_assignments,
    iipms_picker_specialisation_assignments,
    iipms_inspection_assignments,
    iipms_inspection_assignment_history,
    iipms_inspection_acceptance,
    iipms_inspection_reassignments,
    iipms_inspections,
    iipms_inspection_items,
    iipms_inspection_checklists,
    iipms_inspection_results,
    iipms_inspection_findings,
    iipms_inspection_media,
    iipms_inspection_documents,
    iipms_inspection_signatures,
    iipms_inspection_evidence_logs,
    iipms_picker_performance,
    iipms_picker_ratings,
    iipms_inspection_quality_scores,
    iipms_sla_compliance,
    iipms_picker_earnings,
    iipms_picker_fee_allocations,
    iipms_picker_incentives,
    iipms_picker_penalties,
    iipms_picker_incidents,
    iipms_picker_compliance_records,
    iipms_picker_disciplinary_actions,
    iipms_picker_suspensions,
    iipms_picker_statistics,
    iipms_inspection_metrics,
    iipms_quality_metrics,
    iipms_earnings_metrics
  };
}
