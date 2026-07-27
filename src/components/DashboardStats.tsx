/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { DbState } from '../types';
import { Users, Shield, UserCheck, ShieldAlert, Key, FolderOpen, Table, Play, CheckCircle } from 'lucide-react';

interface DashboardStatsProps {
  dbState: DbState;
}

export default function DashboardStats({ dbState }: DashboardStatsProps) {
  const totalUsers = dbState.users.length;
  
  // Statuses
  const lockedUsers = dbState.users.filter(u => u.is_locked || u.account_status === 'Locked').length;
  const activeUsers = dbState.users.filter(u => u.account_status === 'Active').length;
  const pendingUsers = dbState.users.filter(u => u.account_status === 'Pending').length;
  
  // Verification compliance rate
  const verifiedUsers = dbState.users.filter(u => u.verification_status === 'Verified').length;
  const complianceRate = totalUsers > 0 ? (verifiedUsers / totalUsers) * 100 : 0;
  
  // Types Distribution
  const buyersCount = dbState.users.filter(u => u.user_type === 'Buyer').length;
  const merchantsCount = dbState.users.filter(u => u.user_type === 'Merchant').length;
  const staffsCount = dbState.users.filter(u => u.user_type === 'Staff').length;
  const adminsCount = dbState.users.filter(u => u.user_type === 'Admin').length;
  const couriersCount = dbState.users.filter(u => u.user_type === 'Courier').length;

  // Active Sessions
  const activeSessions = dbState.user_sessions.filter(s => s.revoked_at === null).length;
  
  // Pending KYC submissions
  const pendingKycCount = dbState.kyc_records.filter(k => k.verification_status === 'Pending').length;

  // Database assets overview stats
  const dbMetrics = {
    tables: 21,
    triggers: 12,
    storedProcedures: 17,
    views: 13,
    rlsPolicies: 28
  };

  return (
    <div className="flex flex-col gap-6" id="dashboard_stats_container">
      {/* Metrics grid row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Core Users metric card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between shadow-xs font-sans">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Core Identities</span>
            <span className="text-2xl font-bold text-slate-900 tracking-tight">{totalUsers}</span>
            <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block" />
              {activeUsers} active sessions active
            </span>
          </div>
          <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl text-indigo-600">
            <Users className="h-5 w-5" />
          </div>
        </div>

        {/* Verification KYC card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between shadow-xs font-sans">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Compliance rate</span>
            <span className="text-2xl font-bold text-slate-900 tracking-tight">{complianceRate.toFixed(0)}%</span>
            <span className="text-[10px] text-slate-400 font-medium">
              {verifiedUsers} of {totalUsers} fully verified
            </span>
          </div>
          <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl text-emerald-600">
            <UserCheck className="h-5 w-5" />
          </div>
        </div>

        {/* Active Auth Sessions card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between shadow-xs font-sans">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Token sessions</span>
            <span className="text-2xl font-bold text-slate-900 tracking-tight">{activeSessions}</span>
            <span className="text-[10px] text-indigo-500 font-medium flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 inline-block animate-pulse" />
              Real-time sockets open
            </span>
          </div>
          <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl text-indigo-500">
            <Key className="h-5 w-5" />
          </div>
        </div>

        {/* Threat Lockouts card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between shadow-xs font-sans">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Locked Threat gates</span>
            <span className="text-2xl font-bold text-slate-900 tracking-tight">{lockedUsers}</span>
            <span className="text-[10px] text-rose-500 font-semibold flex items-center gap-1">
              {lockedUsers > 0 ? (
                <>
                  <span className="h-1.5 w-1.5 bg-rose-500 rounded-full inline-block animate-ping" />
                  Brute lockout activated
                </>
              ) : (
                '0 active lockouts detected'
              )}
            </span>
          </div>
          <div className={`border p-3 rounded-xl ${
            lockedUsers > 0 
              ? 'bg-rose-50 border-rose-100 text-rose-600' 
              : 'bg-slate-50 border-slate-100 text-slate-400'
          }`}>
            <ShieldAlert className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Database Schema Assets summary metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Left: DB object metadata counts */}
        <div className="border border-slate-200 bg-white rounded-2xl p-5 flex flex-col gap-4 font-sans shadow-xs lg:col-span-1">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Table className="h-5 w-5 text-indigo-600" />
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">PostgreSQL Db Objects</h4>
          </div>

          <div className="flex flex-col gap-3 font-mono text-xs">
            <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <span className="font-sans text-slate-600 font-medium">Core Tables Normalized</span>
              <strong className="text-slate-900 font-bold">{dbMetrics.tables}</strong>
            </div>

            <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <span className="font-sans text-slate-600 font-medium">Automatic Triggers</span>
              <strong className="text-slate-900 font-bold">{dbMetrics.triggers}</strong>
            </div>

            <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <span className="font-sans text-slate-600 font-medium">Stored PL/pgSQL Procedures</span>
              <strong className="text-slate-900 font-bold">{dbMetrics.storedProcedures}</strong>
            </div>

            <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <span className="font-sans text-slate-600 font-medium">Materialized & Logic Views</span>
              <strong className="text-slate-900 font-bold">{dbMetrics.views}</strong>
            </div>

            <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <span className="font-sans text-slate-600 font-medium">Supabase RLS Policies</span>
              <strong className="text-slate-900 font-bold text-indigo-600">{dbMetrics.rlsPolicies}</strong>
            </div>
          </div>
        </div>

        {/* Center: Users Category Distribution Bar list */}
        <div className="border border-slate-200 bg-white rounded-2xl p-5 flex flex-col gap-4 font-sans shadow-xs lg:col-span-1">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Shield className="h-5 w-5 text-indigo-600" />
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Core Identities Split</h4>
          </div>

          <div className="flex flex-col gap-3.5 flex-1 justify-center">
            {/* Buyers bar */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-slate-600 font-medium">
                <span>Buyers (Retail Clients)</span>
                <strong className="text-slate-900">{buyersCount}</strong>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-sky-500 h-full rounded-full transition-all duration-500" style={{ width: `${totalUsers > 0 ? (buyersCount / totalUsers) * 100 : 0}%` }} />
              </div>
            </div>

            {/* Merchants bar */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-slate-600 font-medium">
                <span>Merchants (Sellers)</span>
                <strong className="text-slate-900">{merchantsCount}</strong>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${totalUsers > 0 ? (merchantsCount / totalUsers) * 100 : 0}%` }} />
              </div>
            </div>

            {/* Couriers bar */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-slate-600 font-medium">
                <span>Couriers (Logistics)</span>
                <strong className="text-slate-900">{couriersCount}</strong>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${totalUsers > 0 ? (couriersCount / totalUsers) * 100 : 0}%` }} />
              </div>
            </div>

            {/* Staff / Admins bar */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-slate-600 font-medium">
                <span>Core Staff & Admins</span>
                <strong className="text-slate-900">{staffsCount + adminsCount}</strong>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full rounded-full transition-all duration-500" style={{ width: `${totalUsers > 0 ? ((staffsCount + adminsCount) / totalUsers) * 100 : 0}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Security & Compliance Health radar */}
        <div className="border border-slate-200 bg-white rounded-2xl p-5 flex flex-col gap-4 font-sans shadow-xs lg:col-span-1">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <CheckCircle className="h-5 w-5 text-indigo-600" />
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Compliance health radar</h4>
          </div>

          <div className="flex flex-col gap-3 flex-1 justify-center">
            {pendingKycCount > 0 ? (
              <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
                <div>
                  <h5 className="font-bold text-amber-900 text-xs">Pending Compliance Action</h5>
                  <p className="text-[11px] text-amber-700 leading-normal mt-0.5">
                    There are <strong className="font-bold">{pendingKycCount}</strong> pending document validations in the queue.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" />
                <div>
                  <h5 className="font-bold text-emerald-900 text-xs">Zero Pending backlogs</h5>
                  <p className="text-[11px] text-emerald-700 leading-normal mt-0.5">
                    All submitted identity documents have been processed and validated.
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 p-3 bg-slate-50 border rounded-lg text-xs text-slate-600 mt-2 leading-relaxed">
              <span className="font-semibold text-slate-800 font-sans block text-[11px] uppercase tracking-wide">Security Assertions Status</span>
              <div className="flex justify-between items-center border-b pb-1">
                <span>Failed Attempt limits lock:</span>
                <strong className="text-emerald-600 font-bold">Enabled</strong>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span>Concurrent hijack prevention:</span>
                <strong className="text-emerald-600 font-bold">Enabled</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
