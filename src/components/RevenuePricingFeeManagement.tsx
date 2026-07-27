import React, { useState, useMemo } from 'react';
import { DbState, RpfmeFeeType, RpfmeFeeRule, RpfmeMerchantFeeAgreement } from '../types';
import {
  DollarSign,
  Layers,
  Percent,
  Plus,
  Play,
  ClipboardList,
  Sliders,
  TrendingUp,
  FileText,
  UserCheck,
  AlertCircle,
  RefreshCw,
  Search,
  CheckCircle2,
  Trash2,
  Lock,
  ChevronRight,
  ShieldCheck,
  Award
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
  Line
} from 'recharts';

const generateId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

interface RpfmeComponentProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
  currentUser: any;
}

export default function RevenuePricingFeeManagement({ dbState, setDbState, currentUser }: RpfmeComponentProps) {
  // Navigation sub-tabs
  const [activeTab, setActiveTab] = useState<'simulation' | 'rules' | 'agreements' | 'allocations' | 'settings' | 'audit'>('simulation');

  // Role Context Switcher for Visibility Enforcement
  const [roleContext, setRoleContext] = useState<'Finance' | 'Buyer' | 'Merchant' | 'Courier'>('Finance');

  // Interactive search state
  const [ruleSearch, setRuleSearch] = useState('');
  const [agreeSearch, setAgreeSearch] = useState('');

  // Simulation parameters
  const [simBaseAmount, setSimBaseAmount] = useState<number>(10000);
  const [simMerchantId, setSimMerchantId] = useState<string>('merchant-juma');
  const [simPromoCode, setSimPromoCode] = useState<string>('MIDMONTH5');
  const [simWaiverType, setSimWaiverType] = useState<'None' | 'Full' | 'Partial'>('None');
  const [simWaiverPercent, setSimWaiverPercent] = useState<number>(50);
  const [simSourceModule, setSimSourceModule] = useState<string>('OMS');
  
  // Custom Insurance & Product Category Configurator Parameters
  const [insuranceSelection, setInsuranceSelection] = useState<'None' | 'Optional_Transit' | 'Mandatory_HighValue'>('Optional_Transit');
  const [productCategory, setProductCategory] = useState<'Electronics' | 'FreshFood' | 'GeneralGoods'>('GeneralGoods');
  const [includeReservation, setIncludeReservation] = useState<boolean>(false);

  const [simulationLog, setSimulationLog] = useState<{
    success: boolean;
    durationMs: number;
    totalFee: number;
    breakdown: Array<{
      typeCode: string;
      typeName: string;
      baseAmount: number;
      rate: number;
      method: string;
      calculated: number;
      finalFee: number;
      appliedWaiver: string;
    }>;
  } | null>(null);

  // New Rule Form State
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleType, setNewRuleType] = useState('ft-escrow');
  const [newRuleMethod, setNewRuleMethod] = useState<'Fixed' | 'Percentage' | 'Tiered' | 'Min_Max_Cap'>('Percentage');
  const [newRuleFixed, setNewRuleFixed] = useState<string>('150');
  const [newRulePct, setNewRulePct] = useState<string>('2.0');
  const [newRuleMin, setNewRuleMin] = useState<string>('50');
  const [newRuleMax, setNewRuleMax] = useState<string>('2000');
  const [newRulePrecedence, setNewRulePrecedence] = useState<number>(10);
  const [newRuleDescription, setNewRuleDescription] = useState('');

  // New Merchant Agreement Form State
  const [newAgMerchant, setNewAgMerchant] = useState('merchant-juma');
  const [newAgEscrow, setNewAgEscrow] = useState('1.0');
  const [newAgSuccess, setNewAgSuccess] = useState('1.5');
  const [newAgPayout, setNewAgPayout] = useState('50');

  // Standard Colors
  const COLORS = ['#EC4899', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444', '#6366F1'];

  // Core Fee Engine Calculation simulation on client side
  const handleRunSimulation = () => {
    const startTime = performance.now();
    
    // Find active fee types
    const activeFeeTypes = dbState.rpfme_fee_types.filter(ft => ft.status === 'Active');
    const itemizedBreakdown: any[] = [];
    let totalFeesCalculated = 0;

    // Check for merchant negotiated rate agreement
    const activeAgreement = dbState.rpfme_merchant_fee_agreements.find(
      agr => agr.merchant_id === simMerchantId && agr.status === 'Approved'
    );

    // Apply potential promo code discount rate
    let discountPct = 0;
    if (simPromoCode) {
      const discountRule = dbState.rpfme_discount_rules.find(
        rule => rule.code === simPromoCode && rule.status === 'Active'
      );
      if (discountRule) {
        discountPct = discountRule.discount_value; // e.g. 50%
      }
    }

    activeFeeTypes.forEach(ft => {
      // Find active rules for this fee type
      const rules = dbState.rpfme_fee_rules.filter(r => r.fee_type_id === ft.id && r.status === 'Active');
      if (rules.length === 0 && ft.code !== 'INSURANCE_PREMIUM') return;

      let baseFee = 0;
      let appliedRate = 0;
      let methodLabel = '';
      let appliedWaiverStr = 'None';

      // 1. Specialized dynamic rule evaluation for cargo protection insurance based on selectors
      if (ft.code === 'INSURANCE_PREMIUM') {
        if (insuranceSelection === 'None') {
          baseFee = 0;
          appliedRate = 0;
          methodLabel = 'Declined';
          appliedWaiverStr = 'Declined by Buyer (Uninsured)';
        } else if (insuranceSelection === 'Mandatory_HighValue' || productCategory === 'Electronics') {
          appliedRate = 1.2;
          baseFee = Math.max(500, (simBaseAmount * 1.2) / 100);
          methodLabel = 'Mandatory High-Value Rate (1.2%)';
          appliedWaiverStr = 'Enforced due to Electronics category or custom selection';
        } else {
          appliedRate = 0.5;
          baseFee = (simBaseAmount * 0.5) / 100;
          methodLabel = 'Optional Transit Rate (0.5%)';
          appliedWaiverStr = 'Standard Optional Coverage';
        }
      } else {
        // Sort by precedence (lower is higher)
        rules.sort((a, b) => a.precedence - b.precedence);
        const topRule = rules[0];
        if (!topRule) return;

        // Find calculation details
        const calcRule = dbState.rpfme_fee_calculation_rules.find(cr => cr.fee_rule_id === topRule.id);
        if (!calcRule) return;

        methodLabel = calcRule.calculation_method;

        // Check if bypass negotiated agreement applies
        if (activeAgreement) {
          if (ft.code === 'ESCROW_TRUST_FEE' && activeAgreement.negotiated_escrow_fee_rate !== null) {
            appliedRate = activeAgreement.negotiated_escrow_fee_rate;
            baseFee = (simBaseAmount * appliedRate) / 100;
            methodLabel = 'Enterprise Negotiated Percentage';
          } else if (ft.code === 'MERCHANT_SUCCESS_FEE' && activeAgreement.negotiated_merchant_success_rate !== null) {
            appliedRate = activeAgreement.negotiated_merchant_success_rate;
            baseFee = (simBaseAmount * appliedRate) / 100;
            methodLabel = 'Enterprise Negotiated Percentage';
          }
        }

        // Default rules calculations if not negotiated
        if (baseFee === 0) {
          if (calcRule.calculation_method === 'Fixed') {
            appliedRate = calcRule.fixed_amount || 0;
            baseFee = appliedRate;
          } else if (calcRule.calculation_method === 'Percentage') {
            appliedRate = calcRule.percentage_rate || 0;
            baseFee = (simBaseAmount * appliedRate) / 100;
          } else if (calcRule.calculation_method === 'Min_Max_Cap') {
            appliedRate = calcRule.percentage_rate || 0;
            baseFee = (simBaseAmount * appliedRate) / 100;
            if (calcRule.min_fee_applied !== null && baseFee < calcRule.min_fee_applied) {
              baseFee = calcRule.min_fee_applied;
            }
            if (calcRule.max_fee_applied !== null && baseFee > calcRule.max_fee_applied) {
              baseFee = calcRule.max_fee_applied;
            }
          }
        }
      }

      // Apply Campaign or Promo Discounts
      let finalFee = baseFee;

      if (discountPct > 0 && ft.code === 'MERCHANT_SUCCESS_FEE') {
        finalFee = finalFee * (1 - discountPct / 100);
        appliedWaiverStr = `Promo Code ${simPromoCode} (-${discountPct}%)`;
      }

      // Apply Manual/Configured Payer Waivers
      if (simWaiverType !== 'None' && ft.code === 'ESCROW_TRUST_FEE') {
        if (simWaiverType === 'Full') {
          finalFee = 0;
          appliedWaiverStr = '100% Payer Waiver Approved';
        } else if (simWaiverType === 'Partial') {
          finalFee = finalFee * (1 - simWaiverPercent / 100);
          appliedWaiverStr = `Partial Waiver Approved (-${simWaiverPercent}%)`;
        }
      }

      totalFeesCalculated += finalFee;

      itemizedBreakdown.push({
        typeCode: ft.code,
        typeName: ft.name,
        baseAmount: simBaseAmount,
        rate: appliedRate,
        method: methodLabel,
        calculated: baseFee,
        finalFee: finalFee,
        appliedWaiver: appliedWaiverStr
      });
    });

    // 2. Specialized dynamic Reservation Fee inject if selected
    if (includeReservation) {
      const reservationRate = 1.2;
      const reservationCalculated = Math.max(150, (simBaseAmount * reservationRate) / 100);
      totalFeesCalculated += reservationCalculated;
      itemizedBreakdown.push({
        typeCode: 'RESERVATION_FEE',
        typeName: 'Reservation Retention Fee',
        baseAmount: simBaseAmount,
        rate: reservationRate,
        method: 'Min_Max_Cap (1.2% or min 150 KES)',
        calculated: reservationCalculated,
        finalFee: reservationCalculated,
        appliedWaiver: 'Active Reservation Lock Enforced'
      });
    }

    const endTime = performance.now();
    const durationMs = Math.round((endTime - startTime) * 100) / 100;

    // Save logs and breakdown
    setSimulationLog({
      success: true,
      durationMs: durationMs || 0.5,
      totalFee: totalFeesCalculated,
      breakdown: itemizedBreakdown
    });

    // Write calculation results into client state
    const newCalcId = 'calc-' + generateId().substring(0, 8);
    const newCalculation = {
      id: newCalcId,
      transaction_id: 'tx-' + generateId().substring(0, 8),
      source_module: simSourceModule,
      total_base_amount: simBaseAmount,
      total_fees_calculated: totalFeesCalculated,
      currency: 'KES',
      calculated_at: new Date().toISOString(),
      calculated_by: currentUser?.email || 'System Admin'
    };

    const newCalculationItems = itemizedBreakdown.map((item, idx) => {
      const itemId = 'fci-' + generateId().substring(0, 8);
      return {
        id: itemId,
        fee_calculation_id: newCalcId,
        fee_type_id: dbState.rpfme_fee_types.find(ft => ft.code === item.typeCode)?.id || 'ft-escrow',
        fee_rule_id: 'rule-std',
        base_amount: simBaseAmount,
        applied_rate: item.rate,
        min_applied: false,
        max_applied: false,
        final_fee: item.finalFee,
        currency: 'KES',
        created_at: new Date().toISOString()
      };
    });

    const newRevenueAllocations = newCalculationItems.map(item => {
      const type = dbState.rpfme_fee_types.find(ft => ft.id === item.fee_type_id);
      return {
        id: 'ra-' + generateId().substring(0, 8),
        fee_calculation_item_id: item.id,
        allocation_target: type?.payee || 'Platform',
        target_id: type?.payee === 'Platform' ? 'platform-operating-wallet' : 'partner-wallet-ref',
        amount_allocated: item.final_fee,
        currency: 'KES',
        status: 'Distributed' as const,
        allocated_at: new Date().toISOString()
      };
    });

    // Audit Log Entry
    const auditEntry = {
      id: 'cal-aud-' + generateId().substring(0, 8),
      fee_calculation_id: newCalcId,
      execution_time_ms: Math.round(durationMs),
      is_success: true,
      error_message: null,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      rpfme_fee_calculations: [newCalculation, ...prev.rpfme_fee_calculations],
      rpfme_fee_calculation_items: [...prev.rpfme_fee_calculation_items, ...newCalculationItems],
      rpfme_revenue_allocations: [...prev.rpfme_revenue_allocations, ...newRevenueAllocations],
      rpfme_calculation_audit_logs: [auditEntry, ...prev.rpfme_calculation_audit_logs]
    }));
  };

  // Create new active fee rule
  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;

    const newRuleId = 'rule-' + generateId().substring(0, 8);
    const newRuleObj: RpfmeFeeRule = {
      id: newRuleId,
      fee_type_id: newRuleType,
      name: newRuleName,
      description: newRuleDescription,
      precedence: Number(newRulePrecedence),
      status: 'Active',
      effective_from: new Date().toISOString(),
      effective_to: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: currentUser?.email || 'finance_admin',
      updated_by: currentUser?.email || 'finance_admin'
    };

    const newCalcRuleObj = {
      id: 'cr-' + generateId().substring(0, 8),
      fee_rule_id: newRuleId,
      calculation_method: newRuleMethod,
      fixed_amount: newRuleMethod === 'Fixed' ? Number(newRuleFixed) : null,
      percentage_rate: newRuleMethod !== 'Fixed' ? Number(newRulePct) : null,
      min_fee_applied: newRuleMethod === 'Min_Max_Cap' ? Number(newRuleMin) : null,
      max_fee_applied: newRuleMethod === 'Min_Max_Cap' ? Number(newRuleMax) : null,
      currency: 'KES',
      created_at: new Date().toISOString()
    };

    const auditEntry = {
      id: 'aud-' + generateId().substring(0, 8),
      fee_rule_id: newRuleId,
      action_type: 'Create' as const,
      changed_by: currentUser?.email || 'finance_admin',
      changed_at: new Date().toISOString(),
      change_detail: `Created rule: ${newRuleName} with ${newRuleMethod} pricing method.`
    };

    setDbState(prev => ({
      ...prev,
      rpfme_fee_rules: [newRuleObj, ...prev.rpfme_fee_rules],
      rpfme_fee_calculation_rules: [newCalcRuleObj, ...prev.rpfme_fee_calculation_rules],
      rpfme_fee_rule_audit: [auditEntry, ...prev.rpfme_fee_rule_audit]
    }));

    // Reset Form
    setNewRuleName('');
    setNewRuleDescription('');
    setNewRulePrecedence(10);
    alert('Fee Rule successfully published and integrated into operational engine rules!');
  };

  // Toggle Rule Status (Active / Deprecated)
  const handleToggleRuleStatus = (ruleId: string) => {
    const currentRule = dbState.rpfme_fee_rules.find(r => r.id === ruleId);
    if (!currentRule) return;

    const targetStatus = currentRule.status === 'Active' ? 'Deprecated' : 'Active';

    const updatedRules = dbState.rpfme_fee_rules.map(r => {
      if (r.id === ruleId) {
        return { ...r, status: targetStatus, updated_at: new Date().toISOString() };
      }
      return r;
    });

    const statusHistoryObj = {
      id: 'fsh-' + generateId().substring(0, 8),
      fee_rule_id: ruleId,
      previous_status: currentRule.status,
      new_status: targetStatus,
      changed_by: currentUser?.email || 'finance_admin',
      reason: 'Manual toggle from Pricing & Fees Management Admin interface.',
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      rpfme_fee_rules: updatedRules,
      rpfme_fee_status_history: [statusHistoryObj, ...prev.rpfme_fee_status_history]
    }));
  };

  // Create Merchant Fee Agreement
  const handleCreateAgreement = (e: React.FormEvent) => {
    e.preventDefault();

    const newAgrId = 'mag-' + generateId().substring(0, 8);
    const newAgreement: RpfmeMerchantFeeAgreement = {
      id: newAgrId,
      merchant_id: newAgMerchant,
      agreement_number: 'SB-AGR-' + generateId().substring(0, 6).toUpperCase(),
      negotiated_escrow_fee_rate: Number(newAgEscrow),
      negotiated_merchant_success_rate: Number(newAgSuccess),
      negotiated_fixed_payout_fee: Number(newAgPayout),
      effective_from: new Date().toISOString(),
      effective_to: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year
      status: 'Approved',
      version: 1,
      approved_by: currentUser?.email || 'finance_admin',
      created_at: new Date().toISOString(),
      created_by: currentUser?.email || 'finance_admin'
    };

    setDbState(prev => ({
      ...prev,
      rpfme_merchant_fee_agreements: [newAgreement, ...prev.rpfme_merchant_fee_agreements]
    }));

    alert(`Commercial Agreement generated successfully for ${newAgMerchant}!`);
  };

  // Memos for Role Visibility Filtering & Custom Perspectives
  const filteredBreakdown = useMemo(() => {
    if (!simulationLog) return [];
    return simulationLog.breakdown.filter(item => {
      if (roleContext === 'Finance') return true;
      if (roleContext === 'Buyer') {
        return ['ESCROW_TRUST_FEE', 'PLATFORM_SVC_FEE', 'INSURANCE_PREMIUM', 'PICKER_INSPECTION_FEE', 'RESERVATION_FEE'].includes(item.typeCode);
      }
      if (roleContext === 'Merchant') {
        return ['MERCHANT_SUCCESS_FEE', 'PLATFORM_SVC_FEE', 'CHARGEBACK_PENALTY'].includes(item.typeCode);
      }
      if (roleContext === 'Courier') {
        return ['COURIER_COMMISSION', 'INSURANCE_PREMIUM'].includes(item.typeCode);
      }
      return true;
    });
  }, [simulationLog, roleContext]);

  const perspectiveTotals = useMemo(() => {
    if (!simulationLog) return { label: '', value: 0, itemsCount: 0 };
    
    if (roleContext === 'Buyer') {
      const buyerFeeSum = filteredBreakdown.reduce((sum, item) => sum + item.finalFee, 0);
      return {
        label: 'Total Checkout Payable (Product Base + Buyer Protective Fees)',
        value: simBaseAmount + buyerFeeSum,
        itemsCount: filteredBreakdown.length
      };
    }
    if (roleContext === 'Merchant') {
      const merchantFeeSum = filteredBreakdown.reduce((sum, item) => sum + item.finalFee, 0);
      return {
        label: 'Net Merchant Settlement (Sales Base - Platform Commission)',
        value: Math.max(0, simBaseAmount - merchantFeeSum),
        itemsCount: filteredBreakdown.length
      };
    }
    if (roleContext === 'Courier') {
      // Simulate standard base delivery trip fee
      const deliveryTripCharge = 500;
      const commissionItem = filteredBreakdown.find(item => item.typeCode === 'COURIER_COMMISSION');
      const commissionFee = commissionItem ? commissionItem.finalFee : (deliveryTripCharge * 0.05);
      return {
        label: 'Courier Net Delivery Earnings (Logistics Charge - System Cut)',
        value: Math.max(0, deliveryTripCharge - commissionFee),
        itemsCount: filteredBreakdown.length
      };
    }
    
    // Finance view
    return {
      label: 'Aggregate Combined Operational Fees (Platform Revenue + Insurers + Partners)',
      value: simulationLog.totalFee,
      itemsCount: filteredBreakdown.length
    };
  }, [simulationLog, filteredBreakdown, roleContext, simBaseAmount]);

  // Pre-calculated analytics
  const revenueSummaryData = useMemo(() => {
    const counts: Record<string, number> = {};
    dbState.rpfme_revenue_allocations.forEach(item => {
      counts[item.allocation_target] = (counts[item.allocation_target] || 0) + item.amount_allocated;
    });

    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [dbState.rpfme_revenue_allocations]);

  const totalRevenueCollected = useMemo(() => {
    return dbState.rpfme_fee_calculations.reduce((sum, calc) => sum + calc.total_fees_calculated, 0);
  }, [dbState.rpfme_fee_calculations]);

  const historicalCalculations = useMemo(() => {
    return dbState.rpfme_fee_calculations;
  }, [dbState.rpfme_fee_calculations]);

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-6 space-y-6 overflow-y-auto" id="revenue_pricing_engine_view">
      {/* Dynamic Module Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-pink-500 mb-1">
            <Layers className="h-5 w-5" />
            <span className="text-xs uppercase tracking-widest font-mono font-bold">Module 9 (Operational Engine)</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight font-sans">
            Revenue, Pricing & Fee Management Engine <span className="text-pink-500 text-sm font-semibold">(RPFME)</span>
          </h1>
          <p className="text-slate-400 text-sm max-w-3xl mt-1">
            Authoritative platform hub for dynamic automated fee calculators, multi-party revenue allocations, custom partner contracts, campaign waivers, and analytical auditing.
          </p>
        </div>

        {/* Global Stats Overview Badges */}
        <div className="flex flex-wrap gap-3">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-center gap-3">
            <div className="bg-pink-500/10 p-2 rounded-lg text-pink-500">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase text-slate-400 font-sans tracking-wider">Gross Fee Revenue</p>
              <p className="text-lg font-mono font-extrabold text-white">KES {totalRevenueCollected.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-center gap-3">
            <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-500">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase text-slate-400 font-sans tracking-wider">Active Fee Rules</p>
              <p className="text-lg font-mono font-extrabold text-white">{dbState.rpfme_fee_rules.filter(r => r.status === 'Active').length} Active</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigational Tabs */}
      <div className="flex flex-wrap border-b border-slate-800 gap-1 shrink-0">
        {[
          { id: 'simulation', name: 'Engine Simulator', icon: Play },
          { id: 'rules', name: 'Global Fee Rules catalogue', icon: Sliders },
          { id: 'agreements', name: 'Enterprise commercial Agreements', icon: UserCheck },
          { id: 'allocations', name: 'Split Ledger & Analytics', icon: TrendingUp },
          { id: 'settings', name: 'System Parameters', icon: FileText },
          { id: 'audit', name: 'Calculation Audit Logs', icon: ClipboardList }
        ].map(tab => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all border-t border-x cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-slate-950 border-slate-800 text-pink-500 border-b-2 border-b-pink-500'
                  : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <IconComponent className="h-4 w-4" />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* Primary Tab Panels Content Workspace */}
      <div className="flex-1 bg-slate-950/40 rounded-2xl border border-slate-800 p-6 min-h-[450px]">
        
        {/* TAB 1: CALCULATION ENGINE SIMULATOR */}
        {activeTab === 'simulation' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="simulator_tab_pane">
            
            {/* Simulation controls */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                  <Play className="h-4.5 w-4.5 text-pink-500" />
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">Configure Calculation Call</h3>
                </div>

                {/* Base transaction amount */}
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400">Total Transaction Checkout Base (KES)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-slate-400 text-xs font-bold">KES</span>
                    <input
                      type="number"
                      value={simBaseAmount}
                      onChange={(e) => setSimBaseAmount(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-12 pr-4 text-sm font-mono text-white focus:outline-none focus:border-pink-500"
                    />
                  </div>
                </div>

                {/* Merchant Selector */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400">Merchant Target</label>
                    <select
                      value={simMerchantId}
                      onChange={(e) => setSimMerchantId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-pink-500"
                    >
                      <option value="merchant-juma">Juma Wholesale Foods (Negotiated Agreement Active)</option>
                      <option value="merchant-wanjiku">Wanjiku Handcrafts (Negotiated Agreement Active)</option>
                      <option value="merchant-standard-none">Standard Retail Merchant (No Custom Agreement)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400">Trigger Module Source</label>
                    <select
                      value={simSourceModule}
                      onChange={(e) => setSimSourceModule(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-pink-500"
                    >
                      <option value="OMS">Order Management (OMS)</option>
                      <option value="ETOE">Escrow Engine (ETOE)</option>
                      <option value="MWFMS">Wallet Ledger (MWFMS)</option>
                    </select>
                  </div>
                </div>

                {/* Promotional Campaign code */}
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400">Apply Campaign Coupon / Promo</label>
                  <select
                    value={simPromoCode}
                    onChange={(e) => setSimPromoCode(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-pink-500"
                  >
                    <option value="">No Coupon Code Applied</option>
                    <option value="MIDMONTH5">MIDMONTH5 (Active Mid-Month Platform Waiver - 50% Success Fee)</option>
                    <option value="WELCOME100">WELCOME100 (Bonus Flat discount code)</option>
                  </select>
                </div>

                {/* Product Category and Cargo Insurance Configuration (New Dynamic Rules) */}
                <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-3">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400">Product Category</label>
                    <select
                      value={productCategory}
                      onChange={(e) => setProductCategory(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-pink-500"
                    >
                      <option value="GeneralGoods">General Retail Goods</option>
                      <option value="Electronics">Electronics (High-Risk Category)</option>
                      <option value="FreshFood">Fresh Foods & Produce</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400">Transit Insurance Cover</label>
                    <select
                      value={insuranceSelection}
                      onChange={(e) => setInsuranceSelection(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-pink-500"
                    >
                      <option value="Optional_Transit">Optional Cargo Transit Cover (0.5%)</option>
                      <option value="Mandatory_HighValue">Mandatory High-Value Security Cover (1.2%)</option>
                      <option value="None">No Cargo Protection Insurance (Declined)</option>
                    </select>
                  </div>
                </div>

                {/* Reservation opt-in selection */}
                <div className="flex items-center gap-2 border-t border-slate-800 pt-3">
                  <input
                    type="checkbox"
                    id="reservation_checkbox"
                    checked={includeReservation}
                    onChange={(e) => setIncludeReservation(e.target.checked)}
                    className="h-4 w-4 rounded bg-slate-900 border-slate-800 text-pink-500 focus:ring-pink-500 cursor-pointer"
                  />
                  <label htmlFor="reservation_checkbox" className="text-xs text-slate-300 font-semibold cursor-pointer">
                    Apply Reservation Hold Lock Fee (+1.2% / min 150 KES)
                  </label>
                </div>

                {/* Manual approvals / Waivers */}
                <div className="space-y-2 border-t border-slate-800 pt-3">
                  <label className="text-xs text-slate-400 font-semibold block">Manual Trust Fee Waiver (Requires Approver)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['None', 'Full', 'Partial'].map(wType => (
                      <button
                        key={wType}
                        onClick={() => setSimWaiverType(wType as any)}
                        className={`py-1.5 px-3 rounded-lg text-[11px] font-sans transition-all cursor-pointer ${
                          simWaiverType === wType
                            ? 'bg-pink-500 text-white font-bold'
                            : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {wType} Waiver
                      </button>
                    ))}
                  </div>

                  {simWaiverType === 'Partial' && (
                    <div className="space-y-1.5 mt-2 bg-slate-900/50 p-2.5 rounded-lg">
                      <label className="text-[10px] text-slate-400 block">Waiver Percentage Discount</label>
                      <input
                        type="range"
                        min="1"
                        max="99"
                        value={simWaiverPercent}
                        onChange={(e) => setSimWaiverPercent(Number(e.target.value))}
                        className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                      />
                      <span className="text-xs font-mono font-bold text-pink-500 block text-right">{simWaiverPercent}% Off Trust Fee</span>
                    </div>
                  )}
                </div>

                {/* Submit simulation button */}
                <button
                  onClick={handleRunSimulation}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-pink-600 hover:bg-pink-500 active:bg-pink-700 rounded-xl text-white text-xs font-bold shadow-md transition-all cursor-pointer mt-2"
                >
                  <Play className="h-4 w-4" />
                  <span>Execute RPFME Calculation Call</span>
                </button>
              </div>

              {/* Informational constraint card */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex gap-3 text-slate-400 text-xs leading-relaxed">
                <ShieldCheck className="h-5 w-5 text-pink-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-300">Authoritative Sandbox Enforcement</h4>
                  <p className="mt-1">
                    No third-party application modules may hard-code pricing. Doing so breaks compliance logs. All checkouts securely request fees from this unified API gateway.
                  </p>
                </div>
              </div>
            </div>

            {/* Simulation output logs visualizer */}
            <div className="lg:col-span-7 space-y-6">
              {simulationLog ? (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                      <div>
                        <h4 className="text-sm font-bold text-white">Calculation Complete (Immutable Records Logged)</h4>
                        <span className="text-[10px] text-slate-500 font-mono font-semibold">EXECUTION_DURATION: {simulationLog.durationMs}ms</span>
                      </div>
                    </div>
                    <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] px-2 py-0.5 rounded-md font-bold uppercase">SUCCESS</span>
                  </div>

                  {/* Context Role Selector for Visibility Confidentiality Demonstration */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 shadow-inner">
                    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                      <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5 shrink-0">
                        <Lock className="h-4 w-4 text-pink-500" />
                        Confidential Visibility Filter
                      </span>
                      <div className="flex flex-wrap bg-slate-950 p-1 rounded-lg border border-slate-800 text-[10px] gap-1">
                        {[
                          { id: 'Finance', label: 'Finance (Unrestricted)' },
                          { id: 'Buyer', label: 'Buyer Perspective' },
                          { id: 'Merchant', label: 'Merchant Perspective' },
                          { id: 'Courier', label: 'Courier Perspective' }
                        ].map((role) => (
                          <button
                            key={role.id}
                            type="button"
                            onClick={() => setRoleContext(role.id as any)}
                            className={`px-2.5 py-1 rounded transition-colors font-semibold cursor-pointer ${
                              roleContext === role.id
                                ? 'bg-pink-600 text-white font-bold'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {role.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400 font-sans leading-relaxed border-t border-slate-800/60 pt-2">
                      {roleContext === 'Finance' && '💡 Finance and Authorized Executives have unrestricted access to examine complete checkout splits, insurer premiums, payment processor fees (PSP), and reserve allocations.'}
                      {roleContext === 'Buyer' && '🔒 Buyer Checkout View hides internal success commissions, merchant processing details, and PSP/Bank settlement allocations. Buyers see only protective escrow trust cuts and cargo insurance premiums.'}
                      {roleContext === 'Merchant' && '🔒 Merchant Success View keeps platform escrow trust fees and internal buyer allocations hidden. Merchants see gross checkout sales and the commercial success commission deductions.'}
                      {roleContext === 'Courier' && '🔒 Courier View restricts details of merchant and platform customer fees. Logistics dispatchers see delivery charges and standard courier commission withholdings.'}
                    </p>
                  </div>

                  {/* Summary of calculation */}
                  <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4.5 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase text-slate-400 font-sans tracking-wide font-bold">{perspectiveTotals.label}</p>
                      <h4 className="text-2xl font-mono font-extrabold text-pink-500 mt-1">
                        KES {perspectiveTotals.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </h4>
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] uppercase text-slate-400 font-sans">Perspective View</p>
                      <span className="bg-slate-800 text-slate-200 text-[10px] font-mono px-2.5 py-1 rounded-lg inline-block mt-1 font-bold">
                        {roleContext}_VIEW
                      </span>
                    </div>
                  </div>

                  {/* Itemized breakdowns table */}
                  <div className="space-y-3">
                    <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wide">Authorized Breakdown Items</h5>
                    <div className="border border-slate-800 rounded-xl overflow-hidden">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-900 text-slate-400 font-mono text-[10px] uppercase border-b border-slate-800">
                            <th className="p-3">Fee Type</th>
                            <th className="p-3 text-right">Base Amount</th>
                            <th className="p-3 text-right">Applied Rate / Method</th>
                            <th className="p-3 text-right">Final Fee</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                          {filteredBreakdown.length > 0 ? (
                            filteredBreakdown.map((item, idx) => (
                              <tr key={idx} className="hover:bg-slate-900/20">
                                <td className="p-3">
                                  <div className="font-bold text-slate-200">{item.typeName}</div>
                                  <div className="text-[10px] text-slate-500 font-mono uppercase">{item.typeCode}</div>
                                </td>
                                <td className="p-3 text-right font-mono text-slate-300">KES {item.baseAmount.toLocaleString()}</td>
                                <td className="p-3 text-right">
                                  <div className="font-mono text-slate-200">
                                    {item.rate ? (item.typeCode.includes('TRUST') || item.typeCode.includes('MERCHANT') ? `${item.rate}%` : `KES ${item.rate}`) : 'N/A'}
                                  </div>
                                  <div className="text-[10px] text-pink-400 font-semibold italic">{item.method}</div>
                                </td>
                                <td className="p-3 text-right font-mono text-pink-500 font-bold">
                                  KES {item.finalFee.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  {item.appliedWaiver !== 'None' && (
                                    <span className="block text-[9px] text-emerald-400 font-sans font-semibold mt-0.5">{item.appliedWaiver}</span>
                                  )}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={4} className="p-8 text-center text-slate-500 italic">
                                No fee structures are mapped to this role perspective. Confidentially hidden.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Auto-allocated splits visual bar */}
                  {filteredBreakdown.length > 0 && (
                    <div className="space-y-3 pt-3 border-t border-slate-800/80">
                      <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wide">Automated Split Ledger Allocations</h5>
                      <div className="flex h-3 rounded-full overflow-hidden bg-slate-900">
                        {filteredBreakdown.map((item, idx) => (
                          <div
                            key={idx}
                            style={{ width: `${(item.finalFee / (perspectiveTotals.value || 1)) * 100}%`, backgroundColor: COLORS[idx % COLORS.length] }}
                            className="h-full"
                            title={`${item.typeName}: ${Math.round((item.finalFee / (perspectiveTotals.value || 1)) * 100)}%`}
                          />
                        ))}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {filteredBreakdown.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-[10px] text-slate-400 font-sans">
                            <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                            <span className="truncate">{item.typeName}: <strong>{Math.round((item.finalFee / (simulationLog.totalFee || 1)) * 100)}%</strong></span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-slate-950/20 border border-dashed border-slate-800 rounded-2xl h-full flex flex-col items-center justify-center p-8 text-center min-h-[350px]">
                  <Play className="h-10 w-10 text-slate-600 animate-pulse mb-3" />
                  <h4 className="text-slate-300 font-sans font-bold">Awaiting Simulation Configuration</h4>
                  <p className="text-xs text-slate-500 max-w-sm mt-1">
                    Select values on the left panel and click "Execute RPFME Calculation Call" to run real-time multi-party algorithm evaluation with detailed logs.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: GLOBAL FEE RULES CATALOGUE */}
        {activeTab === 'rules' && (
          <div className="space-y-6" id="fee_rules_tab_pane">
            
            {/* Header filters and search */}
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search rules, codes, payer or payee parameters..."
                  value={ruleSearch}
                  onChange={(e) => setRuleSearch(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-9 pr-4 text-xs font-sans focus:outline-none focus:border-pink-500 text-slate-100"
                />
              </div>

              {/* Add rule button */}
              <button
                onClick={() => {
                  const el = document.getElementById('new_rule_builder_card');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex items-center justify-center gap-1.5 py-2 px-3 bg-pink-600 hover:bg-pink-500 text-white rounded-lg text-xs font-semibold shadow-md transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Build New Fee Rule</span>
              </button>
            </div>

            {/* Rules list */}
            <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-slate-400 font-mono text-[10px] uppercase border-b border-slate-800">
                    <th className="p-3">Fee Specification</th>
                    <th className="p-3">Calculation Details</th>
                    <th className="p-3 text-center">Precedence Code</th>
                    <th className="p-3 text-center">Audit Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {dbState.rpfme_fee_rules
                    .filter(r => r.name.toLowerCase().includes(ruleSearch.toLowerCase()) || r.description?.toLowerCase().includes(ruleSearch.toLowerCase()))
                    .map((rule) => {
                      const feeType = dbState.rpfme_fee_types.find(ft => ft.id === rule.fee_type_id);
                      const calcDetail = dbState.rpfme_fee_calculation_rules.find(cr => cr.fee_rule_id === rule.id);

                      return (
                        <tr key={rule.id} className="hover:bg-slate-900/40">
                          <td className="p-3 space-y-1">
                            <div className="font-bold text-slate-200">{rule.name}</div>
                            <p className="text-slate-500 text-[11px] font-sans">{rule.description}</p>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              <span className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded text-[9px] font-mono uppercase">
                                Payer: {feeType?.payer}
                              </span>
                              <span className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded text-[9px] font-mono uppercase">
                                Payee: {feeType?.payee}
                              </span>
                              <span className="bg-pink-900/20 text-pink-400 px-1.5 py-0.5 rounded text-[9px] font-mono">
                                CODE: {feeType?.code}
                              </span>
                            </div>
                          </td>

                          <td className="p-3">
                            {calcDetail ? (
                              <div className="space-y-0.5 font-sans">
                                <div className="text-slate-200 font-semibold">{calcDetail.calculation_method}</div>
                                <div className="text-pink-400 font-mono text-[11px]">
                                  {calcDetail.calculation_method === 'Fixed' && `Flat KES ${calcDetail.fixed_amount}`}
                                  {calcDetail.calculation_method === 'Percentage' && `${calcDetail.percentage_rate}% of transactional base`}
                                  {calcDetail.calculation_method === 'Min_Max_Cap' && `${calcDetail.percentage_rate}% (Min KES ${calcDetail.min_fee_applied} / Max KES ${calcDetail.max_fee_applied})`}
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-600 italic">No calc formula mapped</span>
                            )}
                          </td>

                          <td className="p-3 text-center font-mono font-bold text-slate-300">
                            {rule.precedence}
                          </td>

                          <td className="p-3 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                              rule.status === 'Active'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-red-500/10 text-red-400 border border-red-500/20'
                            }`}>
                              {rule.status}
                            </span>
                          </td>

                          <td className="p-3 text-right">
                            <button
                              onClick={() => handleToggleRuleStatus(rule.id)}
                              className={`py-1 px-2 rounded font-sans text-[10px] font-bold cursor-pointer transition-colors ${
                                rule.status === 'Active'
                                  ? 'bg-red-900/30 text-red-400 hover:bg-red-900/50'
                                  : 'bg-emerald-900/30 text-emerald-400 hover:bg-emerald-900/50'
                              }`}
                            >
                              {rule.status === 'Active' ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>

            {/* Form Builder to Add New Rule */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 space-y-4" id="new_rule_builder_card">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Sliders className="h-4.5 w-4.5 text-pink-500" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">Build New Versioned Fee Rule</h3>
              </div>

              <form onSubmit={handleCreateRule} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                <div className="space-y-1.5">
                  <label className="text-slate-400 block">Rule Descriptor Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Standard Courier Transit Overhead Cut"
                    value={newRuleName}
                    onChange={(e) => setNewRuleName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-pink-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 block">Target Fee Type (Subcategory code)</label>
                  <select
                    value={newRuleType}
                    onChange={(e) => setNewRuleType(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-pink-500"
                  >
                    {dbState.rpfme_fee_types.map(ft => (
                      <option key={ft.id} value={ft.id}>{ft.name} ({ft.code})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 block">Calculation Method</label>
                  <select
                    value={newRuleMethod}
                    onChange={(e) => setNewRuleMethod(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-pink-500"
                  >
                    <option value="Fixed">Fixed Amount Formula</option>
                    <option value="Percentage">Percentage Calculation</option>
                    <option value="Min_Max_Cap">Percentage with Min/Max boundaries</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 block">Execution Priority Precedence (1-100)</label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    value={newRulePrecedence}
                    onChange={(e) => setNewRulePrecedence(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-pink-500"
                  />
                </div>

                {/* Method specific inputs */}
                {newRuleMethod === 'Fixed' && (
                  <div className="space-y-1.5 col-span-2">
                    <label className="text-slate-400 block">Fixed Charge Amount (KES)</label>
                    <input
                      type="number"
                      value={newRuleFixed}
                      onChange={(e) => setNewRuleFixed(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-pink-500"
                    />
                  </div>
                )}

                {newRuleMethod !== 'Fixed' && (
                  <div className={`space-y-1.5 ${newRuleMethod === 'Percentage' ? 'col-span-2' : ''}`}>
                    <label className="text-slate-400 block">Percentage Rate Coefficient (%)</label>
                    <input
                      type="text"
                      placeholder="e.g. 2.5"
                      value={newRulePct}
                      onChange={(e) => setNewRulePct(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-pink-500 font-mono"
                    />
                  </div>
                )}

                {newRuleMethod === 'Min_Max_Cap' && (
                  <div className="grid grid-cols-2 gap-3 col-span-2 bg-slate-900/40 p-3 rounded-lg border border-slate-800/80">
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 block">Minimum Floor applied (KES)</label>
                      <input
                        type="number"
                        value={newRuleMin}
                        onChange={(e) => setNewRuleMin(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg py-1.5 px-3 text-white font-mono"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400 block">Maximum Cap applied (KES)</label>
                      <input
                        type="number"
                        value={newRuleMax}
                        onChange={(e) => setNewRuleMax(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg py-1.5 px-3 text-white font-mono"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5 col-span-2">
                  <label className="text-slate-400 block">Rule Change Description Audit Summary</label>
                  <textarea
                    rows={2}
                    value={newRuleDescription}
                    onChange={(e) => setNewRuleDescription(e.target.value)}
                    placeholder="Provide version update description to fulfill regulatory audit guidelines..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-pink-500"
                  />
                </div>

                <div className="col-span-2 pt-2 text-right">
                  <button
                    type="submit"
                    className="py-2.5 px-5 bg-pink-600 hover:bg-pink-500 text-white rounded-xl text-xs font-bold shadow-md transition-colors cursor-pointer"
                  >
                    Publish Rule & Write Audit Version
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: ENTERPRISE COMMERCIAL AGREEMENTS */}
        {activeTab === 'agreements' && (
          <div className="space-y-6" id="merchant_agreements_tab_pane">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Agreements display checklist */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wide">Negotiated Enterprise Agreements</h4>
                  <span className="text-[10px] text-slate-500 font-mono">{dbState.rpfme_merchant_fee_agreements.length} Active Contracts</span>
                </div>

                <div className="space-y-3">
                  {dbState.rpfme_merchant_fee_agreements.map((agr) => {
                    const merchantName = agr.merchant_id === 'merchant-juma' ? 'Juma Wholesale Foods' : agr.merchant_id === 'merchant-wanjiku' ? 'Wanjiku Handcrafts' : agr.merchant_id;
                    return (
                      <div key={agr.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3 relative overflow-hidden">
                        <div className="absolute right-0 top-0 bg-pink-500/10 border-l border-b border-slate-800 text-pink-500 text-[9px] font-mono font-extrabold py-1 px-2 rounded-bl-lg">
                          CONTRACT APPROVED
                        </div>

                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-slate-200">{merchantName}</h4>
                          <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
                            <span>REF_NUMBER: {agr.agreement_number}</span>
                            <span className="text-slate-600">•</span>
                            <span>VERSION: {agr.version}</span>
                          </div>
                        </div>

                        {/* Agreement negotiated items */}
                        <div className="grid grid-cols-3 gap-2 bg-slate-900/40 p-3 rounded-lg border border-slate-800/60 font-mono text-center">
                          <div>
                            <p className="text-[9px] text-slate-500 font-sans uppercase">Escrow Rate</p>
                            <span className="text-xs font-bold text-white mt-0.5 block">{agr.negotiated_escrow_fee_rate}%</span>
                          </div>
                          <div>
                            <p className="text-[9px] text-slate-500 font-sans uppercase">Success Fee</p>
                            <span className="text-xs font-bold text-white mt-0.5 block">{agr.negotiated_merchant_success_rate}%</span>
                          </div>
                          <div>
                            <p className="text-[9px] text-slate-500 font-sans uppercase">Payout Fee</p>
                            <span className="text-xs font-bold text-white mt-0.5 block">KES {agr.negotiated_fixed_payout_fee}</span>
                          </div>
                        </div>

                        {/* timelines */}
                        <div className="flex justify-between items-center text-[10px] text-slate-500 font-sans pt-1">
                          <span>Effective: <strong>{new Date(agr.effective_from).toLocaleDateString()}</strong></span>
                          <span>Approved By: <strong>{agr.approved_by}</strong></span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Create Custom agreement card */}
              <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                  <UserCheck className="h-4.5 w-4.5 text-pink-500" />
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">Generate Enterprise Contract</h3>
                </div>

                <form onSubmit={handleCreateAgreement} className="space-y-4 text-xs font-sans">
                  <div className="space-y-1.5">
                    <label className="text-slate-400 block">Select Merchant Account</label>
                    <select
                      value={newAgMerchant}
                      onChange={(e) => setNewAgMerchant(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white"
                    >
                      <option value="merchant-juma">Juma Wholesale Foods</option>
                      <option value="merchant-wanjiku">Wanjiku Handcrafts</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 block">Custom Escrow Fee Rate (%)</label>
                    <input
                      type="text"
                      value={newAgEscrow}
                      onChange={(e) => setNewAgEscrow(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 block">Custom Success Commission Rate (%)</label>
                    <input
                      type="text"
                      value={newAgSuccess}
                      onChange={(e) => setNewAgSuccess(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 block">Custom Fixed Settlement Payout Fee (KES)</label>
                    <input
                      type="number"
                      value={newAgPayout}
                      onChange={(e) => setNewAgPayout(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-white font-mono"
                    />
                  </div>

                  <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800/80 flex gap-2 text-slate-400 leading-normal text-[11px]">
                    <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                    <p>
                      Creating a contract immediately replaces default global calculation thresholds for this specific merchant across checkout runs.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 bg-pink-600 hover:bg-pink-500 text-white rounded-xl text-xs font-bold shadow-md transition-colors cursor-pointer"
                  >
                    Approve & Save Enterprise Contract
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: REVENUE SPLIT LEDGER & ANALYTICS */}
        {activeTab === 'allocations' && (
          <div className="space-y-6" id="revenue_analytics_tab_pane">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Allocation Split pie chart */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wide">Revenue Allocation Splits</h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={revenueSummaryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {revenueSummaryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip formatter={(val: number) => `KES ${val.toLocaleString()}`} />
                      <ChartLegend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Revenue list table */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
                <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wide">Historical Revenue Disbursements</h4>
                <div className="overflow-y-auto max-h-64 border border-slate-800 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-slate-400 font-mono text-[10px] uppercase border-b border-slate-800">
                        <th className="p-2.5">Recipient Target</th>
                        <th className="p-2.5 text-right">Disbursed Amount</th>
                        <th className="p-2.5 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {dbState.rpfme_revenue_allocations.map((alloc) => (
                        <tr key={alloc.id} className="hover:bg-slate-900/30">
                          <td className="p-2.5 font-sans">
                            <span className="font-bold text-slate-200">{alloc.allocation_target}</span>
                            <span className="block text-[9px] text-slate-500 font-mono uppercase">{alloc.id}</span>
                          </td>
                          <td className="p-2.5 text-right font-mono font-bold text-slate-300">
                            KES {alloc.amount_allocated.toLocaleString()}
                          </td>
                          <td className="p-2.5 text-center">
                            <span className="bg-emerald-500/10 text-emerald-400 font-mono text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">
                              {alloc.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SYSTEM PARAMETERS & ROUNDING */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8" id="parameters_settings_tab_pane">
            
            {/* Global Settings table */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wide">Global Parameter Matrix</h4>
              <div className="space-y-4 text-xs font-sans">
                {dbState.rpfme_fee_engine_settings.map((setting) => (
                  <div key={setting.id} className="border-b border-slate-800 pb-3 flex justify-between items-center gap-4">
                    <div>
                      <span className="font-mono font-bold text-pink-500 block uppercase">{setting.setting_key}</span>
                      <span className="text-[11px] text-slate-500 mt-0.5 block">{setting.description}</span>
                    </div>
                    <span className="bg-slate-900 border border-slate-800 text-slate-200 px-3 py-1.5 rounded-lg font-mono font-bold">
                      {setting.setting_value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Currency rounding rules block */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wide">Rounding Precision Settings</h4>
              <div className="space-y-4 text-xs font-sans">
                {dbState.rpfme_fee_rounding_rules.map((rule) => (
                  <div key={rule.id} className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 flex justify-between items-center">
                    <div>
                      <span className="font-mono font-extrabold text-slate-200 text-sm block">{rule.currency} Ruleset</span>
                      <span className="text-[11px] text-slate-400 block mt-0.5">Decimal Precision: {rule.decimal_places} Places</span>
                    </div>
                    <span className="bg-pink-500/10 border border-pink-500/20 text-pink-500 text-xs font-semibold px-2.5 py-1 rounded-lg">
                      {rule.rounding_method}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: AUDIT TRAIL LOGS */}
        {activeTab === 'audit' && (
          <div className="space-y-4" id="audit_trail_tab_pane">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wide">Failsafe Audit Logs Matrix</h4>
              <span className="text-[10px] text-slate-500 font-mono">{dbState.rpfme_fee_rule_audit.length} Audit Trails Captured</span>
            </div>

            <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-slate-400 font-mono text-[10px] uppercase border-b border-slate-800">
                    <th className="p-3">Audit Reference ID</th>
                    <th className="p-3">Rule Reference</th>
                    <th className="p-3">Action Type</th>
                    <th className="p-3">Timestamp Date</th>
                    <th className="p-3">Changed By</th>
                    <th className="p-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {dbState.rpfme_fee_rule_audit.map((aud) => (
                    <tr key={aud.id} className="hover:bg-slate-900/30">
                      <td className="p-3 font-mono font-bold text-slate-400">{aud.id}</td>
                      <td className="p-3 font-mono text-slate-300">{aud.fee_rule_id}</td>
                      <td className="p-3">
                        <span className="bg-pink-500/10 text-pink-400 font-mono text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">
                          {aud.action_type}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-slate-400">
                        {new Date(aud.changed_at).toLocaleString()}
                      </td>
                      <td className="p-3 text-slate-300">{aud.changed_by}</td>
                      <td className="p-3 text-right text-slate-400 text-[11px]">
                        {aud.change_detail}
                      </td>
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
