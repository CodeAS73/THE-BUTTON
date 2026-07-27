import React, { useState } from 'react';
import {
  DbState,
  TrrieRating,
  TrrieRatingSource,
  TrrieTrustScore,
  TrrieTrustScoreHistory,
  TrrieTrustScoreComponent,
  TrrieProductReview,
  TrrieReviewResponse,
  TrrieReputationEvent,
  TrrieReputationAdjustment,
  TrrieReputationPenalty,
  TrrieRatingReport,
  TrrieRatingDispute,
  TrrieRatingModerationAction,
  TrrieReputationBadge,
  TrrieBadgeAward,
  TrrieReputationStatistic,
  DataDictionaryEntry
} from '../types';
import {
  ShieldCheck,
  Shield,
  Award,
  Truck,
  CheckSquare,
  Compass,
  Zap,
  Star,
  MessageSquare,
  AlertTriangle,
  Search,
  Plus,
  ChevronRight,
  Copy,
  Check,
  RotateCcw,
  ThumbsUp,
  Flag,
  TrendingUp,
  Database,
  Users,
  BookOpen,
  XCircle,
  CheckCircle,
  Briefcase,
  Layers,
  Sparkles,
  BarChart2,
  FileCode,
  Sliders,
  Send,
  Eye,
  Calendar,
  ThumbsDown,
  Lock,
  ArrowRight
} from 'lucide-react';
import { sqlSectionsTrrie, getFullTrrieMigrationScript } from '../data/schemaSqlTrrie';
import { dataDictionaryTrrie } from '../data/dataDictionaryTrrie';

interface TrustReputationRatingProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
  currentUser: { email: string; id: string };
}

