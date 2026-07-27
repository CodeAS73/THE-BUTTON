/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { DbState } from './types';
import { getInitialDbState } from './data/seedData';
import DashboardStats from './components/DashboardStats';
import ErdViewer from './components/ErdViewer';
import DataDictionaryViewer from './components/DataDictionaryViewer';
import SchemaExplorer from './components/SchemaExplorer';
import IamSimulator from './components/IamSimulator';
import MerchantManagementSystem from './components/MerchantManagementSystem';
import BuyerManagementSystem from './components/BuyerManagementSystem';
import ProductInformationManagement from './components/ProductInformationManagement';
import OrderManagementSystem from './components/OrderManagementSystem';
import EscrowTrustOrchestration from './components/EscrowTrustOrchestration';
import MultiWalletManagementSystem from './components/MultiWalletManagementSystem';
import TransactionManagementOrchestration from './components/TransactionManagementOrchestration';
import RevenuePricingFeeManagement from './components/RevenuePricingFeeManagement';
import LogisticsPartnerManagement from './components/LogisticsPartnerManagement';
import DriverRiderManagementSystem from './components/DriverRiderManagementSystem';
import IndependentInspectionPickerManagement from './components/IndependentInspectionPickerManagement';
import IdentityVerificationSystem from './components/IdentityVerificationSystem';
import CommunicationMessagingOrchestration from './components/CommunicationMessagingOrchestration';
import EnterpriseNotificationManagement from './components/EnterpriseNotificationManagement';
import TrustReputationRatingIntelligence from './components/TrustReputationRatingIntelligence';
import EnterpriseComplaintCaseResolution from './components/EnterpriseComplaintCaseResolution';
import AiGovernancePlatform from './components/AiGovernancePlatform';
import FraudDetectionIntelligenceEngine from './components/FraudDetectionIntelligenceEngine';
import { PrivilegedAccessManagement } from './components/PrivilegedAccessManagement';
import AuthorizationPermissionManagement from './components/AuthorizationPermissionManagement';
import DynamicConfigurationManagement from './components/DynamicConfigurationManagement';
import EnterpriseReportingBiPlatform from './components/EnterpriseReportingBiPlatform';
import ExecutiveIntelligenceCommandCenter from './components/ExecutiveIntelligenceCommandCenter';
import MerchantPortal from './components/MerchantPortal';
import AdminPortal from './components/AdminPortal';
import BuyerPortal from './components/BuyerPortal';
import CourierPortal from './components/CourierPortal';
import AiModulesCenter from './components/AiModulesCenter';
import SupabaseBackendSyncStatus from './components/SupabaseBackendSyncStatus';
import { logUserAction } from './lib/actionLogger';
import { Database, Building, ShieldCheck, BookOpen, FileCode, Sliders, LayoutDashboard, Compass, Store, Users, Package, ShoppingBag, ShieldAlert, Coins, Activity, TrendingUp, Truck, Shield, MessageSquare, Bell, Scale, Cpu, Key, ToggleLeft, BarChart3, Sparkles } from 'lucide-react';

