import React, { useState, useMemo } from 'react';
import {
  DbState,
  CmoeMessage,
  CmoeMessagePriority,
  CmoeMessageCategory,
  CmoeMessageStatusHistory,
  CmoeMessageTemplate,
  CmoeTemplateVersion,
  CmoeTemplateLocalisation,
  CmoeTemplateVariable,
  CmoeSmsGatewayProvider,
  CmoeSmsGatewayConfiguration,
  CmoeSmsMessage,
  CmoeSmsDeliveryLog,
  CmoeNotificationGroup,
  CmoeNotificationPreference,
  CmoePlatformNotification,
  CmoeNotificationRead,
  CmoeEmailMessage,
  CmoeEmailAttachment,
  CmoeEmailDeliveryLog,
  CmoeCommunicationRule,
  CmoeDeliveryPolicy,
  CmoeMessageQueue,
  CmoeRetryQueue,
  CmoeDeadLetterQueue,
  CmoeCommunicationEvent
} from '../types';
import {
  Mail,
  MessageSquare,
  Bell,
  Smartphone,
  Phone,
  Send,
  RefreshCw,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Settings,
  Shield,
  Activity,
  History,
  AlertOctagon,
  Zap,
  Globe,
  Sliders,
  SlidersHorizontal,
  Plus,
  Trash2,
  FileCode,
  Check,
  Building2,
  Lock,
  ArrowRight,
  Database,
  Volume2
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
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface CMOEProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
  currentUser?: { id: string; email: string; username?: string };
}

