import { DataDictionaryEntry } from '../types';

export const dataDictionaryTrrie: DataDictionaryEntry[] = [
  {
    tableName: 'trrie_ratings',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Surrogate primary key identifying the unique rating instance.'
  },
  {
    tableName: 'trrie_ratings',
    columnName: 'rating_number',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique tracking identifier (e.g., RAT-YYYYMMDD-XXXXX).'
  },
  {
    tableName: 'trrie_ratings',
    columnName: 'source_transaction_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key to the source transaction/order that verified this rating eligibility.'
  },
  {
    tableName: 'trrie_ratings',
    columnName: 'rater_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key to users table representing the rater (e.g. buyer or merchant).'
  },
  {
    tableName: 'trrie_ratings',
    columnName: 'rated_entity_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key identifying the rated participant/service ID.'
  },
  {
    tableName: 'trrie_ratings',
    columnName: 'rated_entity_type',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Discriminator column for rated entity: Buyer, Merchant, Product, CourierCompany, Driver, Picker, CustomerService, DeliveryExperience, OverallTransaction.'
  },
  {
    tableName: 'trrie_ratings',
    columnName: 'rating_value',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Numeric star rating on a 1 to 5 scale.'
  },
  {
    tableName: 'trrie_ratings',
    columnName: 'comments',
    dataType: 'TEXT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: "''",
    description: 'Detailed written feedback submitted alongside the numerical score.'
  },
  {
    tableName: 'trrie_ratings',
    columnName: 'category_code',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: true,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Foreign key to rating categories lookup table.'
  },
  {
    tableName: 'trrie_ratings',
    columnName: 'status',
    dataType: 'VARCHAR(20)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: "'Submitted'",
    description: 'Current state of rating (Draft, Submitted, UnderReview, Flagged, Published, Hidden).'
  },
  {
    tableName: 'trrie_trust_scores',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Surrogate primary key identifying the trust record.'
  },
  {
    tableName: 'trrie_trust_scores',
    columnName: 'entity_id',
    dataType: 'UUID',
    isPk: false,
    isFk: true,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'References the specific entity (Buyer, Merchant, Driver, Picker) owning this trust score.'
  },
  {
    tableName: 'trrie_trust_scores',
    columnName: 'overall_trust_score',
    dataType: 'NUMERIC(5,2)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '100.00',
    description: 'Weighted compound credibility score ranging from 0.00 to 100.00.'
  },
  {
    tableName: 'trrie_trust_scores',
    columnName: 'grade',
    dataType: 'VARCHAR(5)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: "'A'",
    description: 'Human readable credibility grade (A+, A, B, C, D, F) mapped from the trust score.'
  },
  {
    tableName: 'trrie_product_reviews',
    columnName: 'id',
    dataType: 'UUID',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'gen_random_uuid()',
    description: 'Unique identifier for the buyer-submitted product review.'
  },
  {
    tableName: 'trrie_product_reviews',
    columnName: 'is_verified_purchase',
    dataType: 'BOOLEAN',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'TRUE',
    description: 'Badge indicating whether the review is verified against a fully completed transaction order.'
  },
  {
    tableName: 'trrie_reputation_events',
    columnName: 'event_type',
    dataType: 'VARCHAR(50)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Categorization of event triggering impact (e.g. FraudConfirmed, DisputeWon, SlaBreach).'
  },
  {
    tableName: 'trrie_reputation_events',
    columnName: 'impact_score_delta',
    dataType: 'INT',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: '0',
    description: 'The positive or negative offset applied to the base trust scoring algorithm.'
  },
  {
    tableName: 'trrie_rating_reports',
    columnName: 'reason',
    dataType: 'VARCHAR(30)',
    isPk: false,
    isFk: false,
    isUnique: false,
    isNullable: false,
    defaultValue: 'None',
    description: 'Specific abuse flag selected (Abuse, OffensiveContent, FakeReview, ConflictOfInterest, Spam).'
  },
  {
    tableName: 'trrie_reputation_badges',
    columnName: 'code',
    dataType: 'VARCHAR(30)',
    isPk: true,
    isFk: false,
    isUnique: true,
    isNullable: false,
    defaultValue: 'None',
    description: 'Unique lookup code identifying the achievement badge (e.g. TRUSTED_MERCHANT).'
  }
];
