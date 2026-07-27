import { DataDictionaryEntry } from '../types';

export const dataDictionaryAgaodip: DataDictionaryEntry[] = [
  // 1. AI AGENTS
  {
    tableName: 'agaodip_ai_agents',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Unique internal identifier for the registered AI Agent.'
  },
  {
    tableName: 'agaodip_ai_agents',
    columnName: 'agent_name',
    dataType: 'VARCHAR(255)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'System-wide descriptive name of the autonomous agent.'
  },
  {
    tableName: 'agaodip_ai_agents',
    columnName: 'version_code',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The current active semantic version code (e.g. v1.4.2).'
  },
  {
    tableName: 'agaodip_ai_agents',
    columnName: 'provider',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Model infrastructure hosting provider (e.g., Google GenAI, OpenAI).'
  },
  {
    tableName: 'agaodip_ai_agents',
    columnName: 'model_name',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Exact provider model tag (e.g. gemini-2.5-flash).'
  },
  {
    tableName: 'agaodip_ai_agents',
    columnName: 'owner_department',
    dataType: 'VARCHAR(255)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Department responsible for budget, prompts, and training compliance.'
  },
  {
    tableName: 'agaodip_ai_agents',
    columnName: 'purpose',
    dataType: 'TEXT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Brief functional explanation outlining why this agent operates.'
  },
  {
    tableName: 'agaodip_ai_agents',
    columnName: 'status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: "'Active'",
    description: 'Operational state: Active, Inactive, Maintenance, Deprecated.'
  },
  {
    tableName: 'agaodip_ai_agents',
    columnName: 'risk_classification',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: "'Low'",
    description: 'Governance risk level: Low, Medium, High, Critical. Critical requires strict manual double-check auditing.'
  },

  // 2. AI EXECUTIONS
  {
    tableName: 'agaodip_ai_executions',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Surrogate primary key identifying the unique execution instance.'
  },
  {
    tableName: 'agaodip_ai_executions',
    columnName: 'agent_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key to the initiating AI Agent.'
  },
  {
    tableName: 'agaodip_ai_executions',
    columnName: 'user_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Foreign key identifying the initiating user (where direct session/user action triggers inference).'
  },
  {
    tableName: 'agaodip_ai_executions',
    columnName: 'session_id',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Active tracking session of the request context.'
  },
  {
    tableName: 'agaodip_ai_executions',
    columnName: 'related_module',
    dataType: 'VARCHAR(100)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Ecosystem business module impacted (e.g. Escrow, Wallets, Logistics).'
  },
  {
    tableName: 'agaodip_ai_executions',
    columnName: 'trigger_event',
    dataType: 'VARCHAR(255)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Webhook/event context prompting this execution (e.g. escrow_dispute_review_requested).'
  },
  {
    tableName: 'agaodip_ai_executions',
    columnName: 'start_time',
    dataType: 'TIMESTAMP',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'now()',
    description: 'Precise timestamp at which agent thread begins computing.'
  },
  {
    tableName: 'agaodip_ai_executions',
    columnName: 'end_time',
    dataType: 'TIMESTAMP',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Precise timestamp of prompt return completion.'
  },
  {
    tableName: 'agaodip_ai_executions',
    columnName: 'duration_ms',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: true,
    defaultValue: 'NULL',
    description: 'Elapsed execution latency in milliseconds.'
  },
  {
    tableName: 'agaodip_ai_executions',
    columnName: 'status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: "'Pending'",
    description: 'State: Pending, Success, Failed, Suspended.'
  },

  // 3. AI DECISIONS
  {
    tableName: 'agaodip_ai_decisions',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Surrogate primary key identifying the unique decision instance.'
  },
  {
    tableName: 'agaodip_ai_decisions',
    columnName: 'execution_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key referencing the exact generating execution thread. Zero or one decisions per execution.'
  },
  {
    tableName: 'agaodip_ai_decisions',
    columnName: 'decision_outcome',
    dataType: 'TEXT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'The final formatted output/recommendation generated by the agent.'
  },
  {
    tableName: 'agaodip_ai_decisions',
    columnName: 'reasoning_summary',
    dataType: 'TEXT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Plain-text rationale explaining the reasoning, constraints matched, and evidence weights.'
  },
  {
    tableName: 'agaodip_ai_decisions',
    columnName: 'confidence_score',
    dataType: 'NUMERIC(5,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.0',
    description: 'Calculated internal alignment score (percentage 0-100).'
  },
  {
    tableName: 'agaodip_ai_decisions',
    columnName: 'requires_human_review',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'false',
    description: 'Flag showing whether department policy commands a manual override check (e.g. high value risk).'
  },
  {
    tableName: 'agaodip_ai_decisions',
    columnName: 'human_review_status',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: "'N/A'",
    description: 'Review workflow stage: Pending, Approved, Rejected, Modified, N/A.'
  },

  // 4. PROMPTS & RESPONSES
  {
    tableName: 'agaodip_ai_prompts',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Surrogate primary key identifying the prompt trace record.'
  },
  {
    tableName: 'agaodip_ai_prompts',
    columnName: 'execution_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key to the associated execution record.'
  },
  {
    tableName: 'agaodip_ai_prompts',
    columnName: 'token_usage_prompt',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0',
    description: 'Input context prompt tokens consumed during API call.'
  },
  {
    tableName: 'agaodip_ai_prompts',
    columnName: 'token_usage_completion',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0',
    description: 'Generated output completion tokens returned.'
  },
  {
    tableName: 'agaodip_ai_prompts',
    columnName: 'calculated_cost_usd',
    dataType: 'NUMERIC(10,6)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0.0',
    description: 'Estimated financial cost of this API interaction.'
  },

  // 5. HUMAN REVIEWS
  {
    tableName: 'agaodip_ai_human_reviews',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Surrogate primary key identifying the override review log.'
  },
  {
    tableName: 'agaodip_ai_human_reviews',
    columnName: 'decision_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key referencing the exact evaluated decision.'
  },
  {
    tableName: 'agaodip_ai_human_reviews',
    columnName: 'reviewer_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key referencing the staff user performing the review.'
  },
  {
    tableName: 'agaodip_ai_human_reviews',
    columnName: 'review_action',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Selected reviewer outcome: Approve, Reject, Modify, Escalate.'
  },
  {
    tableName: 'agaodip_ai_human_reviews',
    columnName: 'override_reason',
    dataType: 'TEXT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Detailed plain-text explanation stating rationale for override.'
  }
];
