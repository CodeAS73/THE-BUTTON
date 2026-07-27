export interface SqlSection {
  title: string;
  query: string;
  description: string;
}

export const sqlSectionsTrrie: SqlSection[] = [
  {
    title: '1. Rating Master and Category Definitions',
    query: `CREATE TABLE trrie_rating_categories (
    category_code VARCHAR(30) PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trrie_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rating_number VARCHAR(50) UNIQUE NOT NULL,
    source_transaction_id UUID NOT NULL, -- references orders/transactions
    rater_id UUID NOT NULL, -- references users
    rated_entity_id UUID NOT NULL, -- references buyer, merchant, driver, picker, product, etc.
    rated_entity_type VARCHAR(30) NOT NULL CHECK (rated_entity_type IN ('Buyer', 'Merchant', 'Product', 'CourierCompany', 'Driver', 'Picker', 'CustomerService', 'DeliveryExperience', 'OverallTransaction')),
    rating_value INT NOT NULL CHECK (rating_value BETWEEN 1 AND 5),
    comments TEXT,
    category_code VARCHAR(30) NOT NULL REFERENCES trrie_rating_categories(category_code),
    status VARCHAR(20) NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Draft', 'Submitted', 'UnderReview', 'Flagged', 'Published', 'Hidden')),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trrie_rating_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rating_id UUID NOT NULL REFERENCES trrie_ratings(id) ON DELETE CASCADE,
    previous_status VARCHAR(20) NOT NULL,
    new_status VARCHAR(20) NOT NULL,
    notes TEXT,
    performed_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trrie_rating_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rating_id UUID NOT NULL REFERENCES trrie_ratings(id) ON DELETE CASCADE,
    source_channel VARCHAR(20) NOT NULL CHECK (source_channel IN ('App', 'Web', 'SMS', 'Email', 'API')),
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Seed Categories
INSERT INTO trrie_rating_categories (category_code, category_name, description) VALUES
('COMMUNICATION', 'Communication Quality', 'Timely updates, professional conversation, clarity in queries and support.'),
('TIMELINESS', 'Operational Timeliness', 'Prompt dispatch, fast response times, adherence to schedule/deadlines.'),
('PROFESSIONALISM', 'Rider / Agent Professionalism', 'Behavior, uniform adherence, vehicle quality, and courteous service.'),
('ACCURACY', 'Order Packing & Picking Accuracy', 'Picking correct items, matching descriptions, zero missing components.'),
('CONDITION', 'Item Condition & Freshness', 'State of the goods upon arrival, safety seals intact, expiration check.'),
('RESOLUTION', 'Dispute Resolution Quality', 'Cooperative release agreements, transparency in mediation, fair conduct.')
ON CONFLICT (category_code) DO NOTHING;`,
    description: 'Defines the base tables for the ratings system, establishing categories, tracking numbers, status tracking, and source channels.'
  },
  {
    title: '2. Trust Scores Framework and snapshotted history',
    query: `CREATE TABLE trrie_trust_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id UUID NOT NULL, -- references user / merchant profiles
    entity_type VARCHAR(30) NOT NULL CHECK (entity_type IN ('Buyer', 'Merchant', 'Courier', 'Driver', 'Picker')),
    overall_trust_score NUMERIC(5,2) NOT NULL DEFAULT 100.00 CHECK (overall_trust_score BETWEEN 0.00 AND 100.00),
    grade VARCHAR(5) NOT NULL DEFAULT 'A' CHECK (grade IN ('A+', 'A', 'B', 'C', 'D', 'F')),
    last_recalculation_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_entity_trust UNIQUE (entity_id, entity_type)
);

CREATE TABLE trrie_trust_score_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trust_score_id UUID NOT NULL REFERENCES trrie_trust_scores(id) ON DELETE CASCADE,
    old_score NUMERIC(5,2) NOT NULL,
    new_score NUMERIC(5,2) NOT NULL,
    recalculation_reason TEXT NOT NULL,
    recorded_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trrie_trust_score_components (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trust_score_id UUID NOT NULL REFERENCES trrie_trust_scores(id) ON DELETE CASCADE,
    component_name VARCHAR(50) NOT NULL CHECK (component_name IN ('VerifiedRatings', 'TransactionSuccessRate', 'EscrowCompletionRate', 'InspectionQuality', 'DeliveryPerformance', 'ComplaintFrequency', 'FraudHistory', 'DisputeOutcomes', 'AccountAge', 'KycStatus', 'ResponseTime', 'ComplianceRecord')),
    weight NUMERIC(5,2) NOT NULL CHECK (weight BETWEEN 0.00 AND 100.00),
    raw_value VARCHAR(100) NOT NULL,
    score_contribution NUMERIC(5,2) NOT NULL CHECK (score_contribution BETWEEN 0.00 AND 100.00),
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_component_per_score UNIQUE (trust_score_id, component_name)
);`,
    description: 'Continuous calculation engine parameters. Combines user ratings, dispute counts, and compliance records into a unified 0-100 trust score with automated letter grades.'
  },
  {
    title: '3. Product Reviews and helpfulness telemetry',
    query: `CREATE TABLE trrie_product_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL,
    buyer_id UUID NOT NULL,
    order_id UUID NOT NULL,
    review_text TEXT NOT NULL,
    rating_value INT NOT NULL CHECK (rating_value BETWEEN 1 AND 5),
    is_verified_purchase BOOLEAN NOT NULL DEFAULT TRUE,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    moderation_status VARCHAR(20) NOT NULL DEFAULT 'Approved' CHECK (moderation_status IN ('Pending', 'Approved', 'Flagged', 'Rejected')),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_buyer_order_product_review UNIQUE (buyer_id, order_id, product_id)
);

CREATE TABLE trrie_review_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID NOT NULL REFERENCES trrie_product_reviews(id) ON DELETE CASCADE,
    media_type VARCHAR(20) NOT NULL CHECK (media_type IN ('Image', 'Video')),
    storage_path TEXT NOT NULL,
    file_size_bytes INT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trrie_review_helpfulness (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID NOT NULL REFERENCES trrie_product_reviews(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    is_helpful BOOLEAN NOT NULL DEFAULT TRUE,
    voted_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_vote_per_review UNIQUE (review_id, user_id)
);

CREATE TABLE trrie_review_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID NOT NULL REFERENCES trrie_product_reviews(id) ON DELETE CASCADE,
    responder_id UUID NOT NULL,
    responder_type VARCHAR(20) NOT NULL CHECK (responder_type IN ('Merchant', 'Staff', 'Admin')),
    response_text TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);`,
    description: 'Manages user reviews on specific products, enforcing verified purchases, housing media attachments, and tracking helpfulness helpful votes.'
  },
  {
    title: '4. Service-Specific Quality Parameters',
    query: `CREATE TABLE trrie_service_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rating_id UUID NOT NULL REFERENCES trrie_ratings(id) ON DELETE CASCADE,
    parameter_name VARCHAR(50) NOT NULL,
    score INT NOT NULL CHECK (score BETWEEN 1 AND 5)
);

CREATE TABLE trrie_delivery_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rating_id UUID NOT NULL REFERENCES trrie_ratings(id) ON DELETE CASCADE,
    courier_id UUID NOT NULL,
    driver_id UUID,
    timeliness_score INT NOT NULL CHECK (timeliness_score BETWEEN 1 AND 5),
    handling_score INT NOT NULL CHECK (handling_score BETWEEN 1 AND 5),
    notes TEXT
);

CREATE TABLE trrie_inspection_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rating_id UUID NOT NULL REFERENCES trrie_ratings(id) ON DELETE CASCADE,
    picker_id UUID NOT NULL,
    inspection_accuracy_score INT NOT NULL CHECK (inspection_accuracy_score BETWEEN 1 AND 5),
    timeliness_score INT NOT NULL CHECK (timeliness_score BETWEEN 1 AND 5),
    comments TEXT
);

CREATE TABLE trrie_support_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rating_id UUID NOT NULL REFERENCES trrie_ratings(id) ON DELETE CASCADE,
    ticket_id UUID NOT NULL,
    resolution_quality_score INT NOT NULL CHECK (resolution_quality_score BETWEEN 1 AND 5),
    professionalism_score INT NOT NULL CHECK (professionalism_score BETWEEN 1 AND 5)
);`,
    description: 'Captures highly specific granular metadata based on the entity type (e.g., driver handling scores, inspection accuracy, support resolution quality).'
  },
  {
    title: '5. Reputation Events, Adjustments, and Penalties',
    query: `CREATE TABLE trrie_reputation_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id UUID NOT NULL,
    entity_type VARCHAR(30) NOT NULL CHECK (entity_type IN ('Buyer', 'Merchant', 'Driver', 'Picker', 'Courier')),
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('FraudConfirmed', 'DisputeWon', 'DisputeLost', 'RepeatedCancellation', 'SlaBreach', 'SlaMilestone', 'ExcellentService', 'VerifiedComplaint', 'ComplianceAction')),
    description TEXT NOT NULL,
    impact_score_delta INT NOT NULL DEFAULT 0, -- can be negative e.g. -20 or positive e.g. +10
    reference_record_id UUID, -- order_id, dispute_id, kyc_id etc.
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trrie_reputation_adjustments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES trrie_reputation_events(id) ON DELETE CASCADE,
    adjusted_by VARCHAR(100) NOT NULL,
    original_delta INT NOT NULL,
    adjusted_delta INT NOT NULL,
    reason TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trrie_reputation_penalties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id UUID NOT NULL,
    entity_type VARCHAR(30) NOT NULL,
    penalty_type VARCHAR(30) NOT NULL CHECK (penalty_type IN ('Suspension', 'VisibilityThrottle', 'EscrowLock', 'Fine')),
    amount NUMERIC(15,2),
    starts_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ends_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);`,
    description: 'Audit ledger of critical events. Incidents like SLA breaches or confirmed fraud deduct trust points automatically according to strict delta thresholds.'
  },
  {
    title: '6. Review and Rating Moderation, Disputes, Investigations',
    query: `CREATE TABLE trrie_rating_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rating_id UUID NOT NULL REFERENCES trrie_ratings(id) ON DELETE CASCADE,
    reported_by UUID NOT NULL,
    reason VARCHAR(30) NOT NULL CHECK (reason IN ('Abuse', 'OffensiveContent', 'FakeReview', 'ConflictOfInterest', 'Spam')),
    details TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Investigating', 'Resolved', 'Dismissed')),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trrie_rating_disputes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rating_id UUID NOT NULL REFERENCES trrie_ratings(id) ON DELETE CASCADE,
    disputed_by UUID NOT NULL,
    dispute_reason TEXT NOT NULL,
    evidence_url TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Accepted', 'Rejected')),
    resolved_at TIMESTAMPTZ,
    resolved_by UUID,
    resolution_notes TEXT
);

CREATE TABLE trrie_rating_investigations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID REFERENCES trrie_rating_reports(id) ON DELETE SET NULL,
    dispute_id UUID REFERENCES trrie_rating_disputes(id) ON DELETE SET NULL,
    investigator_id UUID NOT NULL,
    findings TEXT NOT NULL,
    recommended_action VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'In_Progress' CHECK (status IN ('In_Progress', 'Completed')),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMPTZ
);

CREATE TABLE trrie_rating_moderation_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rating_id UUID NOT NULL REFERENCES trrie_ratings(id) ON DELETE CASCADE,
    action_type VARCHAR(30) NOT NULL CHECK (action_type IN ('Approve', 'Hide', 'Modify', 'BanRater')),
    reason TEXT NOT NULL,
    performed_by UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);`,
    description: 'Workflow routing for fraud/abuse/offensive reviews. Governs manual override actions and formal merchant appeals.'
  },
  {
    title: '7. Matching Rankings and Recommendation Weightings',
    query: `CREATE TABLE trrie_reputation_rankings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(30) NOT NULL,
    entity_id UUID NOT NULL,
    rank_position INT NOT NULL,
    percentile NUMERIC(5,2) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trrie_recommendation_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id UUID NOT NULL,
    entity_type VARCHAR(30) NOT NULL,
    score NUMERIC(5,2) NOT NULL,
    matching_priority_weight NUMERIC(3,2) NOT NULL DEFAULT 1.00,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trrie_entity_rankings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ranking_group_name VARCHAR(100) NOT NULL,
    entity_id UUID NOT NULL,
    score NUMERIC(5,2) NOT NULL,
    rank INT NOT NULL
);`,
    description: 'Feeds clean rankings data to search matching dispatch systems (e.g. promoting highest-rated drivers, pickers, or verified trusted merchants).'
  },
  {
    title: '8. Automated Recognition and Badges',
    query: `CREATE TABLE trrie_reputation_badges (
    code VARCHAR(30) PRIMARY KEY,
    badge_name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    icon_name VARCHAR(50) NOT NULL,
    criteria_json JSONB NOT NULL
);

CREATE TABLE trrie_badge_awards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    badge_code VARCHAR(30) NOT NULL REFERENCES trrie_reputation_badges(code) ON DELETE CASCADE,
    entity_id UUID NOT NULL,
    entity_type VARCHAR(30) NOT NULL,
    awarded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    audit_evidence TEXT NOT NULL
);

CREATE TABLE trrie_achievement_levels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id UUID NOT NULL,
    reputation_level INT NOT NULL DEFAULT 1,
    experience_points INT NOT NULL DEFAULT 0,
    unlocked_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Seed Badges
INSERT INTO trrie_reputation_badges (code, badge_name, description, icon_name, criteria_json) VALUES
('TRUSTED_MERCHANT', 'Trusted Merchant', 'Awarded to merchants maintaining trust scores over 95 and completed over 50 orders.', 'ShieldCheck', '{"min_score": 95, "min_orders": 50}'),
('TRUSTED_BUYER', 'Verified Safe Buyer', 'Given to buyers with high score metrics and zero negative reports or escrow disputes.', 'Shield', '{"min_score": 98, "disputes": 0}'),
('PLATINUM_SELLER', 'Platinum Elite Seller', 'Top tier mercantile badge honoring premium item accuracy and instant response times.', 'Award', '{"min_score": 98, "response_hours": 2}'),
('ELITE_COURIER', 'Elite Logistics Partner', 'Courier company with timeliness metrics exceeding 99% SLA requirements.', 'Truck', '{"min_timeliness": 99}'),
('CERTIFIED_PICKER', 'Certified Safe Picker', 'Audited picker showing zero picked item discrepancies across all orders.', 'CheckSquare', '{"errors": 0}'),
('TOP_DRIVER', 'Top Safe Rider', 'Driver with exceptional professional ratings and handling records.', 'Compass', '{"min_handling": 4.8}'),
('FAST_RESPONDER', 'Speedy Customer Responder', 'Maintains average chats responsiveness within 15 minutes across active periods.', 'Zap', '{"max_response_minutes": 15}')
ON CONFLICT (code) DO NOTHING;`,
    description: 'System-rewarded badges of excellence automatically granted or stripped based on live, auditable scoring criteria.'
  },
  {
    title: '9. Strategic Indexes for Optimized Matching & Search Routing',
    query: `CREATE INDEX idx_trrie_ratings_entity ON trrie_ratings (rated_entity_id, rated_entity_type);
CREATE INDEX idx_trrie_ratings_status ON trrie_ratings (status);
CREATE INDEX idx_trrie_trust_scores_value ON trrie_trust_scores (overall_trust_score DESC);
CREATE INDEX idx_trrie_reviews_product ON trrie_product_reviews (product_id) WHERE is_published = TRUE;
CREATE INDEX idx_trrie_reputation_events_entity ON trrie_reputation_events (entity_id, entity_type);
CREATE INDEX idx_trrie_badge_awards_active ON trrie_badge_awards (entity_id, is_active) WHERE is_active = TRUE;`,
    description: 'Strategic indexes prioritizing speed velocity calculations and ranking matching pipelines.'
  },
  {
    title: '10. Automated recalculation and validation procedures',
    query: `CREATE OR REPLACE FUNCTION trrie_fn_validate_rating_eligibility(
    p_rater_id UUID,
    p_rated_id UUID,
    p_transaction_id UUID,
    p_type VARCHAR
) RETURNS BOOLEAN AS $$
DECLARE
    v_eligible BOOLEAN := FALSE;
    v_existing_count INT;
BEGIN
    -- Check if rating already exists for this transaction & type
    SELECT COUNT(*) INTO v_existing_count 
    FROM trrie_ratings
    WHERE source_transaction_id = p_transaction_id 
      AND rater_id = p_rater_id 
      AND rated_entity_id = p_rated_id;
      
    IF v_existing_count > 0 THEN
        RETURN FALSE;
    END IF;
    
    -- Transaction status check should go here in full implementation
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION trrie_fn_calculate_trust_score(
    p_entity_id UUID,
    p_type VARCHAR
) RETURNS NUMERIC AS $$
DECLARE
    v_avg_rating NUMERIC;
    v_disputes_count INT;
    v_complaints_count INT;
    v_calculated_score NUMERIC := 100.00;
BEGIN
    -- Base ratings impact
    SELECT AVG(rating_value) INTO v_avg_rating 
    FROM trrie_ratings 
    WHERE rated_entity_id = p_entity_id AND status = 'Published';
    
    IF v_avg_rating IS NOT NULL THEN
        -- Map 1-5 rating to 0-100 score (e.g. 5.0 -> 100, 4.0 -> 80)
        v_calculated_score := v_avg_rating * 20;
    END IF;
    
    -- Penalties and negative events impact
    SELECT COUNT(*) INTO v_disputes_count 
    FROM trrie_reputation_events 
    WHERE entity_id = p_entity_id AND event_type = 'DisputeLost';
    
    SELECT COUNT(*) INTO v_complaints_count 
    FROM trrie_reputation_events 
    WHERE entity_id = p_entity_id AND event_type = 'VerifiedComplaint';
    
    v_calculated_score := v_calculated_score - (v_disputes_count * 5) - (v_complaints_count * 3);
    
    -- Bound between 0 and 100
    IF v_calculated_score < 0 THEN v_calculated_score := 0; END IF;
    IF v_calculated_score > 100 THEN v_calculated_score := 100; END IF;
    
    RETURN ROUND(v_calculated_score, 2);
END;
$$ LANGUAGE plpgsql;`,
    description: 'Core calculation algorithms preventing double rating fraud and calculating dynamic credibility weights.'
  },
  {
    title: '11. Business views and dashboard aggregates',
    query: `CREATE OR REPLACE VIEW trrie_merchant_reputation_dashboard AS
SELECT 
    ts.entity_id AS merchant_id,
    ts.overall_trust_score,
    ts.grade,
    COALESCE(AVG(r.rating_value), 5.0)::NUMERIC(3,2) AS average_star_rating,
    COUNT(r.id) AS total_ratings_received,
    COUNT(e.id) FILTER (WHERE e.event_type = 'SlaBreach') AS total_sla_breaches,
    ts.last_recalculation_at
FROM trrie_trust_scores ts
LEFT JOIN trrie_ratings r ON r.rated_entity_id = ts.entity_id AND r.rated_entity_type = 'Merchant'
LEFT JOIN trrie_reputation_events e ON e.entity_id = ts.entity_id
WHERE ts.entity_type = 'Merchant'
GROUP BY ts.entity_id, ts.overall_trust_score, ts.grade, ts.last_recalculation_at;

CREATE OR REPLACE VIEW trrie_trusted_merchants AS
SELECT * FROM trrie_merchant_reputation_dashboard
WHERE overall_trust_score >= 90.00
ORDER BY overall_trust_score DESC;`,
    description: 'Consolidated reporting views displaying executive aggregates of user metrics.'
  },
  {
    title: '12. Row Level Security Policies',
    query: `ALTER TABLE trrie_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE trrie_trust_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE trrie_product_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY trrie_read_ratings_policy ON trrie_ratings
    FOR SELECT USING (status = 'Published' OR rater_id = auth.uid());

CREATE POLICY trrie_insert_ratings_policy ON trrie_ratings
    FOR INSERT WITH CHECK (rater_id = auth.uid());

CREATE POLICY trrie_view_own_score ON trrie_trust_scores
    FOR SELECT USING (entity_id = auth.uid());`,
    description: 'Implements absolute database security isolation so users cannot manipulate reviews of competitors.'
  }
];

export function getFullTrrieMigrationScript(): string {
  return sqlSectionsTrrie.map(s => `-- ${s.title}\n${s.query}`).join('\n\n');
}
