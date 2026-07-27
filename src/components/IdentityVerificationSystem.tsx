import React, { useState, useMemo } from 'react';
import { 
  DbState, 
  IvotasAuthMethod,
  IvotasUserAuthMethod,
  IvotasAuthPreference,
  IvotasOtpRequest,
  IvotasOtpRequestHistory,
  IvotasOtpDeliveryAttempt,
  IvotasOtpToken,
  IvotasOtpValidationHistory,
  IvotasOtpFailure,
  IvotasAuthEvent,
  IvotasLoginVerification,
  IvotasSensitiveActionVerification,
  IvotasTrustedDevice,
  IvotasDeviceRegistration,
  IvotasDeviceFingerprint,
  IvotasDeviceVerificationHistory,
  IvotasAuthRiskScore,
  IvotasOtpRateLimit,
  IvotasSuspiciousAuthEvent,
  IvotasBlockedAuthAttempt,
  IvotasOtpDeliveryChannel,
  IvotasSmsGatewayLog,
  IvotasEmailDeliveryLog,
  IvotasPushDeliveryLog,
  IvotasAuthSetting,
  IvotasOtpPolicy,
  IvotasSecurityPolicy,
  IvotasAuthStatistic,
  IvotasOtpUsageMetric,
  IvotasSecurityMetric,
  IvotasAuthPerformance,
  AuditLog
} from '../types';
import {
  ShieldCheck,
  Smartphone,
  Mail,
  Key,
  Shield,
  Clock,
  AlertOctagon,
  Settings,
  Lock,
  Unlock,
  Activity,
  History,
  Cpu,
  RefreshCw,
  Search,
  CheckCircle,
  XCircle,
  MapPin,
  Plus,
  Trash2,
  Sliders,
  Database,
  Terminal,
  Send,
  Zap,
  Check,
  User,
  Globe,
  Radio,
  FileCode,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  Legend as ChartLegend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';

interface IVOTASProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
  currentUser: any;
}

const generateId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// Simulated SHA256 code hashing helper
const mockSha256 = (code: string, salt: string) => {
  // A simple deterministic hash function for visual fidelity representation
  let hash = 0;
  const str = code + salt;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return 'sha256_mock_' + Math.abs(hash).toString(16).padStart(12, '0') + '_verify';
};

