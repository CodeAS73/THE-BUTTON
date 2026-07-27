import {
  DbState,
  TrrieRating,
  TrrieRatingCategory,
  TrrieRatingStatusHistory,
  TrrieRatingSource,
  TrrieTrustScore,
  TrrieTrustScoreHistory,
  TrrieTrustScoreComponent,
  TrrieProductReview,
  TrrieReviewMedia,
  TrrieReviewHelpfulness,
  TrrieReviewResponse,
  TrrieServiceRating,
  TrrieDeliveryRating,
  TrrieInspectionRating,
  TrrieSupportRating,
  TrrieReputationEvent,
  TrrieReputationAdjustment,
  TrrieReputationPenalty,
  TrrieRatingReport,
  TrrieRatingDispute,
  TrrieRatingInvestigation,
  TrrieRatingModerationAction,
  TrrieReputationRanking,
  TrrieRecommendationScore,
  TrrieEntityRanking,
  TrrieReputationBadge,
  TrrieBadgeAward,
  TrrieAchievementLevel,
  TrrieReputationStatistic,
  TrrieRatingMetric,
  TrrieTrustScoreMetric
} from '../types';

export function enrichDbStateWithTrrie(state: DbState): DbState {
  const categories: TrrieRatingCategory[] = [
    { category_code: 'COMMUNICATION', category_name: 'Communication Quality', description: 'Timely updates, professional conversation, clarity in queries and support.', created_at: '2026-07-01T00:00:00Z' },
    { category_code: 'TIMELINESS', category_name: 'Operational Timeliness', description: 'Prompt dispatch, fast response times, adherence to schedule/deadlines.', created_at: '2026-07-01T00:00:00Z' },
    { category_code: 'PROFESSIONALISM', category_name: 'Rider / Agent Professionalism', description: 'Behavior, uniform adherence, vehicle quality, and courteous service.', created_at: '2026-07-01T00:00:00Z' },
    { category_code: 'ACCURACY', category_name: 'Order Packing & Picking Accuracy', description: 'Picking correct items, matching descriptions, zero missing components.', created_at: '2026-07-01T00:00:00Z' },
    { category_code: 'CONDITION', category_name: 'Item Condition & Freshness', description: 'State of the goods upon arrival, safety seals intact, expiration check.', created_at: '2026-07-01T00:00:00Z' },
    { category_code: 'RESOLUTION', category_name: 'Dispute Resolution Quality', description: 'Cooperative release agreements, transparency in mediation, fair conduct.', created_at: '2026-07-01T00:00:00Z' }
  ];

  const ratings: TrrieRating[] = [
    {
      id: 'rat-101',
      rating_number: 'RAT-20260715-00010',
      source_transaction_id: 'order-101', // Logical order id
      rater_id: 'user-buyer',
      rated_entity_id: 'user-merchant',
      rated_entity_type: 'Merchant',
      rating_value: 5,
      comments: 'Excellent merchant, items were packaged cleanly and arrived exactly on time.',
      category_code: 'CONDITION',
      status: 'Published',
      created_at: '2026-07-14T10:00:00Z',
      updated_at: '2026-07-14T10:00:00Z'
    },
    {
      id: 'rat-102',
      rating_number: 'RAT-20260715-00011',
      source_transaction_id: 'order-102',
      rater_id: 'user-buyer',
      rated_entity_id: 'drv-kibe',
      rated_entity_type: 'Driver',
      rating_value: 5,
      comments: 'Very professional driver, called beforehand and verified my secure pin code.',
      category_code: 'PROFESSIONALISM',
      status: 'Published',
      created_at: '2026-07-14T11:30:00Z',
      updated_at: '2026-07-14T11:30:00Z'
    },
    {
      id: 'rat-103',
      rating_number: 'RAT-20260715-00012',
      source_transaction_id: 'order-103',
      rater_id: 'user-buyer',
      rated_entity_id: 'pkr-david-njogu',
      rated_entity_type: 'Picker',
      rating_value: 4,
      comments: 'Picker selected very fresh tomatoes, but the order took slightly longer than normal.',
      category_code: 'ACCURACY',
      status: 'Published',
      created_at: '2026-07-14T15:45:00Z',
      updated_at: '2026-07-14T15:45:00Z'
    },
    {
      id: 'rat-104',
      rating_number: 'RAT-20260715-00013',
      source_transaction_id: 'order-104',
      rater_id: 'user-merchant',
      rated_entity_id: 'user-buyer',
      rated_entity_type: 'Buyer',
      rating_value: 5,
      comments: 'Great buyer. Responsive and authorized escrow release immediately upon inspection.',
      category_code: 'COMMUNICATION',
      status: 'Published',
      created_at: '2026-07-15T09:00:00Z',
      updated_at: '2026-07-15T09:00:00Z'
    },
    {
      id: 'rat-105',
      rating_number: 'RAT-20260715-00014',
      source_transaction_id: 'order-105',
      rater_id: 'user-buyer',
      rated_entity_id: 'user-merchant',
      rated_entity_type: 'Merchant',
      rating_value: 2,
      comments: 'Terrible! The product was damaged and when I contacted support the merchant refused to respond.',
      category_code: 'COMMUNICATION',
      status: 'UnderReview',
      created_at: '2026-07-15T11:10:00Z',
      updated_at: '2026-07-15T11:10:00Z'
    }
  ];

  const rating_status_history: TrrieRatingStatusHistory[] = [
    {
      id: 'rsh-1',
      rating_id: 'rat-105',
      previous_status: 'Submitted',
      new_status: 'UnderReview',
      notes: 'Auto-flagged due to negative sentiment and extreme comments. Redirected to moderation queue.',
      performed_by: 'System Moderation Bot',
      created_at: '2026-07-15T11:10:05Z'
    }
  ];

  const rating_sources: TrrieRatingSource[] = [
    { id: 'rs-101', rating_id: 'rat-101', source_channel: 'App', ip_address: '197.248.33.10', user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_4 like Mac OS X)', created_at: '2026-07-14T10:00:00Z' },
    { id: 'rs-102', rating_id: 'rat-102', source_channel: 'Web', ip_address: '41.89.20.144', user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', created_at: '2026-07-14T11:30:00Z' },
    { id: 'rs-103', rating_id: 'rat-103', source_channel: 'App', ip_address: '197.248.33.10', user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_4 like Mac OS X)', created_at: '2026-07-14T15:45:00Z' },
    { id: 'rs-104', rating_id: 'rat-104', source_channel: 'API', ip_address: '10.0.12.55', user_agent: 'SafeBuy-Integration-Client/v1.0', created_at: '2026-07-15T09:00:00Z' },
    { id: 'rs-105', rating_id: 'rat-105', source_channel: 'Web', ip_address: '102.135.2.19', user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/100.0.0.0', created_at: '2026-07-15T11:10:00Z' }
  ];

  const trust_scores: TrrieTrustScore[] = [
    { id: 'ts-merchant', entity_id: 'user-merchant', entity_type: 'Merchant', overall_trust_score: 96.50, grade: 'A', last_recalculation_at: '2026-07-15T12:00:00Z', created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-15T12:00:00Z' },
    { id: 'ts-buyer', entity_id: 'user-buyer', entity_type: 'Buyer', overall_trust_score: 99.10, grade: 'A+', last_recalculation_at: '2026-07-15T12:00:00Z', created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-15T12:00:00Z' },
    { id: 'ts-driver', entity_id: 'drv-kibe', entity_type: 'Driver', overall_trust_score: 98.40, grade: 'A+', last_recalculation_at: '2026-07-15T12:00:00Z', created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-15T12:00:00Z' },
    { id: 'ts-picker', entity_id: 'pkr-david-njogu', entity_type: 'Picker', overall_trust_score: 94.20, grade: 'A', last_recalculation_at: '2026-07-15T12:00:00Z', created_at: '2026-07-01T08:00:00Z', updated_at: '2026-07-15T12:00:00Z' }
  ];

  const trust_score_history: TrrieTrustScoreHistory[] = [
    {
      id: 'tsh-1',
      trust_score_id: 'ts-merchant',
      old_score: 98.00,
      new_score: 96.50,
      recalculation_reason: 'Recalculated following submission of RAT-20260715-00014 (SLA exception under dispute).',
      recorded_at: '2026-07-15T12:00:00Z'
    }
  ];

  const trust_score_components: TrrieTrustScoreComponent[] = [
    { id: 'tsc-1', trust_score_id: 'ts-merchant', component_name: 'VerifiedRatings', weight: 40.00, raw_value: '4.85 avg rating', score_contribution: 38.80, updated_at: '2026-07-15T12:00:00Z' },
    { id: 'tsc-2', trust_score_id: 'ts-merchant', component_name: 'TransactionSuccessRate', weight: 20.00, raw_value: '98.5% completion rate', score_contribution: 19.70, updated_at: '2026-07-15T12:00:00Z' },
    { id: 'tsc-3', trust_score_id: 'ts-merchant', component_name: 'EscrowCompletionRate', weight: 15.00, raw_value: '99% dispute-free release', score_contribution: 14.85, updated_at: '2026-07-15T12:00:00Z' },
    { id: 'tsc-4', trust_score_id: 'ts-merchant', component_name: 'ComplianceRecord', weight: 25.00, raw_value: 'Zero active compliance citations', score_contribution: 23.15, updated_at: '2026-07-15T12:00:00Z' }
  ];

  const product_reviews: TrrieProductReview[] = [
    {
      id: 'prv-1',
      product_id: 'p-1', // logical product ID
      buyer_id: 'user-buyer',
      order_id: 'order-101',
      review_text: 'The quality is superb! Exceeded expectations and matches description perfectly.',
      rating_value: 5,
      is_verified_purchase: true,
      is_published: true,
      moderation_status: 'Approved',
      created_at: '2026-07-14T10:05:00Z',
      updated_at: '2026-07-14T10:05:00Z'
    }
  ];

  const review_media: TrrieReviewMedia[] = [
    { id: 'rm-1', review_id: 'prv-1', media_type: 'Image', storage_path: 'reviews/prv-1/photo_quality.png', file_size_bytes: 852441, created_at: '2026-07-14T10:05:00Z' }
  ];

  const review_helpfulness: TrrieReviewHelpfulness[] = [
    { id: 'rh-1', review_id: 'prv-1', user_id: 'user-admin', is_helpful: true, voted_at: '2026-07-14T12:00:00Z' }
  ];

  const review_responses: TrrieReviewResponse[] = [
    {
      id: 'rr-1',
      review_id: 'prv-1',
      responder_id: 'user-merchant',
      responder_type: 'Merchant',
      response_text: 'Thank you for your business! We always strive for 5-star service.',
      created_at: '2026-07-14T14:00:00Z',
      updated_at: '2026-07-14T14:00:00Z'
    }
  ];

  const service_ratings: TrrieServiceRating[] = [
    { id: 'sr-1', rating_id: 'rat-101', parameter_name: 'Packaging Cleanliness', score: 5 },
    { id: 'sr-2', rating_id: 'rat-101', parameter_name: 'Accurate Weight', score: 5 }
  ];

  const delivery_ratings: TrrieDeliveryRating[] = [
    {
      id: 'dr-1',
      rating_id: 'rat-102',
      courier_id: 'lp-g4s', // logical courier company
      driver_id: 'drv-kibe',
      timeliness_score: 5,
      handling_score: 5,
      notes: 'Handled with absolute care, cold seal was perfectly preserved.'
    }
  ];

  const inspection_ratings: TrrieInspectionRating[] = [
    {
      id: 'ir-1',
      rating_id: 'rat-103',
      picker_id: 'pkr-david-njogu',
      inspection_accuracy_score: 4,
      timeliness_score: 4,
      comments: 'Very clean pick.'
    }
  ];

  const support_ratings: TrrieSupportRating[] = [
    {
      id: 'supr-1',
      rating_id: 'rat-105',
      ticket_id: 'ticket-9092',
      resolution_quality_score: 1,
      professionalism_score: 2
    }
  ];

  const reputation_events: TrrieReputationEvent[] = [
    {
      id: 're-1',
      entity_id: 'user-merchant',
      entity_type: 'Merchant',
      event_type: 'DisputeLost',
      description: 'Lost mutual dispute over product defect in order #OMS-2026-0129.',
      impact_score_delta: -5,
      reference_record_id: 'dispute-902',
      created_at: '2026-07-15T11:55:00Z'
    }
  ];

  const reputation_adjustments: TrrieReputationAdjustment[] = [
    {
      id: 'ra-1',
      event_id: 're-1',
      adjusted_by: 'System Auto Agent',
      original_delta: -5,
      adjusted_delta: -5,
      reason: 'No manual intervention required. Automated business rules applied.',
      created_at: '2026-07-15T11:55:05Z'
    }
  ];

  const reputation_penalties: TrrieReputationPenalty[] = [
    {
      id: 'pen-1',
      entity_id: 'usr-buyer-atieno',
      entity_type: 'Driver',
      penalty_type: 'VisibilityThrottle',
      amount: null,
      starts_at: '2026-07-14T08:00:00Z',
      ends_at: '2026-07-21T08:00:00Z',
      is_active: true,
      created_at: '2026-07-14T08:00:00Z'
    }
  ];

  const rating_reports: TrrieRatingReport[] = [
    {
      id: 'rrp-1',
      rating_id: 'rat-105',
      reported_by: 'user-merchant',
      reason: 'FakeReview',
      details: 'Buyer is claiming order was completely damaged, but logs from Picker show items were authenticated in pristine state.',
      status: 'Open',
      created_at: '2026-07-15T11:45:00Z'
    }
  ];

  const rating_disputes: TrrieRatingDispute[] = [
    {
      id: 'rdisp-1',
      rating_id: 'rat-105',
      disputed_by: 'user-merchant',
      dispute_reason: 'Competitor harassment claim. This buyer accounts has been reported for duplicate review patterns.',
      evidence_url: 'https://safebuy.internal/evidence/rdisp-1.pdf',
      status: 'Pending',
      resolved_at: null,
      resolved_by: null,
      resolution_notes: null
    }
  ];

  const rating_investigations: TrrieRatingInvestigation[] = [
    {
      id: 'rinv-1',
      report_id: 'rrp-1',
      dispute_id: 'rdisp-1',
      investigator_id: 'user-compliance',
      findings: 'Evaluating buyer history. Buyer shows multiple dispute logs within 30 days from Kisumu geolocations.',
      recommended_action: 'Perform complete device and velocity fingerprint match analysis.',
      status: 'In_Progress',
      created_at: '2026-07-15T12:15:00Z',
      completed_at: null
    }
  ];

  const rating_moderation_actions: TrrieRatingModerationAction[] = [];

  const reputation_rankings: TrrieReputationRanking[] = [
    { id: 'rrk-1', entity_type: 'Merchant', entity_id: 'user-merchant', rank_position: 12, percentile: 94.50, updated_at: '2026-07-15T13:00:00Z' }
  ];

  const recommendation_scores: TrrieRecommendationScore[] = [
    { id: 'rcs-1', entity_id: 'user-merchant', entity_type: 'Merchant', score: 96.50, matching_priority_weight: 1.25, updated_at: '2026-07-15T13:00:00Z' }
  ];

  const entity_rankings: TrrieEntityRanking[] = [
    { id: 'erk-1', ranking_group_name: 'Top Rated Safest Merchants', entity_id: 'user-merchant', score: 96.50, rank: 1 }
  ];

  const reputation_badges: TrrieReputationBadge[] = [
    { code: 'TRUSTED_MERCHANT', badge_name: 'Trusted Merchant', description: 'Awarded to merchants maintaining trust scores over 95 and completed over 50 orders.', icon_name: 'ShieldCheck', criteria_json: '{"min_score": 95, "min_orders": 50}' },
    { code: 'TRUSTED_BUYER', badge_name: 'Verified Safe Buyer', description: 'Given to buyers with high score metrics and zero negative reports or escrow disputes.', icon_name: 'Shield', criteria_json: '{"min_score": 98, "disputes": 0}' },
    { code: 'PLATINUM_SELLER', badge_name: 'Platinum Elite Seller', description: 'Top tier mercantile badge honoring premium item accuracy and instant response times.', icon_name: 'Award', criteria_json: '{"min_score": 98, "response_hours": 2}' },
    { code: 'ELITE_COURIER', badge_name: 'Elite Logistics Partner', description: 'Courier company with timeliness metrics exceeding 99% SLA requirements.', icon_name: 'Truck', criteria_json: '{"min_timeliness": 99}' },
    { code: 'CERTIFIED_PICKER', badge_name: 'Certified Safe Picker', description: 'Audited picker showing zero picked item discrepancies across all orders.', icon_name: 'CheckSquare', criteria_json: '{"errors": 0}' },
    { code: 'TOP_DRIVER', badge_name: 'Top Safe Rider', description: 'Driver with exceptional professional ratings and handling records.', icon_name: 'Compass', criteria_json: '{"min_handling": 4.8}' },
    { code: 'FAST_RESPONDER', badge_name: 'Speedy Customer Responder', description: 'Maintains average chats responsiveness within 15 minutes across active periods.', icon_name: 'Zap', criteria_json: '{"max_response_minutes": 15}' }
  ];

  const badge_awards: TrrieBadgeAward[] = [
    { id: 'ba-1', badge_code: 'TRUSTED_MERCHANT', entity_id: 'user-merchant', entity_type: 'Merchant', awarded_at: '2026-07-10T12:00:00Z', revoked_at: null, is_active: true, audit_evidence: 'Trust score verified at 96.50. Merchant completed 140 orders.' },
    { id: 'ba-2', badge_code: 'TRUSTED_BUYER', entity_id: 'user-buyer', entity_type: 'Buyer', awarded_at: '2026-07-12T10:00:00Z', revoked_at: null, is_active: true, audit_evidence: 'Trust score verified at 99.10. 0 dispute cancellations logged.' }
  ];

  const achievement_levels: TrrieAchievementLevel[] = [
    { id: 'al-1', entity_id: 'user-merchant', reputation_level: 4, experience_points: 4800, unlocked_at: '2026-07-12T12:00:00Z' }
  ];

  const reputation_statistics: TrrieReputationStatistic[] = [
    { id: 'stat-1', entity_id: 'user-merchant', entity_type: 'Merchant', average_rating: 4.85, total_rating_count: 145, rating_distribution_json: '{"5":110, "4":25, "3":8, "2":2, "1":0}', complaint_ratio: 0.68, last_updated_at: '2026-07-15T13:00:00Z' }
  ];

  const rating_metrics: TrrieRatingMetric[] = [
    { id: 'rmetric-1', recorded_date: '2026-07-15', total_reviews_submitted: 5, flagged_reviews_count: 1, moderation_backlog: 1 }
  ];

  const trust_score_metrics: TrrieTrustScoreMetric[] = [
    { id: 'tmetric-1', average_merchant_score: 94.20, average_buyer_score: 97.80, average_driver_score: 96.10, unverified_kyc_trust_impact: -5.00 }
  ];

  return {
    ...state,
    trrie_ratings: ratings,
    trrie_rating_categories: categories,
    trrie_rating_status_history: rating_status_history,
    trrie_rating_sources: rating_sources,
    trrie_trust_scores: trust_scores,
    trrie_trust_score_history: trust_score_history,
    trrie_trust_score_components: trust_score_components,
    trrie_product_reviews: product_reviews,
    trrie_review_media: review_media,
    trrie_review_helpfulness: review_helpfulness,
    trrie_review_responses: review_responses,
    trrie_service_ratings: service_ratings,
    trrie_delivery_ratings: delivery_ratings,
    trrie_inspection_ratings: inspection_ratings,
    trrie_support_ratings: support_ratings,
    trrie_reputation_events: reputation_events,
    trrie_reputation_adjustments: reputation_adjustments,
    trrie_reputation_penalties: reputation_penalties,
    trrie_rating_reports: rating_reports,
    trrie_rating_disputes: rating_disputes,
    trrie_rating_investigations: rating_investigations,
    trrie_rating_moderation_actions: rating_moderation_actions,
    trrie_reputation_rankings: reputation_rankings,
    trrie_recommendation_scores: recommendation_scores,
    trrie_entity_rankings: entity_rankings,
    trrie_reputation_badges: reputation_badges,
    trrie_badge_awards: badge_awards,
    trrie_achievement_levels: achievement_levels,
    trrie_reputation_statistics: reputation_statistics,
    trrie_rating_metrics: rating_metrics,
    trrie_trust_score_metrics: trust_score_metrics
  };
}