export default function CommunicationMessagingOrchestration({
  dbState,
  setDbState,
  currentUser = { id: 'system-root', email: 'root@safebuy.internal', username: 'root_orchestrator' }
}: CMOEProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'sandbox' | 'templates' | 'gateways' | 'rules'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Sandbox variables
  const [sandboxRecipientType, setSandboxRecipientType] = useState<'Buyer' | 'Merchant' | 'Courier' | 'Picker' | 'Staff' | 'System'>('Buyer');
  const [sandboxRecipientAddress, setSandboxRecipientAddress] = useState('alice.wanjiku@gmail.com');
  const [sandboxChannel, setSandboxChannel] = useState<'SMS' | 'Platform_Notification' | 'Email' | 'Push_Notification' | 'WhatsApp' | 'Voice_Call'>('SMS');
  const [sandboxPriority, setSandboxPriority] = useState('OTP');
  const [sandboxCategory, setSandboxCategory] = useState('AUTH');
  const [sandboxTemplateId, setSandboxTemplateId] = useState('t-otp');
  const [sandboxCustomSubject, setSandboxCustomSubject] = useState('');
  const [sandboxCustomBody, setSandboxCustomBody] = useState('');
  const [sandboxVars, setSandboxVars] = useState<Record<string, string>>({
    otp_code: '482091',
    expiry_minutes: '5',
    order_number: 'OMS-98102',
    user_name: 'Alice Wanjiku',
    amount: '12,500',
    currency: 'KES'
  });
  const [simulateFailover, setSimulateFailover] = useState(false);
  const [dispatchStatus, setDispatchStatus] = useState<{ success: boolean; message: string } | null>(null);

  // Filter helper for templates
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('t-otp');
  const [localiseLang, setLocaliseLang] = useState<string>('en');

  // Helper helper to generate ID
  const generateId = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };

  // Helper log event
  const logCommEvent = (
    state: DbState,
    eventType: string,
    severity: 'Info' | 'Warning' | 'Critical',
    channel: string | null,
    providerId: string | null,
    messageId: string | null,
    details: string
  ) => {
    const newEvent: CmoeCommunicationEvent = {
      id: 'evt-' + generateId().slice(0, 8),
      event_type: eventType,
      severity,
      channel,
      provider_id: providerId,
      message_id: messageId,
      details,
      ip_address: '127.0.0.1',
      correlation_id: 'c-' + generateId().slice(0, 8),
      created_at: new Date().toISOString()
    };
    return [newEvent, ...state.cmoe_communication_events];
  };

  // Dispatch Sandbox Message Trigger
  const handleDispatchSandbox = (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Find template
      const template = dbState.cmoe_message_templates.find(t => t.id === sandboxTemplateId);
      const version = dbState.cmoe_template_versions.find(v => v.template_id === sandboxTemplateId && v.status === 'Approved');

      let compiledSubject = sandboxCustomSubject || (version?.subject_template || '');
      let compiledBody = sandboxCustomBody || (version?.body_template || '');

      // Simple interpolation of sandboxVars
      Object.entries(sandboxVars).forEach(([key, val]) => {
        const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
        compiledSubject = compiledSubject.replace(regex, val);
        compiledBody = compiledBody.replace(regex, val);
      });

      const messageId = 'msg-' + generateId().slice(0, 8);
      const messageNum = 'MSG-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);

      const statusHistory: CmoeMessageStatusHistory[] = [
        {
          id: 'msh-' + generateId().slice(0, 8),
          message_id: messageId,
          status: 'Draft',
          changed_at: new Date().toISOString(),
          reason: 'Created via CMOE Interactive Simulator',
          performed_by: currentUser.id
        }
      ];

      // Handle Failover simulation rule logic
      // e.g. If SMS fails, send Email
      const finalStatus = simulateFailover ? 'Failed' : 'Delivered';
      let activeChannel = sandboxChannel;

      const newMsg: CmoeMessage = {
        id: messageId,
        message_number: messageNum,
        sender_id: currentUser.id,
        recipient_id: sandboxRecipientType === 'Buyer' ? 'user-buyer' : 'user-merchant',
        recipient_type: sandboxRecipientType,
        recipient_address: sandboxRecipientAddress,
        channel: activeChannel,
        priority_code: sandboxPriority,
        category_code: sandboxCategory,
        template_version_id: version?.id || null,
        subject: compiledSubject || null,
        body_text: compiledBody,
        body_html: activeChannel === 'Email' ? `<p>${compiledBody.replace(/\n/g, '<br/>')}</p>` : null,
        status: finalStatus,
        scheduled_at: null,
        expires_at: null,
        correlation_id: 'c-sb-' + generateId().slice(0, 6),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      statusHistory.push({
        id: 'msh-' + generateId().slice(0, 8),
        message_id: messageId,
        status: 'Queued',
        changed_at: new Date().toISOString(),
        reason: 'Pushed to routing dispatcher queue',
        performed_by: 'orchestrator-engine'
      });

      statusHistory.push({
        id: 'msh-' + generateId().slice(0, 8),
        message_id: messageId,
        status: finalStatus,
        changed_at: new Date().toISOString(),
        reason: simulateFailover ? 'Gateway network route timed out (simulated SLA disruption).' : 'Delivered response packet verified successfully',
        performed_by: 'gateway-resolver'
      });

      let updatedSmsMessages = [...dbState.cmoe_sms_messages];
      let updatedSmsLogs = [...dbState.cmoe_sms_delivery_logs];
      let updatedEmailMessages = [...dbState.cmoe_email_messages];
      let updatedEmailLogs = [...dbState.cmoe_email_delivery_logs];
      let updatedPlatformNotifications = [...dbState.cmoe_platform_notifications];
      let updatedMessageQueue = [...dbState.cmoe_message_queue];
      let updatedDeadLetterQueue = [...dbState.cmoe_dead_letter_queue];

      let infoText = `Dispatched MSG: ${messageNum} to ${sandboxRecipientAddress} via ${activeChannel}.`;

      if (simulateFailover) {
        // Log failure
        infoText += ` FAILED first attempt over ${activeChannel}. Enforcing failover communication policy.`;

        // Create Failover Message
        const failoverMsgId = 'msg-fo-' + generateId().slice(0, 8);
        const failoverChannel = activeChannel === 'SMS' ? 'Email' : 'SMS';
        const failoverRecipientAddr = failoverChannel === 'Email' ? 'alice.wanjiku@gmail.com' : '+254711999999';

        const failoverMsg: CmoeMessage = {
          ...newMsg,
          id: failoverMsgId,
          message_number: messageNum + '-FO',
          channel: failoverChannel,
          recipient_address: failoverRecipientAddr,
          status: 'Delivered',
          body_html: failoverChannel === 'Email' ? `<p>${compiledBody}</p>` : null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        statusHistory.push({
          id: 'msh-' + generateId().slice(0, 8),
          message_id: failoverMsgId,
          status: 'Queued',
          changed_at: new Date().toISOString(),
          reason: 'Triggered routing failover policy Rule: R_OTP. Switched to backup channel: ' + failoverChannel,
          performed_by: 'policy-router'
        });

        statusHistory.push({
          id: 'msh-' + generateId().slice(0, 8),
          message_id: failoverMsgId,
          status: 'Delivered',
          changed_at: new Date().toISOString(),
          reason: 'Backup channel routing delivered successfully',
          performed_by: 'gateway-resolver'
        });

        // Add Dead Letter for original message failure
        const dlqItem: CmoeDeadLetterQueue = {
          id: 'dlq-' + generateId().slice(0, 8),
          message_id: messageId,
          failed_at: new Date().toISOString(),
          reason: 'GATEWAY_RESPONSE_SLA_EXCEEDED',
          payload_snapshot: JSON.stringify(newMsg)
        };
        updatedDeadLetterQueue.unshift(dlqItem);

        setDbState(prev => {
          let state = {
            ...prev,
            cmoe_messages: [newMsg, failoverMsg, ...prev.cmoe_messages],
            cmoe_message_status_history: [...statusHistory, ...prev.cmoe_message_status_history],
            cmoe_dead_letter_queue: updatedDeadLetterQueue
          };
          state.cmoe_communication_events = logCommEvent(
            state,
            'FAILOVER_POLICY_TRIGGERED',
            'Warning',
            activeChannel,
            'onfon',
            messageId,
            `Primary route on SMS failed. Failover policy routed to Email successfully.`
          );
          return state;
        });

        setDispatchStatus({
          success: true,
          message: `Primary channel failed, but multi-channel failover policy kicked in! Dispatched failover backup via Email.`
        });
      } else {
        // Normal dispatch flow
        if (activeChannel === 'SMS') {
          const smsMsgId = 'sms-m-' + generateId().slice(0, 8);
          updatedSmsMessages.push({
            id: smsMsgId,
            message_id: messageId,
            provider_id: 'onfon',
            gateway_msg_id: 'GW_ONFON_' + Math.floor(10000 + Math.random() * 90000),
            sender_id_used: 'SAFEBUY_SMS',
            segments_count: Math.ceil(compiledBody.length / 160),
            cost_charged: 0.80,
            created_at: new Date().toISOString()
          });

          updatedSmsLogs.push({
            id: 'sms-log-' + generateId().slice(0, 8),
            sms_message_id: smsMsgId,
            delivery_status: 'Delivered',
            error_code: null,
            network_carrier: 'Safaricom Kenya',
            delivered_at: new Date().toISOString()
          });
        } else if (activeChannel === 'Email') {
          const emailMsgId = 'em-m-' + generateId().slice(0, 8);
          updatedEmailMessages.push({
            id: emailMsgId,
            message_id: messageId,
            sender_address: 'no-reply@safebuy.co.ke',
            recipient_address: sandboxRecipientAddress,
            cc_addresses: null,
            bcc_addresses: null,
            created_at: new Date().toISOString()
          });

          updatedEmailLogs.push({
            id: 'em-dl-' + generateId().slice(0, 8),
            email_message_id: emailMsgId,
            delivery_status: 'Delivered',
            response_code: '250 OK',
            diagnostics: 'SMTP SendGrid Handshake Cleared',
            delivered_at: new Date().toISOString()
          });
        } else if (activeChannel === 'Platform_Notification') {
          updatedPlatformNotifications.push({
            id: 'pn-' + generateId().slice(0, 8),
            message_id: messageId,
            user_id: sandboxRecipientType === 'Buyer' ? 'user-buyer' : 'user-merchant',
            title: compiledSubject || 'Platform Alert',
            payload: { sandbox_trigger: true },
            is_read: false,
            read_at: null,
            created_at: new Date().toISOString()
          });
        }

        setDbState(prev => {
          let state = {
            ...prev,
            cmoe_messages: [newMsg, ...prev.cmoe_messages],
            cmoe_message_status_history: [...statusHistory, ...prev.cmoe_message_status_history],
            cmoe_sms_messages: updatedSmsMessages,
            cmoe_sms_delivery_logs: updatedSmsLogs,
            cmoe_email_messages: updatedEmailMessages,
            cmoe_email_delivery_logs: updatedEmailLogs,
            cmoe_platform_notifications: updatedPlatformNotifications
          };
          state.cmoe_communication_events = logCommEvent(
            state,
            'MESSAGE_DELIVERED_SUCCESS',
            'Info',
            activeChannel,
            'onfon',
            messageId,
            `Successfully assembled and dispatched template ${template?.template_code || 'RAW'} via ${activeChannel}.`
          );
          return state;
        });

        setDispatchStatus({
          success: true,
          message: `Successfully simulated live dispatch! Message compiled and written to local state databases.`
        });
      }
    } catch (err: any) {
      setDispatchStatus({
        success: false,
        message: `Disruption Error: ${err.message}`
      });
    }
  };

  // Re-run the main queues (Queue worker simulation)
  const handleProcessQueue = () => {
    try {
      const activeQueues = [...dbState.cmoe_message_queue];
      if (activeQueues.length === 0) {
        alert('All message queues are currently empty!');
        return;
      }

      // Process the first item
      const itemToProcess = activeQueues[0];
      const message = dbState.cmoe_messages.find(m => m.id === itemToProcess.message_id);

      if (message) {
        // Update message status to Delivered
        const updatedMessages = dbState.cmoe_messages.map(m => {
          if (m.id === message.id) {
            return { ...m, status: 'Delivered' as const, updated_at: new Date().toISOString() };
          }
          return m;
        });

        // Add to history
        const newHistory: CmoeMessageStatusHistory = {
          id: 'msh-' + generateId().slice(0, 8),
          message_id: message.id,
          status: 'Delivered',
          changed_at: new Date().toISOString(),
          reason: 'Asynchronous dispatch worker processed queue item.',
          performed_by: 'queue-worker-cron'
        };

        // Remove from queue
        const remainingQueues = activeQueues.filter(q => q.id !== itemToProcess.id);

        setDbState(prev => {
          let state = {
            ...prev,
            cmoe_messages: updatedMessages,
            cmoe_message_status_history: [newHistory, ...prev.cmoe_message_status_history],
            cmoe_message_queue: remainingQueues
          };
          state.cmoe_communication_events = logCommEvent(
            state,
            'QUEUE_PROCESSING_SUCCESS',
            'Info',
            message.channel,
            null,
            message.id,
            `Asynchronous scheduler processed queue item and completed delivery SLA.`
          );
          return state;
        });

        alert(`Successfully processed queue for message ${message.message_number}! Status updated to Delivered.`);
      }
    } catch (err: any) {
      alert(`Worker failed: ${err.message}`);
    }
  };

  // Metrics calculation
  const stats = useMemo(() => {
    const total = dbState.cmoe_messages.length;
    const delivered = dbState.cmoe_messages.filter(m => m.status === 'Delivered' || m.status === 'Sent' || m.status === 'Read').length;
    const failed = dbState.cmoe_messages.filter(m => m.status === 'Failed' || m.status === 'Dead_Letter').length;
    const queue = dbState.cmoe_message_queue.length;
    const dlq = dbState.cmoe_dead_letter_queue.length;
    const deliveryRate = total > 0 ? ((delivered / total) * 100).toFixed(1) : '100.0';

    // Channel distribution
    const channels = {
      SMS: dbState.cmoe_messages.filter(m => m.channel === 'SMS').length,
      Email: dbState.cmoe_messages.filter(m => m.channel === 'Email').length,
      Platform_Notification: dbState.cmoe_messages.filter(m => m.channel === 'Platform_Notification').length,
      Push_Notification: dbState.cmoe_messages.filter(m => m.channel === 'Push_Notification').length
    };

    return { total, delivered, failed, queue, dlq, deliveryRate, channels };
  }, [dbState]);

  // Filter messages based on search query
  const filteredMessages = useMemo(() => {
    return dbState.cmoe_messages.filter(m => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        m.message_number.toLowerCase().includes(q) ||
        m.recipient_address.toLowerCase().includes(q) ||
        (m.subject && m.subject.toLowerCase().includes(q)) ||
        m.body_text.toLowerCase().includes(q) ||
        m.status.toLowerCase().includes(q) ||
        m.priority_code.toLowerCase().includes(q)
      );
    });
  }, [dbState.cmoe_messages, searchQuery]);

  // active template details helper
  const selectedTemplate = useMemo(() => {
    return dbState.cmoe_message_templates.find(t => t.id === selectedTemplateId);
  }, [dbState.cmoe_message_templates, selectedTemplateId]);

  const templateVersion = useMemo(() => {
    return dbState.cmoe_template_versions.find(v => v.template_id === selectedTemplateId && v.status === 'Approved');
  }, [dbState.cmoe_template_versions, selectedTemplateId]);

  const activeLocalisation = useMemo(() => {
    if (!templateVersion) return null;
    return dbState.cmoe_template_localisations.find(
      l => l.template_version_id === templateVersion.id && l.language_code === localiseLang
    ) || {
      subject_template: templateVersion.subject_template,
      body_template: templateVersion.body_template,
      language_code: 'en'
    };
  }, [dbState.cmoe_template_localisations, templateVersion, localiseLang]);

  return (
    <div className="flex flex-col gap-6" id="cmoe_root_view">
      {/* Dynamic Upper Metrics Bento Board */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="cmoe_bento_metrics">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Send className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Total Dispatched</span>
            <span className="text-2xl font-bold text-slate-800">{stats.total}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">SLA Delivery Rate</span>
            <span className="text-2xl font-bold text-slate-800">{stats.deliveryRate}%</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 animate-pulse">
            <Clock className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Queue Load</span>
            <span className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              {stats.queue}
              {stats.queue > 0 && (
                <button
                  onClick={handleProcessQueue}
                  className="text-[10px] bg-amber-100 hover:bg-amber-200 text-amber-800 px-2 py-0.5 rounded font-sans transition-all cursor-pointer"
                  title="Run queue worker"
                >
                  Clear Queue
                </button>
              )}
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600">
            <AlertOctagon className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Dead Letter Queue (DLQ)</span>
            <span className="text-2xl font-bold text-rose-600">{stats.dlq}</span>
          </div>
        </div>
      </div>

      {/* Tabs Menu Navigation */}
      <div className="flex border-b border-slate-200 bg-white px-6 py-3 rounded-lg shadow-xs gap-2">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-4 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'dashboard'
              ? 'bg-slate-900 text-white'
              : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          <span>Queue & Log Dashboard</span>
        </button>

        <button
          onClick={() => setActiveTab('sandbox')}
          className={`px-4 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'sandbox'
              ? 'bg-slate-900 text-white'
              : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          <Zap className="h-3.5 w-3.5" />
          <span>Interactive Dispatch Sandbox</span>
        </button>

        <button
          onClick={() => setActiveTab('templates')}
          className={`px-4 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'templates'
              ? 'bg-slate-900 text-white'
              : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          <Globe className="h-3.5 w-3.5" />
          <span>Template Localisation Editor</span>
        </button>

        <button
          onClick={() => setActiveTab('gateways')}
          className={`px-4 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'gateways'
              ? 'bg-slate-900 text-white'
              : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          <Settings className="h-3.5 w-3.5" />
          <span>SMS & SMTP Gateways</span>
        </button>

        <button
          onClick={() => setActiveTab('rules')}
          className={`px-4 py-2 text-xs font-semibold rounded-md transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'rules'
              ? 'bg-slate-900 text-white'
              : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>Routing & Policy Rules</span>
        </button>
      </div>

      {/* Main tab viewer block */}
      <div id="cmoe_main_content">
        {/* TAB 1: DASHBOARD VIEW */}
        {activeTab === 'dashboard' && (
          <div className="flex flex-col gap-6" id="cmoe_tab_dashboard">
            {/* Visual Charts section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Chart 1: Volume by channel */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs lg:col-span-2">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">Traffic Volume by Channel</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { name: 'SMS', count: stats.channels.SMS, fill: '#6366f1' },
                        { name: 'Email', count: stats.channels.Email, fill: '#3b82f6' },
                        { name: 'Platform Push', count: stats.channels.Platform_Notification, fill: '#10b981' },
                        { name: 'App Push', count: stats.channels.Push_Notification, fill: '#f59e0b' }
                      ]}
                      margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <ChartTooltip />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {
                          [
                            { fill: '#6366f1' },
                            { fill: '#3b82f6' },
                            { fill: '#10b981' },
                            { fill: '#f59e0b' }
                          ].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))
                        }
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 2: Priorities distribution */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Message Priority SLAs</h3>
                  <p className="text-[11px] text-slate-400 mb-4">Enforced processing limits per classification</p>
                </div>
                <div className="space-y-3.5">
                  {dbState.cmoe_message_priorities.map(p => (
                    <div key={p.priority_code} className="p-3 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-800">{p.priority_code}</span>
                        <span className="text-[10px] text-slate-400">{p.priority_name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-slate-700 bg-slate-200/50 px-2 py-0.5 rounded">
                          {p.dispatch_sla_seconds}s SLA
                        </span>
                        <div className="text-[9px] text-slate-400 mt-1">
                          {p.bypass_queue ? 'Bypasses Queue' : 'Queued'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Message Log Registry */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs">
              <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex flex-col">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Live Communication Delivery Log</h3>
                  <p className="text-[11px] text-slate-400 mt-1">Real-time immutable audit trail of messaging events</p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search logs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400 font-bold text-[10px] uppercase">
                      <th className="px-6 py-4">Message ID</th>
                      <th className="px-6 py-4">Recipient</th>
                      <th className="px-6 py-4">Channel</th>
                      <th className="px-6 py-4">Priority</th>
                      <th className="px-6 py-4">Compiled Body Preview</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredMessages.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-8 text-slate-400 text-xs">
                          No messages match your search query.
                        </td>
                      </tr>
                    ) : (
                      filteredMessages.map((msg) => (
                        <tr key={msg.id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="px-6 py-3 font-mono font-bold text-slate-700">
                            {msg.message_number}
                          </td>
                          <td className="px-6 py-3">
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-800">{msg.recipient_type}</span>
                              <span className="text-[10px] text-slate-400 font-mono truncate max-w-[140px]" title={msg.recipient_address}>
                                {msg.recipient_address}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-3">
                            <div className="flex items-center gap-1.5 text-slate-700">
                              {msg.channel === 'SMS' && <Smartphone className="h-3.5 w-3.5 text-indigo-500" />}
                              {msg.channel === 'Email' && <Mail className="h-3.5 w-3.5 text-blue-500" />}
                              {msg.channel === 'Platform_Notification' && <Bell className="h-3.5 w-3.5 text-emerald-500" />}
                              {msg.channel === 'Push_Notification' && <Bell className="h-3.5 w-3.5 text-amber-500" />}
                              <span className="text-[11px] font-sans font-medium">{msg.channel.replace('_', ' ')}</span>
                            </div>
                          </td>
                          <td className="px-6 py-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              msg.priority_code === 'OTP' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' :
                              msg.priority_code === 'HIGH' ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                              msg.priority_code === 'MEDIUM' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                              'bg-slate-100 text-slate-600'
                            }`}>
                              {msg.priority_code}
                            </span>
                          </td>
                          <td className="px-6 py-3 max-w-[280px]">
                            <div className="truncate text-slate-600 font-sans" title={msg.body_text}>
                              {msg.subject ? <strong className="text-slate-800 mr-1">[{msg.subject}]</strong> : null}
                              {msg.body_text}
                            </div>
                          </td>
                          <td className="px-6 py-3">
                            <div className="flex items-center gap-1.5">
                              {msg.status === 'Delivered' || msg.status === 'Sent' || msg.status === 'Read' ? (
                                <span className="h-2 w-2 bg-emerald-500 rounded-full" />
                              ) : msg.status === 'Queued' ? (
                                <span className="h-2 w-2 bg-amber-500 rounded-full animate-pulse" />
                              ) : (
                                <span className="h-2 w-2 bg-rose-500 rounded-full" />
                              )}
                              <span className="font-semibold capitalize text-slate-700">{msg.status.replace('_', ' ')}</span>
                            </div>
                          </td>
                          <td className="px-6 py-3 text-[11px] text-slate-400 font-mono">
                            {new Date(msg.created_at).toLocaleTimeString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: INTERACTIVE DISPATCH SANDBOX */}
        {activeTab === 'sandbox' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="cmoe_tab_sandbox">
            {/* Sandbox input controls */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs lg:col-span-2">
              <div className="flex items-center gap-2 pb-4 mb-4 border-b border-slate-100">
                <Zap className="h-5 w-5 text-indigo-500" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Configure Mock Message Dispatch</h3>
              </div>

              <form onSubmit={handleDispatchSandbox} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Recipient Classification</label>
                    <select
                      value={sandboxRecipientType}
                      onChange={(e) => {
                        const val = e.target.value as any;
                        setSandboxRecipientType(val);
                        if (val === 'Buyer') {
                          setSandboxRecipientAddress('alice.wanjiku@gmail.com');
                        } else {
                          setSandboxRecipientAddress('merchant.joe@retail.co.ke');
                        }
                      }}
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="Buyer">Buyer (Alice Wanjiku)</option>
                      <option value="Merchant">Merchant (Joe's Wholesale)</option>
                      <option value="Courier">Courier Partner</option>
                      <option value="Picker">Warehouse Picker</option>
                      <option value="Staff">Compliance Officer</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Recipient Address / Handle</label>
                    <input
                      type="text"
                      value={sandboxRecipientAddress}
                      onChange={(e) => setSandboxRecipientAddress(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Delivery Channel</label>
                    <select
                      value={sandboxChannel}
                      onChange={(e) => setSandboxChannel(e.target.value as any)}
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="SMS">SMS Gateway (Onfon)</option>
                      <option value="Email">Email Gateway (SMTP)</option>
                      <option value="Platform_Notification">Platform Inbox Notification</option>
                      <option value="Push_Notification">App Push Alert</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Message Priority Class</label>
                    <select
                      value={sandboxPriority}
                      onChange={(e) => setSandboxPriority(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold"
                    >
                      <option value="OTP">OTP (Instant SLA bypass)</option>
                      <option value="HIGH">HIGH (30s SLA Critical)</option>
                      <option value="MEDIUM">MEDIUM (Standard ops)</option>
                      <option value="LOW">LOW (Promotions/Broadcasts)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Business Category</label>
                    <select
                      value={sandboxCategory}
                      onChange={(e) => setSandboxCategory(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="AUTH">Identity Authentication (AUTH)</option>
                      <option value="ESCROW">Escrow Operations (ESCROW)</option>
                      <option value="ORDER">Order Lifecycle Updates (ORDER)</option>
                      <option value="LOGISTICS">Logistics & Driver Updates</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Source template definition</label>
                  <select
                    value={sandboxTemplateId}
                    onChange={(e) => setSandboxTemplateId(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    {dbState.cmoe_message_templates.map(t => (
                      <option key={t.id} value={t.id}>{t.name} ({t.template_code})</option>
                    ))}
                    <option value="">-- CUSTOM RAW TEXT DISPATCH --</option>
                  </select>
                </div>

                {!sandboxTemplateId ? (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Subject (Optional)</label>
                      <input
                        type="text"
                        value={sandboxCustomSubject}
                        onChange={(e) => setSandboxCustomSubject(e.target.value)}
                        placeholder="Subject title here..."
                        className="w-full p-2.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">Body content</label>
                      <textarea
                        value={sandboxCustomBody}
                        onChange={(e) => setSandboxCustomBody(e.target.value)}
                        rows={4}
                        placeholder="Type raw message body..."
                        className="w-full p-2.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <h4 className="text-[10px] uppercase font-bold text-slate-400 mb-2">Live Template Variables Setup</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-lg border border-slate-100">
                      {sandboxTemplateId === 't-otp' && (
                        <>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-600">otp_code</label>
                            <input
                              type="text"
                              value={sandboxVars.otp_code}
                              onChange={(e) => setSandboxVars({ ...sandboxVars, otp_code: e.target.value })}
                              className="w-full p-2 border border-slate-200 rounded text-xs mt-1 bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-600">expiry_minutes</label>
                            <input
                              type="text"
                              value={sandboxVars.expiry_minutes}
                              onChange={(e) => setSandboxVars({ ...sandboxVars, expiry_minutes: e.target.value })}
                              className="w-full p-2 border border-slate-200 rounded text-xs mt-1 bg-white"
                            />
                          </div>
                        </>
                      )}

                      {sandboxTemplateId !== 't-otp' && (
                        <>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-600">user_name</label>
                            <input
                              type="text"
                              value={sandboxVars.user_name}
                              onChange={(e) => setSandboxVars({ ...sandboxVars, user_name: e.target.value })}
                              className="w-full p-2 border border-slate-200 rounded text-xs mt-1 bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-600">order_number</label>
                            <input
                              type="text"
                              value={sandboxVars.order_number}
                              onChange={(e) => setSandboxVars({ ...sandboxVars, order_number: e.target.value })}
                              className="w-full p-2 border border-slate-200 rounded text-xs mt-1 bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-600">amount</label>
                            <input
                              type="text"
                              value={sandboxVars.amount}
                              onChange={(e) => setSandboxVars({ ...sandboxVars, amount: e.target.value })}
                              className="w-full p-2 border border-slate-200 rounded text-xs mt-1 bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-600">currency</label>
                            <input
                              type="text"
                              value={sandboxVars.currency}
                              onChange={(e) => setSandboxVars({ ...sandboxVars, currency: e.target.value })}
                              className="w-full p-2 border border-slate-200 rounded text-xs mt-1 bg-white"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3 bg-indigo-50/50 rounded-lg border border-indigo-100">
                  <input
                    type="checkbox"
                    id="sim_fail"
                    checked={simulateFailover}
                    onChange={(e) => setSimulateFailover(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 border-slate-300 rounded cursor-pointer"
                  />
                  <label htmlFor="sim_fail" className="text-xs text-slate-700 cursor-pointer font-medium select-none">
                    Simulate Gateway Route Outage (Triggers multi-channel failover to Email policy)
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-lg text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>Execute Asynchronous Dispatch Pipeline</span>
                </button>
              </form>

              {dispatchStatus && (
                <div className={`mt-4 p-4 rounded-lg border ${
                  dispatchStatus.success ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-rose-50 text-rose-800 border-rose-100'
                } text-xs flex items-start gap-2.5`}>
                  {dispatchStatus.success ? <Check className="h-4.5 w-4.5 shrink-0" /> : <XCircle className="h-4.5 w-4.5 shrink-0" />}
                  <span>{dispatchStatus.message}</span>
                </div>
              )}
            </div>

            {/* Simulated Live Phone Frame Preview */}
            <div className="flex flex-col gap-4">
              <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl border-4 border-slate-800 shadow-xl flex-1 relative flex flex-col justify-between overflow-hidden min-h-[480px]">
                {/* Status Bar */}
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono pb-4 border-b border-slate-800">
                  <span>SAFEBUY MOBILE OS v1.4</span>
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full animate-pulse" />
                    <span>LTE / 98%</span>
                  </div>
                </div>

                {/* Message display bubble area */}
                <div className="flex-1 my-6 flex flex-col justify-center items-center p-4">
                  <div className="w-full max-w-[240px] bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-md">
                    <div className="flex items-center gap-2 border-b border-slate-700 pb-2 mb-2">
                      <div className="w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold">SB</div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold">Safe Buy Alerts</span>
                        <span className="text-[8px] text-slate-400">Via SMS Gateway</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-200 leading-relaxed font-sans font-medium break-words">
                      {sandboxTemplateId === 't-otp' ? (
                        `Your security OTP code is ${sandboxVars.otp_code}. It will expire in ${sandboxVars.expiry_minutes} minutes. Do not share this code.`
                      ) : (
                        `Hello ${sandboxVars.user_name}, we have successfully locked ${sandboxVars.currency} ${sandboxVars.amount} in escrow for Order #${sandboxVars.order_number}. The Merchant will dispatch soon.`
                      )}
                    </p>
                    <span className="text-[8px] text-slate-500 block text-right mt-2">Just Now</span>
                  </div>
                </div>

                {/* Phone Bottom Notch */}
                <div className="border-t border-slate-800 pt-4 flex flex-col items-center">
                  <span className="text-[9px] text-slate-500 tracking-wider font-mono">SIMULATION LIVE FEED</span>
                  <div className="h-1 w-24 bg-slate-700 rounded-full mt-2" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TEMPLATE MANAGER */}
        {activeTab === 'templates' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="cmoe_tab_templates">
            {/* Left selector */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs lg:col-span-1">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">Notification Templates</h3>
              <div className="space-y-2">
                {dbState.cmoe_message_templates.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTemplateId(t.id)}
                    className={`w-full p-4 rounded-lg border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                      selectedTemplateId === t.id
                        ? 'border-indigo-500 bg-indigo-50/20'
                        : 'border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="text-xs font-bold text-slate-800">{t.name}</span>
                      <span className="text-[9px] bg-slate-100 font-mono text-slate-500 px-1.5 py-0.5 rounded uppercase">{t.template_code}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2">{t.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Right Editor/Previewer panel */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs lg:col-span-2 flex flex-col gap-6">
              {selectedTemplate ? (
                <>
                  <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                    <div className="flex flex-col">
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">{selectedTemplate.name} Properties</h3>
                      <span className="text-[10px] text-slate-400 mt-1">Version {templateVersion?.version_number || 1} • {templateVersion?.status || 'Draft'}</span>
                    </div>

                    <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
                      <button
                        onClick={() => setLocaliseLang('en')}
                        className={`px-3 py-1 text-[10px] font-bold rounded ${localiseLang === 'en' ? 'bg-white shadow-xs text-slate-800' : 'text-slate-500'}`}
                      >
                        English (EN)
                      </button>
                      <button
                        onClick={() => setLocaliseLang('sw')}
                        className={`px-3 py-1 text-[10px] font-bold rounded ${localiseLang === 'sw' ? 'bg-white shadow-xs text-slate-800' : 'text-slate-500'}`}
                      >
                        Kiswahili (SW)
                      </button>
                    </div>
                  </div>

                  {/* Fields list */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-[10px] uppercase font-bold text-slate-400 mb-2">Compilable Subject Template</h4>
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 font-mono text-xs text-slate-700 min-h-[40px] flex items-center">
                          {activeLocalisation?.subject_template || 'N/A'}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[10px] uppercase font-bold text-slate-400 mb-2">Compilable Body Template</h4>
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 font-mono text-xs text-slate-700 leading-relaxed whitespace-pre-wrap min-h-[110px]">
                          {activeLocalisation?.body_template}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-4">
                      <h4 className="text-[10px] uppercase font-bold text-slate-400 mb-1">Variables Dictionary</h4>
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2.5 flex-1">
                        {dbState.cmoe_template_variables
                          .filter(v => v.template_version_id === templateVersion?.id)
                          .map(v => (
                            <div key={v.id} className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                              <span className="font-mono text-indigo-600 font-bold">{`{{ ${v.variable_name} }}`}</span>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${v.is_required ? 'bg-rose-100 text-rose-800' : 'bg-slate-200 text-slate-700'}`}>
                                {v.is_required ? 'Required' : 'Optional'}
                              </span>
                            </div>
                          ))}
                        {dbState.cmoe_template_variables.filter(v => v.template_version_id === templateVersion?.id).length === 0 && (
                          <div className="text-center py-8 text-slate-400 text-xs">
                            No variables explicitly declared.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Compile Preview Panel */}
                  <div className="mt-2 pt-4 border-t border-slate-100">
                    <h4 className="text-[10px] uppercase font-bold text-slate-400 mb-2">Dynamic Sample Compilation Preview</h4>
                    <div className="bg-indigo-950/5 text-indigo-950 p-4 rounded-lg border border-indigo-100 text-xs">
                      <div className="font-bold border-b border-indigo-100/40 pb-2 mb-2 flex justify-between items-center">
                        <span>Preview Frame Output</span>
                        <span className="text-[9px] font-mono opacity-60">LOCALE: {localiseLang.toUpperCase()}</span>
                      </div>
                      <p className="font-semibold text-slate-800 mb-1">
                        Subject: {activeLocalisation?.subject_template ? activeLocalisation.subject_template.replace('{{otp_code}}', '482091').replace('{{order_number}}', 'OMS-98102') : 'SMS text alert'}
                      </p>
                      <p className="text-slate-600 font-medium">
                        Body: {activeLocalisation?.body_template
                          ?.replace('{{otp_code}}', '482091')
                          ?.replace('{{expiry_minutes}}', '5')
                          ?.replace('{{user_name}}', 'Alice Wanjiku')
                          ?.replace('{{currency}}', 'KES')
                          ?.replace('{{amount}}', '12,500')
                          ?.replace('{{order_number}}', 'OMS-98102')}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-20 text-slate-400 text-xs">
                  Please select a template to view parameters.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: GATEWAYS & SLAS */}
        {activeTab === 'gateways' && (
          <div className="flex flex-col gap-6" id="cmoe_tab_gateways">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Providers Status */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs lg:col-span-2">
                <div className="flex justify-between items-center pb-4 border-b border-slate-100 mb-4">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">SMS Gateway Routing Providers</h3>
                  <span className="text-[10px] text-slate-400 font-mono">Dynamic SLA weighting active</span>
                </div>

                <div className="space-y-4">
                  {dbState.cmoe_sms_gateway_providers.map(prov => {
                    const config = dbState.cmoe_sms_gateway_configurations.find(c => c.provider_id === prov.provider_id);
                    return (
                      <div key={prov.provider_id} className="p-4 border border-slate-100 rounded-xl hover:border-slate-200 transition-all bg-slate-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex gap-3 items-start">
                          <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0 font-bold text-xs uppercase">
                            {prov.provider_id.slice(0, 2)}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-800">{prov.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{prov.api_endpoint}</span>
                            {config && (
                              <span className="text-[9px] text-slate-500 mt-1 font-sans">
                                Mask Origin SenderID: <strong className="text-slate-700">{config.origin_number}</strong> • Throughput Limit: <strong>{config.max_throughput_per_sec}/sec</strong>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100/70">
                          <div className="text-right">
                            <div className="text-xs font-bold text-indigo-600 font-mono">{prov.current_sla_score.toFixed(2)}% SLA</div>
                            <span className="text-[9px] text-slate-400">Response reliability</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${prov.is_active ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                            <span className="text-xs font-semibold">{prov.is_active ? 'Active' : 'Offline'}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SLA Metrics Charts */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Simulated Live SLA Latency</h3>
                  <p className="text-[11px] text-slate-400 mb-4">Average dispatch latency per operator network</p>
                </div>

                <div className="h-48 my-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { name: 'Onfon', latency: 120, fill: '#6366f1' },
                        { name: 'AfricasT', latency: 94, fill: '#10b981' },
                        { name: 'SMTP', latency: 250, fill: '#3b82f6' }
                      ]}
                      margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <ChartTooltip />
                      <Bar dataKey="latency" name="Latency (ms)" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="text-[10px] text-slate-500 bg-slate-50 p-2.5 rounded-lg text-center font-sans">
                  SLA target is <strong>&lt; 500ms</strong> for high-priority OTP code transfers.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ROUTING & POLICIES */}
        {activeTab === 'rules' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="cmoe_tab_rules">
            {/* Rules panel */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs lg:col-span-2">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">Central Orchestrator Routing Rules</h3>
              <div className="space-y-4">
                {dbState.cmoe_communication_rules.map(rule => {
                  const policies = dbState.cmoe_delivery_policies.filter(p => p.rule_id === rule.id);
                  return (
                    <div key={rule.id} className="p-4 border border-slate-100 rounded-xl bg-slate-50/50">
                      <div className="flex justify-between items-center border-b border-slate-100/60 pb-3 mb-3">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-800">{rule.name}</span>
                            <span className="text-[9px] font-mono bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded uppercase font-bold">{rule.rule_code}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 mt-0.5">Category: {rule.category_code} • Delivery channel: {rule.channel}</span>
                        </div>

                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${rule.is_enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                          {rule.is_enabled ? 'Active Policy' : 'Disabled'}
                        </span>
                      </div>

                      {/* Policy keys list */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {policies.map(p => (
                          <div key={p.id} className="flex justify-between p-2 bg-white rounded border border-slate-100">
                            <span className="font-mono text-slate-400 text-[10px]">{p.policy_key}</span>
                            <span className="font-bold text-slate-700">{p.policy_value}</span>
                          </div>
                        ))}
                        {policies.length === 0 && (
                          <div className="text-[11px] text-slate-400 italic py-1 col-span-2">
                            No active custom delivery parameters associated with this rule.
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* DLQ / Retries side monitoring */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col gap-6">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Telemetry Events Log</h3>
                <p className="text-[11px] text-slate-400">Security triggers, latency alarms & routing alerts</p>
              </div>

              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {dbState.cmoe_communication_events.map(evt => (
                  <div key={evt.id} className={`p-3 rounded-lg border text-xs ${
                    evt.severity === 'Critical' ? 'bg-rose-50/50 border-rose-100 text-rose-900' :
                    evt.severity === 'Warning' ? 'bg-amber-50/50 border-amber-100 text-amber-900' :
                    'bg-slate-50 border-slate-100 text-slate-700'
                  }`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-[10px] uppercase font-mono">{evt.event_type}</span>
                      <span className={`text-[8px] px-1.5 py-0.2 rounded uppercase font-bold ${
                        evt.severity === 'Critical' ? 'bg-rose-200' :
                        evt.severity === 'Warning' ? 'bg-amber-200' :
                        'bg-slate-200'
                      }`}>{evt.severity}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 font-medium">{evt.details}</p>
                    <span className="text-[9px] text-slate-400 block mt-2 font-mono">{new Date(evt.created_at).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