export default function IdentityVerificationSystem({ dbState, setDbState, currentUser }: IVOTASProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'sandbox' | 'risk' | 'enrollment' | 'gateways' | 'audit'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Sandbox State variables
  const [selectedUser, setSelectedUser] = useState<string>('user-merchant');
  const [selectedPurpose, setSelectedPurpose] = useState<string>('EscrowRelease');
  const [selectedChannel, setSelectedChannel] = useState<'SMS' | 'Email' | 'Push'>('SMS');
  const [customDestination, setCustomDestination] = useState<string>('');
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [latestRequest, setLatestRequest] = useState<IvotasOtpRequest | null>(null);
  const [enteredCode, setEnteredCode] = useState<string>('');
  const [validationResult, setValidationResult] = useState<{ success: boolean; msg: string } | null>(null);

  // Risk test state
  const [riskUser, setRiskUser] = useState<string>('user-buyer');
  const [riskIp, setRiskIp] = useState<string>('197.232.4.15');
  const [riskLocation, setRiskLocation] = useState<string>('Nairobi, Kenya');
  const [riskMessage, setRiskMessage] = useState<string>('');

  // Search filter for audit tables
  const [auditSubTab, setAuditSubTab] = useState<'events' | 'failures' | 'sms' | 'email' | 'push'>('events');

  // Helper helper to generate and log audit entries
  const addAuditEntry = (action: string, table: string, recordId: string, payload: any) => {
    const logId = generateId();
    const newLog: AuditLog = {
      id: logId,
      user_id: currentUser?.id || 'system',
      event_type: action,
      action_type: 'INSERT',
      table_name: table,
      record_id: recordId,
      old_values: null,
      new_values: JSON.stringify(payload),
      ip_address: '127.0.0.1',
      user_agent: 'SafeBuy Console / IVOTAS Orchestrator',
      correlation_id: generateId(),
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      audit_logs: [newLog, ...prev.audit_logs]
    }));
  };

  // 1. Dashboard calculations
  const totalRequests = dbState.ivotas_otp_requests?.length || 0;
  const verifiedCount = dbState.ivotas_otp_requests?.filter(r => r.status === 'Verified').length || 0;
  const expiredCount = dbState.ivotas_otp_requests?.filter(r => r.status === 'Expired').length || 0;
  const bruteForceCount = dbState.ivotas_otp_requests?.filter(r => r.status === 'Failed_BruteForce').length || 0;

  const successRate = totalRequests > 0 ? ((verifiedCount / totalRequests) * 100).toFixed(1) : '100';

  const methodDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    dbState.ivotas_user_authentication_methods?.forEach(m => {
      counts[m.method_code] = (counts[m.method_code] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [dbState.ivotas_user_authentication_methods]);

  // COLORS for charts
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'];

  // Sandbox Generate OTP Handler
  const handleGenerateOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    // Generate random 6-digit number code
    const rawCode = Math.floor(100000 + Math.random() * 900000).toString();
    const salt = 'salt_' + Math.random().toString(36).substring(2, 10);
    const codeHash = mockSha256(rawCode, salt);

    const dest = customDestination || (selectedChannel === 'SMS' ? '+254 711 223 344' : 'user@safebuy.co.ke');
    const reqId = 'req-' + Math.random().toString(36).substring(2, 7);

    const newRequest: IvotasOtpRequest = {
      id: reqId,
      user_id: selectedUser,
      channel: selectedChannel,
      purpose: selectedPurpose as any,
      destination: dest,
      expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      attempt_count: 0,
      status: 'Pending',
      device_id: 'console-simulator',
      ip_address: '197.232.4.15',
      created_at: new Date().toISOString()
    };

    const newHistory: IvotasOtpRequestHistory = {
      id: generateId(),
      otp_request_id: reqId,
      action_taken: 'Created',
      details: `Generated security OTP for purpose: ${selectedPurpose}. Sent to ${dest} via ${selectedChannel}`,
      performed_at: new Date().toISOString()
    };

    const newAttempt: IvotasOtpDeliveryAttempt = {
      id: generateId(),
      otp_request_id: reqId,
      gateway_name: selectedChannel === 'SMS' ? 'AfricaTalking SMS Gateway' : selectedChannel === 'Email' ? 'SendGrid Web SMTP API' : 'FCM Push Dispatcher',
      status: 'Success',
      gateway_response: JSON.stringify({ gateway_status: 'Delivered', cost_units: 0.1 }),
      latency_ms: Math.floor(120 + Math.random() * 200),
      retry_count: 0,
      attempted_at: new Date().toISOString()
    };

    const newToken: IvotasOtpToken = {
      id: generateId(),
      otp_request_id: reqId,
      code_hash: codeHash,
      salt: salt,
      is_used: false,
      validated_at: null,
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString()
    };

    // Add to specific channel gateway logs
    let newSmsLog: IvotasSmsGatewayLog | null = null;
    let newEmailLog: IvotasEmailDeliveryLog | null = null;
    let newPushLog: IvotasPushDeliveryLog | null = null;

    if (selectedChannel === 'SMS') {
      newSmsLog = {
        id: generateId(),
        otp_request_id: reqId,
        phone_number: dest,
        sms_body: `[Safe Buy Security] Your validation code is ${rawCode}. Valid for 5 minutes. DO NOT disclose.`,
        gateway_sid: 'AT_SMS_' + Math.random().toString(36).substring(2, 10).toUpperCase(),
        status: 'Delivered',
        error_code: null,
        sent_at: new Date().toISOString()
      };
    } else if (selectedChannel === 'Email') {
      newEmailLog = {
        id: generateId(),
        otp_request_id: reqId,
        email_address: dest,
        subject: `Reset / Auth Code: ${selectedPurpose}`,
        status: 'Delivered',
        error_message: null,
        sent_at: new Date().toISOString()
      };
    } else {
      newPushLog = {
        id: generateId(),
        otp_request_id: reqId,
        device_token: 'push_token_' + Math.random().toString(36).substring(2, 12),
        push_payload: JSON.stringify({ action: selectedPurpose, request_id: reqId }),
        status: 'Sent',
        sent_at: new Date().toISOString(),
        responded_at: null
      };
    }

    setDbState(prev => {
      const nextReqs = [newRequest, ...(prev.ivotas_otp_requests || [])];
      const nextHistory = [newHistory, ...(prev.ivotas_otp_request_history || [])];
      const nextAttempts = [newAttempt, ...(prev.ivotas_otp_delivery_attempts || [])];
      const nextTokens = [newToken, ...(prev.ivotas_otp_tokens || [])];
      
      const updatedState = {
        ...prev,
        ivotas_otp_requests: nextReqs,
        ivotas_otp_request_history: nextHistory,
        ivotas_otp_delivery_attempts: nextAttempts,
        ivotas_otp_tokens: nextTokens,
      };

      if (newSmsLog && prev.ivotas_sms_gateway_logs) {
        updatedState.ivotas_sms_gateway_logs = [newSmsLog, ...prev.ivotas_sms_gateway_logs];
      }
      if (newEmailLog && prev.ivotas_email_delivery_logs) {
        updatedState.ivotas_email_delivery_logs = [newEmailLog, ...prev.ivotas_email_delivery_logs];
      }
      if (newPushLog && prev.ivotas_push_delivery_logs) {
        updatedState.ivotas_push_delivery_logs = [newPushLog, ...prev.ivotas_push_delivery_logs];
      }

      return updatedState;
    });

    setGeneratedCode(rawCode);
    setLatestRequest(newRequest);
    setEnteredCode('');
    setValidationResult(null);

    addAuditEntry(
      'OTP_GENERATED_MOCK', 
      'ivotas_otp_requests', 
      reqId, 
      { purpose: selectedPurpose, destination: dest, channel: selectedChannel }
    );
  };

  // Sandbox Verify OTP Handler
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!latestRequest) return;

    const reqId = latestRequest.id;
    // Find the token
    const token = dbState.ivotas_otp_tokens?.find(t => t.otp_request_id === reqId);
    if (!token) {
      setValidationResult({ success: false, msg: 'Error: Corresponding security token hash record not found in the database.' });
      return;
    }

    if (token.is_used) {
      setValidationResult({ success: false, msg: 'Replay Attack Prevented! This OTP code has already been consumed and cannot be reused.' });
      return;
    }

    if (new Date() > new Date(token.expires_at)) {
      setValidationResult({ success: false, msg: 'Validation Failed: One-Time Password has expired.' });
      return;
    }

    // Hash entered code with saved salt
    const calculatedHash = mockSha256(enteredCode, token.salt);
    const isSuccessful = calculatedHash === token.code_hash;

    const validationId = generateId();
    const valHistory: IvotasOtpValidationHistory = {
      id: validationId,
      otp_request_id: reqId,
      is_successful: isSuccessful,
      entered_code_hash: calculatedHash,
      ip_address: '197.232.4.15',
      user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      validated_at: new Date().toISOString()
    };

    // Update Token and Request states
    setDbState(prev => {
      // Update requests
      const nextReqs = prev.ivotas_otp_requests.map(r => {
        if (r.id === reqId) {
          return {
            ...r,
            attempt_count: r.attempt_count + 1,
            status: isSuccessful ? 'Verified' : (r.attempt_count + 1 >= 5 ? 'Failed_BruteForce' as const : r.status)
          };
        }
        return r;
      });

      // Update tokens
      const nextTokens = prev.ivotas_otp_tokens.map(t => {
        if (t.otp_request_id === reqId) {
          return {
            ...t,
            is_used: isSuccessful ? true : t.is_used,
            validated_at: isSuccessful ? new Date().toISOString() : t.validated_at
          };
        }
        return t;
      });

      const nextValidationHistory = [valHistory, ...(prev.ivotas_otp_validation_history || [])];

      let nextFailures = prev.ivotas_otp_failures || [];
      if (!isSuccessful) {
        const newFail: IvotasOtpFailure = {
          id: generateId(),
          user_id: latestRequest.user_id,
          purpose: latestRequest.purpose,
          ip_address: latestRequest.ip_address,
          user_agent: 'SafeBuy Console Client',
          failure_reason: `Invalid OTP entry for purpose ${latestRequest.purpose}`,
          failed_at: new Date().toISOString()
        };
        nextFailures = [newFail, ...nextFailures];
      }

      // Add Auth Event
      const authEvId = generateId();
      const authEvent: IvotasAuthEvent = {
        id: authEvId,
        user_id: latestRequest.user_id,
        event_type: isSuccessful ? 'Mfa_Success' : 'Mfa_Failed',
        severity: isSuccessful ? 'Info' : 'Warning',
        ip_address: '197.232.4.15',
        user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        correlation_id: generateId(),
        created_at: new Date().toISOString()
      };

      return {
        ...prev,
        ivotas_otp_requests: nextReqs,
        ivotas_otp_tokens: nextTokens,
        ivotas_otp_validation_history: nextValidationHistory,
        ivotas_otp_failures: nextFailures,
        ivotas_authentication_events: [authEvent, ...(prev.ivotas_authentication_events || [])]
      };
    });

    if (isSuccessful) {
      setValidationResult({ success: true, msg: 'Authentication Successful! OTP matches secure cryptographical hash. Token revoked immediately.' });
      addAuditEntry(
        'OTP_VERIFIED_SUCCESS', 
        'ivotas_otp_requests', 
        reqId, 
        { request_id: reqId, user_id: latestRequest.user_id }
      );
    } else {
      const attempts = latestRequest.attempt_count + 1;
      if (attempts >= 5) {
        setValidationResult({ success: false, msg: 'BRUTE FORCE DETECTED! Maximum attempts exceeded. User session has been locked.' });
        addAuditEntry(
          'OTP_LOCKOUT_TRIGGERED', 
          'ivotas_otp_requests', 
          reqId, 
          { request_id: reqId, user_id: latestRequest.user_id, attempts }
        );
      } else {
        setValidationResult({ success: false, msg: `Incorrect Code! Cryptographic match failed. ${5 - attempts} attempts remaining.` });
        addAuditEntry(
          'OTP_VERIFICATION_FAILED', 
          'ivotas_otp_requests', 
          reqId, 
          { request_id: reqId, user_id: latestRequest.user_id, attempts }
        );
      }
    }
  };

  // Geolocation Risk Test Handler
  const handleTriggerRiskEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!riskUser) return;

    // Detect if IP belongs to non-Kenya coordinates or has travel velocity violation
    const isSuspicious = riskIp !== '197.232.4.15' && riskIp !== '127.0.0.1';
    const classification = isSuspicious ? 'High' : 'Low';
    const riskScore = isSuspicious ? 82 : 5;

    const scoreId = generateId();
    const newRiskScore: IvotasAuthRiskScore = {
      id: scoreId,
      user_id: riskUser,
      device_id: 'dev-safari-mac',
      ip_address: riskIp,
      geographic_location: riskLocation,
      impossible_travel_detected: isSuspicious,
      velocity_violation: isSuspicious,
      overall_risk_score: riskScore,
      risk_classification: classification as any,
      calculated_at: new Date().toISOString()
    };

    setDbState(prev => {
      const nextScores = [newRiskScore, ...(prev.ivotas_authentication_risk_scores || [])];
      let nextSuspicious = prev.ivotas_suspicious_authentication_events || [];
      let nextBlocked = prev.ivotas_blocked_authentication_attempts || [];
      let nextEvents = prev.ivotas_authentication_events || [];

      if (isSuspicious) {
        // Create Suspicious Event
        const suspEv: IvotasSuspiciousAuthEvent = {
          id: generateId(),
          user_id: riskUser,
          event_description: `Impossible Physical Travel velocity limit exceeded for user. Location reported: ${riskLocation} from IP ${riskIp}.`,
          risk_factors: ['Impossible_Travel_Velocity', 'Anomalous_IP_Address', 'Unrecognized_ISP'],
          severity: 'Critical',
          ip_address: riskIp,
          resolved_status: 'Investigating',
          resolved_by: null,
          resolved_at: null,
          created_at: new Date().toISOString()
        };

        // Block IP temporarily
        const block: IvotasBlockedAuthAttempt = {
          id: generateId(),
          ip_address: riskIp,
          user_id: riskUser,
          block_reason: `Automated Shield: Impossible travel velocity triggered for location ${riskLocation}.`,
          blocked_until: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          created_at: new Date().toISOString()
        };

        const criticalEv: IvotasAuthEvent = {
          id: generateId(),
          user_id: riskUser,
          event_type: 'Suspicious_Login',
          severity: 'Critical',
          ip_address: riskIp,
          user_agent: 'Console Geolocation Engine',
          correlation_id: generateId(),
          created_at: new Date().toISOString()
        };

        nextSuspicious = [suspEv, ...nextSuspicious];
        nextBlocked = [block, ...nextBlocked];
        nextEvents = [criticalEv, ...nextEvents];
      }

      return {
        ...prev,
        ivotas_authentication_risk_scores: nextScores,
        ivotas_suspicious_authentication_events: nextSuspicious,
        ivotas_blocked_authentication_attempts: nextBlocked,
        ivotas_authentication_events: nextEvents
      };
    });

    if (isSuspicious) {
      setRiskMessage(`⚠️ THREAT FLAGGED! Impossible travel velocity alarm triggered. IP: ${riskIp} (${riskLocation}) has been temporarily banned for 24 hours. Critical incident logged.`);
      addAuditEntry('RISK_ANOMALY_TRIGGERED', 'ivotas_suspicious_authentication_events', scoreId, { user_id: riskUser, ip: riskIp, location: riskLocation });
    } else {
      setRiskMessage(`✅ Low Risk Score calculated successfully. Request originated from expected domestic corridor (Nairobi, Kenya). Risk Assessment Complete.`);
      addAuditEntry('RISK_ASSESSMENT_CLEAN', 'ivotas_authentication_risk_scores', scoreId, { user_id: riskUser, ip: riskIp, location: riskLocation });
    }
  };

  // Toggle user preference MFA requirement
  const handleToggleMfa = (userId: string, currentVal: boolean) => {
    setDbState(prev => {
      const nextPrefs = prev.ivotas_authentication_preferences.map(p => {
        if (p.user_id === userId) {
          return { ...p, mfa_enforced: !currentVal, updated_at: new Date().toISOString() };
        }
        return p;
      });
      return {
        ...prev,
        ivotas_authentication_preferences: nextPrefs
      };
    });
    addAuditEntry('USER_MFA_TOGGLED', 'ivotas_authentication_preferences', userId, { mfa_enforced: !currentVal });
  };

  return (
    <div className="space-y-6" id="ivotas-system-root">
      {/* Module Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 border border-slate-800 p-6 rounded-2xl gap-4 shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="bg-blue-900/40 p-3 rounded-xl border border-blue-800">
            <ShieldCheck className="h-8 w-8 text-blue-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center">
              IVOTAS Orchestrator
              <span className="ml-2 px-2.5 py-0.5 text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full">
                Module 13
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Identity Verification & One-Time Authentication System for multi-factor operations
            </p>
          </div>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: Activity },
            { id: 'sandbox', label: 'OTP Sandbox', icon: Key },
            { id: 'risk', label: 'Risk Shield', icon: AlertOctagon },
            { id: 'enrollment', label: 'Enrollments', icon: Sliders },
            { id: 'gateways', label: 'Gateways', icon: Radio },
            { id: 'audit', label: 'Audit Logs', icon: History }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Key Metric Blocks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700 transition">
              <p className="text-xs text-slate-400 font-medium">TOTAL OTP DISPATCHES</p>
              <p className="text-3xl font-extrabold text-white mt-1">{totalRequests}</p>
              <div className="flex items-center text-xs text-emerald-400 mt-2 font-medium">
                <Zap className="h-3 w-3 mr-1" />
                <span>Immediate delivery metrics verified</span>
              </div>
            </div>
            
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700 transition">
              <p className="text-xs text-slate-400 font-medium">VERIFICATION SUCCESS RATE</p>
              <p className="text-3xl font-extrabold text-white mt-1">{successRate}%</p>
              <div className="flex items-center text-xs text-blue-400 mt-2 font-medium">
                <CheckCircle className="h-3 w-3 mr-1" />
                <span>{verifiedCount} verified OTP cycles</span>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700 transition">
              <p className="text-xs text-slate-400 font-medium">EXPIRED / UNUSED POOL</p>
              <p className="text-3xl font-extrabold text-white mt-1">{expiredCount}</p>
              <div className="flex items-center text-xs text-slate-400 mt-2">
                <Clock className="h-3 w-3 mr-1 text-slate-500" />
                <span>Automatic 5-min timeout active</span>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700 transition">
              <p className="text-xs text-slate-400 font-medium">BLOCKED ATTEMPTS</p>
              <p className="text-3xl font-extrabold text-red-400 mt-1">{bruteForceCount + (dbState.ivotas_blocked_authentication_attempts?.length || 0)}</p>
              <div className="flex items-center text-xs text-red-400 mt-2 font-medium">
                <AlertOctagon className="h-3 w-3 mr-1" />
                <span>Brute-force / Travel alarms</span>
              </div>
            </div>
          </div>

          {/* Visual Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:col-span-2 shadow-sm">
              <h3 className="text-sm font-semibold text-white mb-4 flex items-center">
                <Activity className="h-4 w-4 mr-2 text-blue-400" />
                MFA Authentication Events & Trends
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dbState.ivotas_authentication_statistics}>
                    <defs>
                      <linearGradient id="colorLogins" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorMfa" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="date_dimension" stroke="#64748b" style={{ fontSize: 10 }} />
                    <YAxis stroke="#64748b" style={{ fontSize: 10 }} />
                    <ChartTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }} />
                    <ChartLegend wrapperStyle={{ fontSize: 11 }} />
                    <Area type="monotone" dataKey="total_login_attempts" name="Total Logins" stroke="#3b82f6" fillOpacity={1} fill="url(#colorLogins)" />
                    <Area type="monotone" dataKey="total_mfa_requests" name="MFA Requests" stroke="#10b981" fillOpacity={1} fill="url(#colorMfa)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white mb-1 flex items-center">
                  <Smartphone className="h-4 w-4 mr-2 text-indigo-400" />
                  MFA Enrollment Spread
                </h3>
                <p className="text-xs text-slate-400 mb-4">Users enrolled by active validation channel</p>
              </div>
              <div className="h-44 flex justify-center items-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={methodDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {methodDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                {methodDistribution.map((entry, idx) => (
                  <div key={entry.name} className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                    <span className="text-slate-300 font-medium truncate">{entry.name}: {entry.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Active Security Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-white mb-4 flex items-center">
                <AlertOctagon className="h-4 w-4 mr-2 text-red-400" />
                Active Threats / System Security Incidents
              </h3>
              <div className="space-y-3">
                {dbState.ivotas_security_metrics?.map(metric => (
                  <div key={metric.id} className="flex items-center justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                    <div>
                      <p className="text-xs font-semibold text-white">{metric.incident_type}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Last observed: {new Date(metric.last_triggered_at).toLocaleString()}</p>
                    </div>
                    <div className="px-2.5 py-1 text-xs font-bold rounded-lg bg-red-950/40 text-red-400 border border-red-500/20">
                      {metric.occured_count} Alerts
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-white mb-4 flex items-center">
                <Sliders className="h-4 w-4 mr-2 text-indigo-400" />
                Active MFA Ecosystem Rules
              </h3>
              <div className="space-y-3">
                {dbState.ivotas_security_policies?.map(policy => (
                  <div key={policy.id} className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
                    <div>
                      <p className="text-xs font-semibold text-white">{policy.policy_name}</p>
                      <div className="flex space-x-3 mt-1 text-[10px] text-slate-400">
                        <span>Required Factors: {policy.required_factors_count}</span>
                        <span>Backup allowed: {policy.allow_backup_codes ? 'Yes' : 'No'}</span>
                        <span>Impossible Travel Protection: {policy.enforce_impossible_travel ? 'Yes' : 'No'}</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold rounded-full">
                      Enforced
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OTP SANDBOX TAB */}
      {activeTab === 'sandbox' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Generator */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:col-span-5 shadow-sm">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center">
              <Sliders className="h-4 w-4 mr-2 text-blue-400" />
              1. Secure OTP Generator
            </h3>
            <form onSubmit={handleGenerateOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Owner User Actor</label>
                <select
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="user-merchant">Merchant (Joe - +254 711 223 344)</option>
                  <option value="user-buyer">Buyer (Alice - +254 722 889 900)</option>
                  <option value="user-compliance">Compliance Officer (Mary - TOTP Authenticator)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Action Purpose (Ecosystem trigger)</label>
                <select
                  value={selectedPurpose}
                  onChange={(e) => setSelectedPurpose(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="EscrowRelease">Escrow Release Approval</option>
                  <option value="WalletPayout">Wallet Payout Authorization</option>
                  <option value="Login">Secure Portal Login</option>
                  <option value="PasswordReset">Password Reset Request</option>
                  <option value="HighValueTxApproval">High-Value Transfer Approval</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {['SMS', 'Email', 'Push'].map(ch => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => {
                      setSelectedChannel(ch as any);
                      setCustomDestination('');
                    }}
                    className={`p-2.5 rounded-lg border text-xs font-medium flex flex-col items-center justify-center space-y-1 ${
                      selectedChannel === ch
                        ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {ch === 'SMS' && <Smartphone className="h-4 w-4" />}
                    {ch === 'Email' && <Mail className="h-4 w-4" />}
                    {ch === 'Push' && <Radio className="h-4 w-4" />}
                    <span>{ch}</span>
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Destination (Optional Override)</label>
                <input
                  type="text"
                  placeholder={selectedChannel === 'SMS' ? 'e.g. +254711223344' : 'e.g. support@safebuy.co.ke'}
                  value={customDestination}
                  onChange={(e) => setCustomDestination(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 px-4 rounded-lg text-xs flex items-center justify-center space-x-1.5 shadow-md transition"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Dispatch OTP Code Securely</span>
              </button>
            </form>

            {generatedCode && (
              <div className="mt-5 p-4 bg-slate-950 border border-blue-900/50 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase tracking-wider text-blue-400 font-semibold">Simulated Gateway Transmission</span>
                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] rounded-full">Dispatched</span>
                </div>
                <div className="flex justify-between items-center bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <span className="text-xs text-slate-400">One-Time Passcode:</span>
                  <span className="text-lg font-bold font-mono tracking-widest text-emerald-400">{generatedCode}</span>
                </div>
                <p className="text-[10px] text-slate-500 italic">
                  Note: In production, this plain-text code is dispatched directly to the user's secure hardware. Only the salted cryptographical hash digest is committed to database memory.
                </p>
              </div>
            )}
          </div>

          {/* Secure Hashed Verification DB Sandbox */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:col-span-7 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-semibold text-white flex items-center">
                  <Database className="h-4 w-4 mr-2 text-indigo-400" />
                  2. Secure Salted Validation Engine
                </h3>
                <span className="text-[10px] font-mono text-slate-500">IVOTAS_CRYPT_V1</span>
              </div>

              {latestRequest ? (
                <div className="space-y-4">
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3.5">
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-slate-500 block">Session Request ID:</span>
                        <span className="font-semibold text-white font-mono">{latestRequest.id}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Expires at:</span>
                        <span className="font-semibold text-white text-[11px]">{new Date(latestRequest.expires_at).toLocaleTimeString()}</span>
                      </div>
                    </div>

                    <div className="border-t border-slate-900 pt-3">
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold block mb-1">Salted Cryptographic Vault Payload:</span>
                      {dbState.ivotas_otp_tokens?.filter(t => t.otp_request_id === latestRequest.id).map(token => (
                        <div key={token.id} className="bg-slate-900/60 p-2.5 rounded border border-slate-800 space-y-1 text-[10px] font-mono text-slate-400">
                          <p className="truncate"><span className="text-indigo-400">Stored Hash:</span> {token.code_hash}</p>
                          <p><span className="text-amber-400">Unique Salt:</span> {token.salt}</p>
                          <p><span className="text-slate-500">Status Check:</span> {token.is_used ? '⛔ USED / REPLAY_BLOCKED' : '🟢 ACTIVE / UNVERIFIED'}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <form onSubmit={handleVerifyOtp} className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Enter Transmitted Code</label>
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="6-digit passcode"
                          value={enteredCode}
                          onChange={(e) => setEnteredCode(e.target.value)}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono tracking-wider text-center"
                        />
                        <button
                          type="submit"
                          className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 rounded-lg text-xs flex items-center space-x-1 transition shadow-md"
                        >
                          <Shield className="h-3.5 w-3.5" />
                          <span>Submit & Verify</span>
                        </button>
                      </div>
                    </div>
                  </form>

                  {validationResult && (
                    <div className={`p-3.5 rounded-xl border text-xs flex items-start space-x-2.5 ${
                      validationResult.success
                        ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-400'
                        : 'bg-red-950/20 border-red-500/20 text-red-400'
                    }`}>
                      {validationResult.success ? <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" /> : <XCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />}
                      <span>{validationResult.msg}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500 bg-slate-950 border border-slate-800 rounded-xl">
                  <Lock className="h-10 w-10 text-slate-700 mb-2.5" />
                  <p className="text-xs font-medium text-slate-400">Sandbox Validation Idle</p>
                  <p className="text-[10px] text-slate-600 mt-1 max-w-xs text-center">Select an actor, generate a secure OTP payload on the left to activate the validation simulation loop.</p>
                </div>
              )}
            </div>

            {/* Sandbox Schema Info */}
            <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl mt-6">
              <div className="flex items-center space-x-2 text-slate-400 mb-1.5 text-xs font-semibold">
                <FileCode className="h-3.5 w-3.5 text-indigo-400" />
                <span>Under-the-Hood DB Schema Pipeline:</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                When an OTP is generated, a row is created in <span className="font-mono text-indigo-300">ivotas_otp_requests</span>. A secure mapping hash is logged inside <span className="font-mono text-indigo-300">ivotas_otp_tokens</span>. All validations submit code, pull salt, calculate SHA256, verify equality, and audit validation history on <span className="font-mono text-indigo-300">ivotas_otp_validation_history</span> to guarantee bulletproof security.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* RISK SHIELD TAB */}
      {activeTab === 'risk' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Trigger */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:col-span-5 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold text-white mb-2 flex items-center">
              <Globe className="h-4 w-4 mr-2 text-amber-400" />
              Impossible Physical Velocity Test Panel
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Simulate travel and velocity compliance. Safe Buy tracks IP registries. A user starting a portal session in Nairobi, followed minutes later by a transaction request in Russia, immediately triggers automated IP blocklisting and user lockout.
            </p>

            <form onSubmit={handleTriggerRiskEvent} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">User Target</label>
                <select
                  value={riskUser}
                  onChange={(e) => setRiskUser(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="user-buyer">Buyer (Alice)</option>
                  <option value="user-merchant">Merchant (Joe)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">IP Address Location Registry</label>
                <select
                  value={riskIp}
                  onChange={(e) => {
                    setRiskIp(e.target.value);
                    if (e.target.value === '197.232.4.15') setRiskLocation('Nairobi, Kenya');
                    else setRiskLocation('Vladivostok, Russia');
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="197.232.4.15">197.232.4.15 (Domestic - Kenya Corridor)</option>
                  <option value="103.45.191.22">103.45.191.22 (Anomalous IP Corridor - Russia)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Geographic Location</label>
                <input
                  type="text"
                  readOnly
                  value={riskLocation}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-400 cursor-not-allowed"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-amber-600 hover:bg-amber-500 text-white font-medium py-2 px-4 rounded-lg text-xs flex items-center justify-center space-x-1.5 shadow-md transition"
              >
                <Sliders className="h-3.5 w-3.5" />
                <span>Calculate Travel Velocity Risk</span>
              </button>
            </form>

            {riskMessage && (
              <div className={`p-4 rounded-xl text-xs border ${
                riskMessage.includes('⚠️')
                  ? 'bg-red-950/20 border-red-500/20 text-red-400'
                  : 'bg-emerald-950/20 border-emerald-500/20 text-emerald-400'
              }`}>
                {riskMessage}
              </div>
            )}
          </div>

          {/* Active Shield Policies & IP Blocklists */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:col-span-7 shadow-sm space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-white mb-1.5 flex items-center">
                <Shield className="h-4 w-4 mr-2 text-red-400" />
                Automated System Banned IP / Locked Accounts
              </h3>
              <p className="text-xs text-slate-400 mb-3">Enforcing brute force rates, fraudulent travels & malicious velocity</p>

              <div className="space-y-3 max-h-56 overflow-y-auto">
                {dbState.ivotas_blocked_authentication_attempts && dbState.ivotas_blocked_authentication_attempts.length > 0 ? (
                  dbState.ivotas_blocked_authentication_attempts.map(block => (
                    <div key={block.id} className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-start text-xs">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-red-400 font-mono bg-red-950/30 px-2 py-0.5 rounded border border-red-500/20">{block.ip_address}</span>
                          <span className="text-[10px] text-slate-500">Locked Until: {new Date(block.blocked_until).toLocaleString()}</span>
                        </div>
                        <p className="text-slate-400 mt-1.5 text-[11px] leading-relaxed"><span className="text-slate-500 font-semibold">Reason:</span> {block.block_reason}</p>
                      </div>
                      <span className="px-2 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] font-semibold rounded">Banned</span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-xs text-slate-500">No active IP blocks currently recorded.</div>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center">
                <Terminal className="h-4 w-4 mr-2 text-indigo-400" />
                Active Risk Metrics History (Risk Score Engines)
              </h3>
              <div className="space-y-3 max-h-56 overflow-y-auto">
                {dbState.ivotas_authentication_risk_scores && dbState.ivotas_authentication_risk_scores.length > 0 ? (
                  dbState.ivotas_authentication_risk_scores.map(score => (
                    <div key={score.id} className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-semibold text-white">Location: {score.geographic_location}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">IP: {score.ip_address} | Impossible travel detected: {score.impossible_travel_detected ? '⚠️ Yes' : 'No'}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          score.risk_classification === 'High' || score.risk_classification === 'Critical'
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}>
                          Risk Score: {score.overall_risk_score} ({score.risk_classification})
                        </span>
                        <p className="text-[9px] text-slate-500 mt-1">{new Date(score.calculated_at).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-xs text-slate-500">No risk calculations computed.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ENROLLMENT TAB */}
      {activeTab === 'enrollment' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">User MFA Factor & Enrollment Controls</h3>
              <p className="text-xs text-slate-400 mt-0.5">Enforce global MFA requirements, toggle active methods and channels</p>
            </div>
            <span className="text-xs font-semibold text-slate-400 bg-slate-950 border border-slate-800 px-3 py-1 rounded-lg">
              {dbState.ivotas_user_authentication_methods?.length || 0} Registered Factors
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-medium">
                  <th className="py-3 px-4">User Target</th>
                  <th className="py-3 px-4">Factor Code</th>
                  <th className="py-3 px-4">Priority Rank</th>
                  <th className="py-3 px-4">Delivery Medium</th>
                  <th className="py-3 px-4">Verification</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Enforce Login MFA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {dbState.ivotas_user_authentication_methods?.map(method => {
                  const pref = dbState.ivotas_authentication_preferences?.find(p => p.user_id === method.user_id);
                  const isEnforced = pref?.mfa_enforced || false;

                  return (
                    <tr key={method.id} className="hover:bg-slate-950/40 text-slate-300">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <User className="h-3.5 w-3.5 text-slate-500" />
                          <div>
                            <span className="font-semibold text-white">{method.user_id === 'user-merchant' ? 'Joe (Merchant)' : method.user_id === 'user-buyer' ? 'Alice (Buyer)' : 'Mary (Compliance)'}</span>
                            <span className="block text-[10px] text-slate-500">{method.user_id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-blue-400">{method.method_code}</td>
                      <td className="py-3 px-4 font-semibold">{method.priority_order}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 bg-slate-950 rounded border border-slate-800 text-[10px] text-slate-400 font-semibold uppercase">
                          {pref?.default_delivery_channel || 'SMS'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          method.verification_status === 'Verified'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {method.verification_status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          method.status === 'Active'
                            ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                            : 'bg-slate-500/10 text-slate-400 border border-slate-800'
                        }`}>
                          {method.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleToggleMfa(method.user_id, isEnforced)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 ml-auto transition ${
                            isEnforced
                              ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600/30'
                              : 'bg-slate-950 text-slate-500 border border-slate-800 hover:text-slate-400'
                          }`}
                        >
                          {isEnforced ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                          <span>{isEnforced ? 'Strictly Enforced' : 'Exempted'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* GATEWAYS TAB */}
      {activeTab === 'gateways' && (
        <div className="space-y-6">
          {/* Channels list */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {dbState.ivotas_otp_delivery_channels?.map(channel => (
              <div key={channel.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-white uppercase">{channel.channel_type} Primary Corridor</span>
                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-semibold rounded-full">Online</span>
                </div>

                <div>
                  <p className="text-lg font-bold text-white tracking-tight">{channel.provider_name}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Ecosystem load priority: {channel.priority_weight}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-slate-800 pt-3">
                  <div>
                    <span className="text-[10px] text-slate-500 block">SUCCESS RATE</span>
                    <span className="text-sm font-semibold text-emerald-400 font-mono">{channel.success_rate}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">LATENCY</span>
                    <span className="text-sm font-semibold text-blue-400 font-mono">{channel.avg_latency_ms} ms</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Performance chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center">
              <Zap className="h-4 w-4 mr-2 text-indigo-400" />
              Real-time Gateway Routing Performance
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dbState.ivotas_authentication_performance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="channel" stroke="#64748b" style={{ fontSize: 10 }} />
                  <YAxis stroke="#64748b" style={{ fontSize: 10 }} />
                  <ChartTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }} />
                  <ChartLegend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="delivery_success_rate" name="Delivery Success %" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="avg_latency_ms" name="Average Latency (ms)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* AUDIT LOGS TAB */}
      {activeTab === 'audit' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Ecosystem Multi-Factor Security Audit Trail</h3>
              <p className="text-xs text-slate-400 mt-0.5">Immutable records of login attempts, OTP dispatches, and validation logs</p>
            </div>

            {/* Audit sub tab selections */}
            <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 text-[11px] font-semibold">
              {[
                { id: 'events', label: 'Auth Events' },
                { id: 'failures', label: 'OTP Failures' },
                { id: 'sms', label: 'SMS logs' },
                { id: 'email', label: 'Email logs' },
                { id: 'push', label: 'Push logs' }
              ].map(sub => (
                <button
                  key={sub.id}
                  onClick={() => setAuditSubTab(sub.id as any)}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    auditSubTab === sub.id ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto space-y-2.5">
            {/* SUBTAB 1: AUTH EVENTS */}
            {auditSubTab === 'events' && (
              dbState.ivotas_authentication_events && dbState.ivotas_authentication_events.length > 0 ? (
                dbState.ivotas_authentication_events.map(ev => (
                  <div key={ev.id} className="p-3.5 bg-slate-950 rounded-xl border border-slate-850 flex flex-col md:flex-row md:items-center justify-between gap-2.5 text-xs">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
                          ev.event_type.includes('Failed') || ev.event_type.includes('Suspicious') || ev.event_type.includes('Lockout')
                            ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {ev.event_type}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">Correlation: {ev.correlation_id.substring(0, 8)}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-2 font-medium">
                        Target User: {ev.user_id === 'user-merchant' ? 'Joe (Merchant)' : ev.user_id === 'user-buyer' ? 'Alice (Buyer)' : 'Mary (Compliance Officer)'}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">IP: {ev.ip_address} | Agent: {ev.user_agent}</p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        ev.severity === 'Critical' ? 'bg-red-500/20 text-red-400' : ev.severity === 'Warning' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {ev.severity}
                      </span>
                      <p className="text-[10px] text-slate-500 mt-1.5">{new Date(ev.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-slate-500">No events logged.</div>
              )
            )}

            {/* SUBTAB 2: OTP FAILURES */}
            {auditSubTab === 'failures' && (
              dbState.ivotas_otp_failures && dbState.ivotas_otp_failures.length > 0 ? (
                dbState.ivotas_otp_failures.map(fail => (
                  <div key={fail.id} className="p-3.5 bg-slate-950 rounded-xl border border-red-900/10 text-xs hover:border-red-500/10 transition">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-red-400 font-mono bg-red-950/20 px-2 py-0.5 rounded border border-red-500/10">OTP_VALIDATION_FAILURE</span>
                      <span className="text-[10px] text-slate-500">{new Date(fail.failed_at).toLocaleString()}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-2 font-medium leading-relaxed">{fail.failure_reason}</p>
                    <p className="text-[10px] text-slate-500 mt-1">Originator: {fail.user_id} | IP: {fail.ip_address} | Client: {fail.user_agent}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-slate-500">No verification failures logged.</div>
              )
            )}

            {/* SUBTAB 3: SMS GATEWAY LOGS */}
            {auditSubTab === 'sms' && (
              dbState.ivotas_sms_gateway_logs && dbState.ivotas_sms_gateway_logs.length > 0 ? (
                dbState.ivotas_sms_gateway_logs.map(log => (
                  <div key={log.id} className="p-3.5 bg-slate-950 rounded-xl border border-slate-850 text-xs">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-white">{log.phone_number}</span>
                        <span className="text-[10px] text-slate-500">SID: {log.gateway_sid}</span>
                      </div>
                      <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold rounded">Sent</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-2 italic">"{log.sms_body}"</p>
                    <div className="flex justify-between items-center mt-2 border-t border-slate-900 pt-2 text-[10px] text-slate-500">
                      <span>Request Link: {log.otp_request_id}</span>
                      <span>{new Date(log.sent_at).toLocaleString()}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-slate-500">No SMS transmissions logged.</div>
              )
            )}

            {/* SUBTAB 4: EMAIL SMTP LOGS */}
            {auditSubTab === 'email' && (
              dbState.ivotas_email_delivery_logs && dbState.ivotas_email_delivery_logs.length > 0 ? (
                dbState.ivotas_email_delivery_logs.map(log => (
                  <div key={log.id} className="p-3.5 bg-slate-950 rounded-xl border border-slate-850 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-white">{log.email_address}</span>
                      <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold rounded">{log.status}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-2 font-medium">Subject: {log.subject}</p>
                    <div className="flex justify-between items-center mt-2 border-t border-slate-900 pt-2 text-[10px] text-slate-500">
                      <span>Request Link: {log.otp_request_id}</span>
                      <span>{new Date(log.sent_at).toLocaleString()}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-slate-500">No SMTP dispatches logged.</div>
              )
            )}

            {/* SUBTAB 5: PUSH NOTIFICATIONS */}
            {auditSubTab === 'push' && (
              dbState.ivotas_push_delivery_logs && dbState.ivotas_push_delivery_logs.length > 0 ? (
                dbState.ivotas_push_delivery_logs.map(log => (
                  <div key={log.id} className="p-3.5 bg-slate-950 rounded-xl border border-slate-850 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-white truncate max-w-xs">Device: {log.device_token.substring(0, 20)}...</span>
                      <span className="px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] font-semibold rounded">{log.status}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-2 font-mono">Payload: {log.push_payload}</p>
                    <div className="flex justify-between items-center mt-2 border-t border-slate-900 pt-2 text-[10px] text-slate-500">
                      <span>Request Link: {log.otp_request_id}</span>
                      <span>{new Date(log.sent_at).toLocaleString()}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-slate-500">No FCM push triggers logged.</div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
