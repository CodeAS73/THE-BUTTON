/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  DbState, Merchant, MerchantProfile, MerchantContact, MerchantBranch, 
  MerchantStore, MerchantWallet, MerchantWalletTransaction, MerchantSettlement, 
  MerchantProduct, MerchantInventory, MerchantInventoryMovement, FlashSaleCampaign, FlashSaleItem, 
  MerchantDispute, MerchantKpi, MerchantReview 
} from '../types';
import { 
  Store, ShieldAlert, Wallet, Package, Gift, Truck, BarChart3, Plus, 
  CheckCircle, AlertTriangle, Eye, Calendar, Clock, DollarSign, ArrowRight, 
  RefreshCw, FileText, Check, Ban, AlertCircle, Building, User, Phone, 
  Mail, MapPin, Sparkles, TrendingUp, Award, ThumbsUp
} from 'lucide-react';

interface MMSProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export default function MerchantManagementSystem({ dbState, setDbState }: MMSProps) {
  // Current active sub-module tab
  const [activeSubTab, setActiveSubTab] = useState<'identity' | 'compliance' | 'financials' | 'catalog' | 'marketing' | 'logistics' | 'kpis'>('identity');
  
  // Selected merchant for details view
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>('merchant-joe');
  
  // Local state for Onboarding form
  const [newCorpName, setNewCorpName] = useState('');
  const [newRegType, setNewRegType] = useState<'Sole Proprietor' | 'Partnership' | 'Limited Company' | 'NGO' | 'Cooperative' | 'Government Institution'>('Limited Company');
  const [newRegNum, setNewRegNum] = useState('');
  const [newTaxPin, setNewTaxPin] = useState('');
  const [newContactName, setNewContactName] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCity, setNewCity] = useState('Nairobi');
  const [initialDeposit, setInitialDeposit] = useState('0');
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Local state for stock movement
  const [selectedInvId, setSelectedInvId] = useState<string>('inv-solar-joe');
  const [movementQty, setMovementQty] = useState<string>('10');
  const [movementType, setMovementType] = useState<'Inbound' | 'Outbound'>('Inbound');
  const [movementReason, setMovementReason] = useState('Supplier restock receipt');

  // Local state for financials adjustment
  const [adjAmount, setAdjAmount] = useState('5000');
  const [adjType, setAdjType] = useState<'Credit' | 'Debit'>('Credit');
  const [adjDesc, setAdjDesc] = useState('Promotional subsidy rebate');

  // Local state for Flash Sale scheduler
  const [flashProdId, setFlashProdId] = useState<string>('prod-smart-fridge');
  const [flashPrice, setFlashPrice] = useState('78000');
  const [flashQty, setFlashQty] = useState('5');

  // Selected merchant object
  const currentMerchant = dbState.merchants.find(m => m.id === selectedMerchantId) || dbState.merchants[0];

  // Helper to trigger custom system log
  const writeSystemLogs = (eventType: string, tableName: string, recordId: string, action: 'INSERT' | 'UPDATE' | 'DELETE' | 'SOFT_DELETE', oldVal: any, newVal: any, desc: string) => {
    const logId = 'log-' + Math.random().toString(36).substr(2, 9);
    const correlationId = 'corr-' + Math.random().toString(36).substr(2, 9);
    
    const newAuditLog = {
      id: logId,
      user_id: 'user-merchant',
      event_type: eventType,
      table_name: tableName,
      record_id: recordId,
      action_type: action,
      old_values: oldVal,
      new_values: newVal,
      ip_address: '192.168.10.45',
      user_agent: 'SafeBuy Enterprise Portal v1.2',
      correlation_id: correlationId,
      created_at: new Date().toISOString()
    };

    const newActivityLog = {
      id: 'act-' + Math.random().toString(36).substr(2, 9),
      user_id: 'user-merchant',
      session_id: 'sess-active',
      action_code: eventType,
      description: desc,
      ip_address: '192.168.10.45',
      user_agent: 'SafeBuy Enterprise Portal v1.2',
      correlation_id: correlationId,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      audit_logs: [newAuditLog, ...prev.audit_logs],
      user_activity_logs: [newActivityLog, ...prev.user_activity_logs]
    }));
  };

  // Onboard Submit
  const handleOnboardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCorpName || !newRegNum || !newTaxPin || !newContactName) {
      alert('Please fill in all critical business information fields.');
      return;
    }

    const mId = 'merchant-' + Math.random().toString(36).substr(2, 9);
    const pId = 'profile-' + Math.random().toString(36).substr(2, 9);
    const cId = 'contact-' + Math.random().toString(36).substr(2, 9);
    const bId = 'branch-' + Math.random().toString(36).substr(2, 9);
    const sId = 'store-' + Math.random().toString(36).substr(2, 9);
    const wId = 'wallet-' + Math.random().toString(36).substr(2, 9);

    const newMerchant: Merchant = {
      id: mId,
      owner_id: 'user-merchant',
      name: newCorpName,
      registration_type: newRegType,
      status: 'PendingVerification',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deleted_at: null,
      created_by: 'user-merchant',
      updated_by: 'user-merchant'
    };

    const newProfile: MerchantProfile = {
      id: pId,
      merchant_id: mId,
      description: `Pending compliance review for ${newCorpName}. HQ based in ${newCity}.`,
      year_established: 2026,
      employee_count: 5,
      website_url: null,
      registration_number: newRegNum,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const newContact: MerchantContact = {
      id: cId,
      merchant_id: mId,
      contact_type: 'Operations',
      full_name: newContactName,
      email: newContactEmail || `contact@${newCorpName.toLowerCase().replace(/[^a-z]/g, '')}.com`,
      phone: newContactPhone || '+254712345678',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const newBranch: MerchantBranch = {
      id: bId,
      merchant_id: mId,
      name: `${newCorpName} HQ`,
      address: newAddress || 'Commercial Street, Nairobi',
      latitude: -1.292100,
      longitude: 36.821900,
      city: newCity,
      state: `${newCity} County`,
      country: 'Kenya',
      is_hq: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const newStore: MerchantStore = {
      id: sId,
      merchant_id: mId,
      slug: newCorpName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      name: `${newCorpName} Online Store`,
      description: `Welcome to ${newCorpName} online catalog storefront on Safe Buy.`,
      is_active: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const initialBal = parseFloat(initialDeposit) || 0;
    const newWallet: MerchantWallet = {
      id: wId,
      merchant_id: mId,
      balance: initialBal,
      hold_balance: 0,
      currency: 'KES',
      last_reconciliation_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // New merchant KPI scorecard
    const newKpi: MerchantKpi = {
      merchant_id: mId,
      order_fulfillment_rate: 100.00,
      delivery_sla_score: 100.00,
      dispute_ratio: 0.00,
      average_fulfillment_time_seconds: 0,
      rating: 5.00,
      updated_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      merchants: [...prev.merchants, newMerchant],
      merchant_profiles: [...prev.merchant_profiles, newProfile],
      merchant_contacts: [...prev.merchant_contacts, newContact],
      merchant_branches: [...prev.merchant_branches, newBranch],
      merchant_stores: [...prev.merchant_stores, newStore],
      merchant_wallets: [...prev.merchant_wallets, newWallet],
      merchant_kpis: [...prev.merchant_kpis, newKpi]
    }));

    // Logs & Audits
    writeSystemLogs(
      'MMS_MERCHANT_ONBOARDED', 'merchants', mId, 'INSERT', 
      null, 
      { name: newCorpName, reg_type: newRegType },
      `Onboarded new enterprise merchant "${newCorpName}" under registration number ${newRegNum}.`
    );

    // If initial deposit exists, add transaction record
    if (initialBal > 0) {
      const txId = 'tx-m-' + Math.random().toString(36).substr(2, 9);
      const newTx: MerchantWalletTransaction = {
        id: txId,
        wallet_id: wId,
        transaction_type: 'Credit',
        amount: initialBal,
        previous_balance: 0,
        current_balance: initialBal,
        reference_type: 'Initial_Deposit',
        reference_id: mId,
        description: 'Simulated initial business float credit applied at onboarding.',
        created_at: new Date().toISOString()
      };
      setDbState(prev => ({
        ...prev,
        merchant_wallet_transactions: [newTx, ...prev.merchant_wallet_transactions]
      }));
    }

    setNewCorpName('');
    setNewRegNum('');
    setNewTaxPin('');
    setNewContactName('');
    setNewContactEmail('');
    setNewContactPhone('');
    setNewAddress('');
    setInitialDeposit('0');
    setFormSuccess(`Enterprise Merchant "${newCorpName}" has been successfully registered. Status set to PendingVerification.`);
    setSelectedMerchantId(mId);
    setTimeout(() => setFormSuccess(null), 5000);
  };

  // Status Change (Compliance trigger)
  const handleStatusChange = (newStatus: 'Active' | 'Suspended' | 'Offboarded', reason: string) => {
    const oldStatus = currentMerchant.status;
    
    // Update merchant status
    setDbState(prev => ({
      ...prev,
      merchants: prev.merchants.map(m => m.id === currentMerchant.id ? { ...m, status: newStatus, updated_at: new Date().toISOString() } : m)
    }));

    writeSystemLogs(
      'MMS_COMPLIANCE_STATUS_UPDATED', 'merchants', currentMerchant.id, 'UPDATE',
      { status: oldStatus },
      { status: newStatus, reason },
      `Compliance Officer changed status of "${currentMerchant.name}" from ${oldStatus} to ${newStatus}. Reason: ${reason}`
    );
  };

  // Record Stock Movement
  const handleStockMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const inv = dbState.merchant_inventory.find(i => i.id === selectedInvId);
    if (!inv) return;

    const delta = parseInt(movementQty) || 0;
    const finalDelta = movementType === 'Inbound' ? delta : -delta;

    if (movementType === 'Outbound' && inv.quantity < delta) {
      alert('Error: Movement quantity exceeds available warehouse stock levels.');
      return;
    }

    // Update inventory quantity
    setDbState(prev => ({
      ...prev,
      merchant_inventory: prev.merchant_inventory.map(i => i.id === selectedInvId ? { ...i, quantity: i.quantity + finalDelta, updated_at: new Date().toISOString() } : i)
    }));

    // Add movement ledger entry
    const movId = 'mov-' + Math.random().toString(36).substr(2, 9);
    const newMovement: MerchantInventoryMovement = {
      id: movId,
      inventory_id: selectedInvId,
      movement_type: movementType,
      quantity: finalDelta,
      reason: movementReason,
      reference_id: currentMerchant.id,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      merchant_inventory_movements: [newMovement, ...prev.merchant_inventory_movements]
    }));

    const prod = dbState.merchant_products.find(p => p.id === inv.product_id);
    writeSystemLogs(
      'MMS_INVENTORY_MOVED', 'merchant_inventory', selectedInvId, 'UPDATE',
      { previous_qty: inv.quantity },
      { final_qty: inv.quantity + finalDelta, type: movementType },
      `Adjusted stock for product SKU ${prod?.sku} by ${finalDelta} units. Reason: ${movementReason}`
    );

    setMovementQty('10');
    setMovementReason('Supplier restock receipt');
    alert('Stock movement successfully committed to the database ledger!');
  };

  // Wallet adjustment credit/debit
  const handleWalletAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    const wallet = dbState.merchant_wallets.find(w => w.merchant_id === currentMerchant.id);
    if (!wallet) return;

    const amountVal = parseFloat(adjAmount) || 0;
    if (amountVal <= 0) {
      alert('Please enter a valid positive adjustment amount.');
      return;
    }

    if (adjType === 'Debit' && wallet.balance < amountVal) {
      alert('Error: Insufficient merchant wallet balance.');
      return;
    }

    const previousBal = wallet.balance;
    const finalBal = adjType === 'Credit' ? previousBal + amountVal : previousBal - amountVal;

    // Update Wallet
    setDbState(prev => ({
      ...prev,
      merchant_wallets: prev.merchant_wallets.map(w => w.id === wallet.id ? { ...w, balance: finalBal, updated_at: new Date().toISOString() } : w)
    }));

    // Add transaction log
    const txId = 'tx-m-' + Math.random().toString(36).substr(2, 9);
    const newTx: MerchantWalletTransaction = {
      id: txId,
      wallet_id: wallet.id,
      transaction_type: adjType,
      amount: amountVal,
      previous_balance: previousBal,
      current_balance: finalBal,
      reference_type: 'Manual_Adjustment',
      reference_id: currentMerchant.id,
      description: adjDesc || 'Administrative reconciliation ledger adjustment.',
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      merchant_wallet_transactions: [newTx, ...prev.merchant_wallet_transactions]
    }));

    writeSystemLogs(
      'MMS_WALLET_ADJUSTED', 'merchant_wallets', wallet.id, 'UPDATE',
      { previous_balance: previousBal },
      { final_balance: finalBal, adjustment_type: adjType },
      `Manually adjusted "${currentMerchant.name}" wallet balance by ${adjType === 'Credit' ? '+' : '-'}${amountVal} KES. Description: ${adjDesc}`
    );

    setAdjAmount('5000');
    setAdjDesc('Promotional subsidy rebate');
    alert('Wallet transaction successfully ledgered and processed.');
  };

  // Schedule Flash sale
  const handleScheduleFlash = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = dbState.merchant_products.find(p => p.id === flashProdId);
    if (!prod) return;

    const campId = 'camp-' + Math.random().toString(36).substr(2, 9);
    const fsiId = 'fsi-' + Math.random().toString(36).substr(2, 9);

    const newCamp: FlashSaleCampaign = {
      id: campId,
      merchant_id: currentMerchant.id,
      name: `Timed Flash Sale for SKU: ${prod.sku}`,
      start_time: new Date(Date.now() + 3600000).toISOString(), // starts in 1 hour
      end_time: new Date(Date.now() + 86400000).toISOString(), // ends in 24 hours
      status: 'Upcoming',
      created_at: new Date().toISOString()
    };

    const newFsi: FlashSaleItem = {
      id: fsiId,
      campaign_id: campId,
      product_id: flashProdId,
      promotional_price: parseFloat(flashPrice) || (prod.price * 0.8),
      allocated_quantity: parseInt(flashQty) || 5,
      sold_quantity: 0,
      max_per_user: 1,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      flash_sale_campaigns: [...prev.flash_sale_campaigns, newCamp],
      flash_sale_items: [...prev.flash_sale_items, newFsi]
    }));

    writeSystemLogs(
      'MMS_FLASH_SALE_SCHEDULED', 'flash_sale_campaigns', campId, 'INSERT',
      null,
      { campaign_name: newCamp.name, promotional_price: newFsi.promotional_price },
      `Scheduled upcoming countdown flash sale campaign for SKU ${prod.sku}. Allocated quantity: ${newFsi.allocated_quantity}.`
    );

    alert('Timed Flash Sale successfully scheduled and added to CRM promotional queue!');
  };

  // Resolve Dispute
  const handleResolveDispute = (dispId: string, action: 'Release' | 'Refund') => {
    const dispute = dbState.merchant_disputes.find(d => d.id === dispId);
    if (!dispute) return;

    const wallet = dbState.merchant_wallets.find(w => w.merchant_id === dispute.merchant_id);
    const disputeAmount = 45000; // Simulated dispute value

    let finalStatus: 'Resolved_Refunded' | 'Resolved_MerchantPaid' = action === 'Release' ? 'Resolved_MerchantPaid' : 'Resolved_Refunded';

    setDbState(prev => ({
      ...prev,
      merchant_disputes: prev.merchant_disputes.map(d => d.id === dispId ? { 
        ...d, 
        dispute_status: finalStatus, 
        escrow_hold_active: false, 
        resolution_notes: `Resolved by Compliance Officer. Hold active set to FALSE. Funds ${action === 'Release' ? 'released to merchant wallet' : 'refunded to client vault'}.`,
        updated_at: new Date().toISOString() 
      } : d)
    }));

    if (action === 'Release' && wallet) {
      // release hold balance into balance
      setDbState(prev => ({
        ...prev,
        merchant_wallets: prev.merchant_wallets.map(w => w.id === wallet.id ? { 
          ...w, 
          balance: w.balance + disputeAmount, 
          hold_balance: Math.max(0, w.hold_balance - disputeAmount),
          updated_at: new Date().toISOString() 
        } : w)
      }));

      // Create transaction log
      const txId = 'tx-m-' + Math.random().toString(36).substr(2, 9);
      const newTx: MerchantWalletTransaction = {
        id: txId,
        wallet_id: wallet.id,
        transaction_type: 'Credit',
        amount: disputeAmount,
        previous_balance: wallet.balance,
        current_balance: wallet.balance + disputeAmount,
        reference_type: 'Dispute_Released',
        reference_id: dispId,
        description: `Escrow hold released for Order dispute ${dispId} after compliance mediation clearance.`,
        created_at: new Date().toISOString()
      };
      setDbState(prev => ({
        ...prev,
        merchant_wallet_transactions: [newTx, ...prev.merchant_wallet_transactions]
      }));
    } else if (action === 'Refund' && wallet) {
      // deduct from hold balance, doesn't go to balance
      setDbState(prev => ({
        ...prev,
        merchant_wallets: prev.merchant_wallets.map(w => w.id === wallet.id ? { 
          ...w, 
          hold_balance: Math.max(0, w.hold_balance - disputeAmount),
          updated_at: new Date().toISOString() 
        } : w)
      }));
    }

    writeSystemLogs(
      'MMS_DISPUTE_RESOLVED', 'merchant_disputes', dispId, 'UPDATE',
      { previous_status: dispute.dispute_status },
      { final_status: finalStatus },
      `Resolved escrow dispute ${dispId}. Action selected: ${action}.`
    );

    alert(`Dispute ${dispId} has been successfully resolved and escrow funds routed accordingly.`);
  };

  // Perform Settlement Payout Run
  const triggerSettlementPayout = () => {
    const wallet = dbState.merchant_wallets.find(w => w.merchant_id === currentMerchant.id);
    if (!wallet || wallet.balance <= 10000) {
      alert('Merchant wallet must contain at least 10,000 KES active balance to trigger a payout settlement run.');
      return;
    }

    const previousBal = wallet.balance;
    const payoutAmount = Math.floor(wallet.balance - 5000); // Leave a 5,000 reserve
    const fee = parseFloat((payoutAmount * 0.025).toFixed(2)); // 2.5% success fee
    const finalSettled = payoutAmount - fee;

    // Deduct from wallet balance
    setDbState(prev => ({
      ...prev,
      merchant_wallets: prev.merchant_wallets.map(w => w.id === wallet.id ? {
        ...w,
        balance: 5000, // reserve left
        updated_at: new Date().toISOString()
      } : w)
    }));

    // Add transaction log
    const txId = 'tx-m-' + Math.random().toString(36).substr(2, 9);
    const newTx: MerchantWalletTransaction = {
      id: txId,
      wallet_id: wallet.id,
      transaction_type: 'Debit',
      amount: payoutAmount,
      previous_balance: previousBal,
      current_balance: 5000,
      reference_type: 'Settlement_Debit',
      reference_id: currentMerchant.id,
      description: `Settlement processing run. Deducted success fees: ${fee} KES. Transferred ${finalSettled} KES to bank.`,
      created_at: new Date().toISOString()
    };

    // Append Settlement Record
    const setlId = 'settlement-' + Math.random().toString(36).substr(2, 9);
    const newSettlement: MerchantSettlement = {
      id: setlId,
      merchant_id: currentMerchant.id,
      amount: finalSettled,
      settlement_status: 'Processing',
      bank_account_id: 'bank-acc-mock',
      payout_date: null,
      success_fees_deducted: fee,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      merchant_wallet_transactions: [newTx, ...prev.merchant_wallet_transactions],
      merchant_settlements: [newSettlement, ...prev.merchant_settlements]
    }));

    writeSystemLogs(
      'MMS_SETTLEMENT_RUN', 'merchant_settlements', setlId, 'INSERT',
      null,
      { amount: finalSettled, fee },
      `Triggered bulk cash payout settlement processing run of ${finalSettled} KES for merchant "${currentMerchant.name}".`
    );

    alert(`Settlement payout of ${finalSettled} KES initiated! Funds are now in the bank settlement queue.`);
  };

  return (
    <div className="flex flex-col gap-6" id="mms_root_panel">
      {/* Sleek Horizontal Sub-Module Selector */}
      <div className="bg-white border border-slate-200 rounded-xl p-2.5 flex flex-wrap gap-1 shadow-xs shrink-0">
        <button
          onClick={() => setActiveSubTab('identity')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'identity'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Building className="h-4 w-4" />
          <span>Identity & Onboarding</span>
        </button>

        <button
          onClick={() => setActiveSubTab('compliance')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'compliance'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <ShieldAlert className="h-4 w-4" />
          <span>Compliance & KYB</span>
        </button>

        <button
          onClick={() => setActiveSubTab('financials')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'financials'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Wallet className="h-4 w-4" />
          <span>Financial Ledgers</span>
        </button>

        <button
          onClick={() => setActiveSubTab('catalog')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'catalog'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Package className="h-4 w-4" />
          <span>Catalog & Inventory</span>
        </button>

        <button
          onClick={() => setActiveSubTab('marketing')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'marketing'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Gift className="h-4 w-4" />
          <span>Flash Campaigns</span>
        </button>

        <button
          onClick={() => setActiveSubTab('logistics')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'logistics'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Truck className="h-4 w-4" />
          <span>Logistics & Disputes</span>
        </button>

        <button
          onClick={() => setActiveSubTab('kpis')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'kpis'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          <span>KPIs & Analytics</span>
        </button>
      </div>

      {/* Corporate Workspace Split: Left-Rail Selector of Merchant, Right-Rail Interactive View */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Side: Merchant Selector Rail */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-4 shadow-xs h-fit lg:col-span-1">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Trading Entities</span>
            <span className="bg-slate-100 text-slate-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
              {dbState.merchants.length} Active
            </span>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto">
            {dbState.merchants.map(m => {
              const kpi = dbState.merchant_kpis.find(k => k.merchant_id === m.id);
              const wallet = dbState.merchant_wallets.find(w => w.merchant_id === m.id);
              const isSelected = selectedMerchantId === m.id;

              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedMerchantId(m.id)}
                  className={`w-full p-3 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50/50 border-indigo-200 ring-1 ring-indigo-100'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-950 text-xs truncate max-w-[120px]">{m.name}</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                      m.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : m.status === 'Suspended'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-slate-50 text-slate-600 border border-slate-200'
                    }`}>
                      {m.status === 'PendingVerification' ? 'Pending' : m.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                    <span>{m.registration_type}</span>
                    <span className="font-semibold text-slate-700">★ {kpi?.rating?.toFixed(1) || '5.0'}</span>
                  </div>
                  <div className="mt-1 border-t border-slate-100 pt-1 flex justify-between items-center text-[10px] font-semibold text-slate-700">
                    <span>Wallet Float:</span>
                    <span className="font-mono text-indigo-600">
                      KES {wallet?.balance?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex flex-col gap-1 text-[10px] text-slate-500">
            <div className="font-bold text-slate-700 uppercase mb-1">Corporate Owner</div>
            <div className="flex items-center gap-1.5 text-slate-800 font-medium">
              <User className="h-3 w-3 text-indigo-500 shrink-0" />
              <span>Joseph Ndirangu</span>
            </div>
            <div className="text-slate-400 font-mono truncate">ID: user-merchant</div>
          </div>
        </div>

        {/* Right Side: Interactive Workspace Viewport */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          
          {/* Active Sub Tab 1: Identity & Onboarding */}
          {activeSubTab === 'identity' && (
            <div className="flex flex-col gap-6" id="mms_tab_identity">
              
              {/* Detailed Card View of Selected Merchant */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs relative overflow-hidden">
                <div className="absolute right-0 top-0 w-24 h-24 bg-indigo-50/30 rounded-full blur-xl select-none" />
                
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-white text-lg shadow-sm">
                      {currentMerchant.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                        <span>{currentMerchant.name}</span>
                        <span className="text-xs bg-slate-100 text-slate-500 font-mono px-2 py-0.5 rounded">
                          {currentMerchant.id}
                        </span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Registered corporate entity on Safe Buy Platform. Est. {dbState.merchant_profiles.find(p => p.merchant_id === currentMerchant.id)?.year_established || '2026'}.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 font-medium">Registration Type:</span>
                    <span className="text-xs font-bold text-slate-800 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-md">
                      {currentMerchant.registration_type}
                    </span>
                  </div>
                </div>

                {/* Sub Metadata Fields */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                  {/* Profile Description */}
                  <div className="md:col-span-2 flex flex-col gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Legal Description</span>
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {dbState.merchant_profiles.find(p => p.merchant_id === currentMerchant.id)?.description || 'No corporate description supplied.'}
                    </p>
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-100/80">
                        <span className="text-[10px] text-slate-400 block font-semibold uppercase">CPR Registration</span>
                        <span className="text-xs font-mono font-bold text-slate-800 mt-0.5 block">
                          {dbState.merchant_profiles.find(p => p.merchant_id === currentMerchant.id)?.registration_number || 'N/A'}
                        </span>
                      </div>
                      <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-100/80">
                        <span className="text-[10px] text-slate-400 block font-semibold uppercase">Scale Category</span>
                        <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                          {dbState.merchant_profiles.find(p => p.merchant_id === currentMerchant.id)?.employee_count || 1} employees
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Contacts & Branches */}
                  <div className="flex flex-col gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Headquarters & Contacts</span>
                    <div className="space-y-3 text-xs text-slate-600">
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-slate-800">
                            {dbState.merchant_branches.find(b => b.merchant_id === currentMerchant.id && b.is_hq)?.name || 'HQ Branch'}
                          </span>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {dbState.merchant_branches.find(b => b.merchant_id === currentMerchant.id && b.is_hq)?.address || 'Address unknown'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-indigo-500 shrink-0" />
                        <span className="font-medium text-slate-800">
                          {dbState.merchant_contacts.find(c => c.merchant_id === currentMerchant.id)?.full_name || 'Joseph Ndirangu'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-indigo-500 shrink-0" />
                        <span className="font-mono text-slate-500">
                          {dbState.merchant_contacts.find(c => c.merchant_id === currentMerchant.id)?.email || 'sales@safebuy.com'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-indigo-500 shrink-0" />
                        <span className="font-mono text-slate-500">
                          {dbState.merchant_contacts.find(c => c.merchant_id === currentMerchant.id)?.phone || '+2547000000'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Onboard form */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
                  <Plus className="h-5 w-5 text-indigo-600" />
                  <h4 className="font-bold text-slate-900 text-sm">Register / Onboard New Enterprise Merchant</h4>
                </div>

                {formSuccess && (
                  <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-xs flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{formSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleOnboardSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Company / Trading Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Kariuki Agricultural Ltd"
                      value={newCorpName}
                      onChange={(e) => setNewCorpName(e.target.value)}
                      className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Registration Structure *</label>
                    <select
                      value={newRegType}
                      onChange={(e: any) => setNewRegType(e.target.value)}
                      className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Limited Company">Limited Company (Ltd)</option>
                      <option value="Sole Proprietor">Sole Proprietor</option>
                      <option value="Partnership">Partnership</option>
                      <option value="NGO">Non-Governmental Org (NGO)</option>
                      <option value="Cooperative">Cooperative Society</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">CR12 Registration Code *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. CPR/2026/F8821A"
                      value={newRegNum}
                      onChange={(e) => setNewRegNum(e.target.value)}
                      className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">National Tax PIN (e.g. KRA PIN) *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. A001928310Z"
                      value={newTaxPin}
                      onChange={(e) => setNewTaxPin(e.target.value)}
                      className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono uppercase"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Primary Contact Officer Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Monicah Wairimu"
                      value={newContactName}
                      onChange={(e) => setNewContactName(e.target.value)}
                      className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Contact Email Address</label>
                    <input
                      type="email"
                      placeholder="e.g. accounts@kariuki.co.ke"
                      value={newContactEmail}
                      onChange={(e) => setNewContactEmail(e.target.value)}
                      className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">Branch HQ Address</label>
                    <input
                      type="text"
                      placeholder="e.g. Safi Road, Industrial Block C, Nairobi"
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-slate-700">HQ City</label>
                    <select
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                      className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Nairobi">Nairobi</option>
                      <option value="Mombasa">Mombasa</option>
                      <option value="Kisumu">Kisumu</option>
                      <option value="Nakuru">Nakuru</option>
                      <option value="Eldoret">Eldoret</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1 md:col-span-2">
                    <label className="font-semibold text-slate-700">Initial Float Deposit (KES) - optional</label>
                    <input
                      type="number"
                      placeholder="0.00"
                      value={initialDeposit}
                      onChange={(e) => setInitialDeposit(e.target.value)}
                      className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  <div className="md:col-span-2 mt-2 flex justify-end">
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                    >
                      <Check className="h-4 w-4" />
                      <span>Onboard & Create Merchant Wallet</span>
                    </button>
                  </div>
                </form>
              </div>

            </div>
          )}

          {/* Active Sub Tab 2: Compliance & KYB */}
          {activeSubTab === 'compliance' && (
            <div className="flex flex-col gap-6" id="mms_tab_compliance">
              
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                  <div className="flex items-center gap-2.5">
                    <ShieldAlert className="h-5 w-5 text-indigo-600" />
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Regulatory KYB Checklist & Documents</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">National verification audits for {currentMerchant.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-semibold">Risk Rating:</span>
                    <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold px-2.5 py-0.5 rounded uppercase font-mono">
                      LOW RISK
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  
                  {/* KYB Verification checklist */}
                  <div className="space-y-4">
                    <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">Verification Checklist</h5>
                    
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 divide-y divide-slate-100">
                      <div className="py-2 flex items-center justify-between">
                        <span className="text-slate-600">Company Registry Verification (CR12)</span>
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle className="h-3.5 w-3.5" /> Verified
                        </span>
                      </div>
                      
                      <div className="py-2 flex items-center justify-between">
                        <span className="text-slate-600">Tax ID Compliance Verification (KRA PIN)</span>
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle className="h-3.5 w-3.5" /> Matches PIN Portal
                        </span>
                      </div>

                      <div className="py-2 flex items-center justify-between">
                        <span className="text-slate-600">Directors & Ultimate Beneficial Owners Check</span>
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle className="h-3.5 w-3.5" /> No Flag Match
                        </span>
                      </div>

                      <div className="py-2 flex items-center justify-between">
                        <span className="text-slate-600">Sanction / PEP List Screening Check</span>
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle className="h-3.5 w-3.5" /> Passed
                        </span>
                      </div>
                    </div>

                    <div className="bg-indigo-50/40 p-4 rounded-xl border border-indigo-100/50 flex flex-col gap-1.5">
                      <span className="font-bold text-indigo-950 text-xs">Ultimate Beneficial Owners (Directors)</span>
                      <p className="text-slate-600 text-[11px] leading-relaxed">
                        1. Joseph Ndirangu Ndegwa (Kenyan, 80% shares) - Managing Director<br/>
                        2. Monicah Wairimu (Kenyan, 20% shares) - Executive Director
                      </p>
                    </div>
                  </div>

                  {/* Document upload log & audit */}
                  <div className="space-y-4">
                    <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">Corporate Documents Ledger</h5>
                    
                    <div className="space-y-3">
                      <div className="border border-slate-100 rounded-xl p-3 flex items-center justify-between bg-slate-50/50">
                        <div className="flex items-center gap-2">
                          <FileText className="h-8 w-8 text-indigo-500 shrink-0" />
                          <div>
                            <span className="font-bold text-slate-800 block">CertificateOfIncorporation</span>
                            <span className="text-[10px] text-slate-400 font-mono block">CPR/2019/10293_Cert.pdf</span>
                          </div>
                        </div>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold border border-emerald-200 px-2 py-0.5 rounded">
                          VERIFIED
                        </span>
                      </div>

                      <div className="border border-slate-100 rounded-xl p-3 flex items-center justify-between bg-slate-50/50">
                        <div className="flex items-center gap-2">
                          <FileText className="h-8 w-8 text-indigo-500 shrink-0" />
                          <div>
                            <span className="font-bold text-slate-800 block">VAT_Certificate_KRA</span>
                            <span className="text-[10px] text-slate-400 font-mono block">KRA_VAT_Joe_Signed.pdf</span>
                          </div>
                        </div>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold border border-emerald-200 px-2 py-0.5 rounded">
                          VERIFIED
                        </span>
                      </div>

                      <div className="border border-slate-100 rounded-xl p-3 flex items-center justify-between bg-slate-50/50">
                        <div className="flex items-center gap-2">
                          <FileText className="h-8 w-8 text-slate-400 shrink-0" />
                          <div>
                            <span className="font-bold text-slate-800 block">CR12_Directors_Form</span>
                            <span className="text-[10px] text-slate-400 font-mono block">CR12_Joe_July_2026.pdf</span>
                          </div>
                        </div>
                        <span className="text-[10px] bg-amber-100 text-amber-800 font-bold border border-amber-200 px-2 py-0.5 rounded">
                          PENDING RE-CHECK
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Compliance Action Desk */}
                <div className="mt-8 pt-5 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-800 block mb-3">Auditor & Compliance Operations</span>
                  
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      onClick={() => handleStatusChange('Active', 'Direct compliance verify. Verified CPR/CR12 registry.')}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      <span>Approve & Set Active</span>
                    </button>

                    <button
                      onClick={() => handleStatusChange('Suspended', 'Suspended due to pending re-verification of CR12 file.')}
                      className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      <span>Suspend Corporate Trading</span>
                    </button>

                    <button
                      onClick={() => handleStatusChange('Offboarded', 'Voluntary offboard or severe registration validation failure.')}
                      className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                    >
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>Terminate & Offboard Entity</span>
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* Active Sub Tab 3: Financials */}
          {activeSubTab === 'financials' && (
            <div className="flex flex-col gap-6" id="mms_tab_financials">
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Wallet Balance Widget */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Corporate Float</span>
                      <Wallet className="h-4 w-4 text-indigo-500" />
                    </div>
                    <h4 className="font-mono font-bold text-slate-900 text-2xl mt-2">
                      KES {dbState.merchant_wallets.find(w => w.merchant_id === currentMerchant.id)?.balance?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-1">Available for instant settlement runs.</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500">Escrow Holds:</span>
                    <span className="font-mono text-rose-600 font-bold">
                      KES {dbState.merchant_wallets.find(w => w.merchant_id === currentMerchant.id)?.hold_balance?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                    </span>
                  </div>
                </div>

                {/* Simulated Bank Accounts */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Registered Settlement Account</span>
                    <div className="flex items-start gap-2.5 mt-3">
                      <Building className="h-8 w-8 text-indigo-500 shrink-0" />
                      <div>
                        <span className="font-bold text-slate-800 text-xs block">Co-operative Bank of Kenya</span>
                        <span className="text-[10px] text-slate-500 block font-mono">Acc: 0112938829102</span>
                        <span className="text-[10px] text-slate-500 block font-mono">Branch: Industrial Area</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] font-semibold text-slate-500 uppercase">
                    <span>Currency: KES</span>
                    <span className="text-emerald-600 flex items-center gap-0.5"><Check className="h-3 w-3" /> VERIFIED</span>
                  </div>
                </div>

                {/* Settlement trigger box */}
                <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 rounded-2xl p-5 shadow-md text-white flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-indigo-200 uppercase block tracking-wider">Settlement Runs desk</span>
                    <p className="text-[11px] text-indigo-100 mt-2 leading-relaxed">
                      Withdraw active float balance. A <strong>2.5% platform success fee</strong> will be deducted during payouts.
                    </p>
                  </div>

                  <button
                    onClick={triggerSettlementPayout}
                    className="w-full mt-4 bg-white hover:bg-indigo-50 text-indigo-950 font-bold py-2 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1 shadow"
                  >
                    <DollarSign className="h-3.5 w-3.5" />
                    <span>Initiate Settlement payout</span>
                  </button>
                </div>
              </div>

              {/* Wallet adjustment utility & Double entry logs */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Manual adjustment desk */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs lg:col-span-1">
                  <div className="flex items-center gap-1.5 border-b border-slate-100 pb-2.5 mb-4">
                    <TrendingUp className="h-4.5 w-4.5 text-indigo-600" />
                    <span className="font-bold text-slate-950 text-xs">Administrative float desk</span>
                  </div>

                  <form onSubmit={handleWalletAdjustment} className="space-y-3.5 text-xs">
                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-slate-600">Adjustment Type</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setAdjType('Credit')}
                          className={`py-2 rounded-lg font-bold border cursor-pointer text-center ${
                            adjType === 'Credit'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          Credit (+ Float)
                        </button>
                        <button
                          type="button"
                          onClick={() => setAdjType('Debit')}
                          className={`py-2 rounded-lg font-bold border cursor-pointer text-center ${
                            adjType === 'Debit'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          Debit (- Float)
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-slate-600">Adjustment Amount (KES)</label>
                      <input
                        type="number"
                        required
                        value={adjAmount}
                        onChange={(e) => setAdjAmount(e.target.value)}
                        className="border border-slate-200 rounded-lg p-2 bg-slate-50 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-slate-600">Reconciliation Note</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Compensatory payout settlement rebate"
                        value={adjDesc}
                        onChange={(e) => setAdjDesc(e.target.value)}
                        className="border border-slate-200 rounded-lg p-2 bg-slate-50 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded-xl cursor-pointer"
                    >
                      Post Ledger Entry
                    </button>
                  </form>
                </div>

                {/* Double Entry Logs */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs lg:col-span-2 flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <span className="font-bold text-slate-950 text-xs">Double-Entry Financial Transactions Journal</span>
                    <span className="text-[10px] text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded font-mono">
                      SafeBuy Ledger v1.0
                    </span>
                  </div>

                  <div className="overflow-y-auto max-h-60 divide-y divide-slate-100 text-xs">
                    {dbState.merchant_wallet_transactions.filter(t => {
                      const wallet = dbState.merchant_wallets.find(w => w.merchant_id === currentMerchant.id);
                      return t.wallet_id === wallet?.id;
                    }).map(t => (
                      <div key={t.id} className="py-3 flex justify-between items-start gap-4">
                        <div className="min-w-0">
                          <span className="font-bold text-slate-800 block">{t.reference_type}</span>
                          <span className="text-slate-500 font-normal block text-[11px] leading-relaxed mt-0.5">
                            {t.description}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                            Journal Ref: {t.id} | {new Date(t.created_at).toLocaleDateString()}
                          </span>
                        </div>

                        <div className="text-right shrink-0">
                          <span className={`font-mono font-bold text-xs ${t.transaction_type === 'Credit' ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {t.transaction_type === 'Credit' ? '+' : '-'} {t.amount.toLocaleString()} KES
                          </span>
                          <span className="text-[10px] text-slate-400 block font-mono mt-1">
                            Bal: {t.current_balance.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Active Sub Tab 4: Product Catalog & Inventory */}
          {activeSubTab === 'catalog' && (
            <div className="flex flex-col gap-6" id="mms_tab_catalog">
              
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
                  <div className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-indigo-600" />
                    <h4 className="font-bold text-slate-900 text-sm">Corporate Stock Inventory & Catalog</h4>
                  </div>

                  <span className="text-[10px] text-slate-400 font-semibold font-mono">
                    Merchant ID: {currentMerchant.id}
                  </span>
                </div>

                {/* Product Catalog Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {dbState.merchant_products.filter(p => p.merchant_id === currentMerchant.id).map(p => {
                    const inv = dbState.merchant_inventory.find(i => i.product_id === p.id);
                    return (
                      <div key={p.id} className="border border-slate-200 rounded-2xl p-4 flex justify-between items-start gap-4 bg-slate-50/20">
                        <div className="space-y-1 text-xs">
                          <span className="text-[10px] bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded font-mono text-indigo-600 font-bold uppercase">
                            SKU: {p.sku}
                          </span>
                          <span className="font-bold text-slate-900 block mt-1.5">{p.name}</span>
                          <p className="text-[11px] text-slate-500 leading-relaxed mt-1">{p.description}</p>
                          <span className="font-mono text-indigo-700 font-bold block mt-2 text-sm">
                            KES {p.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </span>
                        </div>

                        <div className="text-right flex flex-col items-end gap-1 text-xs shrink-0">
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            p.status === 'Published'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {p.status}
                          </span>
                          
                          <div className="mt-4 bg-white border border-slate-200 rounded-xl p-3 text-center shrink-0 min-w-[85px] shadow-2xs">
                            <span className="text-[9px] text-slate-400 block font-semibold uppercase">Warehouse Stock</span>
                            <span className={`font-mono font-bold text-lg block mt-0.5 ${
                              inv && inv.quantity <= inv.reorder_level
                                ? 'text-amber-600'
                                : 'text-slate-900'
                            }`}>
                              {inv?.quantity || 0}
                            </span>
                            <span className="text-[9px] text-slate-400 block font-mono">Min level: {inv?.reorder_level || 5}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Record Stock Movement */}
                <div className="mt-8 pt-5 border-t border-slate-100 bg-slate-50/50 p-4 rounded-xl border border-slate-200/50">
                  <span className="text-xs font-bold text-slate-800 block mb-3">Record Stock Warehouse Movement (Stock Adjustment Ledger)</span>
                  
                  <form onSubmit={handleStockMovement} className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs items-end">
                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-slate-700">Select Inventory Ledger</label>
                      <select
                        value={selectedInvId}
                        onChange={(e) => setSelectedInvId(e.target.value)}
                        className="border border-slate-200 rounded-lg p-2 bg-white"
                      >
                        {dbState.merchant_inventory.filter(i => {
                          const prod = dbState.merchant_products.find(p => p.id === i.product_id);
                          return prod?.merchant_id === currentMerchant.id;
                        }).map(i => {
                          const prod = dbState.merchant_products.find(p => p.id === i.product_id);
                          return (
                            <option key={i.id} value={i.id}>{prod?.name} ({i.warehouse_name})</option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-slate-700">Movement Action</label>
                      <select
                        value={movementType}
                        onChange={(e: any) => setMovementType(e.target.value)}
                        className="border border-slate-200 rounded-lg p-2 bg-white"
                      >
                        <option value="Inbound">Inbound (+ Restock)</option>
                        <option value="Outbound">Outbound (- Shipment Dispatch)</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-slate-700">Adjust Quantity</label>
                      <input
                        type="number"
                        required
                        value={movementQty}
                        onChange={(e) => setMovementQty(e.target.value)}
                        className="border border-slate-200 rounded-lg p-2 bg-white font-mono"
                      />
                    </div>

                    <button
                      type="submit"
                      className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded-lg cursor-pointer flex items-center justify-center gap-1 shadow-xs"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Commit Stock Movement</span>
                    </button>
                  </form>
                </div>
              </div>

            </div>
          )}

          {/* Active Sub Tab 5: Campaigns & Flash Sales */}
          {activeSubTab === 'marketing' && (
            <div className="flex flex-col gap-6" id="mms_tab_marketing">
              
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
                  <div className="flex items-center gap-2">
                    <Gift className="h-5 w-5 text-indigo-600" />
                    <h4 className="font-bold text-slate-900 text-sm">Merchant Flash Sales & Marketing Campaigns</h4>
                  </div>
                  <span className="text-xs bg-slate-100 px-2.5 py-0.5 rounded font-bold text-slate-600 uppercase font-mono">
                    Countdown Engaged
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Active Campaigns lists */}
                  <div className="space-y-4">
                    <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">Active Promo Countdowns</h5>
                    
                    {dbState.flash_sale_campaigns.length > 0 ? (
                      <div className="space-y-3">
                        {dbState.flash_sale_campaigns.map(camp => {
                          const fsi = dbState.flash_sale_items.find(i => i.campaign_id === camp.id);
                          const prod = dbState.merchant_products.find(p => p.id === fsi?.product_id);
                          
                          return (
                            <div key={camp.id} className="border border-slate-100 rounded-xl p-4 bg-slate-50 flex flex-col gap-2 relative overflow-hidden">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-indigo-600 text-xs">{camp.name}</span>
                                <span className="bg-indigo-100 text-indigo-800 font-bold text-[9px] px-1.5 py-0.5 rounded font-mono uppercase">
                                  {camp.status}
                                </span>
                              </div>

                              <div className="text-xs text-slate-600 space-y-1">
                                <span className="font-semibold block text-slate-800">{prod?.name}</span>
                                <div className="flex justify-between font-mono text-[11px] text-slate-500 mt-1.5">
                                  <span>Flash Price: KES {fsi?.promotional_price?.toLocaleString()}</span>
                                  <span>Units Cap: {fsi?.allocated_quantity}</span>
                                </div>
                              </div>

                              <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                                <Clock className="h-3.5 w-3.5" />
                                <span>Starts: {new Date(camp.start_time).toLocaleTimeString()}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs font-medium">
                        No active flash sales scheduled for this merchant.
                      </div>
                    )}
                  </div>

                  {/* Schedule flash sale */}
                  <div className="space-y-4">
                    <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">Schedule Timed Promo (Countdown Trigger)</h5>
                    
                    <form onSubmit={handleScheduleFlash} className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-200/60 text-xs">
                      <div className="flex flex-col gap-1">
                        <label className="font-semibold text-slate-600">Select Eligible Product</label>
                        <select
                          value={flashProdId}
                          onChange={(e) => setFlashProdId(e.target.value)}
                          className="border border-slate-200 rounded-lg p-2 bg-white"
                        >
                          {dbState.merchant_products.filter(p => p.merchant_id === currentMerchant.id).map(p => (
                            <option key={p.id} value={p.id}>{p.name} (SKU: {p.sku})</option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="font-semibold text-slate-600">Flash Promo Price (KES)</label>
                        <input
                          type="number"
                          required
                          value={flashPrice}
                          onChange={(e) => setFlashPrice(e.target.value)}
                          className="border border-slate-200 rounded-lg p-2 bg-white font-mono"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="font-semibold text-slate-600">Allocated Flash Stock Qty</label>
                        <input
                          type="number"
                          required
                          value={flashQty}
                          onChange={(e) => setFlashQty(e.target.value)}
                          className="border border-slate-200 rounded-lg p-2 bg-white font-mono"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded-xl cursor-pointer"
                      >
                        Activate Marketing Campaign
                      </button>
                    </form>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* Active Sub Tab 6: Logistics & Disputes */}
          {activeSubTab === 'logistics' && (
            <div className="flex flex-col gap-6" id="mms_tab_logistics">
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Logistics setup */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase block mb-3">Preferred Courier Priority List</span>
                    <div className="space-y-2.5 text-xs">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                        <span className="font-bold text-slate-800">1. Safe Buy Courier</span>
                        <span className="text-[10px] text-slate-400 font-mono">Rank 1 (Default)</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                        <span className="font-bold text-slate-800">2. G4S Security Express</span>
                        <span className="text-[10px] text-slate-400 font-mono">Rank 2</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">3. Wells Fargo Courier</span>
                        <span className="text-[10px] text-slate-400 font-mono">Rank 3</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-lg text-[10px] text-slate-400 mt-4 border border-slate-100 font-mono leading-tight">
                    Logistics system priority rankings used for routing dispatches automatically.
                  </div>
                </div>

                {/* Quality Picker & Inspection system */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between md:col-span-2">
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase block mb-3">Onboard Quality Picker & Inspection Services</span>
                    <div className="space-y-3.5 text-xs text-slate-600">
                      <div className="flex items-start gap-3">
                        <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-slate-800">Quality Certificate Check</span>
                          <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                            All solar inverters pass a physical bench check before courier seals are applied.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-slate-800">Double Wood Crate Wrapping</span>
                          <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                            Refrigerators and physical glass monitors wrapped in outer timber frames to protect cargo.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] font-semibold text-slate-500 uppercase font-mono">
                    <span>Insurance Cover: Theft & Damage Included</span>
                    <span className="text-indigo-600">Premium: 1.5%</span>
                  </div>
                </div>
              </div>

              {/* Escrow Dispute Board */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
                  <ShieldAlert className="h-5 w-5 text-indigo-600" />
                  <h4 className="font-bold text-slate-900 text-sm">Escrow Escapes Dispute Center</h4>
                </div>

                {dbState.merchant_disputes.length > 0 ? (
                  <div className="space-y-4">
                    {dbState.merchant_disputes.map(disp => (
                      <div key={disp.id} className="border border-slate-100 rounded-xl p-4 bg-slate-50 flex flex-col md:flex-row justify-between gap-4 text-xs">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 font-mono">{disp.id}</span>
                            <span className="text-[10px] bg-indigo-100 border border-indigo-200 text-indigo-800 px-2 py-0.5 rounded font-mono font-bold">
                              {disp.dispute_status}
                            </span>
                          </div>
                          
                          <p className="text-xs text-slate-700 font-semibold mt-2">Disputed Reason:</p>
                          <p className="text-[11px] text-slate-500 italic leading-relaxed mt-0.5">
                            "{disp.reason}"
                          </p>

                          <p className="text-xs text-slate-700 font-semibold mt-2.5">Resolution Trail:</p>
                          <p className="text-[11px] text-indigo-950 font-normal mt-0.5 leading-relaxed bg-indigo-50/50 border border-indigo-100/50 p-2.5 rounded-lg">
                            {disp.resolution_notes}
                          </p>
                        </div>

                        <div className="shrink-0 flex flex-col justify-between items-end min-w-[150px]">
                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 block font-semibold uppercase">Escrow Payout Value</span>
                            <span className="font-mono font-bold text-slate-900 block mt-0.5 text-sm">
                              KES 45,000.00
                            </span>
                            <span className="text-[9px] text-slate-400 block mt-0.5 font-mono">Hold status: Active</span>
                          </div>

                          {disp.escrow_hold_active && (
                            <div className="mt-4 flex flex-col gap-1.5 w-full">
                              <button
                                onClick={() => handleResolveDispute(disp.id, 'Release')}
                                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-1.5 rounded-lg text-[10px] transition-colors cursor-pointer"
                              >
                                Release Hold to Merchant
                              </button>
                              <button
                                onClick={() => handleResolveDispute(disp.id, 'Refund')}
                                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-1.5 rounded-lg text-[10px] transition-colors cursor-pointer"
                              >
                                Refund to Client Vault
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs font-medium">
                    No open merchant disputes. All escrow transactions running cleanly.
                  </div>
                )}
              </div>

            </div>
          )}

          {/* Active Sub Tab 7: KPIs & Performance */}
          {activeSubTab === 'kpis' && (
            <div className="flex flex-col gap-6" id="mms_tab_kpis">
              
              {/* Performance metrics boxes */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs text-center">
                  <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Order Fulfillment SLA</span>
                  <span className="font-mono font-bold text-slate-900 text-2xl block mt-2">
                    {dbState.merchant_kpis.find(k => k.merchant_id === currentMerchant.id)?.order_fulfillment_rate?.toFixed(1) || '100.0'}%
                  </span>
                  <div className="mt-2 text-[10px] text-emerald-600 flex items-center justify-center gap-0.5 font-semibold">
                    <ThumbsUp className="h-3 w-3" /> Target Met (&gt;95%)
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs text-center">
                  <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Dispute Ratio</span>
                  <span className="font-mono font-bold text-rose-600 text-2xl block mt-2">
                    {dbState.merchant_kpis.find(k => k.merchant_id === currentMerchant.id)?.dispute_ratio?.toFixed(2) || '0.00'}%
                  </span>
                  <div className="mt-2 text-[10px] text-slate-400 block font-mono uppercase">
                    Unresolved Claims
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs text-center">
                  <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Avg Settlement Velocity</span>
                  <span className="font-mono font-bold text-slate-900 text-2xl block mt-2">
                    1.25 Hours
                  </span>
                  <div className="mt-2 text-[10px] text-emerald-600 flex items-center justify-center gap-0.5 font-semibold">
                    <Check className="h-3 w-3" /> Inside SLA Bounds
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs text-center">
                  <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Fulfillment SLA Rating</span>
                  <span className="font-mono font-bold text-indigo-600 text-2xl block mt-2">
                    {dbState.merchant_kpis.find(k => k.merchant_id === currentMerchant.id)?.rating?.toFixed(1) || '5.0'} / 5.0
                  </span>
                  <div className="mt-2 text-[10px] text-slate-400 block font-mono">
                    Based on user reviews
                  </div>
                </div>
              </div>

              {/* Conversion and analytics SVG mock visualizer */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
                  <BarChart3 className="h-5 w-5 text-indigo-600" />
                  <h4 className="font-bold text-slate-900 text-sm">Interactive Traffic Conversion Funnel & Metrics</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* SVG Conversion funnel */}
                  <div className="space-y-4">
                    <span className="text-xs font-bold text-slate-700 block">Simulated Funnel Metrics (Last 30 Days)</span>
                    
                    <div className="relative p-6 border border-slate-100 rounded-xl bg-slate-50/50 flex flex-col items-center gap-4">
                      {/* Funnel layers */}
                      <div className="w-full max-w-xs flex flex-col gap-2.5">
                        <div className="bg-indigo-600/90 h-10 rounded-lg text-white font-mono text-xs flex justify-between items-center px-4 shadow-sm" style={{ width: '100%' }}>
                          <span className="font-sans">1. Page Views</span>
                          <span className="font-bold">45,230</span>
                        </div>
                        <div className="bg-indigo-500/90 h-10 rounded-lg text-white font-mono text-xs flex justify-between items-center px-4 shadow-sm" style={{ width: '75%', margin: '0 auto' }}>
                          <span className="font-sans">2. Cart Adds</span>
                          <span className="font-bold">12,140</span>
                        </div>
                        <div className="bg-indigo-400/90 h-10 rounded-lg text-white font-mono text-xs flex justify-between items-center px-4 shadow-sm" style={{ width: '50%', margin: '0 auto' }}>
                          <span className="font-sans">3. Checkout Init</span>
                          <span className="font-bold">5,840</span>
                        </div>
                        <div className="bg-indigo-300/90 h-10 rounded-lg text-slate-900 font-mono text-xs flex justify-between items-center px-4 shadow-sm" style={{ width: '30%', margin: '0 auto' }}>
                          <span className="font-sans">4. Paid Purchases</span>
                          <span className="font-bold">1,480</span>
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-400 text-center font-semibold mt-2 uppercase tracking-wide">
                        Conversion Rate View-to-Purchase: <strong className="text-indigo-600 font-mono">3.27%</strong> (Safe Buy benchmark: 2.10%)
                      </div>
                    </div>
                  </div>

                  {/* Revenue Curve simulated */}
                  <div className="space-y-4">
                    <span className="text-xs font-bold text-slate-700 block">Weekly Revenue Settlement Curve</span>
                    
                    <div className="border border-slate-100 rounded-xl p-6 bg-slate-50/50 flex flex-col justify-end h-48 gap-4">
                      {/* Bar chart SVGs */}
                      <div className="flex items-end justify-between h-32 w-full px-2">
                        <div className="flex flex-col items-center gap-1.5 w-1/5">
                          <div className="bg-slate-300 w-8 rounded-t-md transition-all hover:bg-indigo-500" style={{ height: '35%' }} />
                          <span className="text-[9px] text-slate-400 font-mono">Wk 1</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5 w-1/5">
                          <div className="bg-slate-300 w-8 rounded-t-md transition-all hover:bg-indigo-500" style={{ height: '55%' }} />
                          <span className="text-[9px] text-slate-400 font-mono">Wk 2</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5 w-1/5">
                          <div className="bg-slate-300 w-8 rounded-t-md transition-all hover:bg-indigo-500" style={{ height: '42%' }} />
                          <span className="text-[9px] text-slate-400 font-mono">Wk 3</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5 w-1/5">
                          <div className="bg-slate-300 w-8 rounded-t-md transition-all hover:bg-indigo-500" style={{ height: '78%' }} />
                          <span className="text-[9px] text-slate-400 font-mono">Wk 4</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5 w-1/5">
                          <div className="bg-indigo-600 w-8 rounded-t-md shadow-sm transition-all" style={{ height: '90%' }} />
                          <span className="text-[9px] text-indigo-600 font-mono font-bold">Wk 5</span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold uppercase">
                        <span>Reconciliation Complete</span>
                        <span className="text-slate-700 font-mono">Highest: 785K KES</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
