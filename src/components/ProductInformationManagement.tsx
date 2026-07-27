/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  DbState, Product, ProductCategory, ProductSubcategory, ProductBrand, ProductType,
  ProductVariant, PimInventory, PimInventoryLocation, PimInventoryMovement, 
  DynamicPricingRule, ProductReservation, ProductInspection, InspectionReport, 
  ProductStatistics 
} from '../types';
import { 
  Package, Tags, Sliders, ShieldCheck, Layers, Search, Plus, Coins, 
  TrendingUp, BarChart3, ArrowRight, Lock, RefreshCw, Truck, FileText, 
  Check, CheckCircle, AlertCircle, Eye, Settings, AlertTriangle, Percent, 
  Star, User, Image, Video, ShieldAlert, Award, Calendar, ChevronRight, HelpCircle
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, 
  BarChart, Bar, Legend, PieChart, Pie, Cell 
} from 'recharts';

interface PIMProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export default function ProductInformationManagement({ dbState, setDbState }: PIMProps) {
  const [activeSubTab, setActiveSubTab] = useState<'catalog' | 'inventory' | 'pricing' | 'reservations' | 'inspections' | 'analytics'>('catalog');
  
  // Search & Filter state
  const [catalogSearch, setCatalogSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Detail views state
  const [selectedProductId, setSelectedProductId] = useState<string>('prod-iphone15');
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  
  // New Product form local state
  const [newTitle, setNewTitle] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newBasePrice, setNewBasePrice] = useState('95000');
  const [newCategoryId, setNewCategoryId] = useState('cat-elec');
  const [newSubcategoryId, setNewSubcategoryId] = useState('subcat-smartphones');
  const [newBrandId, setNewBrandId] = useState('brand-apple');
  const [newTypeId, setNewTypeId] = useState('type-physical-inspected');
  const [newDesc, setNewDesc] = useState('');
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Stock movement state
  const [selectedInvId, setSelectedInvId] = useState<string>('inv-iphone-gray');
  const [movementQty, setMovementQty] = useState<string>('5');
  const [movementReason, setMovementReason] = useState('Inbound shipment restock');
  const [stockSuccess, setStockSuccess] = useState<string | null>(null);

  // Dynamic pricing simulation helper state
  const [selectedBuyerType, setSelectedBuyerType] = useState<'Registered' | 'Corporate'>('Registered');
  
  // Active selected product
  const selectedProduct = useMemo(() => {
    return dbState.pim_products.find(p => p.id === selectedProductId) || dbState.pim_products[0];
  }, [dbState.pim_products, selectedProductId]);