export default function TrustReputationRatingIntelligence({
  dbState,
  setDbState,
  currentUser
}: TrustReputationRatingProps) {
  // Tabs for the operations desk
  const [activeSubTab, setActiveSubTab] = useState<'ratings' | 'trust' | 'reviews' | 'events' | 'moderation' | 'matching' | 'badges' | 'analytics' | 'schema' | 'dictionary'>('ratings');

  // Rating filter states
  const [ratingSearchTerm, setRatingSearchTerm] = useState('');
  const [filterRatingType, setFilterRatingType] = useState<string>('ALL');
  const [filterRatingValue, setFilterRatingValue] = useState<string>('ALL');

  // Rating submit simulator states
  const [simRater, setSimRater] = useState('user-buyer');
  const [simRated, setSimRated] = useState('user-merchant');
  const [simRatedType, setSimRatedType] = useState<'Buyer' | 'Merchant' | 'Product' | 'CourierCompany' | 'Driver' | 'Picker' | 'CustomerService' | 'DeliveryExperience' | 'OverallTransaction'>('Merchant');
  const [simValue, setSimValue] = useState<number>(5);
  const [simComments, setSimComments] = useState('');
  const [simCategory, setSimCategory] = useState('COMMUNICATION');
  const [simOrder, setSimOrder] = useState('order-101');
  const [simChannel, setSimChannel] = useState<'App' | 'Web' | 'SMS' | 'Email' | 'API'>('App');

  // Trust score recalculation loading effect simulation
  const [calculatingFor, setCalculatingFor] = useState<string | null>(null);

  // Review reply state
  const [replyText, setReplyText] = useState('');
  const [selectedReviewForReply, setSelectedReviewForReply] = useState<string | null>(null);

  // Event submit simulator states
  const [simEventEntity, setSimEventEntity] = useState('user-merchant');
  const [simEventEntityType, setSimEventEntityType] = useState<'Buyer' | 'Merchant' | 'Driver' | 'Picker' | 'Courier'>('Merchant');
  const [simEventType, setSimEventType] = useState<'FraudConfirmed' | 'DisputeWon' | 'DisputeLost' | 'RepeatedCancellation' | 'SlaBreach' | 'SlaMilestone' | 'ExcellentService' | 'VerifiedComplaint' | 'ComplianceAction'>('SlaBreach');
  const [simEventDesc, setSimEventDesc] = useState('Delayed delivery SLA violation reported by automated courier telemetry.');
  const [simEventDelta, setSimEventDelta] = useState<number>(-10);

  // Moderation action form states
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [moderationActionNotes, setModerationActionNotes] = useState('');

  // Copied alert for SQL script
  const [copiedSql, setCopiedSql] = useState(false);
  const [activeSqlSection, setActiveSqlSection] = useState<number>(0);

  // Search dictionary states
  const [dictSearchTerm, setDictSearchTerm] = useState('');

  // Helper mapping values to Grade letters
  const calculateGrade = (score: number): 'A+' | 'A' | 'B' | 'C' | 'D' | 'F' => {
    if (score >= 98) return 'A+';
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  };

  // Central trigger to submit rating
  const handleSimulateSubmitRating = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simComments.trim()) return;

    const uniqueNum = `RAT-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${Math.floor(10000 + Math.random() * 90000)}`;
    const ratingId = `sim-rat-${Date.now()}`;

    const newRating: TrrieRating = {
      id: ratingId,
      rating_number: uniqueNum,
      source_transaction_id: simOrder,
      rater_id: simRater,
      rated_entity_id: simRated,
      rated_entity_type: simRatedType,
      rating_value: simValue,
      comments: simComments,
      category_code: simCategory,
      status: 'Published',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const newSource: TrrieRatingSource = {
      id: `sim-rs-${Date.now()}`,
      rating_id: ratingId,
      source_channel: simChannel,
      ip_address: '197.248.33.' + Math.floor(1 + Math.random() * 254),
      user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)',
      created_at: new Date().toISOString()
    };

    // Auto update target trust scores
    let updatedTrustScores = [...dbState.trrie_trust_scores];
    const existingScoreIndex = updatedTrustScores.findIndex(
      t => t.entity_id === simRated && t.entity_type === simRatedType
    );

    let oldScoreValue = 100.00;
    let trustScoreId = '';

    if (existingScoreIndex !== -1) {
      const existing = updatedTrustScores[existingScoreIndex];
      oldScoreValue = existing.overall_trust_score;
      trustScoreId = existing.id;

      // recalculate simple weighted score
      const ratedRatings = [newRating, ...dbState.trrie_ratings].filter(r => r.rated_entity_id === simRated && r.status === 'Published');
      const avg = ratedRatings.reduce((sum, r) => sum + r.rating_value, 0) / ratedRatings.length;
      const baseScore = avg * 20;

      existing.overall_trust_score = parseFloat(Math.max(0, Math.min(100, baseScore)).toFixed(2));
      existing.grade = calculateGrade(existing.overall_trust_score);
      existing.last_recalculation_at = new Date().toISOString();
    } else {
      trustScoreId = `sim-ts-${Date.now()}`;
      const newScoreValue = parseFloat((simValue * 20).toFixed(2));
      const newScore: TrrieTrustScore = {
        id: trustScoreId,
        entity_id: simRated,
        entity_type: simRatedType as any,
        overall_trust_score: newScoreValue,
        grade: calculateGrade(newScoreValue),
        last_recalculation_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      updatedTrustScores.push(newScore);
    }

    // Auto log reputation audit log
    const auditLog = {
      id: `sim-audit-${Date.now()}`,
      notification_id: null,
      action_type: 'RATING_SUBMIT',
      performed_by: currentUser.email,
      details: `Submitted rating number ${uniqueNum} with value ${simValue} stars for rated entity type ${simRatedType} (ID: ${simRated}).`,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      trrie_ratings: [newRating, ...prev.trrie_ratings],
      trrie_rating_sources: [newSource, ...prev.trrie_rating_sources],
      trrie_trust_scores: updatedTrustScores,
      audit_logs: [auditLog, ...prev.audit_logs]
    }));

    setSimComments('');
    alert(`Rating successfully recorded and processed! Real-time trust scores recalculated.`);
  };

  // Recalculate Trust Score manually
  const triggerRecalculateTrustScore = (entityId: string, entityType: string) => {
    setCalculatingFor(entityId);
    setTimeout(() => {
      let updatedScores = [...dbState.trrie_trust_scores];
      const index = updatedScores.findIndex(s => s.entity_id === entityId);

      if (index !== -1) {
        const target = updatedScores[index];
        // Calculate verified ratings avg
        const ratingsList = dbState.trrie_ratings.filter(r => r.rated_entity_id === entityId && r.status === 'Published');
        const avg = ratingsList.length > 0 ? (ratingsList.reduce((sum, r) => sum + r.rating_value, 0) / ratingsList.length) : 5.0;
        
        // Negative events delta
        const negativeEvents = dbState.trrie_reputation_events.filter(e => e.entity_id === entityId);
        const penaltySum = negativeEvents.reduce((sum, e) => sum + e.impact_score_delta, 0);

        const newScoreVal = parseFloat(Math.max(0, Math.min(100, (avg * 20) + penaltySum)).toFixed(2));
        const oldScoreVal = target.overall_trust_score;

        target.overall_trust_score = newScoreVal;
        target.grade = calculateGrade(newScoreVal);
        target.last_recalculation_at = new Date().toISOString();

        // Register history record
        const historyRecord: TrrieTrustScoreHistory = {
          id: `sim-tsh-${Date.now()}`,
          trust_score_id: target.id,
          old_score: oldScoreVal,
          new_score: newScoreVal,
          recalculation_reason: 'Triggered manual calculations sequence audit request from Operations Desk.',
          recorded_at: new Date().toISOString()
        };

        // Update component records
        let updatedComponents = [...dbState.trrie_trust_score_components];
        const ratingComponentIndex = updatedComponents.findIndex(c => c.trust_score_id === target.id && c.component_name === 'VerifiedRatings');
        if (ratingComponentIndex !== -1) {
          updatedComponents[ratingComponentIndex].raw_value = `${avg.toFixed(2)} average star rating`;
          updatedComponents[ratingComponentIndex].score_contribution = parseFloat((avg * 8).toFixed(2)); // scaled to weight
          updatedComponents[ratingComponentIndex].updated_at = new Date().toISOString();
        }

        const auditLog = {
          id: `sim-audit-${Date.now()}`,
          notification_id: null,
          action_type: 'TRUST_RECALCULATE',
          performed_by: currentUser.email,
          details: `Manual trust score recalculation executed for ${entityType} (ID: ${entityId}). Old score: ${oldScoreVal} -> New score: ${newScoreVal}.`,
          created_at: new Date().toISOString()
        };

        setDbState(prev => ({
          ...prev,
          trrie_trust_scores: updatedScores,
          trrie_trust_score_history: [historyRecord, ...prev.trrie_trust_score_history],
          trrie_trust_score_components: updatedComponents,
          audit_logs: [auditLog, ...prev.audit_logs]
        }));
      }
      setCalculatingFor(null);
    }, 800);
  };

  // Submit product review response
  const handleReplyToReview = (reviewId: string) => {
    if (!replyText.trim()) return;

    const newResponse: TrrieReviewResponse = {
      id: `sim-rr-${Date.now()}`,
      review_id: reviewId,
      responder_id: 'user-merchant',
      responder_type: 'Merchant',
      response_text: replyText,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      trrie_review_responses: [newResponse, ...prev.trrie_review_responses]
    }));

    setReplyText('');
    setSelectedReviewForReply(null);
  };

  // Increase Helpful Vote Count on Review
  const voteHelpful = (reviewId: string) => {
    const isAlreadyVoted = dbState.trrie_review_helpfulness.some(h => h.review_id === reviewId && h.user_id === currentUser.id);
    if (isAlreadyVoted) {
      alert('You have already submitted a vote for this review.');
      return;
    }

    const newVote = {
      id: `sim-rvote-${Date.now()}`,
      review_id: reviewId,
      user_id: currentUser.id,
      is_helpful: true,
      voted_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      trrie_review_helpfulness: [newVote, ...prev.trrie_review_helpfulness]
    }));
  };

  // Register reputation event and subtract/add trust points
  const handleSimulateSubmitEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const eventId = `sim-re-${Date.now()}`;
    const newEvent: TrrieReputationEvent = {
      id: eventId,
      entity_id: simEventEntity,
      entity_type: simEventEntityType,
      event_type: simEventType,
      description: simEventDesc,
      impact_score_delta: Number(simEventDelta),
      reference_record_id: 'order-101',
      created_at: new Date().toISOString()
    };

    const newAdjustment: TrrieReputationAdjustment = {
      id: `sim-ra-${Date.now()}`,
      event_id: eventId,
      adjusted_by: 'System Automated Rule',
      original_delta: Number(simEventDelta),
      adjusted_delta: Number(simEventDelta),
      reason: 'Rule processed automatically based on incident type.',
      created_at: new Date().toISOString()
    };

    // Apply delta directly to Trust Score if exists
    let updatedScores = [...dbState.trrie_trust_scores];
    const scoreIndex = updatedScores.findIndex(s => s.entity_id === simEventEntity);
    if (scoreIndex !== -1) {
      const ts = updatedScores[scoreIndex];
      const oldVal = ts.overall_trust_score;
      ts.overall_trust_score = parseFloat(Math.max(0, Math.min(100, oldVal + Number(simEventDelta))).toFixed(2));
      ts.grade = calculateGrade(ts.overall_trust_score);
      ts.last_recalculation_at = new Date().toISOString();

      // Trigger automatic penalty threshold
      let updatedPenalties = [...dbState.trrie_reputation_penalties];
      if (ts.overall_trust_score < 70 && Number(simEventDelta) < 0) {
        // Issue automatic warning/throttle penalty
        const penaltyId = `sim-pen-${Date.now()}`;
        const newPenalty: TrrieReputationPenalty = {
          id: penaltyId,
          entity_id: simEventEntity,
          entity_type: simEventEntityType,
          penalty_type: ts.overall_trust_score < 60 ? 'Suspension' : 'VisibilityThrottle',
          amount: null,
          starts_at: new Date().toISOString(),
          ends_at: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(), // 7 days duration
          is_active: true,
          created_at: new Date().toISOString()
        };
        updatedPenalties.push(newPenalty);
      }

      setDbState(prev => ({
        ...prev,
        trrie_reputation_events: [newEvent, ...prev.trrie_reputation_events],
        trrie_reputation_adjustments: [newAdjustment, ...prev.trrie_reputation_adjustments],
        trrie_trust_scores: updatedScores,
        trrie_reputation_penalties: updatedPenalties
      }));
    } else {
      setDbState(prev => ({
        ...prev,
        trrie_reputation_events: [newEvent, ...prev.trrie_reputation_events],
        trrie_reputation_adjustments: [newAdjustment, ...prev.trrie_reputation_adjustments]
      }));
    }

    alert(`Reputation event registered! Impact score delta of ${simEventDelta} has been incorporated.`);
  };

  // Run audit evaluation to auto-award badges
  const triggerAutoAwardAudit = () => {
    let updatedAwards = [...dbState.trrie_badge_awards];
    let logsCreated: string[] = [];

    dbState.trrie_trust_scores.forEach(ts => {
      // Rule: TRUSTED_MERCHANT
      if (ts.entity_type === 'Merchant' && ts.overall_trust_score >= 95) {
        const hasBadge = updatedAwards.some(a => a.entity_id === ts.entity_id && a.badge_code === 'TRUSTED_MERCHANT' && a.is_active);
        if (!hasBadge) {
          const awardId = `ba-sim-${Date.now()}-${ts.entity_id}`;
          const newAward: TrrieBadgeAward = {
            id: awardId,
            badge_code: 'TRUSTED_MERCHANT',
            entity_id: ts.entity_id,
            entity_type: 'Merchant',
            awarded_at: new Date().toISOString(),
            revoked_at: null,
            is_active: true,
            audit_evidence: `Automated audit: Trust score of ${ts.overall_trust_score} satisfies threshold of >= 95.`
          };
          updatedAwards.push(newAward);
          logsCreated.push(`Awarded Trusted Merchant badge to ${ts.entity_id}`);
        }
      }

      // Rule: TRUSTED_BUYER
      if (ts.entity_type === 'Buyer' && ts.overall_trust_score >= 98) {
        const hasBadge = updatedAwards.some(a => a.entity_id === ts.entity_id && a.badge_code === 'TRUSTED_BUYER' && a.is_active);
        if (!hasBadge) {
          const awardId = `ba-sim-${Date.now()}-${ts.entity_id}`;
          const newAward: TrrieBadgeAward = {
            id: awardId,
            badge_code: 'TRUSTED_BUYER',
            entity_id: ts.entity_id,
            entity_type: 'Buyer',
            awarded_at: new Date().toISOString(),
            revoked_at: null,
            is_active: true,
            audit_evidence: `Automated audit: Credibility metrics at ${ts.overall_trust_score} with zero compliance disputes.`
          };
          updatedAwards.push(newAward);
          logsCreated.push(`Awarded Verified Safe Buyer badge to ${ts.entity_id}`);
        }
      }

      // Rule: TOP_DRIVER
      if (ts.entity_type === 'Driver' && ts.overall_trust_score >= 98) {
        const hasBadge = updatedAwards.some(a => a.entity_id === ts.entity_id && a.badge_code === 'TOP_DRIVER' && a.is_active);
        if (!hasBadge) {
          const awardId = `ba-sim-${Date.now()}-${ts.entity_id}`;
          const newAward: TrrieBadgeAward = {
            id: awardId,
            badge_code: 'TOP_DRIVER',
            entity_id: ts.entity_id,
            entity_type: 'Driver',
            awarded_at: new Date().toISOString(),
            revoked_at: null,
            is_active: true,
            audit_evidence: `Automated audit: Perfect rider timeliness scores and customer satisfaction index at ${ts.overall_trust_score}.`
          };
          updatedAwards.push(newAward);
          logsCreated.push(`Awarded Top Safe Rider badge to Driver ${ts.entity_id}`);
        }
      }
    });

    if (logsCreated.length > 0) {
      setDbState(prev => ({
        ...prev,
        trrie_badge_awards: updatedAwards
      }));
      alert(`Recognition Audit complete!\n- ${logsCreated.join('\n- ')}`);
    } else {
      alert('Recognition Audit complete. All active participants are currently aligned with awarded achievements.');
    }
  };

  // Moderation resolution triggers
  const handleModerateReport = (action: 'Publish' | 'Hide' | 'Flag') => {
    if (!selectedReportId) return;

    const reportIndex = dbState.trrie_rating_reports.findIndex(r => r.id === selectedReportId);
    if (reportIndex !== -1) {
      let updatedReports = [...dbState.trrie_rating_reports];
      let updatedRatings = [...dbState.trrie_ratings];
      let updatedModerationActions = [...dbState.trrie_rating_moderation_actions];

      const report = updatedReports[reportIndex];
      report.status = 'Resolved';

      const ratingIndex = updatedRatings.findIndex(r => r.id === report.rating_id);
      if (ratingIndex !== -1) {
        const rating = updatedRatings[ratingIndex];
        if (action === 'Publish') {
          rating.status = 'Published';
        } else if (action === 'Hide') {
          rating.status = 'Hidden';
        } else {
          rating.status = 'Flagged';
        }

        // Save moderation action
        const modAction: TrrieRatingModerationAction = {
          id: `sim-mact-${Date.now()}`,
          rating_id: rating.id,
          action_type: action === 'Hide' ? 'Hide' : 'Approve',
          reason: moderationActionNotes || 'Operations moderator review resolved.',
          performed_by: currentUser.id,
          created_at: new Date().toISOString()
        };
        updatedModerationActions.push(modAction);
      }

      setDbState(prev => ({
        ...prev,
        trrie_rating_reports: updatedReports,
        trrie_ratings: updatedRatings,
        trrie_rating_moderation_actions: updatedModerationActions
      }));

      setSelectedReportId(null);
      setModerationActionNotes('');
      alert(`Report resolved successfully! Rating status updated to: ${action}.`);
    }
  };

  const copySqlScript = () => {
    const fullScript = getFullTrrieMigrationScript();
    navigator.clipboard.writeText(fullScript);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  // Filtering Ratings
  const filteredRatings = dbState.trrie_ratings.filter(rating => {
    const matchesSearch =
      rating.comments.toLowerCase().includes(ratingSearchTerm.toLowerCase()) ||
      rating.rating_number.toLowerCase().includes(ratingSearchTerm.toLowerCase());
    const matchesType = filterRatingType === 'ALL' || rating.rated_entity_type === filterRatingType;
    const matchesValue = filterRatingValue === 'ALL' || rating.rating_value === Number(filterRatingValue);
    return matchesSearch && matchesType && matchesValue;
  });

  // Filtered Dictionary Entries
  const filteredDict = dataDictionaryTrrie.filter(entry => {
    return (
      entry.tableName.toLowerCase().includes(dictSearchTerm.toLowerCase()) ||
      entry.columnName.toLowerCase().includes(dictSearchTerm.toLowerCase()) ||
      entry.description.toLowerCase().includes(dictSearchTerm.toLowerCase())
    );
  });

  return (
    <div className="flex flex-col h-full w-full bg-slate-900 text-slate-100 font-sans overflow-y-auto" id="trrie_operations_desk_container">
      {/* Visual Header / Brand Accent */}
      <div className="bg-slate-950 border-b border-slate-800 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-emerald-500/10 text-emerald-400 text-xs px-2.5 py-1 rounded-full font-mono border border-emerald-500/20">
              Module 16 Active
            </span>
            <span className="bg-slate-800 text-slate-300 text-xs px-2 py-0.5 rounded font-mono">
              Supabase RLS enabled
            </span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-1 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            Trust, Reputation & Rating Intelligence Engine (TRRIE)
          </h2>
          <p className="text-slate-400 text-xs font-light mt-0.5">
            Dynamic Trust Scoring, SLA breach tracking, verified product reviews, badging compliance, and ranking matching pipelines.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start md:self-center">
          <button
            onClick={triggerAutoAwardAudit}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs px-3.5 py-2 rounded shadow transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Run Recognition Audit
          </button>
        </div>
      </div>

      {/* Operation Desk Navigation Tabs */}
      <div className="bg-slate-950/70 border-b border-slate-800/80 px-6 overflow-x-auto flex scrollbar-thin">
        <div className="flex gap-1 py-1">
          {[
            { id: 'ratings', label: 'Ratings Feed', icon: Star },
            { id: 'trust', label: 'Trust Matrix', icon: Shield },
            { id: 'reviews', label: 'Product Reviews', icon: MessageSquare },
            { id: 'events', label: 'Compliance Events', icon: AlertTriangle },
            { id: 'moderation', label: 'Moderation Q', icon: Flag },
            { id: 'matching', label: 'Matching Rank', icon: TrendingUp },
            { id: 'badges', label: 'Badges & Awards', icon: Award },
            { id: 'analytics', label: 'Metrics Analytics', icon: BarChart2 },
            { id: 'schema', label: 'SQL Schema & RLS', icon: FileCode },
            { id: 'dictionary', label: 'Data Dictionary', icon: BookOpen }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeSubTab === tab.id
                    ? 'border-emerald-500 text-emerald-400 bg-slate-900/40'
                    : 'border-transparent text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Operations Window */}
      <div className="flex-1 p-6">
        {/* TAB 1: RATING FEED & SIMULATOR */}
        {activeSubTab === 'ratings' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Feed List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row gap-3 items-center justify-between">
                <div className="relative w-full md:w-72">
                  <span className="absolute left-3 top-2.5 text-slate-500">
                    <Search className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search rating comments, ref..."
                    value={ratingSearchTerm}
                    onChange={e => setRatingSearchTerm(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-xs text-white rounded-md pl-9 pr-3 py-2 outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <select
                    value={filterRatingType}
                    onChange={e => setFilterRatingType(e.target.value)}
                    className="bg-slate-900 border border-slate-800 text-xs text-slate-300 rounded px-2 py-1.5 outline-none flex-1 md:flex-initial"
                  >
                    <option value="ALL">All Rated Types</option>
                    <option value="Merchant">Merchant</option>
                    <option value="Buyer">Buyer</option>
                    <option value="Driver">Driver</option>
                    <option value="Picker">Picker</option>
                    <option value="Product">Product</option>
                  </select>
                  <select
                    value={filterRatingValue}
                    onChange={e => setFilterRatingValue(e.target.value)}
                    className="bg-slate-900 border border-slate-800 text-xs text-slate-300 rounded px-2 py-1.5 outline-none flex-1 md:flex-initial"
                  >
                    <option value="ALL">All Stars</option>
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {filteredRatings.length === 0 ? (
                  <div className="bg-slate-950 p-12 text-center rounded-xl border border-slate-850">
                    <Star className="h-8 w-8 text-slate-600 mx-auto mb-2 stroke-1" />
                    <p className="text-slate-400 text-sm">No ratings found matching selection criteria.</p>
                  </div>
                ) : (
                  filteredRatings.map(rating => (
                    <div key={rating.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 hover:border-slate-750 transition-all flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[10px] text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                            {rating.rating_number}
                          </span>
                          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                            rating.rated_entity_type === 'Merchant' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                            rating.rated_entity_type === 'Driver' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            rating.rated_entity_type === 'Picker' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' :
                            'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          }`}>
                            {rating.rated_entity_type}
                          </span>
                          <span className="text-slate-500 text-xs">•</span>
                          <span className="text-slate-400 text-xs">Rated ID: <code className="text-slate-300 font-mono text-xs">{rating.rated_entity_id}</code></span>
                        </div>
                        <p className="text-slate-200 text-sm mt-2 font-medium">{rating.comments}</p>
                        <div className="flex items-center gap-4 mt-3 flex-wrap">
                          <div className="flex gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3.5 w-3.5 ${
                                  i < rating.rating_value
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-slate-500 text-xs">|</span>
                          <span className="text-slate-400 text-xs">Rater: <span className="font-mono text-xs text-slate-300">{rating.rater_id}</span></span>
                          <span className="text-slate-500 text-xs">|</span>
                          <span className="text-slate-400 text-xs">Category: <span className="text-slate-300 font-medium text-xs">{rating.category_code}</span></span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className={`text-xs px-2 py-0.5 rounded font-mono ${
                          rating.status === 'Published' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' :
                          rating.status === 'UnderReview' ? 'bg-amber-950 text-amber-400 border border-amber-900' :
                          'bg-slate-900 text-slate-400'
                        }`}>
                          {rating.status}
                        </span>
                        <span className="text-slate-500 text-[10px] font-mono">
                          {new Date(rating.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Submit Simulator Form */}
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 self-start">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2 border-b border-slate-800 pb-2">
                <Plus className="h-4 w-4 text-emerald-400" />
                Rating Submission Simulator
              </h3>
              <form onSubmit={handleSimulateSubmitRating} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Source Order ID (Eligibility Link)</label>
                  <select
                    value={simOrder}
                    onChange={e => setSimOrder(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    <option value="order-101">Order #OMS-2026-0129 (Central Kitchen Veg)</option>
                    <option value="order-102">Order #OMS-2026-0130 (Fresh Milk Dispense)</option>
                    <option value="order-103">Order #OMS-2026-0131 (Bulk Cereal Sacks)</option>
                    <option value="order-104">Order #OMS-2026-0132 (Artisanal Coffee Bags)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Ratercentral ID</label>
                    <select
                      value={simRater}
                      onChange={e => setSimRater(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200"
                    >
                      <option value="user-buyer">Buyer (Alice)</option>
                      <option value="user-merchant">Merchant (Joe)</option>
                      <option value="user-compliance">Compliance Officer (Sara)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Channel Source</label>
                    <select
                      value={simChannel}
                      onChange={e => setSimChannel(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200"
                    >
                      <option value="App">Mobile App</option>
                      <option value="Web">Web Console</option>
                      <option value="SMS">SMS Gateway</option>
                      <option value="Email">Email Link</option>
                      <option value="API">B2B API</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Rated Entity Type</label>
                  <select
                    value={simRatedType}
                    onChange={e => {
                      const type = e.target.value as any;
                      setSimRatedType(type);
                      if (type === 'Merchant') setSimRated('user-merchant');
                      else if (type === 'Buyer') setSimRated('user-buyer');
                      else if (type === 'Driver') setSimRated('drv-kibe');
                      else if (type === 'Picker') setSimRated('pkr-david-njogu');
                      else setSimRated('p-1');
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    <option value="Merchant">Merchant (Joe)</option>
                    <option value="Buyer">Buyer (Alice)</option>
                    <option value="Driver">Driver (Kibe)</option>
                    <option value="Picker">Picker (Njogu)</option>
                    <option value="Product">Product Review (Fresh Apples)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Rating Category Parameters</label>
                  <select
                    value={simCategory}
                    onChange={e => setSimCategory(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    {dbState.trrie_rating_categories.map(c => (
                      <option key={c.category_code} value={c.category_code}>
                        {c.category_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Rating Value: {simValue} Stars</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(v => (
                      <button
                        type="button"
                        key={v}
                        onClick={() => setSimValue(v)}
                        className={`flex-1 py-1.5 rounded border text-xs font-bold transition-all ${
                          simValue === v
                            ? 'bg-amber-500 border-amber-600 text-slate-950'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {v} ★
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Written Feedback Comments</label>
                  <textarea
                    rows={3}
                    placeholder="Provide specific, evidence-backed feedback notes..."
                    value={simComments}
                    onChange={e => setSimComments(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-xs rounded p-2 text-slate-100 outline-none focus:border-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs py-2 rounded shadow transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Send className="h-3 w-3" />
                  Publish Ratings Instance
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 2: TRUST SCORES & SNAPSHOTS */}
        {activeSubTab === 'trust' && (
          <div className="space-y-6">
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-2">Calculated Credibility Matrix</h3>
              <p className="text-slate-400 text-xs font-light mb-4">
                Platform algorithm synthesizes verified ratings, compliance records, dispute histories, and response metrics.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {dbState.trrie_trust_scores.map(score => {
                  const ratingAvg = dbState.trrie_ratings.filter(r => r.rated_entity_id === score.entity_id && r.status === 'Published');
                  const count = ratingAvg.length;
                  return (
                    <div key={score.id} className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                            score.entity_type === 'Merchant' ? 'bg-indigo-500/10 text-indigo-400' :
                            score.entity_type === 'Driver' ? 'bg-amber-500/10 text-amber-400' :
                            score.entity_type === 'Picker' ? 'bg-cyan-500/10 text-cyan-400' :
                            'bg-emerald-500/10 text-emerald-400'
                          }`}>
                            {score.entity_type}
                          </span>
                          <span className="font-mono text-slate-500 text-xs">ID: {score.entity_id}</span>
                        </div>
                        <div className="flex items-baseline gap-2 mt-3">
                          <span className="text-3xl font-black text-white">{score.overall_trust_score.toFixed(1)}</span>
                          <span className="text-xs text-slate-400">/ 100</span>
                          <span className={`ml-auto font-mono text-sm px-2 py-0.5 rounded-full font-bold ${
                            score.grade.includes('A') ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                          }`}>
                            Grade {score.grade}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                          <span>Verified Reviews: <strong className="text-white">{count}</strong></span>
                          <span>Last Sync: <strong className="text-white font-mono">{new Date(score.last_recalculation_at).toLocaleTimeString()}</strong></span>
                        </div>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-800 flex justify-end">
                        <button
                          onClick={() => triggerRecalculateTrustScore(score.entity_id, score.entity_type)}
                          disabled={calculatingFor === score.entity_id}
                          className="text-[11px] text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 cursor-pointer disabled:opacity-40"
                        >
                          <RotateCcw className={`h-3 w-3 ${calculatingFor === score.entity_id ? 'animate-spin' : ''}`} />
                          {calculatingFor === score.entity_id ? 'Recalculating...' : 'Recalculate Score'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Components and History Split */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Components */}
              <div className="bg-slate-950 p-6 rounded-xl border border-slate-800">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-emerald-400" />
                  Algorithm Component Contribution Weights
                </h3>
                <div className="space-y-4">
                  {dbState.trrie_trust_score_components.map(comp => (
                    <div key={comp.id} className="bg-slate-900/40 p-3.5 rounded-lg border border-slate-850">
                      <div className="flex justify-between items-center text-xs mb-1">
                        <span className="font-semibold text-slate-200">{comp.component_name}</span>
                        <span className="text-slate-400">Weight: <strong className="text-slate-200">{comp.weight}%</strong></span>
                      </div>
                      <div className="flex justify-between items-center text-xs text-slate-400">
                        <span>Raw telemetry reading: <code className="text-slate-300 font-medium font-mono text-[11px]">{comp.raw_value}</code></span>
                        <span>Contribution: <strong className="text-emerald-400 font-mono">+{comp.score_contribution} pts</strong></span>
                      </div>
                      <div className="w-full bg-slate-950 h-1 rounded mt-2.5 overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded"
                          style={{ width: `${(comp.score_contribution / comp.weight) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* History */}
              <div className="bg-slate-950 p-6 rounded-xl border border-slate-800">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                  <HistoryIcon className="h-4 w-4 text-emerald-400" />
                  Trust Score Audit Log History
                </h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {dbState.trrie_trust_score_history.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-xs font-light">
                      No trust score recalculation snapshots registered.
                    </div>
                  ) : (
                    dbState.trrie_trust_score_history.map(hist => (
                      <div key={hist.id} className="bg-slate-900/50 p-3 rounded border border-slate-850 flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-slate-300 font-medium">{hist.recalculation_reason}</p>
                          <span className="text-[10px] text-slate-500 font-mono block mt-1">
                            Recorded: {new Date(hist.recorded_at).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="flex items-center gap-1.5 text-xs">
                            <span className="text-slate-500 font-mono">{hist.old_score}</span>
                            <ArrowRight className="h-3 w-3 text-slate-500" />
                            <span className="text-emerald-400 font-bold font-mono">{hist.new_score}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PRODUCT REVIEWS */}
        {activeSubTab === 'reviews' && (
          <div className="space-y-6">
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white">Verified Buyer Product Reviews</h3>
                  <p className="text-slate-400 text-xs font-light mt-0.5">Reviews submitted by verified purchasers with responsive merchant responses and media attachments.</p>
                </div>
              </div>

              <div className="space-y-4">
                {dbState.trrie_product_reviews.map(rev => {
                  const mediaList = dbState.trrie_review_media.filter(m => m.review_id === rev.id);
                  const votesCount = dbState.trrie_review_helpfulness.filter(h => h.review_id === rev.id && h.is_helpful).length;
                  const responses = dbState.trrie_review_responses.filter(r => r.review_id === rev.id);

                  return (
                    <div key={rev.id} className="bg-slate-900/40 p-5 rounded-xl border border-slate-850 space-y-4">
                      <div className="flex justify-between items-start gap-4 flex-wrap">
                        <div>
                          <div className="flex items-center gap-2">
                            <div className="flex gap-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3 w-3 ${
                                    i < rev.rating_value
                                      ? 'text-amber-400 fill-amber-400'
                                      : 'text-slate-700'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-slate-500 text-xs">•</span>
                            <span className="text-slate-300 text-xs font-semibold">Product SKU: <code className="font-mono text-emerald-400">{rev.product_id}</code></span>
                            {rev.is_verified_purchase && (
                              <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-2 py-0.5 rounded border border-emerald-500/20 font-medium">
                                Verified Purchase
                              </span>
                            )}
                          </div>
                          <p className="text-slate-200 text-sm mt-2 font-medium">{rev.review_text}</p>
                        </div>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(rev.created_at).toLocaleDateString()}
                        </span>
                      </div>

                      {/* Review Media Attachment simulator */}
                      {mediaList.length > 0 && (
                        <div className="flex gap-2">
                          {mediaList.map(media => (
                            <div key={media.id} className="bg-slate-950 p-2 rounded border border-slate-800 flex items-center gap-2 text-xs text-slate-400 max-w-xs">
                              <PhotoIcon className="h-4 w-4 text-emerald-400" />
                              <span className="truncate">{media.storage_path}</span>
                              <span className="text-[10px] text-slate-600">({(media.file_size_bytes / 1024).toFixed(0)} KB)</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Interactive Helpfulness / Reply Buttons */}
                      <div className="flex items-center gap-3 pt-1 text-xs">
                        <button
                          onClick={() => voteHelpful(rev.id)}
                          className="text-slate-400 hover:text-white flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded transition border border-slate-800 cursor-pointer"
                        >
                          <ThumbsUp className="h-3 w-3" />
                          Helpful ({votesCount})
                        </button>

                        <button
                          onClick={() => setSelectedReviewForReply(selectedReviewForReply === rev.id ? null : rev.id)}
                          className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 cursor-pointer ml-auto"
                        >
                          <MessageSquare className="h-3 w-3" />
                          Reply to Review
                        </button>
                      </div>

                      {/* Active Reply Form */}
                      {selectedReviewForReply === rev.id && (
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Write an official response as a Merchant..."
                            value={replyText}
                            onChange={e => setReplyText(e.target.value)}
                            className="flex-1 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 p-2 outline-none focus:border-emerald-500"
                          />
                          <button
                            onClick={() => handleReplyToReview(rev.id)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3 py-2 rounded font-medium cursor-pointer"
                          >
                            Send
                          </button>
                        </div>
                      )}

                      {/* Responses List */}
                      {responses.length > 0 && (
                        <div className="bg-slate-950/70 p-4 rounded-lg border border-slate-850 space-y-3">
                          {responses.map(resp => (
                            <div key={resp.id} className="flex gap-2">
                              <div className="bg-emerald-500/10 text-emerald-400 text-[10px] font-bold h-5 px-1.5 rounded flex items-center shrink-0 uppercase">
                                {resp.responder_type}
                              </div>
                              <div>
                                <p className="text-slate-300 text-xs">{resp.response_text}</p>
                                <span className="text-[9px] text-slate-600 font-mono block mt-1">
                                  Response timestamp: {new Date(resp.created_at).toLocaleString()}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: COMPLIANCE EVENTS & PENALTIES */}
        {activeSubTab === 'events' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Event Simulator */}
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 self-start">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2 border-b border-slate-800 pb-2">
                <AlertTriangle className="h-4 w-4 text-emerald-400" />
                Trigger Central Incident Event
              </h3>
              <form onSubmit={handleSimulateSubmitEvent} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Entity Impact Profile</label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={simEventEntityType}
                      onChange={e => {
                        const t = e.target.value as any;
                        setSimEventEntityType(t);
                        if (t === 'Merchant') setSimEventEntity('user-merchant');
                        else if (t === 'Driver') setSimEventEntity('drv-kibe');
                        else if (t === 'Picker') setSimEventEntity('pkr-david-njogu');
                        else setSimEventEntity('user-buyer');
                      }}
                      className="bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-200"
                    >
                      <option value="Merchant">Merchant</option>
                      <option value="Buyer">Buyer</option>
                      <option value="Driver">Driver</option>
                      <option value="Picker">Picker</option>
                    </select>
                    <select
                      value={simEventEntity}
                      onChange={e => setSimEventEntity(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-200"
                    >
                      {simEventEntityType === 'Merchant' && <option value="user-merchant">Merchant (Joe)</option>}
                      {simEventEntityType === 'Buyer' && <option value="user-buyer">Buyer (Alice)</option>}
                      {simEventEntityType === 'Driver' && <option value="drv-kibe">Driver (Kibe)</option>}
                      {simEventEntityType === 'Picker' && <option value="pkr-david-njogu">Picker (Njogu)</option>}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Incident Type Event</label>
                  <select
                    value={simEventType}
                    onChange={e => {
                      const val = e.target.value as any;
                      setSimEventType(val);
                      if (val === 'FraudConfirmed') {
                        setSimEventDesc('System audit: Identity spoof fraud patterns verified.');
                        setSimEventDelta(-30);
                      } else if (val === 'DisputeLost') {
                        setSimEventDesc('Dispute Resolution Center: Settlement dispute lost regarding item quality.');
                        setSimEventDelta(-8);
                      } else if (val === 'SlaBreach') {
                        setSimEventDesc('Operations dispatch: Driver did not meet transit ETA threshold.');
                        setSimEventDelta(-10);
                      } else if (val === 'ExcellentService') {
                        setSimEventDesc('Operations dispatch: Completed milestone order ahead of target window.');
                        setSimEventDelta(15);
                      }
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    <option value="SlaBreach">SLA Breach (-10 pts)</option>
                    <option value="DisputeLost">Dispute Lost (-8 pts)</option>
                    <option value="FraudConfirmed">Confirmed Fraud Violation (-30 pts)</option>
                    <option value="ExcellentService">Excellent Service Milestone (+15 pts)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Custom Event Delta Points</label>
                  <input
                    type="number"
                    value={simEventDelta}
                    onChange={e => setSimEventDelta(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Evidence Summary</label>
                  <textarea
                    rows={3}
                    value={simEventDesc}
                    onChange={e => setSimEventDesc(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-xs rounded p-2 text-slate-100 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs py-2 rounded shadow cursor-pointer transition-all flex items-center justify-center gap-1"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Register Reputation Event
                </button>
              </form>
            </div>

            {/* Event Log feed */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                <h3 className="text-sm font-bold text-white mb-3">Immutable Reputation Event Ledger</h3>
                <div className="space-y-3">
                  {dbState.trrie_reputation_events.map(event => (
                    <div key={event.id} className="bg-slate-900/40 p-4 rounded-lg border border-slate-850 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                            event.impact_score_delta < 0 ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'
                          }`}>
                            {event.event_type}
                          </span>
                          <span className="text-slate-500 text-xs">•</span>
                          <span className="text-slate-400 text-xs">Entity: <code className="text-slate-300">{event.entity_id}</code></span>
                        </div>
                        <p className="text-slate-200 text-xs mt-2 font-medium">{event.description}</p>
                        <span className="text-[10px] text-slate-500 font-mono block mt-2">
                          Timestamp: {new Date(event.created_at).toLocaleString()}
                        </span>
                      </div>
                      <div className={`text-sm font-black font-mono px-2 py-0.5 rounded ${
                        event.impact_score_delta < 0 ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'
                      }`}>
                        {event.impact_score_delta > 0 ? '+' : ''}{event.impact_score_delta} pts
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Penalties */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                <h3 className="text-sm font-bold text-white mb-3">Enforced Reputation Penalties & Escrow Locks</h3>
                <div className="space-y-3">
                  {dbState.trrie_reputation_penalties.map(penalty => (
                    <div key={penalty.id} className="bg-slate-900/40 p-3.5 rounded-lg border border-slate-850 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-rose-500/10 text-rose-400 p-2 rounded border border-rose-500/20">
                          <Lock className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-white">{penalty.penalty_type}</span>
                            <span className="bg-rose-500/15 text-rose-400 text-[10px] px-1.5 py-0.2 rounded">ACTIVE</span>
                          </div>
                          <span className="text-[11px] text-slate-400 block mt-0.5">Enforced on entity: <code className="text-slate-300">{penalty.entity_id}</code> ({penalty.entity_type})</span>
                        </div>
                      </div>
                      <div className="text-right text-[10px] text-slate-500 font-mono">
                        <span>Ends: {penalty.ends_at ? new Date(penalty.ends_at).toLocaleDateString() : 'Permanent'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: MODERATION QUEUE */}
        {activeSubTab === 'moderation' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Moderation Cases List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                <h3 className="text-sm font-bold text-white mb-3">Active Moderation cases / Abuse Flags</h3>
                <div className="space-y-3">
                  {dbState.trrie_rating_reports.map(report => {
                    const rating = dbState.trrie_ratings.find(r => r.id === report.rating_id);
                    return (
                      <div
                        key={report.id}
                        onClick={() => setSelectedReportId(report.id)}
                        className={`bg-slate-900/40 p-4 rounded-lg border transition-all cursor-pointer ${
                          selectedReportId === report.id ? 'border-emerald-500 bg-slate-900/80' : 'border-slate-850 hover:border-slate-750'
                        }`}
                      >
                        <div className="flex justify-between items-center gap-2">
                          <span className="bg-rose-500/10 text-rose-400 text-[10px] px-2 py-0.5 rounded border border-rose-500/20 font-bold uppercase">
                            Flag: {report.reason}
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded ${
                            report.status === 'Open' ? 'bg-rose-950 text-rose-400' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {report.status}
                          </span>
                        </div>
                        <p className="text-slate-200 text-xs font-semibold mt-2.5">Flagged review text:</p>
                        <p className="bg-slate-950 p-2.5 rounded text-slate-400 text-xs italic mt-1 border border-slate-900">
                          "{rating?.comments}"
                        </p>
                        <p className="text-xs text-slate-300 mt-2">
                          Report details: <span className="text-slate-400 font-light">{report.details}</span>
                        </p>
                        <span className="text-[10px] text-slate-500 font-mono block mt-2">
                          Reported: {new Date(report.created_at).toLocaleString()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Moderation Action panel */}
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 self-start">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2 border-b border-slate-800 pb-2">
                <Sliders className="h-4 w-4 text-emerald-400" />
                Moderation Action panel
              </h3>
              {selectedReportId ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Investigation Resolution Notes</label>
                    <textarea
                      rows={4}
                      value={moderationActionNotes}
                      onChange={e => setModerationActionNotes(e.target.value)}
                      placeholder="Input final review reasons and findings override..."
                      className="w-full bg-slate-900 border border-slate-800 text-xs rounded p-2 text-slate-100 outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleModerateReport('Publish')}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs py-2 rounded cursor-pointer transition-all"
                    >
                      Approve & Publish
                    </button>
                    <button
                      onClick={() => handleModerateReport('Hide')}
                      className="bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs py-2 rounded cursor-pointer transition-all"
                    >
                      Hide / Blacklist
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500 text-xs font-light">
                  Select a reported case from the queue list to trigger manual moderator overrides.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 6: MATCHINGS & RANKINGS */}
        {activeSubTab === 'matching' && (
          <div className="space-y-6">
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-2">Exposed Trust Match Rankings</h3>
              <p className="text-slate-400 text-xs font-light mb-4">
                Matching and Recommendation engines utilize these rankings in real time to assign matching weight priorities.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { title: 'Top Rated Merchants', icon: Briefcase, type: 'Merchant' },
                  { title: 'Premium Verified Drivers', icon: Compass, type: 'Driver' },
                  { title: 'Master Picker Accuracy', icon: CheckSquare, type: 'Picker' }
                ].map((col, idx) => {
                  const items = dbState.trrie_trust_scores.filter(s => s.entity_type === col.type).sort((a, b) => b.overall_trust_score - a.overall_trust_score);
                  return (
                    <div key={idx} className="bg-slate-900/30 rounded-lg p-4 border border-slate-850">
                      <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2 mb-3">
                        <col.icon className="h-3.5 w-3.5 text-emerald-400" />
                        {col.title}
                      </h4>
                      <div className="space-y-2">
                        {items.map((item, index) => (
                          <div key={item.id} className="bg-slate-950 p-2.5 rounded border border-slate-850 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="text-slate-500 font-bold font-mono">#{index + 1}</span>
                              <span className="font-mono text-slate-300">{item.entity_id}</span>
                            </div>
                            <span className="font-black text-emerald-400 font-mono">{item.overall_trust_score}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: RECOGNITION & BADGES */}
        {activeSubTab === 'badges' && (
          <div className="space-y-6">
            {/* Seeded Badges Grid */}
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-4">Dynamic Achievement badge catalog</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dbState.trrie_reputation_badges.map(badge => (
                  <div key={badge.code} className="bg-slate-900/40 p-4 rounded-xl border border-slate-850 hover:border-slate-750 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="bg-emerald-500/10 text-emerald-400 p-2.5 rounded-lg border border-emerald-500/20">
                        <Award className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">{badge.badge_name}</h4>
                        <span className="text-[10px] font-mono text-slate-500">Code: {badge.code}</span>
                      </div>
                    </div>
                    <p className="text-slate-400 text-xs font-light mt-3">{badge.description}</p>
                    <div className="bg-slate-950 p-2 rounded text-[10px] font-mono text-slate-500 mt-3 border border-slate-900 truncate">
                      Criteria: {badge.criteria_json}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Awards */}
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-4">Active badge Awards</h3>
              <div className="space-y-3">
                {dbState.trrie_badge_awards.map(award => (
                  <div key={award.id} className="bg-slate-900/40 p-4 rounded-lg border border-slate-850 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="bg-emerald-500/10 text-emerald-400 p-2 rounded-full border border-emerald-500/20 shrink-0">
                        <Award className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{award.badge_code}</span>
                          <span className="bg-emerald-500/10 text-emerald-400 text-[9px] px-1.5 py-0.2 rounded border border-emerald-500/20 font-bold uppercase">Active</span>
                        </div>
                        <span className="text-xs text-slate-400 mt-0.5 block">
                          Awarded to: <code className="text-slate-300 font-mono">{award.entity_id}</code> ({award.entity_type})
                        </span>
                        <p className="text-[11px] text-slate-400 italic mt-1 font-light">"{award.audit_evidence}"</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono shrink-0">
                      Awarded: {new Date(award.awarded_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: METRICS ANALYTICS */}
        {activeSubTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[11px] uppercase font-bold">Total Reviews Submitted</span>
                <p className="text-2xl font-black text-white mt-1">{dbState.trrie_ratings.length}</p>
                <div className="w-full bg-slate-900 h-1 rounded mt-2 overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: '80%' }} />
                </div>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[11px] uppercase font-bold">Average Merchant Trust Score</span>
                <p className="text-2xl font-black text-white mt-1">95.4%</p>
                <div className="w-full bg-slate-900 h-1 rounded mt-2 overflow-hidden">
                  <div className="bg-indigo-500 h-full" style={{ width: '95%' }} />
                </div>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[11px] uppercase font-bold">Badge achievements Issued</span>
                <p className="text-2xl font-black text-white mt-1">{dbState.trrie_badge_awards.length}</p>
                <div className="w-full bg-slate-900 h-1 rounded mt-2 overflow-hidden">
                  <div className="bg-cyan-500 h-full" style={{ width: '60%' }} />
                </div>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[11px] uppercase font-bold">Complaint/dispute Ratio</span>
                <p className="text-2xl font-black text-white mt-1">0.68%</p>
                <div className="w-full bg-slate-900 h-1 rounded mt-2 overflow-hidden">
                  <div className="bg-rose-500 h-full" style={{ width: '12%' }} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Star distribution */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                <h3 className="text-sm font-bold text-white mb-4">Ratings Distribution</h3>
                <div className="space-y-3">
                  {[5, 4, 3, 2, 1].map(stars => {
                    const count = dbState.trrie_ratings.filter(r => r.rating_value === stars).length;
                    const pct = dbState.trrie_ratings.length > 0 ? (count / dbState.trrie_ratings.length) * 100 : 0;
                    return (
                      <div key={stars} className="flex items-center gap-3 text-xs">
                        <span className="w-12 text-slate-400 font-semibold text-right">{stars} Stars</span>
                        <div className="flex-1 bg-slate-900 h-2.5 rounded overflow-hidden">
                          <div className="bg-amber-400 h-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-8 text-slate-500 font-mono text-right">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Trust Score ranges */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                <h3 className="text-sm font-bold text-white mb-4">Reputation Grade Segment Distributions</h3>
                <div className="space-y-3">
                  {[
                    { grade: 'Grade A+ (Excellent Credibility)', pct: 50, color: 'bg-emerald-500' },
                    { grade: 'Grade A (Verified Safe)', pct: 30, color: 'bg-emerald-600' },
                    { grade: 'Grade B (Standard Compliance)', pct: 15, color: 'bg-amber-500' },
                    { grade: 'Grade C / D (Throttle At Risk)', pct: 5, color: 'bg-rose-500' }
                  ].map((row, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-300 font-medium">{row.grade}</span>
                        <span className="text-slate-400 font-mono">{row.pct}%</span>
                      </div>
                      <div className="w-full bg-slate-900 h-2 rounded overflow-hidden">
                        <div className={`${row.color} h-full`} style={{ width: `${row.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 9: SQL SCHEMA & RLS */}
        {activeSubTab === 'schema' && (
          <div className="space-y-6">
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white">PostgreSQL Supabase Schema & Migration Rules</h3>
                  <p className="text-slate-400 text-xs font-light mt-0.5">
                    Click copy script to capture all schemas, indexes, triggers, views, and Row Level Security definitions.
                  </p>
                </div>
                <button
                  onClick={copySqlScript}
                  className="bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs px-3.5 py-2 rounded border border-slate-700 transition-all flex items-center gap-1.5 self-start cursor-pointer"
                >
                  {copiedSql ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400 animate-bounce" />
                      Script Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Full SQL Script
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="space-y-1 bg-slate-900/30 p-2 rounded-lg border border-slate-850 h-96 overflow-y-auto">
                  {sqlSectionsTrrie.map((section, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveSqlSection(idx)}
                      className={`w-full text-left px-3 py-2 text-xs font-semibold rounded transition-all cursor-pointer truncate block ${
                        activeSqlSection === idx
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                      }`}
                    >
                      {section.title}
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-3 space-y-3">
                  <div className="bg-slate-900 p-4 rounded border border-slate-850">
                    <h4 className="text-xs font-bold text-slate-300">Section details:</h4>
                    <p className="text-slate-400 text-xs font-light mt-0.5">{sqlSectionsTrrie[activeSqlSection].description}</p>
                  </div>
                  <pre className="bg-slate-950 p-5 rounded-lg border border-slate-800 text-slate-200 font-mono text-[11px] overflow-x-auto overflow-y-auto max-h-96 shadow-inner select-all">
                    {sqlSectionsTrrie[activeSqlSection].query}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 10: DATA DICTIONARY */}
        {activeSubTab === 'dictionary' && (
          <div className="space-y-4">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">TRRIE Data Dictionary Schema Catalog</h3>
                <p className="text-slate-400 text-xs font-light mt-0.5">Comprehensive descriptions, defaults, primary, and foreign keys of all database objects.</p>
              </div>
              <div className="relative w-full md:w-72">
                <span className="absolute left-3 top-2.5 text-slate-500">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  placeholder="Filter columns or tables..."
                  value={dictSearchTerm}
                  onChange={e => setDictSearchTerm(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-xs text-white rounded-md pl-9 pr-3 py-2 outline-none"
                />
              </div>
            </div>

            <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-slate-300 border-b border-slate-800">
                    <th className="p-3 font-semibold">Table Name</th>
                    <th className="p-3 font-semibold">Column Name</th>
                    <th className="p-3 font-semibold">Data Type</th>
                    <th className="p-3 font-semibold">PK/FK</th>
                    <th className="p-3 font-semibold">Nullable</th>
                    <th className="p-3 font-semibold">Default Value</th>
                    <th className="p-3 font-semibold">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {filteredDict.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/40 text-slate-300 transition-colors">
                      <td className="p-3 font-semibold text-slate-100 font-mono">{row.tableName}</td>
                      <td className="p-3 font-bold text-emerald-400 font-mono">{row.columnName}</td>
                      <td className="p-3 text-slate-400 font-mono">{row.dataType}</td>
                      <td className="p-3">
                        <div className="flex gap-1">
                          {row.isPk && <span className="bg-amber-500/10 text-amber-400 text-[10px] px-1.5 py-0.2 rounded font-bold border border-amber-500/20 font-mono">PK</span>}
                          {row.isFk && <span className="bg-indigo-500/10 text-indigo-400 text-[10px] px-1.5 py-0.2 rounded font-bold border border-indigo-500/20 font-mono">FK</span>}
                        </div>
                      </td>
                      <td className="p-3 font-mono">{row.isNullable ? 'Yes' : 'No'}</td>
                      <td className="p-3 font-mono text-slate-500">{row.defaultValue}</td>
                      <td className="p-3 text-slate-400 font-light max-w-xs truncate" title={row.description}>{row.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Custom internal SVG placeholders to prevent external load breaks
function HistoryIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </svg>
  );
}

function PhotoIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </svg>
  );
}
