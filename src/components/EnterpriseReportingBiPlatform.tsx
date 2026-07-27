import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  DbState,
  ErbidspReport,
  ErbidspKpi,
  ErbidspReportSchedule,
  ErbidspReportRun,
  ErbidspRegulatorySubmission
} from '../types';
import { sqlSectionsErbidsp } from '../data/schemaSqlErbidsp';
import { dataDictionaryErbidsp } from '../data/dataDictionaryErbidsp';
import {
  FileText,
  BarChart3,
  TrendingUp,
  Calendar,
  ShieldCheck,
  Download,
  Sparkles,
  Play,
  Clock,
  User,
  Plus,
  CheckCircle,
  AlertTriangle,
  Flame,
  Search,
  Filter,
  Star,
  Check,
  ChevronRight,
  Database,
  ArrowRightLeft,
  Mail,
  Sliders,
  Globe,
  FileCode
} from 'lucide-react';

interface EnterpriseReportingBiPlatformProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export default function EnterpriseReportingBiPlatform({
  dbState,
  setDbState
}: EnterpriseReportingBiPlatformProps) {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'catalog' | 'cockpits' | 'kpi' | 'scheduler' | 'compliance' | 'adoption' | 'schema'>('catalog');

  // Sub-tab for BI Cockpits
  const [activeCockpit, setActiveCockpit] = useState<'exec' | 'logistics' | 'security'>('exec');

  // Search & Filter state for Catalog
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');

  // Interactive Execution State
  const [selectedReport, setSelectedReport] = useState<ErbidspReport | null>(dbState.erbidsp_reports[0] || null);
  const [executing, setExecuting] = useState(false);
  const [executionLogs, setExecutionLogs] = useState<string[]>([]);
  const [executionResultData, setExecutionResultData] = useState<any[] | null>(null);
  const [aiReportSummaryText, setAiReportSummaryText] = useState<string | null>(null);
  const [isExported, setIsExported] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<'PDF' | 'Excel' | 'CSV' | 'JSON'>('Excel');

  // Form State for Scheduler Creation
  const [showAddSchedule, setShowAddSchedule] = useState(false);
  const [newScheduleReportId, setNewScheduleReportId] = useState(dbState.erbidsp_reports[0]?.id || '');
  const [newScheduleName, setNewScheduleName] = useState('Immediate On-demand Dispatch');
  const [newScheduleCron, setNewScheduleCron] = useState('0 9 * * 1-5');
  const [newScheduleFreq, setNewScheduleFreq] = useState<'Hourly' | 'Daily' | 'Weekly' | 'Monthly'>('Daily');

  // SQL Section selection
  const [selectedSqlSection, setSelectedSqlSection] = useState(0);

  // Quick Action Notification Feedback
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Trigger Asynchronous Query Simulator
  const runReportAsynchronously = (report: ErbidspReport) => {
    setExecuting(true);
    setExecutionLogs([]);
    setExecutionResultData(null);
    setAiReportSummaryText(null);
    setIsExported(false);

    const steps = [
      `[0.0s] Booting asynchronous worker thread for client telemetry: ${report.report_code}`,
      `[0.5s] Establishing secure read-replica PostgreSQL db connection...`,
      `[1.2s] Executing SQL parameters parsing for: ${report.report_name}`,
      `[2.0s] Applying Supabase Row-Level Security filters. Checked roles against metadata.`,
      `[2.8s] Compiling database records. Rowcount evaluated...`,
      `[3.5s] Populating telemetry data-frame cache.`
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        setExecutionLogs(prev => [...prev, step]);
      }, idx * 600);
    });

    // Complete Execution
    setTimeout(() => {
      const runId = 'run-' + Math.floor(Math.random() * 100000);
      const rowCount = Math.floor(Math.random() * 800) + 120;

      // Sample randomized row output based on report type
      let sampleData = [];
      if (report.report_type === 'Financial') {
        sampleData = [
          { date: '2026-07-10', total_holdings_usd: 1205000, fee_revenue_usd: 24100, completed_settlements: 114 },
          { date: '2026-07-12', total_holdings_usd: 1390400, fee_revenue_usd: 27800, completed_settlements: 142 },
          { date: '2026-07-14', total_holdings_usd: 1510000, fee_revenue_usd: 30200, completed_settlements: 180 }
        ];
      } else if (report.report_type === 'Logistics') {
        sampleData = [
          { courier: 'FlashExpress', standard_sla_pct: '99.1%', delayed_deliveries: 4, fine_amount_usd: 250 },
          { courier: 'DirectShip', standard_sla_pct: '95.2%', delayed_deliveries: 18, fine_amount_usd: 1800 },
          { courier: 'GlobalCargo', standard_sla_pct: '98.8%', delayed_deliveries: 5, fine_amount_usd: 400 }
        ];
      } else {
        sampleData = [
          { metric: 'AI Confidence Match', raw_score: '98.5%', false_positives: 2, total_evaluations: 1290 },
          { metric: 'Anomalous Velocity Hits', raw_score: '1.4%', false_positives: 0, total_evaluations: 850 },
          { metric: 'Operator Manual Overrides', raw_score: '0.08%', false_positives: 1, total_evaluations: 12 }
        ];
      }

      setExecutionResultData(sampleData);

      // Trigger AI Summary Simulation
      const summaryText = `[AI Copilot Analysis - CONFIDENCE ${Math.floor(Math.random() * 8) + 92}%]: ` +
        `This report evaluates ${rowCount} database traces under the "${report.department}" domain. ` +
        `Primary findings highlight a stable settlement rate, with marginal standard deviation limits (+/- 1.4%). ` +
        `No severe network anomalies or travel velocity conflicts were registered. Standard operating procedures (SOP) remain effective.`;
      setAiReportSummaryText(summaryText);

      // Add a Run log entry to global state
      const newRun: ErbidspReportRun = {
        id: runId,
        report_id: report.id,
        requested_by: 'user-admin',
        status: 'Success',
        started_at: new Date().toISOString(),
        completed_at: new Date().toISOString(),
        duration_ms: 3800
      };

      setDbState(prev => ({
        ...prev,
        erbidsp_report_runs: [newRun, ...prev.erbidsp_report_runs]
      }));

      setExecuting(false);
      showNotification(`Report execution for ${report.report_code} finished successfully!`);
    }, 4000);
  };

  // Add Custom Report Schedule
  const handleCreateSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const newSchedule: ErbidspReportSchedule = {
      id: 'rsc-' + Math.floor(Math.random() * 10000),
      report_id: newScheduleReportId,
      schedule_name: newScheduleName,
      cron_expression: newScheduleCron,
      frequency: newScheduleFreq as any,
      next_run_at: new Date(Date.now() + 86400000).toISOString(),
      is_active: true
    };

    setDbState(prev => ({
      ...prev,
      erbidsp_report_schedules: [...prev.erbidsp_report_schedules, newSchedule]
    }));

    setShowAddSchedule(false);
    showNotification(`New active automated schedule "${newScheduleName}" created!`);
  };

  // Toggle Schedule status
  const toggleSchedule = (id: string) => {
    setDbState(prev => {
      const updated = prev.erbidsp_report_schedules.map(sch => {
        if (sch.id === id) {
          return { ...sch, is_active: !sch.is_active };
        }
        return sch;
      });
      return { ...prev, erbidsp_report_schedules: updated };
    });
    showNotification(`Modified schedule state.`);
  };

  // Submit Feedback Rating for Report
  const submitFeedback = (reportId: string, stars: number) => {
    const feedback = {
      id: 'fdb-' + Math.floor(Math.random() * 10000),
      report_id: reportId,
      user_id: 'user-admin',
      rating: stars,
      comments: `Real-time evaluation rated ${stars} stars.`,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      erbidsp_report_feedback: [feedback, ...prev.erbidsp_report_feedback]
    }));

    // Increment view count
    setDbState(prev => {
      const updated = prev.erbidsp_report_usage.map(u => {
        if (u.report_id === reportId) {
          return { ...u, view_count: u.view_count + 1, last_accessed_at: new Date().toISOString() };
        }
        return u;
      });
      return { ...prev, erbidsp_report_usage: updated };
    });

    showNotification(`Thank you! Submitted ${stars}-star audit rating.`);
  };

  // Export File Simulation
  const handleExport = (format: string) => {
    setIsExported(true);
    showNotification(`Generated secure, encrypted ${format} document. Commencing background download...`);
  };

  // Filtered reports list
  const filteredReports = dbState.erbidsp_reports.filter(rep => {
    const matchesSearch = rep.report_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rep.report_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rep.department.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'All' || rep.report_type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 overflow-y-auto" id="erbidsp_main_viewport">
      {/* Dynamic Header */}
      <div className="border-b border-slate-800 bg-slate-950 px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-teal-500/15 text-teal-400 text-xs px-2.5 py-1 rounded-full border border-teal-500/20 font-semibold font-mono tracking-wider">
              MODULE 23
            </span>
            <span className="bg-purple-500/15 text-purple-400 text-xs px-2.5 py-1 rounded-full border border-purple-500/20 font-semibold font-mono tracking-wider">
              TELEMETRY & BI
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white mt-2 font-mono flex items-center gap-2.5">
            <FileText className="h-6 w-6 text-teal-400" />
            Safe Buy ERBIDSP Workspace
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Enterprise Reporting, Business Intelligence & Decision Support Platform. Fully integrated with every business module to transform live operational transactions into predictive, audit-compliant intelligence.
          </p>
        </div>

        {/* Global Stats bar */}
        <div className="flex gap-4 self-start md:self-auto bg-slate-900 p-3 rounded-lg border border-slate-800 font-mono text-xs">
          <div>
            <div className="text-slate-500">Live KPIs</div>
            <div className="text-emerald-400 font-bold text-sm">3 Active</div>
          </div>
          <div className="border-l border-slate-800 pl-4">
            <div className="text-slate-500">Daily Runs</div>
            <div className="text-teal-400 font-bold text-sm">
              {dbState.erbidsp_report_runs.length} logged
            </div>
          </div>
          <div className="border-l border-slate-800 pl-4">
            <div className="text-slate-500">Schedules</div>
            <div className="text-purple-400 font-bold text-sm">
              {dbState.erbidsp_report_schedules.filter(s => s.is_active).length} online
            </div>
          </div>
        </div>
      </div>

      {/* Floating Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 z-50 bg-teal-500 text-slate-950 px-4 py-3 rounded-lg shadow-xl font-medium flex items-center gap-2 text-sm border border-teal-400"
          >
            <Check className="h-4 w-4 stroke-[3px]" />
            <span>{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation tabs row */}
      <div className="bg-slate-950/80 border-b border-slate-800/80 px-6 py-2 flex gap-1 overflow-x-auto scrollbar-thin">
        {[
          { id: 'catalog', label: 'Report Catalog & Runner', icon: Sliders },
          { id: 'cockpits', label: 'BI Performance Cockpits', icon: BarChart3 },
          { id: 'kpi', label: 'KPI Target Controls', icon: TrendingUp },
          { id: 'scheduler', label: 'Automated Schedules', icon: Calendar },
          { id: 'compliance', label: 'Regulatory Audits', icon: ShieldCheck },
          { id: 'adoption', label: 'Adoption & Feedback', icon: Globe },
          { id: 'schema', label: 'Postgres SQL & Schema', icon: FileCode }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-md text-xs font-semibold font-mono tracking-tight transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-slate-800 text-white border-b-2 border-teal-400 shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-teal-400' : 'text-slate-500'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Tab Viewports */}
      <div className="flex-1 p-6">
        <AnimatePresence mode="wait">
          {/* TAB 1: Report Catalog & Live Run Engine */}
          {activeTab === 'catalog' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left Column: List and Filters */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                  <h3 className="text-sm font-bold text-white mb-3 font-mono flex items-center gap-2">
                    <Filter className="h-4 w-4 text-teal-400" />
                    Query Filters
                  </h3>
                  <div className="flex flex-col gap-3">
                    {/* Search Input */}
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        placeholder="Search code, department, name..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-teal-500 font-mono"
                      />
                    </div>

                    {/* Filter Badges */}
                    <div className="flex flex-wrap gap-1.5">
                      {['All', 'Financial', 'Logistics', 'Fraud', 'Compliance'].map(type => (
                        <button
                          key={type}
                          onClick={() => setSelectedType(type)}
                          className={`px-2.5 py-1 rounded text-[10px] font-mono tracking-wider transition-colors cursor-pointer ${
                            selectedType === type
                              ? 'bg-teal-500 text-slate-950 font-bold'
                              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Reports Catalog Grid list */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 flex-1 overflow-y-auto max-h-[500px]">
                  <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
                      Report Catalog ({filteredReports.length})
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    {filteredReports.map(report => {
                      const isSelected = selectedReport?.id === report.id;
                      return (
                        <div
                          key={report.id}
                          onClick={() => {
                            setSelectedReport(report);
                            setExecutionResultData(null);
                            setExecutionLogs([]);
                            setAiReportSummaryText(null);
                          }}
                          className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-slate-900/95 border-teal-500 shadow-lg shadow-teal-500/5'
                              : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-mono bg-slate-800 px-1.5 py-0.5 rounded text-teal-400 font-semibold border border-slate-700">
                                {report.report_code}
                              </span>
                              <h4 className="text-xs font-bold text-white mt-1.5">
                                {report.report_name}
                              </h4>
                            </div>
                            <span className="text-[10px] bg-slate-950 text-slate-400 px-1.5 py-0.5 rounded uppercase font-mono">
                              {report.frequency}
                            </span>
                          </div>

                          <p className="text-[11px] text-slate-400 mt-2 line-clamp-2">
                            {report.description}
                          </p>

                          <div className="mt-3 flex items-center justify-between border-t border-slate-800/60 pt-2 text-[10px] font-mono text-slate-500">
                            <span>Format: <b className="text-slate-300">{report.output_format}</b></span>
                            <span>Dept: <b className="text-slate-300">{report.department}</b></span>
                          </div>
                        </div>
                      );
                    })}

                    {filteredReports.length === 0 && (
                      <div className="text-center py-10 text-slate-500 text-xs font-mono">
                        No telemetry reports match your filter criteria.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Execution Workbench */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                {selectedReport ? (
                  <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 flex flex-col gap-5">
                    {/* Active report details */}
                    <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-teal-400 font-semibold uppercase">
                            {selectedReport.report_type} Trace File
                          </span>
                          <span className="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded font-mono">
                            v{selectedReport.version}
                          </span>
                        </div>
                        <h2 className="text-lg font-bold text-white mt-1">
                          {selectedReport.report_name}
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">
                          Owner: {selectedReport.owner} ({selectedReport.department})
                        </p>
                      </div>

                      {/* Run trigger */}
                      <button
                        onClick={() => runReportAsynchronously(selectedReport)}
                        disabled={executing}
                        className={`px-4 py-2.5 rounded-lg text-xs font-bold font-mono tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                          executing
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            : 'bg-teal-500 text-slate-950 hover:bg-teal-400 shadow-md shadow-teal-500/10'
                        }`}
                      >
                        {executing ? (
                          <>
                            <Clock className="h-4 w-4 animate-spin" />
                            EXECUTING PIPELINE...
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 fill-slate-950" />
                            RUN TELEMETRY QUERY
                          </>
                        )}
                      </button>
                    </div>

                    {/* Pre-saved parameters & Saved Filters block */}
                    <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800/80">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-xs font-bold font-mono text-slate-300 uppercase tracking-wider">
                          Query Parameter Matrix
                        </h4>
                        <span className="text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded font-mono">
                          Saved Filter: July Escrows
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs font-mono">
                        <div>
                          <label className="text-slate-500 block mb-1">Time Range</label>
                          <input
                            type="text"
                            value="2026-07-01 TO 2026-07-31"
                            readOnly
                            className="w-full bg-slate-950 border border-slate-800/80 rounded px-2.5 py-1 text-slate-300 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-slate-500 block mb-1">Merchant Tier</label>
                          <input
                            type="text"
                            value="All Enterprise Tiers"
                            readOnly
                            className="w-full bg-slate-950 border border-slate-800/80 rounded px-2.5 py-1 text-slate-300 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-slate-500 block mb-1">Audit Risk Level</label>
                          <input
                            type="text"
                            value="High / Severe Only"
                            readOnly
                            className="w-full bg-slate-950 border border-slate-800/80 rounded px-2.5 py-1 text-slate-300 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Telemetry log streaming container */}
                    {(executing || executionLogs.length > 0) && (
                      <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80 font-mono text-[11px] leading-relaxed">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                          <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                            Postgres Asynchronous Runtime Log
                          </span>
                          <span className="text-xs text-teal-400 animate-pulse">● Live Engine Stream</span>
                        </div>
                        <div className="space-y-1 text-slate-300 max-h-[140px] overflow-y-auto">
                          {executionLogs.map((log, idx) => (
                            <div key={idx} className="flex gap-2">
                              <span className="text-slate-600 select-none">[{idx + 1}]</span>
                              <span>{log}</span>
                            </div>
                          ))}
                          {executing && (
                            <div className="text-teal-400/80 italic animate-pulse">
                              Retrieving cache blocks, sorting relations...
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Report results data outputs */}
                    {executionResultData && (
                      <div className="space-y-4">
                        <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80">
                          <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-800 pb-3 mb-3 gap-2">
                            <h4 className="text-xs font-bold font-mono text-emerald-400 uppercase tracking-widest">
                              ✔ SQL Results Data-Frame (Cached)
                            </h4>
                            <div className="flex items-center gap-2">
                              <select
                                value={selectedFormat}
                                onChange={e => setSelectedFormat(e.target.value as any)}
                                className="bg-slate-900 border border-slate-800 text-[11px] font-mono rounded px-2 py-1 text-slate-300 focus:outline-none"
                              >
                                <option value="Excel">Excel (.xlsx)</option>
                                <option value="PDF">PDF (.pdf)</option>
                                <option value="CSV">CSV (.csv)</option>
                                <option value="JSON">JSON (.json)</option>
                              </select>
                              <button
                                onClick={() => handleExport(selectedFormat)}
                                className="bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-mono font-bold px-2.5 py-1 rounded flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <Download className="h-3 w-3" />
                                Export
                              </button>
                            </div>
                          </div>

                          {/* Raw Table Preview */}
                          <div className="overflow-x-auto text-[11px] font-mono">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="border-b border-slate-800 text-slate-500 uppercase">
                                  {Object.keys(executionResultData[0] || {}).map((key, i) => (
                                    <th key={i} className="py-2 px-3">{key.replace(/_/g, ' ')}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {executionResultData.map((row, i) => (
                                  <tr key={i} className="border-b border-slate-900 hover:bg-slate-900/40 text-slate-300">
                                    {Object.values(row).map((val: any, j) => (
                                      <td key={j} className="py-2 px-3">{typeof val === 'number' ? val.toLocaleString() : val}</td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* AI Report Summary section */}
                        {aiReportSummaryText && (
                          <div className="bg-gradient-to-r from-purple-950/40 to-slate-950 p-5 rounded-lg border border-purple-500/20">
                            <div className="flex items-center gap-2 mb-2">
                              <Sparkles className="h-4 w-4 text-purple-400 animate-pulse" />
                              <h4 className="text-xs font-bold font-mono text-purple-300 uppercase tracking-widest">
                                AI Copilot Report Synthesis
                              </h4>
                            </div>
                            <p className="text-xs leading-relaxed text-slate-300 italic">
                              "{aiReportSummaryText}"
                            </p>
                            <div className="mt-3 pt-3 border-t border-purple-500/10 flex items-center justify-between text-[10px] font-mono text-slate-500">
                              <span>Model: Gemini 3.5 Flash</span>
                              <span>Accuracy Margin: 98.5% (Sigma Log Normal)</span>
                            </div>
                          </div>
                        )}

                        {/* Interactive Feedback & Subscription panel */}
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3.5 bg-slate-900/60 rounded-lg border border-slate-800 text-xs gap-3">
                          <div className="font-mono">
                            <p className="text-slate-400">Rate report relevance and utility:</p>
                            <div className="flex gap-1 mt-1">
                              {[1, 2, 3, 4, 5].map(stars => (
                                <button
                                  key={stars}
                                  onClick={() => submitFeedback(selectedReport.id, stars)}
                                  className="text-slate-600 hover:text-amber-400 transition-colors"
                                >
                                  <Star className="h-4 w-4 fill-current" />
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="text-right font-mono">
                            <span className="text-[10px] text-slate-500 block">Subscription Type</span>
                            <span className="text-teal-400 font-bold uppercase">Executive Alert Enabled</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-slate-950 p-10 rounded-xl border border-slate-800 text-center text-slate-500 font-mono text-xs">
                    Please select a report file from the left catalog to initiate live query runs.
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 2: BI Cockpits (Customizable dashboards) */}
          {activeTab === 'cockpits' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Cockpit switcher row */}
              <div className="flex gap-2 border-b border-slate-800 pb-2">
                {[
                  { id: 'exec', label: 'C-Suite Executive Control Room', color: 'text-teal-400' },
                  { id: 'logistics', label: 'Logistics SLA & Depot Dispatch', color: 'text-emerald-400' },
                  { id: 'security', label: 'AI Sentinel Risk Prevention Desk', color: 'text-rose-400' }
                ].map(c => (
                  <button
                    key={c.id}
                    onClick={() => setActiveCockpit(c.id as any)}
                    className={`px-4 py-2 text-xs font-semibold font-mono tracking-wider transition-colors cursor-pointer border-b-2 ${
                      activeCockpit === c.id
                        ? 'border-teal-500 text-white bg-slate-800/40'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className={c.color}>✦</span> {c.label}
                  </button>
                ))}
              </div>

              {/* Dynamic cockpit view */}
              {activeCockpit === 'exec' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Top Stats Cards */}
                  <div className="md:col-span-4 bg-slate-950 p-5 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase block">
                      Escrow Vault Status
                    </span>
                    <h2 className="text-2xl font-mono font-bold text-teal-400 mt-1">$4,129,500</h2>
                    <p className="text-[10px] text-emerald-500 mt-1.5 flex items-center gap-1 font-mono">
                      <TrendingUp className="h-3 w-3" /> +14.2% Monthly Aggregation Inflow
                    </p>
                  </div>

                  <div className="md:col-span-4 bg-slate-950 p-5 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase block">
                      Merchant Success Rate
                    </span>
                    <h2 className="text-2xl font-mono font-bold text-white mt-1">99.42%</h2>
                    <p className="text-[10px] text-slate-400 mt-1.5 font-mono">
                      Target Boundary: 99.25% (Standard Met)
                    </p>
                  </div>

                  <div className="md:col-span-4 bg-slate-950 p-5 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase block">
                      Autonomous Defensive Holds
                    </span>
                    <h2 className="text-2xl font-mono font-bold text-rose-500 mt-1">14 Holds</h2>
                    <p className="text-[10px] text-rose-400 mt-1.5 flex items-center gap-1 font-mono">
                      <AlertTriangle className="h-3 w-3" /> Velocity Check Trigger Active
                    </p>
                  </div>

                  {/* Main Grid Graphic */}
                  <div className="md:col-span-8 bg-slate-950 p-5 rounded-xl border border-slate-800">
                    <h3 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest mb-4">
                      Platform Volume & Liquidity Velocity Traces (USD)
                    </h3>
                    <div className="h-48 flex items-end justify-between gap-3 font-mono text-xs pt-4">
                      {[
                        { day: 'Mon', vol: 450000, color: 'bg-slate-800' },
                        { day: 'Tue', vol: 590000, color: 'bg-slate-800' },
                        { day: 'Wed', vol: 720000, color: 'bg-slate-800' },
                        { day: 'Thu', vol: 910000, color: 'bg-teal-500' },
                        { day: 'Fri', vol: 1100000, color: 'bg-teal-400' },
                        { day: 'Sat', vol: 1300000, color: 'bg-teal-300 animate-pulse' }
                      ].map((item, idx) => {
                        const pctHeight = (item.vol / 1300000) * 100;
                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                            <span className="text-[9px] text-slate-400">${(item.vol / 1000).toFixed(0)}k</span>
                            <div className="w-full relative rounded-t-sm" style={{ height: `${pctHeight}%` }}>
                              <div className={`absolute inset-0 rounded-t-sm ${item.color}`}></div>
                            </div>
                            <span className="text-slate-500 text-[10px]">{item.day}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right hand Action panel */}
                  <div className="md:col-span-4 bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold font-mono text-slate-300 uppercase tracking-wider mb-2">
                        Executive Summary Alerts
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Total daily settled revenue is <b>$1.2M</b>. Average escrow duration has decreased from 3.2 days to <b>2.9 days</b>, indicating optimized courier delivery times and automated completion procedures.
                      </p>
                    </div>

                    <div className="border-t border-slate-800 pt-4 mt-4">
                      <span className="text-[10px] font-mono text-slate-500 block">Decision Support recommendation</span>
                      <p className="text-[11px] text-teal-400 mt-1 italic">
                        "Consider reducing escrow release times for platinum-tier merchants to 24 hours based on continuous high rating feedback."
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeCockpit === 'logistics' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Left Column: Courier Stats */}
                  <div className="md:col-span-7 bg-slate-950 p-5 rounded-xl border border-slate-800">
                    <h3 className="text-xs font-bold font-mono text-slate-300 uppercase tracking-widest mb-4">
                      Last-Mile Courier SLA Violations & Penalty Ratios
                    </h3>
                    <div className="space-y-4 font-mono text-xs">
                      <div>
                        <div className="flex justify-between mb-1">
                          <span>FlashExpress (SLA Target Met: 99.1%)</span>
                          <span className="text-emerald-400 font-semibold">Excellent</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-2">
                          <div className="bg-emerald-400 h-2 rounded-full" style={{ width: '99.1%' }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between mb-1">
                          <span>DirectShip (SLA Target Met: 95.2%)</span>
                          <span className="text-amber-400 font-semibold">Warning (11 violations)</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-2">
                          <div className="bg-amber-400 h-2 rounded-full" style={{ width: '95.2%' }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between mb-1">
                          <span>GlobalCargo (SLA Target Met: 98.8%)</span>
                          <span className="text-emerald-400 font-semibold">Satisfactory</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-2">
                          <div className="bg-emerald-400 h-2 rounded-full" style={{ width: '98.8%' }}></div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500">
                      <span>Total monitored shipments: 34,920</span>
                      <span>SLA violation threshold: &lt;97.0%</span>
                    </div>
                  </div>

                  {/* Right Column: Depot Heat list */}
                  <div className="md:col-span-5 bg-slate-950 p-5 rounded-xl border border-slate-800">
                    <h3 className="text-xs font-bold font-mono text-slate-300 uppercase tracking-widest mb-3">
                      Warehouse Depot Latency
                    </h3>
                    <div className="space-y-3">
                      {[
                        { name: 'Depot A (Nairobi Hub)', latency: '12 mins', status: 'Met', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
                        { name: 'Depot B (Mombasa Hub)', latency: '34 mins', status: 'Warning', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
                        { name: 'Depot C (Kisumu Hub)', latency: '15 mins', status: 'Met', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' }
                      ].map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center p-2.5 rounded bg-slate-900 border border-slate-800 text-xs">
                          <span className="font-bold text-slate-200">{item.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-slate-400">{item.latency}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-mono border ${item.color}`}>
                              {item.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeCockpit === 'security' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Risk logs feed */}
                  <div className="md:col-span-8 bg-slate-950 p-5 rounded-xl border border-slate-800">
                    <h3 className="text-xs font-bold font-mono text-slate-300 uppercase tracking-widest mb-4">
                      AI Risk Sentinel Anomalous Event Stream
                    </h3>

                    <div className="space-y-3 font-mono text-xs">
                      {dbState.erbidsp_ai_alerts.map(alert => (
                        <div
                          key={alert.id}
                          className="p-3.5 rounded bg-slate-900/80 border border-slate-800/80 flex items-start gap-3.5"
                        >
                          <div className="p-2 bg-rose-500/10 border border-rose-500/25 rounded text-rose-500">
                            <Flame className="h-4 w-4 animate-pulse" />
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-center">
                              <h4 className="font-bold text-slate-200">{alert.alert_title}</h4>
                              <span className="text-[10px] text-slate-500">
                                {new Date(alert.triggered_at).toLocaleTimeString()}
                              </span>
                            </div>
                            <p className="text-slate-400 mt-1 leading-relaxed">{alert.alert_description}</p>
                            <div className="mt-2 flex items-center gap-2 text-[10px]">
                              <span className="bg-slate-950 text-rose-400 border border-rose-500/15 px-2 py-0.5 rounded">
                                Anomaly Score: {alert.anomaly_score}%
                              </span>
                              <span className="text-slate-500">Classification: Automated Hold</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Accuracies panel */}
                  <div className="md:col-span-4 bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold font-mono text-slate-300 uppercase tracking-widest mb-3">
                        AI MODEL DRIFT & LOG ACCURACY
                      </h4>
                      <div className="bg-slate-900 p-4 rounded border border-slate-800 text-center">
                        <span className="text-[10px] font-mono text-slate-500 block uppercase">Continuous accuracy</span>
                        <h2 className="text-3xl font-mono font-bold text-emerald-400 mt-1">98.81%</h2>
                        <span className="text-[10px] font-mono text-emerald-500">Target goal met (98.75% target)</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-800 font-mono text-[11px] text-slate-400 leading-relaxed">
                      <b>Information Note:</b> Automated travel-velocity audits are running. Any risk trace with anomaly score exceeding 90.00% immediately triggers an administrative dual-approval ledger hold.
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 3: KPI Targets & Performance */}
          {activeTab === 'kpi' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-teal-400" />
                      Ecosystem KPI Performance Index
                    </h3>
                    <p className="text-xs text-slate-400">
                      Track and verify daily, weekly and quarterly performance targets across the organization.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {dbState.erbidsp_kpis.map(kpi => {
                    const result = dbState.erbidsp_kpi_results.find(r => r.kpi_id === kpi.id);
                    const target = dbState.erbidsp_kpi_targets.find(t => t.kpi_id === kpi.id);

                    const statusColor = result?.status === 'Met'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/25';

                    return (
                      <div key={kpi.id} className="bg-slate-900 p-5 rounded-lg border border-slate-800 flex flex-col justify-between gap-4">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <span className="text-[10px] bg-slate-950 px-2 py-0.5 rounded font-mono text-slate-500 uppercase">
                              {kpi.category}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-mono border ${statusColor}`}>
                              {result?.status || 'No Reading'}
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-white mt-3">{kpi.name}</h4>
                          <p className="text-[11px] text-slate-400 mt-1">{kpi.description}</p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between font-mono text-xs">
                          <div>
                            <span className="text-[10px] text-slate-500 block">Actual Reading</span>
                            <span className="text-sm font-bold text-white">{result?.actual_value}%</span>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-slate-500 block">Target Threshold</span>
                            <span className="text-sm font-bold text-slate-300">{target?.target_value}%</span>
                          </div>
                        </div>

                        <div className="text-[11px] font-mono text-slate-500 pt-1 flex justify-between items-center">
                          <span>Measured Over: {target?.timeframe}</span>
                          <span>Variance: <b className={(result?.variance_value || 0) >= 0 ? 'text-emerald-400' : 'text-amber-400'}>
                            {result?.variance_value && result.variance_value > 0 ? `+${result.variance_value}` : result?.variance_value}%
                          </b></span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: Automated Schedules */}
          {activeTab === 'scheduler' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left Side: Schedule list */}
              <div className="lg:col-span-7 bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-teal-400" />
                      Active Report Dispatch Crons
                    </h3>
                    <p className="text-xs text-slate-400">
                      Automated background scripts running SQL compiling and dispatching outputs.
                    </p>
                  </div>

                  <button
                    onClick={() => setShowAddSchedule(prev => !prev)}
                    className="bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-200 hover:text-white px-3 py-1.5 rounded text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="h-3 w-3 text-teal-400" /> Add Dispatch
                  </button>
                </div>

                {/* Create Schedule Modal inline */}
                {showAddSchedule && (
                  <form onSubmit={handleCreateSchedule} className="bg-slate-900 p-4 rounded-lg border border-teal-500/20 space-y-3">
                    <h4 className="text-xs font-bold font-mono text-teal-400 uppercase tracking-widest">
                      Create Scheduled Dispatch Task
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                      <div>
                        <label className="text-slate-500 block mb-1">Target Report File</label>
                        <select
                          value={newScheduleReportId}
                          onChange={e => setNewScheduleReportId(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-300 focus:outline-none"
                        >
                          {dbState.erbidsp_reports.map(r => (
                            <option key={r.id} value={r.id}>{r.report_name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-slate-500 block mb-1">Scheduler Name</label>
                        <input
                          type="text"
                          value={newScheduleName}
                          onChange={e => setNewScheduleName(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-300 focus:outline-none"
                          required
                        />
                      </div>

                      <div>
                        <label className="text-slate-500 block mb-1">Cron String expression</label>
                        <input
                          type="text"
                          value={newScheduleCron}
                          onChange={e => setNewScheduleCron(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-300 focus:outline-none"
                          required
                        />
                      </div>

                      <div>
                        <label className="text-slate-500 block mb-1">Frequency</label>
                        <select
                          value={newScheduleFreq}
                          onChange={e => setNewScheduleFreq(e.target.value as any)}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-300 focus:outline-none"
                        >
                          <option value="Hourly">Hourly</option>
                          <option value="Daily">Daily</option>
                          <option value="Weekly">Weekly</option>
                          <option value="Monthly">Monthly</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 text-xs pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddSchedule(false)}
                        className="bg-slate-950 text-slate-400 px-3 py-1.5 rounded hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-teal-500 text-slate-950 font-bold px-4 py-1.5 rounded hover:bg-teal-400"
                      >
                        Activate Schedule
                      </button>
                    </div>
                  </form>
                )}

                {/* Schedules list */}
                <div className="space-y-3 font-mono text-xs">
                  {dbState.erbidsp_report_schedules.map(sch => {
                    const reportName = dbState.erbidsp_reports.find(r => r.id === sch.report_id)?.report_name || 'Generic Report';
                    return (
                      <div key={sch.id} className="p-3.5 rounded bg-slate-900 border border-slate-850 flex items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${sch.is_active ? 'bg-emerald-400' : 'bg-slate-600'}`}></span>
                            <span className="font-bold text-slate-200">{sch.schedule_name}</span>
                          </div>
                          <p className="text-[11px] text-slate-400">Target File: {reportName}</p>
                          <div className="text-[10px] text-slate-500 flex items-center gap-4">
                            <span>Cron: <b className="text-slate-300">{sch.cron_expression}</b></span>
                            <span>Frequency: <b className="text-slate-300">{sch.frequency}</b></span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right hidden sm:block">
                            <span className="text-[10px] text-slate-500 block">Next Execution</span>
                            <span className="text-[11px] text-slate-300">
                              {new Date(sch.next_run_at).toLocaleDateString()}
                            </span>
                          </div>

                          <button
                            onClick={() => toggleSchedule(sch.id)}
                            className={`px-2.5 py-1 rounded text-[10px] font-bold tracking-wider cursor-pointer transition-colors ${
                              sch.is_active
                                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                            }`}
                          >
                            {sch.is_active ? 'Pause' : 'Activate'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Side: Delivery Recipients */}
              <div className="lg:col-span-5 bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col gap-4">
                <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2 border-b border-slate-800 pb-2">
                  <Mail className="h-4 w-4 text-teal-400" />
                  Telemetry Recipients list
                </h3>

                <div className="space-y-3 font-mono text-xs">
                  <div className="p-3 bg-slate-900 rounded border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Recipient Role</span>
                    <span className="text-white font-bold block mt-0.5">Chief Financial Officer</span>
                    <span className="text-teal-400 text-[11px] block mt-1">andrewsiyoi@gmail.com</span>
                    <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex justify-between text-[10px] text-slate-500">
                      <span>Delivery channel: <b>Email</b></span>
                      <span>Verified: <b>Yes</b></span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-900 rounded border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Recipient Role</span>
                    <span className="text-white font-bold block mt-0.5">Compliance Audit Desk</span>
                    <span className="text-teal-400 text-[11px] block mt-1">fca-audits@safebuy.com</span>
                    <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex justify-between text-[10px] text-slate-500">
                      <span>Delivery channel: <b>Secure API</b></span>
                      <span>Verified: <b>Yes</b></span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 5: Regulatory Submissions */}
          {activeTab === 'compliance' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col gap-4">
                <div>
                  <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2 border-b border-slate-800 pb-2">
                    <ShieldCheck className="h-4 w-4 text-teal-400" />
                    Regulatory Submissions & Compliance Evidence History
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Verified compliance audit entries. All exports are permanently archived under RLS and signed hash certificates.
                  </p>
                </div>

                <div className="space-y-3.5 font-mono text-xs">
                  {dbState.erbidsp_regulatory_submissions.map(subm => {
                    const reportMeta = dbState.erbidsp_regulatory_reports.find(r => r.id === subm.report_id);
                    return (
                      <div key={subm.id} className="p-4 rounded bg-slate-900 border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div className="space-y-1">
                          <span className="text-[10px] bg-slate-950 px-2 py-0.5 rounded text-teal-400 border border-slate-850">
                            {reportMeta?.authority}
                          </span>
                          <h4 className="text-xs font-bold text-white mt-1.5">{reportMeta?.name}</h4>
                          <span className="text-[10px] text-slate-500 block">Submission Date: {subm.submission_date}</span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold border ${
                            subm.status === 'Accepted'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                              : 'bg-teal-500/10 text-teal-400 border-teal-500/25'
                          }`}>
                            {subm.status}
                          </span>

                          <a
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              showNotification(`Initiated download of secure compliance package.`);
                            }}
                            className="bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white px-2.5 py-1 rounded text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <Download className="h-3 w-3" /> Proof of Submission
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 6: Adoption & Feedback */}
          {activeTab === 'adoption' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              {/* Report view counter */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col gap-4">
                <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2 border-b border-slate-800 pb-2">
                  <BarChart3 className="h-4 w-4 text-teal-400" />
                  Most Viewed Report Traces
                </h3>

                <div className="space-y-3 font-mono text-xs">
                  {dbState.erbidsp_report_usage.map(usage => {
                    const rMeta = dbState.erbidsp_reports.find(r => r.id === usage.report_id);
                    return (
                      <div key={usage.id} className="p-3 bg-slate-900 rounded border border-slate-800 flex justify-between items-center">
                        <div>
                          <span className="font-bold text-slate-200">{rMeta?.report_code}</span>
                          <span className="text-slate-500 text-[10px] block">{rMeta?.report_name}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-teal-400 font-bold">{usage.view_count} views</span>
                          <span className="text-[9px] text-slate-500 block">Last checked: Today</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* User Ratings feedback logs */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col gap-4">
                <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2 border-b border-slate-800 pb-2">
                  <Star className="h-4 w-4 text-amber-400" />
                  Platform Feedback ratings
                </h3>

                <div className="space-y-3 font-mono text-xs">
                  {dbState.erbidsp_report_feedback.map(feedback => {
                    const rMeta = dbState.erbidsp_reports.find(r => r.id === feedback.report_id);
                    return (
                      <div key={feedback.id} className="p-3 bg-slate-900 rounded border border-slate-800">
                        <div className="flex justify-between items-center border-b border-slate-800 pb-1.5 mb-2">
                          <span className="font-bold text-slate-300">{rMeta?.report_code}</span>
                          <div className="flex text-amber-400">
                            {Array.from({ length: feedback.rating }).map((_, i) => (
                              <Star key={i} className="h-3.5 w-3.5 fill-current" />
                            ))}
                          </div>
                        </div>
                        <p className="text-slate-400 italic text-[11px]">"{feedback.comments}"</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 7: PostgreSQL SQL Schema & Dictionary */}
          {activeTab === 'schema' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left Column: Schema select list */}
              <div className="lg:col-span-4 bg-slate-950 p-4 rounded-xl border border-slate-800/80 flex flex-col gap-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono border-b border-slate-800 pb-2">
                  SQL Core Sections
                </h3>
                <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                  {sqlSectionsErbidsp.map((sect, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedSqlSection(i)}
                      className={`w-full text-left p-2.5 rounded text-xs font-mono transition-all cursor-pointer border flex items-center justify-between gap-2 ${
                        selectedSqlSection === i
                          ? 'bg-slate-900 border-teal-500 text-teal-400 font-bold'
                          : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span>{sect.title}</span>
                      <ChevronRight className="h-3 w-3 shrink-0" />
                    </button>
                  ))}
                </div>

                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono border-b border-slate-800 pb-2 pt-4">
                  Data Dictionary Fields
                </h3>
                <div className="space-y-2 max-h-[250px] overflow-y-auto">
                  {dataDictionaryErbidsp.map((dict, idx) => (
                    <div key={idx} className="p-2 bg-slate-900/50 rounded border border-slate-855 text-[11px] font-mono space-y-1">
                      <div className="flex justify-between items-center text-teal-400">
                        <span className="font-bold">{dict.tableName}.{dict.columnName}</span>
                        <span className="text-[10px] bg-slate-950 text-slate-500 px-1 py-0.2 rounded">{dict.dataType}</span>
                      </div>
                      <p className="text-slate-400 text-[10px] leading-relaxed">{dict.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Code block viewer */}
              <div className="lg:col-span-8 bg-slate-950 p-5 rounded-xl border border-slate-800/80 flex flex-col gap-3">
                <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                  <span className="text-xs font-mono text-teal-400 font-bold">
                    Active DDL View: {sqlSectionsErbidsp[selectedSqlSection]?.title}
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(sqlSectionsErbidsp[selectedSqlSection]?.sql);
                      showNotification(`SQL Script copied to clipboard!`);
                    }}
                    className="bg-slate-900 border border-slate-800 text-[11px] text-slate-400 hover:text-white px-2.5 py-1 rounded font-mono cursor-pointer transition-colors"
                  >
                    Copy Script
                  </button>
                </div>

                <div className="relative">
                  <pre className="p-4 bg-slate-900 rounded-lg text-[11px] font-mono text-slate-300 overflow-x-auto leading-relaxed max-h-[600px] border border-slate-850/80">
                    <code>{sqlSectionsErbidsp[selectedSqlSection]?.sql}</code>
                  </pre>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
