export interface SqlSection {
  title: string;
  query: string;
  description: string;
}

export const sqlSectionsAiSentinel: SqlSection[] = [
  {
    title: '1. AI Sentinel Cognitive Audits & Evaluations Registry',
    query: `CREATE TABLE IF NOT EXISTS ai_sentinel_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    evaluation_number VARCHAR(50) UNIQUE NOT NULL,
    request_type VARCHAR(50) NOT NULL CHECK (request_type IN ('Fraud_Detection', 'Product_Moderation', 'Image_Verification', 'Dispute_Recommendation', 'Duplicate_Listings', 'Risk_Scoring', 'Conversation_Summary')),
    source_record_id VARCHAR(100) NOT NULL, -- PK of product, transaction, dispute, chat etc.
    input_payload JSONB NOT NULL,
    output_response JSONB NOT NULL,
    confidence_score DECIMAL(5,2) NOT NULL DEFAULT 0.00 CHECK (confidence_score >= 0.00 AND confidence_score <= 1.00),
    evaluation_outcome VARCHAR(50) NOT NULL, -- e.g., 'Approved', 'Flagged', 'Rejected', 'High_Risk', 'Low_Risk'
    latency_ms INT NOT NULL DEFAULT 0,
    model_version VARCHAR(50) NOT NULL DEFAULT 'gemini-2.5-flash',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Comments for documentation
COMMENT ON TABLE ai_sentinel_evaluations IS 'Stores core server-side cognitive assessments made by Gemini AI, tracking models, confidence metrics, and latency.';
`,
    description: 'Establish the central registry for all cognitive assessments performed by Gemini 3.5 Flash, storing request payloads, responses, latency, and confidence scores.'
  },
  {
    title: '2. Prompt Templates and Configuration Registry',
    query: `CREATE TABLE IF NOT EXISTS ai_sentinel_prompts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prompt_code VARCHAR(100) UNIQUE NOT NULL,
    system_instruction TEXT NOT NULL,
    user_template TEXT NOT NULL,
    temperature DECIMAL(3,2) NOT NULL DEFAULT 0.10,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Seed initial prompts for each cognitive task
INSERT INTO ai_sentinel_prompts (prompt_code, system_instruction, user_template, temperature) VALUES
('FRAUD_DETECTION', 'You are the Lead Fraud Sentinel. Analyze transaction signals, historical frequency, and user behavior vectors to evaluate fraud risks.', 'Analyze transaction payload: {{PAYLOAD}} and buyer profile: {{BUYER}}', 0.10),
('PRODUCT_MODERATION', 'You are the Sentinel Catalog Censor. Enforce compliance, anti-counterfeiting, policy, and safety rules on inbound listings.', 'Review product listing: {{PRODUCT}}', 0.10),
('IMAGE_VERIFICATION', 'You are the Sentinel Computer Vision Auditor. Detect graphic content, counterfeit patterns, placeholder graphics, or stock photo markers.', 'Inspect product images: {{IMAGES}}', 0.15)
ON CONFLICT (prompt_code) DO NOTHING;
`,
    description: 'Version-controlled database system for system instructions and prompts used to interact with Gemini.'
  },
  {
    title: '3. Human Overrides, Feedback & Discrepancies Logging',
    query: `CREATE TABLE IF NOT EXISTS ai_sentinel_overrides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    evaluation_id UUID NOT NULL REFERENCES ai_sentinel_evaluations(id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL, -- Staff/Admin making the override
    original_outcome VARCHAR(50) NOT NULL,
    overridden_outcome VARCHAR(50) NOT NULL,
    override_reason TEXT NOT NULL,
    review_status VARCHAR(30) NOT NULL DEFAULT 'Completed' CHECK (review_status IN ('Pending', 'Completed', 'Escalated')),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sentinel_overrides_eval ON ai_sentinel_overrides (evaluation_id);
`,
    description: 'Immutable tracking of cases where a human reviewer overrides Gemini’s recommendation, enabling feedback loops and retraining logs.'
  },
  {
    title: '4. Dynamic Setting Constraints and Rules Engine',
    query: `CREATE TABLE IF NOT EXISTS ai_sentinel_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_code VARCHAR(100) UNIQUE NOT NULL,
    rule_name VARCHAR(200) NOT NULL,
    evaluation_type VARCHAR(50) NOT NULL,
    operator VARCHAR(20) NOT NULL CHECK (operator IN ('GT', 'LT', 'EQ', 'NEQ', 'CONTAINS')),
    threshold_value DECIMAL(10,2) NOT NULL,
    is_blocking BOOLEAN NOT NULL DEFAULT TRUE,
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

INSERT INTO ai_sentinel_rules (rule_code, rule_name, evaluation_type, operator, threshold_value, is_blocking) VALUES
('BLOCK_FRAUD_LIMIT', 'Block Transaction above 90% Fraud probability', 'Fraud_Detection', 'GT', 0.90, TRUE),
('FLAG_MODERATION_WARN', 'Flag listing below 70% Policy Match for review', 'Product_Moderation', 'LT', 0.70, FALSE)
ON CONFLICT (rule_code) DO NOTHING;
`,
    description: 'Establish thresholds and logical rules based on confidence parameters, enabling automated blocking or selective flag-raising.'
  },
  {
    title: '5. Real-Time Performance & Analytics Views',
    query: `CREATE OR REPLACE VIEW v_ai_sentinel_performance_summary AS
SELECT 
    request_type,
    COUNT(*) as total_requests,
    ROUND(AVG(latency_ms), 1) as avg_latency_ms,
    ROUND(AVG(confidence_score) * 100, 2) as avg_confidence_pct,
    SUM(CASE WHEN evaluation_outcome IN ('Flagged', 'Rejected', 'High_Risk') THEN 1 ELSE 0 END) as total_flagged_count,
    ROUND((SUM(CASE WHEN evaluation_outcome IN ('Flagged', 'Rejected', 'High_Risk') THEN 1 ELSE 0 END)::decimal / COUNT(*)) * 100, 2) as flag_rate_pct
FROM ai_sentinel_evaluations
GROUP BY request_type;
`,
    description: 'Analytical database view to monitor throughput, average model response times, average confidence scores, and flag rates across cognitive categories.'
  }
];

export function getFullAiSentinelMigrationScript(): string {
  return sqlSectionsAiSentinel.map(s => `-- =========================================================================\n-- ${s.title}\n-- =========================================================================\n${s.query}`).join('\n\n');
}