export default function App() {
  const [dbState, setDbStateRaw] = useState(getInitialDbState());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'erd' | 'dictionary' | 'schema' | 'simulator' | 'mms' | 'bms' | 'pim' | 'oms' | 'etoe' | 'mwfms' | 'tmos' | 'rpfme' | 'lpms' | 'drms' | 'iipms' | 'ivotas' | 'cmoe' | 'enms' | 'trrie' | 'eccrms' | 'agaodip' | 'fdie' | 'eagpam' | 'eappm' | 'edcsfmp' | 'erbidsp' | 'eicc' | 'merchant_portal' | 'admin_portal' | 'buyer_portal' | 'courier_portal' | 'ai_modules'>('buyer_portal');
  const [lastAction, setLastAction] = useState<{ type: string; module: string; time: string; details?: any } | null>(null);

  // Supabase synchronized setDbState wrapper
  const setDbState: React.Dispatch<React.SetStateAction<DbState>> = useCallback((action) => {
    setDbStateRaw(prevState => {
      const nextState = typeof action === 'function' ? action(prevState) : action;
      
      // Auto-log state action to Supabase
      const timestamp = new Date().toLocaleTimeString();
      const actionObj = {
        type: 'STATE_MUTATION',
        module: activeTab.toUpperCase(),
        time: timestamp,
        details: {
          active_tab: activeTab,
          merchants_count: nextState.merchants?.length || 0,
          orders_count: nextState.oms_orders?.length || 0,
          products_count: nextState.merchant_products?.length || 0,
          escrows_count: nextState.escrow_records?.length || 0,
        }
      };
      setLastAction(actionObj);
      logUserAction(actionObj.type, actionObj.module, 'Operator', actionObj.details);

      return nextState;
    });
  }, [activeTab]);

  const handleTabChange = (tab: typeof activeTab) => {
    setActiveTab(tab);
    const timestamp = new Date().toLocaleTimeString();
    const actionObj = {
      type: 'TAB_NAVIGATION',
      module: tab.toUpperCase(),
      time: timestamp,
      details: { tab }
    };
    setLastAction(actionObj);
    logUserAction(actionObj.type, actionObj.module, 'Operator', actionObj.details);
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-900 font-sans overflow-hidden antialiased" id="main_app_layout">
      {/* Sleek Sidebar Navigation Area */}
      <aside className="w-64 bg-slate-900 flex flex-col text-slate-300 border-r border-slate-800 shrink-0">
        {/* Sidebar Header Brand */}
        <div className="p-6 flex items-center gap-3 border-b border-slate-800 shrink-0">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-white text-sm shrink-0">
            SB
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-white tracking-tight text-sm">Safe Buy Platform</span>
            <span className="text-[10px] text-indigo-400 font-medium font-sans">Identity & Core v1.0</span>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {/* Section 0: Admin Operations Portal (EOP) */}
          <div className="text-[10px] uppercase tracking-wider text-indigo-400 font-bold px-3 mb-2 mt-2">
            Enterprise Operations Portal
          </div>
          <button
            onClick={() => setActiveTab('admin_portal')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'admin_portal'
                ? 'bg-indigo-600 text-white font-bold shadow-xs'
                : 'text-indigo-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Building className="h-4 w-4 shrink-0 text-indigo-300" />
            <span className="font-semibold text-white">Admin Operations Portal</span>
          </button>

          <button
            onClick={() => setActiveTab('buyer_portal')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'buyer_portal'
                ? 'bg-indigo-600 text-white font-bold shadow-xs'
                : 'text-indigo-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0 text-indigo-300" />
            <span className="font-semibold text-white">Buyer Operations Portal</span>
          </button>

          <button
            onClick={() => setActiveTab('courier_portal')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'courier_portal'
                ? 'bg-indigo-600 text-white font-bold shadow-xs'
                : 'text-indigo-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Truck className="h-4 w-4 shrink-0 text-indigo-300" />
            <span className="font-semibold text-white">Courier Operations Portal</span>
          </button>

          {/* Section 1: Identity & Core */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mb-2 mt-2">
            Identity & Core
          </div>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            <span>Dashboard Metrics</span>
          </button>
          
          <button
            onClick={() => setActiveTab('simulator')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'simulator'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Sliders className="h-4 w-4 shrink-0" />
            <span>Live CDC Simulator</span>
          </button>

          {/* Section 2: Security & RBAC */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Database & Schema
          </div>
          <button
            onClick={() => setActiveTab('erd')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'erd'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Database className="h-4 w-4 shrink-0" />
            <span>Interactive ERD</span>
          </button>
          
          <button
            onClick={() => setActiveTab('dictionary')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'dictionary'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>Data Dictionary</span>
          </button>

          {/* Section 3: Enterprise Governance */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Enterprise Governance
          </div>
          <button
            onClick={() => setActiveTab('schema')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'schema'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <FileCode className="h-4 w-4 shrink-0" />
            <span>Supabase SQL Schemas</span>
          </button>

          {/* Section 4: Merchant Management (MMS) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Merchant Lifecycle (MMS)
          </div>
          <button
            onClick={() => setActiveTab('mms')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'mms'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Store className="h-4 w-4 shrink-0" />
            <span>MMS Operations Desk</span>
          </button>
          <button
            onClick={() => setActiveTab('merchant_portal')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'merchant_portal'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Store className="h-4 w-4 shrink-0 text-indigo-400" />
            <span className="font-semibold text-white">Merchant Portal Desk</span>
          </button>

          {/* Section 5: Buyer Management (BMS) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Buyer Lifecycle (BMS)
          </div>
          <button
            onClick={() => setActiveTab('bms')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'bms'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Users className="h-4 w-4 shrink-0" />
            <span>BMS Operations Desk</span>
          </button>

          {/* Section 6: Product Lifecycle (PIM) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Product Lifecycle (PIM)
          </div>
          <button
            onClick={() => setActiveTab('pim')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'pim'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Package className="h-4 w-4 shrink-0" />
            <span>PIM Operations Desk</span>
          </button>

          {/* Section 7: Order Lifecycle (OMS) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Order Lifecycle (OMS)
          </div>
          <button
            onClick={() => setActiveTab('oms')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'oms'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" />
            <span>OMS Operations Desk</span>
          </button>

          {/* Section 8: Escrow Lifecycle (ETOE) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Escrow Lifecycle (ETOE)
          </div>
          <button
            onClick={() => setActiveTab('etoe')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'etoe'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>ETOE Operations Desk</span>
          </button>

          {/* Section 9: Multi-Wallet (MWFMS) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Wallet & Ledger (MWFMS)
          </div>
          <button
            onClick={() => setActiveTab('mwfms')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'mwfms'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Coins className="h-4 w-4 shrink-0" />
            <span>MWFMS Operations Desk</span>
          </button>

          {/* Section 10: Transaction Orchestration (TMOS) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Transaction Orchestration (TMOS)
          </div>
          <button
            onClick={() => setActiveTab('tmos')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'tmos'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Activity className="h-4 w-4 shrink-0" />
            <span>TMOS Operations Desk</span>
          </button>

          {/* Section 11: Revenue & Pricing Engine (RPFME) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Pricing & Revenue (RPFME)
          </div>
          <button
            onClick={() => setActiveTab('rpfme')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'rpfme'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <TrendingUp className="h-4 w-4 shrink-0 text-pink-500" />
            <span>RPFME Operations Desk</span>
          </button>

          {/* Section 12: Logistics & Fleets (LPMS) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Logistics & Fleets (LPMS)
          </div>
          <button
            onClick={() => setActiveTab('lpms')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'lpms'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Truck className="h-4 w-4 shrink-0 text-teal-400" />
            <span>LPMS Operations Desk</span>
          </button>

          {/* Section 13: Drivers & Riders (DRMS) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Drivers & Riders (DRMS)
          </div>
          <button
            onClick={() => setActiveTab('drms')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'drms'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Users className="h-4 w-4 shrink-0 text-fuchsia-400" />
            <span>DRMS Operations Desk</span>
          </button>

          {/* Section 14: Pickers & Inspectors (IIPMS) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Independent Inspections (IIPMS)
          </div>
          <button
            onClick={() => setActiveTab('iipms')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'iipms'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>IIPMS Operations Desk</span>
          </button>

          {/* Section 15: Identity Verification (IVOTAS) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Identity & MFA (IVOTAS)
          </div>
          <button
            onClick={() => setActiveTab('ivotas')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'ivotas'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Shield className="h-4 w-4 shrink-0 text-blue-400" />
            <span>IVOTAS Operations Desk</span>
          </button>

          {/* Section 16: Communication Orchestration (CMOE) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Messaging & Rules (CMOE)
          </div>
          <button
            onClick={() => setActiveTab('cmoe')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'cmoe'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <MessageSquare className="h-4 w-4 shrink-0 text-amber-400" />
            <span>CMOE Operations Desk</span>
          </button>

          {/* Section 15: Enterprise Notification Management (ENMS) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Notifications (ENMS)
          </div>
          <button
            onClick={() => setActiveTab('enms')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'enms'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Bell className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>ENMS Operations Desk</span>
          </button>

          {/* Section 16: Trust, Reputation & Rating Intelligence (TRRIE) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Trust & Reputation (TRRIE)
          </div>
          <button
            onClick={() => setActiveTab('trrie')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'trrie'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>TRRIE Operations Desk</span>
          </button>

          {/* Section 17: Enterprise Complaint, Case & Resolution (ECCRMS) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Complaints & Cases (ECCRMS)
          </div>
          <button
            onClick={() => setActiveTab('eccrms')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'eccrms'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Scale className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>ECCRMS Case Desk</span>
          </button>

          {/* Section 18: AI Governance & Decision Intelligence (AGAODIP) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            AI Governance & Agents (AGAODIP)
          </div>
          <button
            onClick={() => setActiveTab('agaodip')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'agaodip'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Cpu className="h-4 w-4 shrink-0 text-indigo-400" />
            <span>AGAODIP Governance Desk</span>
          </button>

          {/* Section 19A: Fraud Detection & Intelligence Engine (FDIE) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Fraud Detection & Intelligence (FDIE)
          </div>
          <button
            onClick={() => setActiveTab('fdie')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'fdie'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Shield className="h-4 w-4 shrink-0 text-rose-500" />
            <span>FDIE Security Sentinel</span>
          </button>

          {/* Section 20: Enterprise Administrative Governance & Privileged Access Management Platform (EAGPAM) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Governance & Privileged Access (EAGPAM)
          </div>
          <button
            onClick={() => setActiveTab('eagpam')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'eagpam'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-500" />
            <span>EAGPAM Administrative Gate</span>
          </button>

          {/* Section 21: Enterprise Authorization, Permission & Policy Management Platform (EAPPM) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Authorization & Policies (EAPPM)
          </div>
          <button
            onClick={() => setActiveTab('eappm')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'eappm'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Key className="h-4 w-4 shrink-0 text-rose-500" />
            <span>EAPPM Authorization Gate</span>
          </button>

          {/* Section 22: Enterprise Dynamic Configuration, Settings & Feature Management Platform (EDCSFMP) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Dynamic Settings & Flags (EDCSFMP)
          </div>
          <button
            onClick={() => setActiveTab('edcsfmp')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'edcsfmp'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ToggleLeft className="h-4 w-4 shrink-0 text-teal-400" />
            <span>EDCSFMP Configuration Desk</span>
          </button>

          {/* Section 23: Enterprise Reporting, Business Intelligence & Decision Support Platform (ERBIDSP) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Reporting & Business Intel (ERBIDSP)
          </div>
          <button
            onClick={() => setActiveTab('erbidsp')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'erbidsp'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <BarChart3 className="h-4 w-4 shrink-0 text-purple-400" />
            <span>ERBIDSP Reporting Platform</span>
          </button>

          {/* Section 24: Executive Intelligence & Command Center (EICC) */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            Executive Control Center (EICC)
          </div>
          <button
            onClick={() => setActiveTab('eicc')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'eicc'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ShieldAlert className="h-4 w-4 shrink-0 text-teal-400" />
            <span>EICC Executive Control Room</span>
          </button>

          {/* Section 25: AI Modules & Operations Center */}
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mt-6 mb-2">
            AI Operations & Cognition
          </div>
          <button
            onClick={() => setActiveTab('ai_modules')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left cursor-pointer ${
              activeTab === 'ai_modules'
                ? 'bg-slate-800 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
            <span className="font-semibold text-amber-300">AI Sentinel Operations</span>
          </button>
        </nav>

        {/* Sidebar Footer User profile */}
        <div className="p-4 border-t border-slate-800 flex items-center gap-3 shrink-0 bg-slate-950/45">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-semibold text-white">
            SA
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">System Admin</div>
            <div className="text-[10px] text-slate-500 truncate">root@safebuy.internal</div>
          </div>
        </div>
      </aside>

      {/* Main Workspace Area with header and content viewport */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Sleek Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <h1 className="text-base font-bold text-slate-800 tracking-tight">
              {activeTab === 'merchant_portal' && 'Merchant Portal Desk (MPD)'}
              {activeTab === 'mms' && 'Merchant Management System (MMS)'}
              {activeTab === 'bms' && 'Buyer Management System (BMS)'}
              {activeTab === 'pim' && 'Product Information Management (PIM)'}
              {activeTab === 'oms' && 'Order Management System (OMS)'}
              {activeTab === 'etoe' && 'Escrow & Trust Orchestration Engine (ETOE)'}
              {activeTab === 'mwfms' && 'Multi-Wallet Financial Management System (MWFMS)'}
              {activeTab === 'tmos' && 'Transaction Management & Orchestration System (TMOS)'}
              {activeTab === 'dashboard' && 'Users Dashboard Metrics'}
              {activeTab === 'erd' && 'Interactive Database ERD'}
              {activeTab === 'dictionary' && 'Database Data Dictionary'}
              {activeTab === 'schema' && 'Supabase SQL Schemas'}
              {activeTab === 'simulator' && 'Live CDC Simulator & RBAC Desk'}
              {activeTab === 'rpfme' && 'Revenue, Pricing & Fee Management Engine (RPFME)'}
              {activeTab === 'lpms' && 'Logistics Partner Management System (LPMS)'}
              {activeTab === 'drms' && 'Driver & Rider Management System (DRMS)'}
              {activeTab === 'iipms' && 'Independent Inspection & Picker Management System (IIPMS)'}
              {activeTab === 'ivotas' && 'Identity Verification & One-Time Authentication System (IVOTAS)'}
              {activeTab === 'cmoe' && 'Communication & Messaging Orchestration Engine (CMOE)'}
              {activeTab === 'enms' && 'Enterprise Notification Management System (ENMS)'}
              {activeTab === 'trrie' && 'Trust, Reputation & Rating Intelligence Engine (TRRIE)'}
              {activeTab === 'eccrms' && 'Enterprise Complaint, Case & Resolution Management System (ECCRMS)'}
              {activeTab === 'agaodip' && 'AI Governance & Decision Intelligence (AGAODIP)'}
              {activeTab === 'fdie' && 'Fraud Detection & Intelligence Engine (FDIE)'}
              {activeTab === 'eagpam' && 'Enterprise Administrative Governance & PAM (EAGPAM)'}
              {activeTab === 'eappm' && 'Enterprise Authorization, Permission & Policy Management (EAPPM)'}
              {activeTab === 'edcsfmp' && 'Enterprise Dynamic Configuration, Settings & Feature Management (EDCSFMP)'}
              {activeTab === 'erbidsp' && 'Enterprise Reporting, Business Intelligence & Decision Support Platform (ERBIDSP)'}
              {activeTab === 'eicc' && 'Executive Intelligence & Command Center (EICC)'}
              {activeTab === 'ai_modules' && 'AI Sentinel Operations Center'}
              {activeTab === 'admin_portal' && 'Enterprise Operations Portal (Admin)'}
              {activeTab === 'buyer_portal' && 'Enterprise Operations Portal (Buyer)'}
              {activeTab === 'courier_portal' && 'Enterprise Operations Portal (Courier)'}
            </h1>
            <span className="text-slate-200 font-light select-none">/</span>
            <p className="text-xs text-slate-400 hidden sm:inline">
              {activeTab === 'merchant_portal' && 'Manage listing drafts, fulfill orders, track escrow status, and trigger AI copilots.'}
              {activeTab === 'mms' && 'Onboard partners, verify tax IDs/CR12 compliance, and audit corporate ledgers.'}
              {activeTab === 'bms' && 'Onboard consumers, manage ledger wallets, audit escrows, and inspect predictive CLV.'}
              {activeTab === 'pim' && 'Track physical inventories, variant matrices, escrow isolation reservations, and diagnostic picker reports.'}
              {activeTab === 'oms' && 'Orchestrate multi-item checkouts, lock pricing ledger splits, track deliveries, and manage reservations.'}
              {activeTab === 'etoe' && 'Orchestrate escrow lifecycles, enforce secure OTP handovers, calculate dynamic commission splits, and audit compliance freezes.'}
              {activeTab === 'mwfms' && 'Manage double-entry balance ledgers, secure compliance freezes, distribute referral splits, and dispatch payouts.'}
              {activeTab === 'tmos' && 'Authoritative transaction ledger registry, bulk merchant payout batches, AML checks and automatic reconciliation.'}
              {activeTab === 'dashboard' && 'Overall platform identity stats and classifications.'}
              {activeTab === 'erd' && 'PostgreSQL relational mapping and schema structure.'}
              {activeTab === 'dictionary' && 'Table constraints, triggers, and precise field definitions.'}
              {activeTab === 'schema' && 'Corporate DB migrations and triggers SQL.'}
              {activeTab === 'simulator' && 'Onboard simulated users and process audit events live.'}
              {activeTab === 'rpfme' && 'Calculate operational commissions, enforce custom contracts, approve campaign waivers, and audit allocations splits.'}
              {activeTab === 'lpms' && 'Onboard national/regional couriers, audit fleet drivers compliance, track dispatch metrics, and manage contract rate cards.'}
              {activeTab === 'drms' && 'Audit driver licenses, approve background checks, monitor live availability telemetry, reward bonuses, and log compliance incidents.'}
              {activeTab === 'iipms' && 'Onboard accredited inspectors, dispatch random and dispute-triggered audits, log physical defects, and sync digital escrow outcomes.'}
              {activeTab === 'ivotas' && 'Simulate secure OTP verification cycles, analyze Impossible Velocity fraud vectors, and manage user multi-factor enrollment profiles.'}
              {activeTab === 'cmoe' && 'Centrally manage SMS gateway failovers, compile localized notification templates, and audit asynchronous multi-channel routing events.'}
              {activeTab === 'enms' && 'Enforce notification categories, process automated SLA escalations, manage user preference maps, and view operational dashboards.'}
              {activeTab === 'trrie' && 'Enforce immutable scoring, calculate dynamic trust grades, and award achievement badges.'}
              {activeTab === 'eccrms' && 'Track case timelines, secure digital evidence with crypto SHA-256 signatures, evaluate root causes, and audit regulatory compliance holds.'}
              {activeTab === 'agaodip' && 'Govern AI agents, audit raw prompt content, process compliance reviews, and monitor safety logs.'}
              {activeTab === 'fdie' && 'Ecosystem security sentinel analyzing device reputation, network collusion circles, impossible travel velocities, and executing defensive ledger holds.'}
              {activeTab === 'eagpam' && 'Govern privileged administrative accounts, configure limits thresholds, orchestrate dual approvals consensus, and audit access security incidents.'}
              {activeTab === 'eappm' && 'Govern user and role permissions, manage attribute assignments, configure dynamic policies, process approvals, and audit authorization logs.'}
              {activeTab === 'edcsfmp' && 'Centralized parameter management, A/B selective rolling feature toggles, live commission overrides, and administrative double authorization.'}
              {activeTab === 'erbidsp' && 'Transform corporate ledgers, courier dispatch telemetry, and escrow isolations into predictive analytical metrics and regulatory audits.'}
              {activeTab === 'eicc' && 'Central command cockpit integrating real-time operational monitoring, predictive analytics, dual-consensus approvals, and automated briefings.'}
              {activeTab === 'ai_modules' && 'Direct server-side Gemini 3.5 Flash cognitive assessment of fraud detection, product moderation, image verification, duplicate listings, risk scoring, and chat transcripts.'}
              {activeTab === 'admin_portal' && 'Generate dashboards, reports, BI workspace parameters, collections tracking, treasury finance tools, Customer 360 CRM profiles, HR onboarding dockets, and dynamic setting thresholds.'}
              {activeTab === 'buyer_portal' && 'Interactive customer store, cart checkouts, escrow vault monitoring, OTP confirmation keys, and delivery fleet tracking.'}
              {activeTab === 'courier_portal' && 'Interactive fleet deliveries queue, open merchant pickup tenders, canvas signature pads, instant MPesa cashouts, and client reviews.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-md shrink-0">
              <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse" />
              STATUS: LIVE
            </div>
          </div>
        </header>

        {/* Scrollable Viewport Section */}
        <section className="p-8 flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto h-full">
            <SupabaseBackendSyncStatus dbState={dbState} lastAction={lastAction} />

            {activeTab === 'admin_portal' && (
              <AdminPortal dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'buyer_portal' && (
              <BuyerPortal dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'courier_portal' && (
              <CourierPortal dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'merchant_portal' && (
              <MerchantPortal dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'mms' && (
              <MerchantManagementSystem dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'bms' && (
              <BuyerManagementSystem dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'pim' && (
              <ProductInformationManagement dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'oms' && (
              <OrderManagementSystem dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'etoe' && (
              <EscrowTrustOrchestration dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'mwfms' && (
              <MultiWalletManagementSystem dbState={dbState} onUpdateDbState={setDbState} />
            )}
            {activeTab === 'tmos' && (
              <TransactionManagementOrchestration dbState={dbState} setDbState={setDbState} currentUser={{ username: 'root_orchestrator', id: 'system-root' }} />
            )}
            {activeTab === 'dashboard' && <DashboardStats dbState={dbState} />}
            {activeTab === 'erd' && <ErdViewer />}
            {activeTab === 'dictionary' && <DataDictionaryViewer />}
            {activeTab === 'schema' && <SchemaExplorer />}
            {activeTab === 'simulator' && (
              <IamSimulator dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'rpfme' && (
              <RevenuePricingFeeManagement dbState={dbState} setDbState={setDbState} currentUser={{ email: 'root@safebuy.internal' }} />
            )}
            {activeTab === 'lpms' && (
              <LogisticsPartnerManagement dbState={dbState} setDbState={setDbState} currentUser={{ email: 'root@safebuy.internal', id: 'system-root' }} />
            )}
            {activeTab === 'drms' && (
              <DriverRiderManagementSystem dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'iipms' && (
              <IndependentInspectionPickerManagement dbState={dbState} setDbState={setDbState} currentUser={{ email: 'root@safebuy.internal', id: 'system-root' }} />
            )}
            {activeTab === 'ivotas' && (
              <IdentityVerificationSystem dbState={dbState} setDbState={setDbState} currentUser={{ email: 'root@safebuy.internal', id: 'system-root' }} />
            )}
            {activeTab === 'cmoe' && (
              <CommunicationMessagingOrchestration dbState={dbState} setDbState={setDbState} currentUser={{ email: 'root@safebuy.internal', id: 'system-root' }} />
            )}
            {activeTab === 'enms' && (
              <EnterpriseNotificationManagement dbState={dbState} setDbState={setDbState} currentUser={{ email: 'root@safebuy.internal', id: 'system-root' }} />
            )}
            {activeTab === 'trrie' && (
              <TrustReputationRatingIntelligence dbState={dbState} setDbState={setDbState} currentUser={{ email: 'root@safebuy.internal', id: 'system-root' }} />
            )}
            {activeTab === 'eccrms' && (
              <EnterpriseComplaintCaseResolution dbState={dbState} setDbState={setDbState} currentUser={{ email: 'root@safebuy.internal', id: 'system-root' }} />
            )}
            {activeTab === 'agaodip' && (
              <AiGovernancePlatform dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'fdie' && (
              <FraudDetectionIntelligenceEngine dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'eagpam' && (
              <PrivilegedAccessManagement dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'eappm' && (
              <AuthorizationPermissionManagement dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'edcsfmp' && (
              <DynamicConfigurationManagement dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'erbidsp' && (
              <EnterpriseReportingBiPlatform dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'eicc' && (
              <ExecutiveIntelligenceCommandCenter dbState={dbState} setDbState={setDbState} />
            )}
            {activeTab === 'ai_modules' && (
              <AiModulesCenter />
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