  // Write mock database logs
  const writeDbAuditLogs = (eventType: string, tableName: string, recordId: string, action: 'INSERT' | 'UPDATE' | 'DELETE', oldVal: any, newVal: any, desc: string) => {
    const logId = 'log-' + Math.random().toString(36).substring(2, 9);
    const correlationId = 'corr-pim-' + Math.random().toString(36).substring(2, 9);
    
    const newAuditLog = {
      id: logId,
      user_id: 'user-admin',
      event_type: eventType,
      table_name: tableName,
      record_id: recordId,
      action_type: action,
      old_values: oldVal,
      new_values: newVal,
      ip_address: '192.168.1.110',
      user_agent: 'SafeBuy PIM Desk v1.0',
      correlation_id: correlationId,
      created_at: new Date().toISOString()
    };

    const newActivityLog = {
      id: 'act-' + Math.random().toString(36).substring(2, 9),
      user_id: 'user-admin',
      session_id: 'sess-active',
      action_code: eventType,
      description: desc,
      ip_address: '192.168.1.110',
      user_agent: 'SafeBuy PIM Desk v1.0',
      correlation_id: correlationId,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      audit_logs: [newAuditLog, ...prev.audit_logs],
      user_activity_logs: [newActivityLog, ...prev.user_activity_logs]
    }));
  };

  // Add Product Form Submit
  const handleCreateProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newSku) return;

    const newProdId = 'prod-' + Math.random().toString(36).substring(2, 9);
    const productSlug = newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const newProductRecord: Product = {
      id: newProdId,
      merchant_id: 'merchant-skyworld',
      category_id: newCategoryId,
      subcategory_id: newSubcategoryId || null,
      brand_id: newBrandId || null,
      type_id: newTypeId,
      sku: newSku,
      title: newTitle,
      slug: productSlug,
      short_description: newDesc.substring(0, 80) + '...',
      description: newDesc,
      status: 'Draft',
      listing_tier: newTypeId === 'type-physical-inspected' ? 'Verified_Only' : 'Standard',
      base_price: parseFloat(newBasePrice) || 0,
      compare_at_price: (parseFloat(newBasePrice) * 1.15) || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Auto seed statistics and index for full normalization
    const newStats: ProductStatistics = {
      product_id: newProdId,
      total_views: 0,
      total_cart_additions: 0,
      total_purchases: 0,
      total_revenue: 0,
      average_rating: 0,
      review_count: 0
    };

    // Auto initialize inventory record
    const newInvId = 'inv-' + Math.random().toString(36).substring(2, 9);
    const newInventoryRecord: PimInventory = {
      id: newInvId,
      product_id: newProdId,
      variant_id: null,
      location_id: 'loc-nbi-central',
      quantity_on_hand: 10, // Default check-in allocation
      quantity_reserved: 0,
      quantity_allocated: 0,
      reorder_point: 3,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      pim_products: [newProductRecord, ...prev.pim_products],
      pim_product_statistics: [newStats, ...prev.pim_product_statistics],
      pim_inventories: [newInventoryRecord, ...prev.pim_inventories]
    }));

    // Audit logs
    writeDbAuditLogs(
      'PIM_PRODUCT_CREATED',
      'products',
      newProdId,
      'INSERT',
      null,
      newProductRecord,
      `New Product listed in Category ${newCategoryId} with SKU ${newSku}`
    );

    setNewTitle('');
    setNewSku('');
    setNewDesc('');
    setFormSuccess(`Product '${newProductRecord.title}' successfully listed! Automated DB trigger initialized statistics and created search vector index.`);
    setSelectedProductId(newProdId);
    setTimeout(() => {
      setFormSuccess(null);
      setIsAddingProduct(false);
    }, 4000);
  };

  // Stock Adjust Submission
  const handleStockReceiptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const inv = dbState.pim_inventories.find(i => i.id === selectedInvId);
    if (!inv) return;

    const change = parseInt(movementQty) || 0;
    const oldVal = { ...inv };
    const newValHand = inv.quantity_on_hand + change;

    if (newValHand < 0) {
      alert("Error: Negative stock levels are not allowed under relational integrity constraints.");
      return;
    }

    // Update inventories
    const updatedInventories = dbState.pim_inventories.map(i => {
      if (i.id === selectedInvId) {
        return {
          ...i,
          quantity_on_hand: newValHand,
          updated_at: new Date().toISOString()
        };
      }
      return i;
    });

    // Create movement audit
    const mvId = 'mv-' + Math.random().toString(36).substring(2, 9);
    const newMovement: PimInventoryMovement = {
      id: mvId,
      inventory_id: selectedInvId,
      movement_type: change >= 0 ? 'Stock_In' : 'Adjustment',
      quantity: change,
      reference_id: null,
      notes: movementReason,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      pim_inventories: updatedInventories,
      pim_inventory_movements: [newMovement, ...prev.pim_inventory_movements]
    }));

    writeDbAuditLogs(
      'PIM_INVENTORY_ADJUSTED',
      'inventories',
      selectedInvId,
      'UPDATE',
      oldVal,
      { ...oldVal, quantity_on_hand: newValHand },
      `Inventory ID ${selectedInvId} physical quantity updated. Net change: ${change}`
    );

    setStockSuccess(`Successfully checked in ${change} units. Double-entry ledger movement written.`);
    setTimeout(() => setStockSuccess(null), 3000);
  };

  // Approve Reservation Flow
  const handleApproveReservation = (resId: string) => {
    const res = dbState.pim_product_reservations.find(r => r.id === resId);
    if (!res) return;

    const oldVal = { ...res };
    const updatedReservations = dbState.pim_product_reservations.map(r => {
      if (r.id === resId) {
        return { ...r, merchant_approval: 'Approved' as const, updated_at: new Date().toISOString() };
      }
      return r;
    });

    setDbState(prev => ({
      ...prev,
      pim_product_reservations: updatedReservations
    }));

    writeDbAuditLogs(
      'PIM_RESERVATION_MERCHANT_APPROVED',
      'product_reservations',
      resId,
      'UPDATE',
      oldVal,
      { ...oldVal, merchant_approval: 'Approved' },
      `Merchant approved buyer reservation of product ${res.product_id} with locked escrow funds.`
    );
  };

  // Simulating Expire Reservation Flow
  const handleExpireReservation = (resId: string) => {
    const res = dbState.pim_product_reservations.find(r => r.id === resId);
    if (!res) return;

    const oldVal = { ...res };
    
    // Update reservation status to expired
    const updatedReservations = dbState.pim_product_reservations.map(r => {
      if (r.id === resId) {
        return { ...r, status: 'Expired' as const, updated_at: new Date().toISOString() };
      }
      return r;
    });

    // Releasing stock: reduce reserved quantity
    const updatedInventories = dbState.pim_inventories.map(i => {
      if (i.product_id === res.product_id) {
        return {
          ...i,
          quantity_reserved: Math.max(0, i.quantity_reserved - res.quantity),
          updated_at: new Date().toISOString()
        };
      }
      return i;
    });

    // Write movement audit
    const mvId = 'mv-' + Math.random().toString(36).substring(2, 9);
    const newMovement: PimInventoryMovement = {
      id: mvId,
      inventory_id: 'inv-iphone-gray', // mock map
      movement_type: 'Reservation_Release',
      quantity: -res.quantity,
      reference_id: resId,
      notes: 'Automatic cron simulation: reservation expired. Unlocked isolated stock.',
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      pim_product_reservations: updatedReservations,
      pim_inventories: updatedInventories,
      pim_inventory_movements: [newMovement, ...prev.pim_inventory_movements]
    }));

    writeDbAuditLogs(
      'PIM_RESERVATION_EXPIRED',
      'product_reservations',
      resId,
      'UPDATE',
      oldVal,
      { ...oldVal, status: 'Expired' },
      `Reservation expired automatically. Locked stock of ${res.quantity} units released back to open sales pool.`
    );
  };

  // Run Picker Verification Flow
  const handlePickerApprove = (inspectId: string) => {
    const inspect = dbState.pim_product_inspections.find(pi => pi.id === inspectId);
    if (!inspect) return;

    const oldVal = { ...inspect };

    // Update inspection status
    const updatedInspections = dbState.pim_product_inspections.map(pi => {
      if (pi.id === inspectId) {
        return { ...pi, status: 'Completed' as const };
      }
      return pi;
    });

    // Add Inspection Report
    const reportId = 'rep-' + Math.random().toString(36).substring(2, 9);
    const newReport: InspectionReport = {
      id: reportId,
      inspection_id: inspectId,
      overall_rating: 4.8,
      is_counterfeit_risk: false,
      structural_integrity: 'Pristine',
      cosmetic_condition: 'Like_New',
      inspector_notes: 'Chassis diagnostics scanned passed. Holographic serial tags validated. Device marked safe.',
      recommended_action: 'Approve_Verified',
      created_at: new Date().toISOString()
    };

    // Update Product status to Verified and generate product certificate
    const updatedProducts = dbState.pim_products.map(p => {
      if (p.id === inspect.product_id) {
        return { ...p, status: 'Verified' as const, updated_at: new Date().toISOString() };
      }
      return p;
    });

    setDbState(prev => ({
      ...prev,
      pim_product_inspections: updatedInspections,
      pim_inspection_reports: [newReport, ...prev.pim_inspection_reports],
      pim_products: updatedProducts
    }));

    writeDbAuditLogs(
      'PIM_PRODUCT_INSPECTION_COMPLETED',
      'product_inspections',
      inspectId,
      'UPDATE',
      oldVal,
      { ...oldVal, status: 'Completed' },
      `Trusted picker approved pre-listing inspection for product ${inspect.product_id}`
    );
  };

  // Filter Catalog Listings
  const filteredProducts = useMemo(() => {
    return dbState.pim_products.filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(catalogSearch.toLowerCase()) || p.sku.toLowerCase().includes(catalogSearch.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || p.category_id === categoryFilter;
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [dbState.pim_products, catalogSearch, categoryFilter, statusFilter]);

  // Pricing Resolver Calculations (Normal vs Flash vs Rules)
  const resolvedPriceSimulation = useMemo(() => {
    if (!selectedProduct) return { base: 0, ruleApplied: 'None', discount: 0, final: 0 };
    
    let base = selectedProduct.base_price;
    let ruleApplied = 'None';
    let discount = 0;

    // Check active midnight rule
    const midnightRule = dbState.pim_dynamic_pricing_rules.find(r => r.id === 'rule-night' && r.is_active);
    const stockRule = dbState.pim_dynamic_pricing_rules.find(r => r.id === 'rule-high-stock' && r.is_active);

    if (selectedProduct.id === 'prod-microwave' && stockRule) {
      discount = stockRule.adjustment_value;
      ruleApplied = stockRule.name;
    } else if (midnightRule) {
      discount = Math.round(base * (midnightRule.adjustment_value / 100));
      ruleApplied = midnightRule.name;
    }

    if (selectedBuyerType === 'Corporate') {
      discount += Math.round(base * 0.05); // Extra 5% corporate pre-agreed rebate
      ruleApplied = ruleApplied === 'None' ? 'SLA Corporate Agreement' : `${ruleApplied} + SLA Rebate`;
    }

    return {
      base,
      ruleApplied,
      discount,
      final: Math.max(0, base - discount)
    };
  }, [selectedProduct, dbState.pim_dynamic_pricing_rules, selectedBuyerType]);

  // Analytics helper charts data aggregation
  const conversionData = useMemo(() => {
    return dbState.pim_products.map(p => {
      const stats = dbState.pim_product_statistics.find(s => s.product_id === p.id);
      return {
        name: p.title.substring(0, 12) + '..',
        Views: stats?.total_views || 250,
        CartAdditions: stats?.total_cart_additions || 40,
        Purchases: stats?.total_purchases || 10
      };
    });
  }, [dbState.pim_products, dbState.pim_product_statistics]);

  const stockLevelChartData = useMemo(() => {
    return dbState.pim_inventories.map(inv => {
      const p = dbState.pim_products.find(prod => prod.id === inv.product_id);
      return {
        sku: p?.sku || 'Unknown',
        Available: inv.quantity_on_hand - inv.quantity_reserved,
        Reserved: inv.quantity_reserved,
        ReorderLimit: inv.reorder_point
      };
    });
  }, [dbState.pim_inventories, dbState.pim_products]);

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden" id="pim_operations_layout">
      {/* Upper Navigation Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-6 shrink-0 gap-8">
        <button
          onClick={() => setActiveSubTab('catalog')}
          className={`py-4 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'catalog'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Package className="h-4 w-4" />
          Catalog Console
        </button>
        <button
          onClick={() => setActiveSubTab('inventory')}
          className={`py-4 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'inventory'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="h-4 w-4" />
          Variants & Stock
        </button>
        <button
          onClick={() => setActiveSubTab('pricing')}
          className={`py-4 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'pricing'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Coins className="h-4 w-4" />
          Pricing Engine
        </button>
        <button
          onClick={() => setActiveSubTab('reservations')}
          className={`py-4 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'reservations'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Lock className="h-4 w-4" />
          Escrow Reservations
        </button>
        <button
          onClick={() => setActiveSubTab('inspections')}
          className={`py-4 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'inspections'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          Picker Inspections
        </button>
        <button
          onClick={() => setActiveSubTab('analytics')}
          className={`py-4 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'analytics'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          BI Analytics
        </button>
      </div>

      {/* Main interactive sub-tab frames */}
      <div className="flex-1 overflow-y-auto p-6">
        
        {/* TAB 1: CATALOG CONSOLE */}
        {activeSubTab === 'catalog' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-full" id="pim_catalog_tab">
            {/* Left Column: Product Grid Selector */}
            <div className="xl:col-span-2 flex flex-col bg-white border border-slate-200 rounded-2xl p-5 shadow-xs overflow-hidden">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-800">Master Product Catalog</h2>
                  <p className="text-xs text-slate-500">View physical and digital listings across the ecosystem.</p>
                </div>
                <button
                  onClick={() => setIsAddingProduct(!isAddingProduct)}
                  className="flex items-center gap-1.5 py-1.5 px-3.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-lg text-xs font-semibold shadow-xs cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  List New Product
                </button>
              </div>

              {/* Filters row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Search SKU or title..."
                    className="w-full text-xs pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-indigo-600 focus:bg-white bg-slate-50"
                  />
                </div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="text-xs px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-indigo-600"
                >
                  <option value="all">All Categories</option>
                  {dbState.pim_product_categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="text-xs px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-indigo-600"
                >
                  <option value="all">All Statuses</option>
                  <option value="Draft">Draft</option>
                  <option value="Pending_Verification">Pending Verification</option>
                  <option value="Verified">Verified</option>
                  <option value="Published">Published</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>

              {/* Grid or Adding product screen */}
              {isAddingProduct ? (
                <form onSubmit={handleCreateProductSubmit} className="border border-slate-100 rounded-xl p-5 bg-slate-50/50 flex-1 overflow-y-auto">
                  <h3 className="text-sm font-bold text-slate-800 mb-3 border-b pb-2 flex items-center gap-2">
                    <Plus className="h-4 w-4 text-indigo-600" /> Create Corporate Product Listing
                  </h3>
                  
                  {formSuccess && (
                    <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs flex items-start gap-2 animate-pulse">
                      <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{formSuccess}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Product Title</label>
                      <input
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="e.g. Sony WH-1000XM5 Headphones"
                        className="w-full text-xs px-3 py-2 border rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Stock Keeping Unit (SKU)</label>
                      <input
                        type="text"
                        required
                        value={newSku}
                        onChange={(e) => setNewSku(e.target.value)}
                        placeholder="e.g. SNY-XM5-WHT"
                        className="w-full text-xs px-3 py-2 border rounded-lg bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Base Price (KES)</label>
                      <input
                        type="number"
                        required
                        value={newBasePrice}
                        onChange={(e) => setNewBasePrice(e.target.value)}
                        className="w-full text-xs px-3 py-2 border rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Taxonomy Category</label>
                      <select
                        value={newCategoryId}
                        onChange={(e) => setNewCategoryId(e.target.value)}
                        className="w-full text-xs px-3 py-2 border rounded-lg bg-white"
                      >
                        {dbState.pim_product_categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Subcategory</label>
                      <select
                        value={newSubcategoryId}
                        onChange={(e) => setNewSubcategoryId(e.target.value)}
                        className="w-full text-xs px-3 py-2 border rounded-lg bg-white"
                      >
                        {dbState.pim_product_subcategories.map(sc => (
                          <option key={sc.id} value={sc.id}>{sc.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Brand Owner</label>
                      <select
                        value={newBrandId}
                        onChange={(e) => setNewBrandId(e.target.value)}
                        className="w-full text-xs px-3 py-2 border rounded-lg bg-white"
                      >
                        {dbState.pim_product_brands.map(b => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Product Type Pipeline</label>
                      <select
                        value={newTypeId}
                        onChange={(e) => setNewTypeId(e.target.value)}
                        className="w-full text-xs px-3 py-2 border rounded-lg bg-white"
                      >
                        {dbState.pim_product_types.map(t => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Technical Specifications Description</label>
                    <textarea
                      rows={3}
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      placeholder="Input model dimensions, serial specs, warranty clauses..."
                      className="w-full text-xs px-3 py-2 border rounded-lg bg-white"
                    />
                  </div>

                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsAddingProduct(false)}
                      className="py-1.5 px-4 border text-xs font-semibold rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="py-1.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
                    >
                      Publish to Draft Stage
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex-1 overflow-y-auto border border-slate-100 rounded-xl">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/75 border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Product Title</th>
                        <th className="py-3 px-4">SKU Code</th>
                        <th className="py-3 px-4">Base Price</th>
                        <th className="py-3 px-4">Verification</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredProducts.map(p => (
                        <tr 
                          key={p.id}
                          className={`hover:bg-slate-50 transition-colors cursor-pointer ${selectedProductId === p.id ? 'bg-slate-50/80 font-medium' : ''}`}
                          onClick={() => setSelectedProductId(p.id)}
                        >
                          <td className="py-3 px-4 flex items-center gap-3">
                            <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
                              <Package className="h-4 w-4" />
                            </div>
                            <div>
                              <span className="text-slate-800 font-semibold block">{p.title}</span>
                              <span className="text-[10px] text-indigo-600">{p.listing_tier} Tier</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-500">{p.sku}</td>
                          <td className="py-3 px-4 font-semibold text-slate-700">KES {p.base_price.toLocaleString()}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                              p.status === 'Published' ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' :
                              p.status === 'Verified' ? 'bg-indigo-50 text-indigo-700 border border-indigo-150' :
                              p.status === 'Pending_Verification' ? 'bg-amber-50 text-amber-700 border border-amber-150' :
                              'bg-slate-100 text-slate-600'
                            }`}>
                              {p.status === 'Verified' && <Award className="h-3 w-3" />}
                              {p.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              className="p-1.5 text-slate-400 hover:text-slate-800 transition-all cursor-pointer"
                              title="Inspect specifications"
                            >
                              <ChevronRight className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Right Column: Attribute Details Panel */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col overflow-hidden">
              <div className="border-b pb-3 mb-4">
                <h3 className="font-bold text-slate-800 text-sm">Normative Metadata Inspector</h3>
                <span className="text-[10px] font-mono text-slate-400">UUID: {selectedProduct?.id}</span>
              </div>

              {selectedProduct ? (
                <div className="flex-1 flex flex-col justify-between overflow-y-auto">
                  <div className="flex flex-col gap-4">
                    {/* Visual Card Representation */}
                    <div className="bg-slate-900 text-slate-100 rounded-xl p-4 shadow-md flex flex-col gap-2 relative overflow-hidden">
                      <div className="absolute right-0 top-0 opacity-10 font-black text-6xl tracking-widest pointer-events-none select-none">
                        PIM
                      </div>
                      <span className="text-[10px] font-bold text-indigo-400 tracking-wider uppercase">SafeBuy Certified Spec</span>
                      <h4 className="text-sm font-bold truncate leading-tight">{selectedProduct.title}</h4>
                      <p className="text-[11px] text-slate-400 line-clamp-2">{selectedProduct.description}</p>
                      
                      <div className="grid grid-cols-2 gap-2 mt-2 border-t border-slate-800 pt-2 text-xs font-mono">
                        <div>
                          <span className="text-[10px] text-slate-500 block">BASE SKU</span>
                          <span className="text-slate-200">{selectedProduct.sku}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">BASE LISTING</span>
                          <span className="text-emerald-400 font-semibold">KES {selectedProduct.base_price.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Specifications breakdown */}
                    <div className="flex flex-col gap-2.5">
                      <h5 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 border-b pb-1">
                        <Sliders className="h-3.5 w-3.5 text-indigo-500" /> Physical Dimensions & Packaging
                      </h5>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                          <span className="text-[9px] font-bold text-slate-400 block uppercase">Product Dimensions</span>
                          <span className="text-slate-800 font-semibold">16.0cm x 7.6cm x 0.8cm</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                          <span className="text-[9px] font-bold text-slate-400 block uppercase">Logistics Weights</span>
                          <span className="text-slate-800 font-semibold">Gross: 0.221 kg (Net: 0.187 kg)</span>
                        </div>
                      </div>

                      <h5 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 border-b pb-1 mt-2">
                        <FileText className="h-3.5 w-3.5 text-indigo-500" /> Compliance Media & Manuals
                      </h5>
                      <div className="flex flex-col gap-1.5">
                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-150 flex items-center justify-between text-xs hover:border-indigo-400 transition-colors">
                          <div className="flex items-center gap-2">
                            <ShieldAlert className="h-4 w-4 text-emerald-600" />
                            <div>
                              <span className="font-semibold text-slate-800 block leading-none">KEBS Standardization Mark</span>
                              <span className="text-[10px] text-slate-400">Ref: KEBS/STD-2026/093284</span>
                            </div>
                          </div>
                          <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded uppercase">Verified</span>
                        </div>

                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-150 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-indigo-600" />
                            <div>
                              <span className="font-semibold text-slate-800 block leading-none">Product Manual PDF</span>
                              <span className="text-[10px] text-slate-400">File size: 4.2 MB</span>
                            </div>
                          </div>
                          <button className="p-1 text-slate-500 hover:text-indigo-600 transition-all cursor-pointer">
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Operational Footer action */}
                  <div className="border-t pt-4 mt-6">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold mb-1">PIM Status Override</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          const oldVal = { ...selectedProduct };
                          const updated = dbState.pim_products.map(p => p.id === selectedProduct.id ? { ...p, status: 'Published' as const } : p);
                          setDbState(prev => ({ ...prev, pim_products: updated }));
                          writeDbAuditLogs('PIM_PRODUCT_PUBLISHED', 'products', selectedProduct.id, 'UPDATE', oldVal, { ...oldVal, status: 'Published' }, `Product ${selectedProduct.id} published to open catalog sales flow.`);
                        }}
                        disabled={selectedProduct.status === 'Published'}
                        className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-xs transition-all cursor-pointer"
                      >
                        Publish to Public
                      </button>
                      <button
                        onClick={() => {
                          const oldVal = { ...selectedProduct };
                          const updated = dbState.pim_products.map(p => p.id === selectedProduct.id ? { ...p, status: 'Archived' as const } : p);
                          setDbState(prev => ({ ...prev, pim_products: updated }));
                          writeDbAuditLogs('PIM_PRODUCT_ARCHIVED', 'products', selectedProduct.id, 'UPDATE', oldVal, { ...oldVal, status: 'Archived' }, `Product ${selectedProduct.id} archived and soft deleted from active indexing.`);
                        }}
                        disabled={selectedProduct.status === 'Archived'}
                        className="py-1.5 px-3 border text-xs font-semibold rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                      >
                        Archive
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 text-xs">
                  Select a product from the list to inspect metadata.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: VARIANTS & STOCK */}
        {activeSubTab === 'inventory' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-full" id="pim_inventory_tab">
            
            {/* Left Col: Stock Matrix */}
            <div className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col overflow-hidden">
              <div className="mb-4">
                <h2 className="text-base font-bold text-slate-800">Multi-Location Stock Matrix</h2>
                <p className="text-xs text-slate-500">Isolate, track, and monitor available inventory vs active customer escrow holds.</p>
              </div>

              <div className="flex-1 overflow-y-auto border border-slate-100 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/75 border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Warehouse ID</th>
                      <th className="py-3 px-4">Item Sku</th>
                      <th className="py-3 px-4">On Hand</th>
                      <th className="py-3 px-4">Reserved (Escrow)</th>
                      <th className="py-3 px-4">Allocated</th>
                      <th className="py-3 px-4">Health Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {dbState.pim_inventories.map(inv => {
                      const p = dbState.pim_products.find(prod => prod.id === inv.product_id);
                      const isLowStock = inv.quantity_on_hand <= inv.reorder_point;
                      return (
                        <tr 
                          key={inv.id} 
                          className={`hover:bg-slate-50 transition-colors cursor-pointer ${selectedInvId === inv.id ? 'bg-indigo-50/30' : ''}`}
                          onClick={() => setSelectedInvId(inv.id)}
                        >
                          <td className="py-3 px-4 flex items-center gap-2">
                            <Truck className="h-4 w-4 text-slate-400" />
                            <div>
                              <span className="font-semibold text-slate-800 block">{inv.location_id === 'loc-nbi-central' ? 'NBI Warehouse' : 'MSA Transit'}</span>
                              <span className="text-[10px] text-slate-400 uppercase font-mono">{inv.location_id}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-slate-700 block">{p?.title || 'Variant Unit'}</span>
                            <span className="text-[10px] font-mono text-slate-400">{p?.sku}</span>
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-700">{inv.quantity_on_hand}</td>
                          <td className="py-3 px-4 text-amber-600 font-semibold">{inv.quantity_reserved}</td>
                          <td className="py-3 px-4 text-slate-500">{inv.quantity_allocated}</td>
                          <td className="py-3 px-4">
                            {isLowStock ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                                <AlertCircle className="h-3 w-3" /> Breach Limit
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                <Check className="h-3 w-3" /> Nominal Stock
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Col: Operations Desk */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b pb-3 mb-4 flex items-center gap-2">
                  <Layers className="h-4.5 w-4.5 text-indigo-500" />
                  <h3 className="font-bold text-slate-800 text-sm">Double-Entry Stock desk</h3>
                </div>

                {stockSuccess && (
                  <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs">
                    {stockSuccess}
                  </div>
                )}

                <form onSubmit={handleStockReceiptSubmit} className="flex flex-col gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Target Stock Record</label>
                    <select
                      value={selectedInvId}
                      onChange={(e) => setSelectedInvId(e.target.value)}
                      className="w-full text-xs px-3 py-2 border rounded-lg bg-slate-50 focus:outline-indigo-600"
                    >
                      {dbState.pim_inventories.map(inv => {
                        const p = dbState.pim_products.find(prod => prod.id === inv.product_id);
                        return (
                          <option key={inv.id} value={inv.id}>
                            {p?.title.substring(0, 20)}.. ({p?.sku}) - Qty: {inv.quantity_on_hand}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Quantity Change Adjustment</label>
                    <input
                      type="number"
                      required
                      value={movementQty}
                      onChange={(e) => setMovementQty(e.target.value)}
                      className="w-full text-xs px-3 py-2 border rounded-lg"
                      placeholder="Positive to check-in, negative to write-off"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Audit Ledger Narrative / Reason</label>
                    <input
                      type="text"
                      required
                      value={movementReason}
                      onChange={(e) => setMovementReason(e.target.value)}
                      className="w-full text-xs px-3 py-2 border rounded-lg"
                      placeholder="Reason for adjustment..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg shadow-xs transition-colors cursor-pointer"
                  >
                    Commit Stock Ledger Event
                  </button>
                </form>
              </div>

              {/* Audit trail snippet */}
              <div className="border-t pt-4 mt-6">
                <h4 className="text-[10px] uppercase font-bold text-slate-400 mb-2 tracking-wider">Recent Stock Audits</h4>
                <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                  {dbState.pim_inventory_movements.slice(0, 3).map(m => (
                    <div key={m.id} className="text-[10px] border border-slate-100 p-2 rounded-lg bg-slate-50 flex justify-between items-start">
                      <div>
                        <span className="font-bold text-slate-700 block">{m.movement_type.replace('_', ' ')}</span>
                        <span className="text-slate-400 font-mono text-[9px]">{m.id}</span>
                      </div>
                      <div className="text-right">
                        <span className={`font-semibold block ${m.quantity >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {m.quantity >= 0 ? `+${m.quantity}` : m.quantity} units
                        </span>
                        <span className="text-slate-400 text-[8px]">{m.created_at.substring(11, 16)} UTC</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PRICING ENGINE */}
        {activeSubTab === 'pricing' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-full" id="pim_pricing_tab">
            {/* Left Col: active dynamic pricing rules */}
            <div className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-800 mb-1">Pricing Hierarchy & Engine Controls</h2>
                <p className="text-xs text-slate-500 mb-4">Under platform hierarchy, active rules (Flash Sales, Seasonal Coupons, and Segment SLA discounts) override standard retail price.</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {dbState.pim_dynamic_pricing_rules.map(rule => (
                    <div key={rule.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 flex flex-col justify-between">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 text-indigo-700 uppercase mb-2 border border-indigo-150">
                            {rule.rule_type.replace('_', ' ')}
                          </span>
                          <h3 className="font-bold text-slate-800 text-xs leading-snug">{rule.name}</h3>
                        </div>
                        <span className="text-xs font-mono font-bold text-slate-500">
                          {rule.adjustment_type === 'Percentage_Discount' ? `-${rule.adjustment_value}%` : `-${rule.adjustment_value} KES`}
                        </span>
                      </div>

                      <div className="border-t border-slate-150 pt-2 mt-4 text-[10px] text-slate-500 flex justify-between items-center">
                        <span>Trigger: <strong>OBD / Stock Threshold</strong></span>
                        <span className="text-emerald-600 font-semibold flex items-center gap-1">
                          <CheckCircle className="h-3 w-3" /> Active State
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Agreement SLAs */}
              <div className="border-t pt-4 mt-6">
                <h3 className="text-xs font-bold text-slate-700 mb-3 flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-indigo-500" /> Active Merchant Price SLA Agreements
                </h3>
                <div className="bg-slate-900 text-slate-100 rounded-xl p-4 font-mono text-[10px] leading-relaxed flex flex-col gap-2">
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">Merchant SKU</span>
                    <span className="text-slate-400">Commission Rate</span>
                    <span className="text-slate-400">Price Band Limit</span>
                  </div>
                  <div className="flex justify-between">
                    <span>IPH15PRO-256G</span>
                    <span className="text-indigo-400">4.50%</span>
                    <span>140K KES - 175K KES</span>
                  </div>
                  <div className="flex justify-between">
                    <span>LGNEOCHEF-42L</span>
                    <span className="text-indigo-400">5.50%</span>
                    <span>20K KES - 30K KES</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Col: Price Simulation Playground */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b pb-3 mb-4 flex items-center gap-2">
                  <Sliders className="h-4.5 w-4.5 text-indigo-500" />
                  <h3 className="font-bold text-slate-800 text-sm">Dynamic Price Simulator</h3>
                </div>

                <div className="flex flex-col gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Target Product</label>
                    <select
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="w-full text-xs px-3 py-2 border rounded-lg bg-slate-50 focus:outline-indigo-600"
                    >
                      {dbState.pim_products.map(p => (
                        <option key={p.id} value={p.id}>{p.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Buyer Account Segment</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setSelectedBuyerType('Registered')}
                        className={`py-1.5 rounded-lg text-xs font-semibold border ${
                          selectedBuyerType === 'Registered'
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Registered Retail
                      </button>
                      <button
                        onClick={() => setSelectedBuyerType('Corporate')}
                        className={`py-1.5 rounded-lg text-xs font-semibold border ${
                          selectedBuyerType === 'Corporate'
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        Corporate Wholesale
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Price Resolution Card Output */}
              <div className="border-t border-dashed pt-4 mt-6 flex flex-col gap-3">
                <span className="text-[10px] uppercase font-bold text-slate-400">Resolved Price Ledger Ticket</span>
                
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 flex flex-col gap-2.5">
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>Base Retail Catalogue Price:</span>
                    <span className="font-mono">KES {resolvedPriceSimulation.base.toLocaleString()}</span>
                  </div>
                  
                  <div className="flex justify-between text-xs text-rose-600">
                    <span className="flex items-center gap-1 font-medium">
                      <Percent className="h-3 w-3" /> Rule Adjusted ({resolvedPriceSimulation.ruleApplied}):
                    </span>
                    <span className="font-mono font-semibold">- KES {resolvedPriceSimulation.discount.toLocaleString()}</span>
                  </div>

                  <div className="border-t border-slate-200 pt-2.5 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-800">Final Transactional Rate:</span>
                    <span className="text-lg font-black text-indigo-600 font-mono">
                      KES {resolvedPriceSimulation.final.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: RESERVATIONS */}
        {activeSubTab === 'reservations' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs" id="pim_reservations_tab">
            <div className="mb-4">
              <h2 className="text-base font-bold text-slate-800">Escrow Isolated Reservations Pipeline</h2>
              <p className="text-xs text-slate-500">Reserved stock is physically locked inside our transit warehouse and isolated from open buyer checkout catalog until payment or expiration.</p>
            </div>

            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/75 border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Reservation Token</th>
                    <th className="py-3 px-4">Locked Product</th>
                    <th className="py-3 px-4">Holding Deposit</th>
                    <th className="py-3 px-4">Outstanding Balance</th>
                    <th className="py-3 px-4">Expiration (Cron)</th>
                    <th className="py-3 px-4">Lock Status</th>
                    <th className="py-3 px-4 text-right">Operations Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {dbState.pim_product_reservations.map(res => {
                    const p = dbState.pim_products.find(prod => prod.id === res.product_id);
                    return (
                      <tr key={res.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-indigo-600">{res.id}</td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-800 block">{p?.title}</span>
                          <span className="text-[10px] text-slate-400 uppercase font-mono">Qty: {res.quantity}</span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-700">KES {res.reservation_amount.toLocaleString()}</td>
                        <td className="py-3 px-4 text-rose-600 font-semibold">KES {res.outstanding_balance.toLocaleString()}</td>
                        <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">{new Date(res.expiry_date).toLocaleString()}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            res.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-150 animate-pulse' :
                            'bg-slate-100 text-slate-500'
                          }`}>
                            {res.status} Lock
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right flex gap-1.5 justify-end">
                          {res.merchant_approval === 'Pending' && res.status === 'Active' && (
                            <button
                              onClick={() => handleApproveReservation(res.id)}
                              className="py-1 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold cursor-pointer"
                            >
                              Approve Escrow
                            </button>
                          )}
                          {res.status === 'Active' && (
                            <button
                              onClick={() => handleExpireReservation(res.id)}
                              className="py-1 px-2.5 border hover:bg-rose-50 hover:text-rose-600 rounded text-[10px] text-slate-500 font-bold cursor-pointer"
                              title="Force automatic database expiry"
                            >
                              Trigger Expiry
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: INSPECTIONS */}
        {activeSubTab === 'inspections' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs" id="pim_inspections_tab">
            <div className="mb-4">
              <h2 className="text-base font-bold text-slate-800">Trusted Picker Verification Pipeline</h2>
              <p className="text-xs text-slate-500">For high-value or certified luxury goods, local couriers act as certified pickers to physically scan, audit, and verify compliance.</p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Left Col: Active tasks */}
              <div className="xl:col-span-2 flex flex-col gap-3">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Assigned Inspections Queue</h3>
                {dbState.pim_product_inspections.map(ins => {
                  const p = dbState.pim_products.find(prod => prod.id === ins.product_id);
                  return (
                    <div key={ins.id} className="border border-slate-200 rounded-xl p-4 hover:border-indigo-500 transition-colors bg-slate-50/30 flex justify-between items-center">
                      <div className="flex items-start gap-3">
                        <div className="p-2.5 bg-slate-100 rounded-lg text-slate-600">
                          <ShieldCheck className="h-5 w-5 text-indigo-500" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-800">{p?.title}</h4>
                          <span className="text-[10px] font-mono text-slate-400 block mb-1">TASK ID: {ins.id}</span>
                          <span className="text-[10px] text-slate-500">Method: <strong>{ins.inspection_type} scanner</strong></span>
                        </div>
                      </div>

                      <div className="text-right flex flex-col items-end gap-2">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          ins.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' :
                          'bg-amber-50 text-amber-700 border border-amber-150 animate-pulse'
                        }`}>
                          {ins.status.replace('_', ' ')}
                        </span>
                        {ins.status === 'Assigned' && (
                          <button
                            onClick={() => handlePickerApprove(ins.id)}
                            className="py-1 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-bold cursor-pointer"
                          >
                            Submit Diagnostic Report
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Col: Verified Listing Badges certificate showcase */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 flex flex-col gap-4">
                <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b pb-2">
                  <Award className="h-4 w-4 text-emerald-600 animate-bounce" /> Verified Platform Badge
                </h3>
                <p className="text-[11px] text-slate-500 leading-relaxed">Products passing picker compliance reports automatically receive the <strong>SafeBuy Verified Badge</strong>, boosting their listing tier score.</p>

                <div className="bg-white border p-4 rounded-xl shadow-xs flex flex-col items-center text-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-150">
                    <Award className="h-5 w-5" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 leading-tight">SafeBuy_Verified Certificate</h4>
                  <span className="text-[9px] font-mono text-slate-400 uppercase">Token: Cert-sb-2026</span>
                  
                  <div className="border-t w-full pt-3 mt-2 text-[10px] text-slate-500 flex justify-between">
                    <span>Scan rate: <strong>100% Ok</strong></span>
                    <span>Expiry: <strong>1 Year</strong></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: BI ANALYTICS */}
        {activeSubTab === 'analytics' && (
          <div className="flex flex-col gap-6" id="pim_analytics_tab">
            
            {/* Top row widget KPI metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 border border-slate-200 rounded-2xl shadow-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Catalogue Listings</span>
                <span className="text-2xl font-black text-slate-800 font-sans block">{dbState.pim_products.length} Items</span>
                <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">4 Published Catalogues</span>
              </div>
              <div className="bg-white p-4 border border-slate-200 rounded-2xl shadow-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Total Sales Volume</span>
                <span className="text-2xl font-black text-slate-800 block">KES 3,166,000</span>
                <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">+12% over historical average</span>
              </div>
              <div className="bg-white p-4 border border-slate-200 rounded-2xl shadow-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Escrow Reserved Value</span>
                <span className="text-2xl font-black text-slate-800 block">KES 50,000</span>
                <span className="text-[10px] text-amber-600 font-semibold mt-1 block">1 active customer hold</span>
              </div>
              <div className="bg-white p-4 border border-slate-200 rounded-2xl shadow-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Inspection Pass Rate</span>
                <span className="text-2xl font-black text-slate-800 block">100% Approved</span>
                <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">No counterfeit threats reported</span>
              </div>
            </div>

            {/* Bottom visual charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Product conversions chart */}
              <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-xs">
                <h3 className="text-sm font-bold text-slate-800 mb-3">Conversion Metrics Tunnel</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={conversionData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                      <YAxis stroke="#94a3b8" fontSize={10} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="Views" fill="#6366f1" />
                      <Bar dataKey="CartAdditions" fill="#f59e0b" />
                      <Bar dataKey="Purchases" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Warehouse stock allocations chart */}
              <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-xs">
                <h3 className="text-sm font-bold text-slate-800 mb-3">Warehouse Inventory Allocation</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stockLevelChartData}>
                      <defs>
                        <linearGradient id="colorAvailable" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorReserved" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="sku" stroke="#94a3b8" fontSize={10} />
                      <YAxis stroke="#94a3b8" fontSize={10} />
                      <Tooltip />
                      <Legend />
                      <Area type="monotone" dataKey="Available" stroke="#10b981" fillOpacity={1} fill="url(#colorAvailable)" />
                      <Area type="monotone" dataKey="Reserved" stroke="#f59e0b" fillOpacity={1} fill="url(#colorReserved)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
