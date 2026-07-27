/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DbState, OmsOrder, OmsOrderItem, OmsOrderPriceBreakdown, OmsOrderShipment, OmsOrderReservation, OmsCheckoutLink, OmsOrderReturn, OmsOrderNotification, OmsOrderDocument } from '../types';
import { ShoppingBag, Receipt, Truck, Calendar, Link2, MessageSquare, FileText, Undo2, TrendingUp, Plus, Search, Lock, Unlock, CheckCircle2, AlertTriangle, XCircle, PlusCircle, ArrowUpRight, ArrowDownLeft, Shield, Clock, Send, Split, Download } from 'lucide-react';

interface OmsProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export default function OrderManagementSystem({ dbState, setDbState }: OmsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>('ord-2-multi'); // Default to multi-item basket
  const [activeSubTab, setActiveSubTab] = useState<'details' | 'logistics' | 'reservation' | 'checkout' | 'docs' | 'comms' | 'returns'>('details');

  // Form states for simulating new order
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newOrderBuyerId, setNewOrderBuyerId] = useState('buyer-alice');
  const [newOrderMerchantId, setNewOrderMerchantId] = useState('merchant-skyworld');
  const [newOrderProduct, setNewOrderProduct] = useState('prod-iphone15');
  const [newOrderQty, setNewOrderQty] = useState(1);
  const [newOrderChannel, setNewOrderChannel] = useState<'Web' | 'Mobile_App' | 'Payment_Link' | 'Widget' | 'Social_Store'>('Web');
  const [newOrderType, setNewOrderType] = useState<'Standard' | 'Reservation' | 'Flash_Sale'>('Standard');

  // Interactive Shipment Simulation states
  const [newCheckpointLoc, setNewCheckpointLoc] = useState('');
  const [newCheckpointStatus, setNewCheckpointStatus] = useState('In Transit');

  // Selected Order computed values
  const currentOrder = dbState.oms_orders.find(o => o.id === selectedOrderId);
  const orderItems = dbState.oms_order_items.filter(item => item.order_id === selectedOrderId);
  const priceBreakdown = dbState.oms_order_price_breakdowns.find(pb => pb.order_id === selectedOrderId);
  const shipments = dbState.oms_order_shipments.filter(s => s.order_id === selectedOrderId);
  const reservation = dbState.oms_order_reservations.find(r => r.order_id === selectedOrderId);
  const checkoutLink = dbState.oms_checkout_links[0]; // Simulation fallback
  const returns = dbState.oms_order_returns.find(r => r.order_id === selectedOrderId);
  const documents = dbState.oms_order_documents.filter(doc => doc.order_id === selectedOrderId);
  const notifications = dbState.oms_order_notifications.filter(n => n.order_id === selectedOrderId);

  // Filter orders
  const filteredOrders = dbState.oms_orders.filter(order => {
    const matchesSearch = order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          order.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || order.overall_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate high level dashboard aggregations
  const stats = dbState.oms_order_statistics || {
    total_orders_placed: 0,
    total_revenue: 0,
    average_order_value: 0,
    cancelled_orders_count: 0,
    returns_orders_count: 0,
    active_escrow_holding_total: 0
  };

  // HANDLER: Create Order Checkout Orchestration
  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();

    // Map selected product detail for simulation
    const productMap: Record<string, { price: number; name: string }> = {
      'prod-iphone15': { price: 165000.00, name: 'Natural Titanium iPhone 15 Pro Max' },
      'prod-microwave': { price: 24500.00, name: 'LG NeoChef Smart Microwave' },
      'prod-brakepads': { price: 8500.00, name: 'Bosch Premium Disc Brake Pads' }
    };

    const selProduct = productMap[newOrderProduct];
    const originalPrice = selProduct.price;
    let flashDiscount = 0;
    let resDiscount = 0;
    
    if (newOrderType === 'Flash_Sale') {
      flashDiscount = originalPrice * 0.20; // 20% flash discount
    } else if (newOrderType === 'Reservation') {
      resDiscount = originalPrice * 0.05; // 5% reservation loyalty reward
    }

    const effectivePrice = originalPrice - flashDiscount - resDiscount;
    const lineTotal = effectivePrice * newOrderQty;

    // Run custom plpgsql-like math
    const pSubtotal = lineTotal;
    const pShipping = 450.00;
    const pInsurance = 150.00;
    
    // Fetch dynamic fee rules
    const trustRule = dbState.fee_rules?.find(r => r.fee_type === 'ESCROW_TRUST_FEE' && r.is_active);
    const platformRule = dbState.fee_rules?.find(r => r.fee_type === 'PLATFORM_SERVICE_FEE' && r.is_active);
    const merchantRule = dbState.fee_rules?.find(r => r.fee_type === 'MERCHANT_SUCCESS_FEE' && r.is_active);

    const pTrustFee = trustRule ? Math.round((pSubtotal * trustRule.rate_percent / 100) + trustRule.fixed_charge) : Math.round(pSubtotal * 0.015);
    const pPlatformFee = platformRule ? Math.round((pSubtotal * platformRule.rate_percent / 100) + platformRule.fixed_charge) : Math.round(pSubtotal * 0.01);
    const pMerchantFee = merchantRule ? Math.round((pSubtotal * merchantRule.rate_percent / 100) + merchantRule.fixed_charge) : Math.round(pSubtotal * 0.035);
    const pPspFee = Math.round(pSubtotal * 0.02);
    const pTax = 0; // Tax is completely removed from platform calculations
    const pTotal = pSubtotal + pShipping + pInsurance + pTrustFee + pPlatformFee + pTax;

    const newOrderId = `ord-${Date.now()}`;
    const newOrderNum = `SB-ORD-20260713-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const newOrder: OmsOrder = {
      id: newOrderId,
      order_number: newOrderNum,
      buyer_id: newOrderBuyerId,
      merchant_id: newOrderMerchantId,
      currency: 'KES',
      checkout_channel: newOrderChannel,
      source_link: newOrderType === 'Reservation' ? 'https://sb.buy/exclusive-deal' : null,
      campaign_id: newOrderType === 'Flash_Sale' ? 'camp-summer' : null,
      is_reservation: newOrderType === 'Reservation',
      is_flash_sale: newOrderType === 'Flash_Sale',
      escrow_status: newOrderType === 'Reservation' ? 'Awaiting_Deposit' : 'Held_In_Escrow',
      payment_status: newOrderType === 'Reservation' ? 'Partially_Paid' : 'Paid',
      logistics_status: 'Pending',
      overall_status: 'Created',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const newOrderItem: OmsOrderItem = {
      id: `item-${Date.now()}`,
      order_id: newOrderId,
      product_id: newOrderProduct,
      variant_id: newOrderProduct === 'prod-iphone15' ? 'var-iphone-gray' : null,
      quantity: newOrderQty,
      original_price: originalPrice,
      effective_price: effectivePrice,
      flash_sale_discount: flashDiscount,
      reservation_discount: resDiscount,
      line_total: lineTotal,
      fulfillment_status: 'Unfulfilled',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const newPriceBreakdown: OmsOrderPriceBreakdown = {
      order_id: newOrderId,
      product_subtotal: pSubtotal,
      discounts_total: flashDiscount + resDiscount,
      shipping_total: pShipping,
      insurance_total: pInsurance,
      escrow_trust_fee: pTrustFee,
      platform_service_fee: pPlatformFee,
      merchant_success_fee: pMerchantFee,
      psp_fee: pPspFee,
      referral_commission: 0.00,
      tax_total: pTax,
      total_payable: pTotal,
      is_locked: false,
      locked_at: null,
      updated_at: new Date().toISOString()
    };

    // Auto-create shipment if fully paid standard order
    const simulatedShipments: OmsOrderShipment[] = [];
    if (newOrderType !== 'Reservation') {
      simulatedShipments.push({
        id: `ship-${Date.now()}`,
        order_id: newOrderId,
        shipment_number: `SB-SHP-${Math.floor(10000000 + Math.random() * 90000000)}`,
        courier_id: 'user-courier',
        delivery_method: 'Courier_Marketplace',
        logistics_status: 'Pending',
        estimated_delivery: new Date(Date.now() + 86400000 * 2).toISOString(),
        actual_delivery: null,
        weight_kg: newOrderProduct === 'prod-iphone15' ? 0.25 : 18.5,
        volume_cbm: newOrderProduct === 'prod-iphone15' ? 0.001 : 0.12,
        shipping_cost: pShipping,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    }

    // Auto-create reservation installments if reservation selected
    const simulatedReservations: OmsOrderReservation[] = [];
    if (newOrderType === 'Reservation') {
      simulatedReservations.push({
        id: `ores-${Date.now()}`,
        order_id: newOrderId,
        deposit_amount: 50000.00,
        balance_amount: pTotal - 50000.00,
        reservation_status: 'Pending_Deposit',
        expires_at: new Date(Date.now() + 86400000 * 7).toISOString(),
        extended_until: null,
        merchant_approved_at: null,
        auto_cancelled_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    }

    // Create system document (invoice)
    const newDoc: OmsOrderDocument = {
      id: `doc-${Date.now()}`,
      order_id: newOrderId,
      document_type: 'Invoice',
      document_number: `INV-2026-000${Math.floor(10 + Math.random() * 90)}`,
      file_url: `https://safebuy.storage/invoices/inv-gen-${newOrderId}.pdf`,
      file_size_bytes: 124000,
      is_signed: false,
      created_at: new Date().toISOString()
    };

    // Transaction notifications
    const newNotif: OmsOrderNotification = {
      id: `notif-${Date.now()}`,
      order_id: newOrderId,
      recipient_user_id: newOrderBuyerId,
      channel: 'In-App',
      notification_type: 'Order_Created',
      title: `Order Checkouts Initiated: ${newOrderNum}`,
      content: `Your checkout for ${selProduct.name} (QTY ${newOrderQty}) is created successfully. Funds held securely in Safe Buy Escrow.`,
      sent_status: 'Delivered',
      retry_count: 0,
      created_at: new Date().toISOString()
    };

    // Update global state
    setDbState(prev => {
      const updatedOrders = [newOrder, ...prev.oms_orders];
      const updatedItems = [...prev.oms_order_items, newOrderItem];
      const updatedPriceBreakdowns = [...prev.oms_order_price_breakdowns, newPriceBreakdown];
      const updatedShipments = [...prev.oms_order_shipments, ...simulatedShipments];
      const updatedReservations = [...prev.oms_order_reservations, ...simulatedReservations];
      const updatedDocuments = [...prev.oms_order_documents, newDoc];
      const updatedNotifs = [...prev.oms_order_notifications, newNotif];

      // Update analytics stats
      const updatedStats = {
        ...prev.oms_order_statistics,
        total_orders_placed: prev.oms_order_statistics.total_orders_placed + 1,
        total_revenue: prev.oms_order_statistics.total_revenue + pTotal,
        active_escrow_holding_total: prev.oms_order_statistics.active_escrow_holding_total + (newOrderType === 'Reservation' ? 0 : pTotal)
      };

      return {
        ...prev,
        oms_orders: updatedOrders,
        oms_order_items: updatedItems,
        oms_order_price_breakdowns: updatedPriceBreakdowns,
        oms_order_shipments: updatedShipments,
        oms_order_reservations: updatedReservations,
        oms_order_documents: updatedDocuments,
        oms_order_notifications: updatedNotifs,
        oms_order_statistics: updatedStats
      };
    });

    setSelectedOrderId(newOrderId);
    setActiveSubTab('details');
    setShowCreateModal(false);
  };

  // ACTION: Lock Pricing Ledger
  const handleLockPricing = (orderId: string) => {
    setDbState(prev => {
      const updatedPb = prev.oms_order_price_breakdowns.map(pb => {
        if (pb.order_id === orderId) {
          return {
            ...pb,
            is_locked: true,
            locked_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
        }
        return pb;
      });

      const orderObj = prev.oms_orders.find(o => o.id === orderId);
      const updatedNotifs = [
        {
          id: `notif-${Date.now()}`,
          order_id: orderId,
          recipient_user_id: orderObj?.buyer_id || 'buyer-alice',
          channel: 'Email' as const,
          notification_type: 'Pricing_Locked',
          title: `SLA Alert: Pricing locked on ${orderObj?.order_number}`,
          content: 'The platform pricing is now sealed. No further price modifications or surcharge overrides can be applied.',
          sent_status: 'Delivered' as const,
          retry_count: 0,
          created_at: new Date().toISOString()
        },
        ...prev.oms_order_notifications
      ];

      return {
        ...prev,
        oms_order_price_breakdowns: updatedPb,
        oms_order_notifications: updatedNotifs
      };
    });
  };

  // ACTION: Simulate Shipment status update
  const handleUpdateLogistics = (shipmentId: string, status: string) => {
    setDbState(prev => {
      const updatedShipments = prev.oms_order_shipments.map(s => {
        if (s.id === shipmentId) {
          const isDelivered = status === 'Delivered';
          return {
            ...s,
            logistics_status: status as any,
            actual_delivery: isDelivered ? new Date().toISOString() : s.actual_delivery,
            updated_at: new Date().toISOString()
          };
        }
        return s;
      });

      // Update parent order logistics status too
      const currentShipment = prev.oms_order_shipments.find(s => s.id === shipmentId);
      const parentOrderId = currentShipment?.order_id;
      
      const updatedOrders = prev.oms_orders.map(o => {
        if (o.id === parentOrderId) {
          return {
            ...o,
            logistics_status: status as any,
            overall_status: status === 'Delivered' ? 'Completed' : 'Processing' as any,
            escrow_status: status === 'Delivered' ? 'Released_To_Merchant' : o.escrow_status as any,
            updated_at: new Date().toISOString()
          };
        }
        return o;
      });

      return {
        ...prev,
        oms_order_shipments: updatedShipments,
        oms_orders: updatedOrders
      };
    });
  };

  // ACTION: Simulate Balance Payment for Reservations
  const handlePayInstallment = (resId: string, amount: number) => {
    setDbState(prev => {
      const updatedResObj = prev.oms_order_reservations.map(res => {
        if (res.id === resId) {
          return {
            ...res,
            deposit_amount: res.deposit_amount + amount,
            balance_amount: Math.max(0, res.balance_amount - amount),
            reservation_status: res.balance_amount - amount <= 0 ? 'Paid_In_Full' as const : 'Deposit_Held_Escrow' as const,
            updated_at: new Date().toISOString()
          };
        }
        return res;
      });

      const reservationObj = prev.oms_order_reservations.find(r => r.id === resId);
      const parentOrderId = reservationObj?.order_id;

      // Update parent order statuses
      const updatedOrders = prev.oms_orders.map(o => {
        if (o.id === parentOrderId) {
          const isFullyPaid = (reservationObj?.balance_amount || 0) - amount <= 0;
          return {
            ...o,
            payment_status: isFullyPaid ? 'Paid' as const : 'Partially_Paid' as const,
            escrow_status: 'Held_In_Escrow' as const,
            updated_at: new Date().toISOString()
          };
        }
        return o;
      });

      return {
        ...prev,
        oms_order_reservations: updatedResObj,
        oms_orders: updatedOrders
      };
    });
  };

  // ACTION: Split shipment simulation
  const handleSplitShipment = (orderId: string) => {
    const existingShipment = dbState.oms_order_shipments.find(s => s.order_id === orderId);
    if (!existingShipment) return;

    const splitShipId = `ship-split-${Date.now()}`;
    const splitShipNum = `SB-SHP-${Math.floor(10000000 + Math.random() * 90000000)}`;

    const newShipmentObj: OmsOrderShipment = {
      ...existingShipment,
      id: splitShipId,
      shipment_number: splitShipNum,
      weight_kg: (existingShipment.weight_kg || 2) / 2,
      shipping_cost: existingShipment.shipping_cost / 2,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setDbState(prev => {
      // Half weight on original too
      const updatedShipments = prev.oms_order_shipments.map(s => {
        if (s.id === existingShipment.id) {
          return {
            ...s,
            weight_kg: (s.weight_kg || 2) / 2,
            shipping_cost: s.shipping_cost / 2,
            updated_at: new Date().toISOString()
          };
        }
        return s;
      });

      return {
        ...prev,
        oms_order_shipments: [...updatedShipments, newShipmentObj]
      };
    });
  };

  return (
    <div className="space-y-6" id="oms_container">
      {/* 1. TOP ANALYTICS OVERVIEW CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="oms_dashboard_stats">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Transactions</p>
            <h4 className="text-xl font-bold text-slate-800 mt-1">{stats.total_orders_placed} Orders</h4>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Revenue</p>
            <h4 className="text-xl font-bold text-slate-800 mt-1">KES {stats.total_revenue.toLocaleString()}</h4>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-cyan-50 flex items-center justify-center text-cyan-600 shrink-0">
            <Shield className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Escrow Pool</p>
            <h4 className="text-xl font-bold text-slate-800 mt-1">KES {stats.active_escrow_holding_total.toLocaleString()}</h4>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
            <Clock className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average Cart</p>
            <h4 className="text-xl font-bold text-slate-800 mt-1">KES {stats.average_order_value.toLocaleString()}</h4>
          </div>
        </div>
      </div>

      {/* 2. ORDER LIST AND SELECTION WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="oms_primary_workspace">
        {/* LEFT COLUMN: ORDER TRANSACTIONS LIST */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col h-[650px]" id="oms_order_list_column">
          {/* List Search & Action Header */}
          <div className="p-4 border-b border-slate-200 bg-slate-50/50 space-y-3 shrink-0">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-bold text-slate-800 text-sm">Ledger Transactions</h3>
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                New Checkout
              </button>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search order number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-slate-200 rounded-lg text-xs px-2 py-1.5 bg-white focus:outline-hidden focus:border-indigo-500"
              >
                <option value="All">All Statuses</option>
                <option value="Created">Created</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Completed">Completed</option>
                <option value="Returned">Returned</option>
              </select>
            </div>
          </div>

          {/* List Items Scrollable Viewport */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100" id="oms_order_items_list">
            {filteredOrders.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No ledger transactions match selection criteria.
              </div>
            ) : (
              filteredOrders.map(order => {
                const isSelected = order.id === selectedOrderId;
                const buyer = dbState.user_profiles.find(p => p.user_id === order.buyer_id);
                const itemsCount = dbState.oms_order_items.filter(item => item.order_id === order.id).reduce((acc, i) => acc + i.quantity, 0);
                const pb = dbState.oms_order_price_breakdowns.find(p => p.order_id === order.id);

                return (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className={`p-4 transition-colors cursor-pointer text-left ${
                      isSelected ? 'bg-indigo-50/50 border-l-4 border-indigo-600' : 'hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-700">{order.order_number}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        order.overall_status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        order.overall_status === 'Cancelled' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                        order.overall_status === 'Returned' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        order.overall_status === 'Shipped' ? 'bg-cyan-50 text-cyan-700 border border-cyan-200' :
                        'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}>
                        {order.overall_status}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Buyer: {buyer ? `${buyer.first_name} ${buyer.last_name}` : 'Guest Buyer'}</span>
                      <span className="font-medium text-slate-700 font-mono">
                        KES {pb?.total_payable.toLocaleString() || '0'}
                      </span>
                    </div>

                    <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
                      <div className="flex gap-2">
                        {order.is_reservation && <span className="text-amber-600 font-semibold">Installments</span>}
                        {order.is_flash_sale && <span className="text-red-500 font-semibold">Flash Sale</span>}
                        <span>{itemsCount} item(s)</span>
                      </div>
                      <span>{new Date(order.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: ACTIVE ORDER DETAIL WORKSPACE */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col h-[650px]" id="oms_order_details_column">
          {currentOrder ? (
            <>
              {/* Header Details Panel */}
              <div className="p-6 border-b border-slate-200 bg-slate-50/40 shrink-0">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="text-left">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-mono font-bold text-slate-900 text-base">{currentOrder.order_number}</h3>
                      <span className="text-xs text-slate-400 font-medium">({currentOrder.checkout_channel} channel)</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Transaction UID: <span className="font-mono select-all text-slate-700 font-semibold">{currentOrder.id}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="flex items-center gap-1 font-mono text-[10px] px-2 py-1 bg-slate-100 border border-slate-200 rounded-md text-slate-600">
                      <Shield className="h-3 w-3 text-indigo-500" />
                      ESCROW: <span className="font-bold">{currentOrder.escrow_status}</span>
                    </span>
                    <span className="flex items-center gap-1 font-mono text-[10px] px-2 py-1 bg-slate-100 border border-slate-200 rounded-md text-slate-600">
                      <Receipt className="h-3 w-3 text-emerald-500" />
                      PAY: <span className="font-bold">{currentOrder.payment_status}</span>
                    </span>
                  </div>
                </div>

                {/* Sub Tab Navigation inside panel */}
                <div className="flex border-b border-slate-200 mt-6 gap-2" id="oms_sub_tabs">
                  <button
                    onClick={() => setActiveSubTab('details')}
                    className={`pb-2 px-3 text-xs font-bold transition-all cursor-pointer border-b-2 ${
                      activeSubTab === 'details' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Items & Pricing Splits
                  </button>
                  <button
                    onClick={() => setActiveSubTab('logistics')}
                    className={`pb-2 px-3 text-xs font-bold transition-all cursor-pointer border-b-2 ${
                      activeSubTab === 'logistics' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Logistics & Tracking ({shipments.length})
                  </button>
                  {currentOrder.is_reservation && (
                    <button
                      onClick={() => setActiveSubTab('reservation')}
                      className={`pb-2 px-3 text-xs font-bold transition-all cursor-pointer border-b-2 ${
                        activeSubTab === 'reservation' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      Installment Timeline
                    </button>
                  )}
                  <button
                    onClick={() => setActiveSubTab('checkout')}
                    className={`pb-2 px-3 text-xs font-bold transition-all cursor-pointer border-b-2 ${
                      activeSubTab === 'checkout' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Checkout Engine
                  </button>
                  <button
                    onClick={() => setActiveSubTab('docs')}
                    className={`pb-2 px-3 text-xs font-bold transition-all cursor-pointer border-b-2 ${
                      activeSubTab === 'docs' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Documents Ledger ({documents.length})
                  </button>
                  <button
                    onClick={() => setActiveSubTab('comms')}
                    className={`pb-2 px-3 text-xs font-bold transition-all cursor-pointer border-b-2 ${
                      activeSubTab === 'comms' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    SLA Comms ({notifications.length})
                  </button>
                </div>
              </div>

              {/* Scrollable Workspace Detail View */}
              <div className="flex-1 p-6 overflow-y-auto" id="oms_viewport_panel">
                
                {/* SUB TAB 1: DETAILS & PRICING SPLITS */}
                {activeSubTab === 'details' && (
                  <div className="space-y-6 text-left" id="oms_tab_items_pricing">
                    {/* Items table */}
                    <div>
                      <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Line Items</h4>
                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <table className="w-full text-xs">
                          <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                            <tr>
                              <th className="p-3 text-left">Product / Variant</th>
                              <th className="p-3 text-center">Qty</th>
                              <th className="p-3 text-right">Original Price</th>
                              <th className="p-3 text-right">Discounts</th>
                              <th className="p-3 text-right">Effective</th>
                              <th className="p-3 text-right">Line Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-mono">
                            {orderItems.map(item => {
                              const product = dbState.pim_products.find(p => p.id === item.product_id);
                              return (
                                <tr key={item.id}>
                                  <td className="p-3 text-left font-sans font-medium text-slate-800">
                                    {product?.title || 'Unknown Product'}
                                    {item.variant_id && (
                                      <span className="block text-[10px] text-slate-400">Variant: {item.variant_id}</span>
                                    )}
                                  </td>
                                  <td className="p-3 text-center text-slate-700">{item.quantity}</td>
                                  <td className="p-3 text-right text-slate-500">KES {item.original_price.toLocaleString()}</td>
                                  <td className="p-3 text-right text-red-500">
                                    -KES {(item.flash_sale_discount + item.reservation_discount).toLocaleString()}
                                  </td>
                                  <td className="p-3 text-right text-slate-700">KES {item.effective_price.toLocaleString()}</td>
                                  <td className="p-3 text-right font-bold text-slate-800">KES {item.line_total.toLocaleString()}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Complex Ledger Split Math */}
                    {priceBreakdown && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Summary Fees splits */}
                        <div className="bg-slate-50 p-5 rounded-lg border border-slate-100 space-y-3 font-mono">
                          <h4 className="text-xs font-sans font-bold text-slate-800 border-b border-slate-200 pb-2 flex items-center justify-between">
                            <span>SLA Platform Split Fees</span>
                            {priceBreakdown.is_locked ? (
                              <span className="text-[10px] text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                                <Lock className="h-3 w-3" /> Sealed
                              </span>
                            ) : (
                              <span className="text-[10px] text-amber-600 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                                <Unlock className="h-3 w-3" /> Modifiable
                              </span>
                            )}
                          </h4>
                          
                          <div className="flex justify-between text-xs text-slate-500">
                            <span>Product Subtotal:</span>
                            <span>KES {priceBreakdown.product_subtotal.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-xs text-red-500">
                            <span>Discounts Total:</span>
                            <span>-KES {priceBreakdown.discounts_total.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-xs text-slate-500">
                            <span>Escrow Trust Fee (1.5%):</span>
                            <span>KES {priceBreakdown.escrow_trust_fee.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-xs text-slate-500">
                            <span>Platform success cover (1%):</span>
                            <span>KES {priceBreakdown.platform_service_fee.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-xs text-slate-500">
                            <span>Merchant Suc SLA (3.5%):</span>
                            <span>KES {priceBreakdown.merchant_success_fee.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-xs text-slate-500">
                            <span>Payment Gateway PSP (2.0%):</span>
                            <span>KES {priceBreakdown.psp_fee.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-xs text-slate-500 border-b border-dashed border-slate-200 pb-2">
                            <span>Statutory VAT (16%):</span>
                            <span>KES {priceBreakdown.tax_total.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-sm font-bold text-slate-800">
                            <span>Total Payable:</span>
                            <span>KES {priceBreakdown.total_payable.toLocaleString()}</span>
                          </div>
                        </div>

                        {/* Lock / Escrow Operations */}
                        <div className="space-y-4">
                          <div className="bg-indigo-50/40 p-4 border border-indigo-100 rounded-lg">
                            <h5 className="font-bold text-xs text-indigo-900 flex items-center gap-2">
                              <Shield className="h-4 w-4 text-indigo-500" />
                              Immutable Pricing Protocol
                            </h5>
                            <p className="text-[11px] text-indigo-800 mt-2 leading-relaxed">
                              Safe Buy compliance requires that all escrow transaction split configurations become permanently immutable after initial payment confirmations to prevent transaction manipulation.
                            </p>
                            {!priceBreakdown.is_locked ? (
                              <button
                                onClick={() => handleLockPricing(currentOrder.id)}
                                className="mt-4 w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer"
                              >
                                <Lock className="h-3.5 w-3.5" /> Seal Ledgers (Lock Price)
                              </button>
                            ) : (
                              <div className="mt-4 flex items-center gap-2 text-indigo-700 text-xs font-medium">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                Locked on {new Date(priceBreakdown.locked_at!).toLocaleDateString()} at {new Date(priceBreakdown.locked_at!).toLocaleTimeString()}
                              </div>
                            )}
                          </div>

                          <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg">
                            <h5 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                              <AlertTriangle className="h-4 w-4 text-amber-500" /> Escrow Release Milestones
                            </h5>
                            <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
                              Funds are safely held in the safe buy trust pool and will automatically be released to merchants upon successful logistics delivery confirmation.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* SUB TAB 2: LOGISTICS & MULTI-CONTAINER SHIPMENTS */}
                {activeSubTab === 'logistics' && (
                  <div className="space-y-6 text-left" id="oms_tab_logistics">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Multi-Container Logistics Routing</h4>
                        <p className="text-xs text-slate-500 mt-0.5">Segment cargo into separate tracking containers for multi-route deliveries.</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSplitShipment(currentOrder.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 border border-indigo-200 hover:bg-indigo-50 text-indigo-700 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                        >
                          <Split className="h-3.5 w-3.5" /> Split Container
                        </button>
                      </div>
                    </div>

                    {shipments.length === 0 ? (
                      <div className="p-8 text-center border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
                        This order does not have any active shipments assigned (e.g. Reservation awaiting deposits).
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {shipments.map((shipment, index) => (
                          <div key={shipment.id} className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                            {/* Shipment summary strip */}
                            <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                              <div>
                                <span className="font-bold text-slate-400 uppercase text-[10px] block">Container {index + 1} of {shipments.length}</span>
                                <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">{shipment.shipment_number}</span>
                              </div>

                              <div className="flex items-center gap-3">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  shipment.logistics_status === 'Delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                  shipment.logistics_status === 'In_Transit' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                                  'bg-blue-50 text-blue-700 border border-blue-200'
                                }`}>
                                  {shipment.logistics_status}
                                </span>

                                <select
                                  value={shipment.logistics_status}
                                  onChange={(e) => handleUpdateLogistics(shipment.id, e.target.value)}
                                  className="border border-slate-200 rounded-md text-[11px] px-2 py-1 bg-white focus:outline-hidden"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Label_Created">Label Created</option>
                                  <option value="In_Transit">In Transit</option>
                                  <option value="Delivered">Delivered</option>
                                </select>
                              </div>
                            </div>

                            {/* Shipment specifications */}
                            <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                              <div className="space-y-1 bg-slate-50/50 p-3 rounded-lg">
                                <h5 className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Specifications</h5>
                                <p className="text-slate-600 font-mono">Weight: {shipment.weight_kg} KG</p>
                                <p className="text-slate-600 font-mono">Volume: {shipment.volume_cbm} CBM</p>
                                <p className="text-slate-600 font-mono">Cost: KES {shipment.shipping_cost.toLocaleString()}</p>
                              </div>

                              <div className="space-y-1 bg-slate-50/50 p-3 rounded-lg">
                                <h5 className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Estimated Delivery</h5>
                                <p className="text-slate-700 flex items-center gap-1.5 mt-1 font-sans font-medium">
                                  <Calendar className="h-4 w-4 text-indigo-500 shrink-0" />
                                  {new Date(shipment.estimated_delivery!).toLocaleDateString()} at {new Date(shipment.estimated_delivery!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>

                              <div className="space-y-1 bg-indigo-50/30 p-3 rounded-lg text-indigo-900 border border-indigo-50">
                                <h5 className="font-bold text-indigo-900 uppercase tracking-wider text-[10px]">Recipient & Address</h5>
                                <p className="font-semibold text-slate-800">Alice Wanjiku</p>
                                <p className="text-slate-600 mt-1 truncate">Kileleshwa Estate, Apt 14, Nairobi</p>
                                <p className="text-slate-500 font-mono">+254744556677</p>
                              </div>
                            </div>

                            {/* Tracking telemetry checkpoints timeline */}
                            <div className="p-5 border-t border-slate-100">
                              <h5 className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-4">Real-Time Telemetry Logs</h5>
                              
                              <div className="space-y-4 relative pl-4 border-l border-indigo-100">
                                <div className="relative">
                                  <span className="absolute -left-[20px] top-1.5 h-2 w-2 rounded-full bg-indigo-600 border-2 border-white ring-4 ring-indigo-50" />
                                  <div className="flex justify-between gap-4">
                                    <div>
                                      <p className="text-xs font-bold text-slate-800">Container Picked up by Courier</p>
                                      <p className="text-[10px] text-slate-400">Hub 1 Warehouse Block F, Nairobi</p>
                                    </div>
                                    <span className="text-[10px] text-slate-400 font-mono">{new Date(shipment.created_at).toLocaleString()}</span>
                                  </div>
                                </div>

                                {shipment.logistics_status === 'Delivered' && (
                                  <div className="relative">
                                    <span className="absolute -left-[20px] top-1.5 h-2 w-2 rounded-full bg-emerald-600 border-2 border-white ring-4 ring-emerald-50" />
                                    <div className="flex justify-between gap-4">
                                      <div>
                                        <p className="text-xs font-bold text-emerald-800">Delivered successfully - Escrow Released</p>
                                        <p className="text-[10px] text-slate-400">Recipient Signature: Alice Wanjiku</p>
                                      </div>
                                      <span className="text-[10px] text-slate-400 font-mono">{new Date(shipment.actual_delivery!).toLocaleString()}</span>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* SUB TAB 3: RESERVATIONS & INSTALLMENTS SCHEDULE */}
                {activeSubTab === 'reservation' && reservation && (
                  <div className="space-y-6 text-left" id="oms_tab_reservations">
                    <div className="bg-amber-50/40 p-5 rounded-xl border border-amber-100 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                      <div>
                        <span className="font-mono font-bold text-amber-700 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full text-[10px]">
                          INSTALLMENT RESERVATION MODE
                        </span>
                        <h4 className="font-bold text-slate-800 text-sm mt-2">Milestone Lock System</h4>
                        <p className="text-slate-600 mt-1 leading-relaxed">
                          Secure stock locks require a deposit of <b>KES 50,000</b>. The remaining balance of <b>KES {reservation.balance_amount.toLocaleString()}</b> must be settled prior to the expiry limit.
                        </p>
                      </div>

                      <div className="bg-white p-4 rounded-lg border border-amber-100 font-mono min-w-[200px] shrink-0 text-right">
                        <div className="text-slate-400 uppercase tracking-wider text-[9px] font-bold">Expiration Timeout</div>
                        <div className="text-sm font-bold text-slate-800 mt-1">{new Date(reservation.expires_at).toLocaleDateString()}</div>
                        <div className="text-[10px] text-amber-600 font-semibold mt-0.5">SLA: Stock Release Counter active</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="oms_installments_schedule">
                      {/* Timeline List */}
                      <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                        <h5 className="font-bold text-xs text-slate-800 uppercase tracking-wider border-b border-slate-200 pb-2 mb-4">
                          Milestones Schedule
                        </h5>

                        <div className="space-y-4 relative pl-4 border-l border-slate-200">
                          <div className="relative">
                            <span className="absolute -left-[20px] top-1.5 h-2 w-2 rounded-full bg-emerald-500" />
                            <div className="flex justify-between items-center text-xs">
                              <div>
                                <p className="font-bold text-slate-800">Deposit Paid (Held in Escrow)</p>
                                <p className="text-[10px] text-slate-400">Due: Paid on Checkout</p>
                              </div>
                              <span className="font-mono font-bold text-emerald-600">KES 50,000.00</span>
                            </div>
                          </div>

                          <div className="relative">
                            <span className={`absolute -left-[20px] top-1.5 h-2 w-2 rounded-full ${
                              reservation.balance_amount === 0 ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
                            }`} />
                            <div className="flex justify-between items-center text-xs">
                              <div>
                                <p className="font-bold text-slate-800">Final Balance Milestone</p>
                                <p className="text-[10px] text-slate-400">Due: Before {new Date(reservation.expires_at).toLocaleDateString()}</p>
                              </div>
                              <span className={`font-mono font-bold ${
                                reservation.balance_amount === 0 ? 'text-emerald-600' : 'text-slate-700'
                              }`}>
                                KES {reservation.balance_amount.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Interactive simulation actions */}
                      <div className="space-y-4">
                        <div className="bg-white p-5 border border-slate-200 rounded-xl">
                          <h5 className="font-bold text-xs text-slate-800 mb-2">Simulate Balance Installment</h5>
                          <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
                            Log a simulated balance payout from the buyer to transition this order from installment reservation to full paid, ready for shipping container allocation.
                          </p>

                          {reservation.balance_amount > 0 ? (
                            <button
                              onClick={() => handlePayInstallment(reservation.id, reservation.balance_amount)}
                              className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer"
                            >
                              <PlusCircle className="h-4 w-4" /> Pay KES {reservation.balance_amount.toLocaleString()} Remaining
                            </button>
                          ) : (
                            <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold bg-emerald-50 border border-emerald-100 p-3 rounded-lg">
                              <CheckCircle2 className="h-4 w-4 shrink-0" />
                              This installment reservation is fully paid and ledger balances settled.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB TAB 4: CHECKOUT ENGINE & WIDGET PAYMENT LINKS */}
                {activeSubTab === 'checkout' && (
                  <div className="space-y-6 text-left" id="oms_tab_checkout">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Social Commerce & Embed Checkout Links</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Direct single-transaction checkouts configured for external campaigns, affiliate links, and payment widgets.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Interactive Checkout details card */}
                      <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                            CAMPAIGN: SUMMER_OFFERS
                          </span>
                          <span className="text-[10px] text-emerald-600 font-semibold">Active Engine</span>
                        </div>

                        <div className="space-y-1">
                          <h5 className="font-sans font-bold text-slate-800 text-sm">{checkoutLink.title}</h5>
                          <p className="text-[11px] text-slate-400 font-mono">ID: {checkoutLink.id}</p>
                        </div>

                        <div className="border-t border-dashed border-slate-200 pt-3 flex items-center justify-between text-xs font-mono">
                          <span className="text-slate-500">Override Deal Price:</span>
                          <span className="font-bold text-slate-800">KES {checkoutLink.custom_price?.toLocaleString()}</span>
                        </div>

                        <div className="p-3 bg-white rounded-lg border border-slate-200 flex items-center justify-between gap-4 font-mono text-xs">
                          <span className="text-indigo-600 truncate">sb.buy/{checkoutLink.slug}</span>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(`https://sb.buy/${checkoutLink.slug}`);
                              alert('Checkout slug copied to clipboard!');
                            }}
                            className="text-[10px] font-bold px-2.5 py-1 bg-indigo-50 border border-indigo-200 text-indigo-600 rounded hover:bg-indigo-100 cursor-pointer"
                          >
                            Copy Link
                          </button>
                        </div>
                      </div>

                      {/* Web Checkout session details */}
                      <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 space-y-4 text-xs font-mono">
                        <h5 className="font-sans font-bold text-slate-800">Widget Conversion Statistics</h5>
                        <div className="divide-y divide-slate-100">
                          <div className="flex justify-between py-2">
                            <span>Origin Domain:</span>
                            <span className="font-bold text-slate-700">techweez.com</span>
                          </div>
                          <div className="flex justify-between py-2">
                            <span>Click Actions:</span>
                            <span className="font-bold text-slate-700">4,120</span>
                          </div>
                          <div className="flex justify-between py-2">
                            <span>Checkout Initiations:</span>
                            <span className="font-bold text-slate-700">624</span>
                          </div>
                          <div className="flex justify-between py-2">
                            <span>Settled Conversions:</span>
                            <span className="font-bold text-emerald-600">85 (13.6% CR)</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB TAB 5: DOCUMENT LEDGERS */}
                {activeSubTab === 'docs' && (
                  <div className="space-y-6 text-left" id="oms_tab_documents">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Statutory Documents Ledger</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Platform generated operational compliance documents. All generated sheets carry cryptographic transaction locks.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {documents.map(doc => (
                        <div key={doc.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                              <FileText className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 text-xs">
                              <p className="font-bold text-slate-800 truncate">{doc.document_number}</p>
                              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mt-0.5">{doc.document_type}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className="font-mono text-[10px] text-slate-400">{(doc.file_size_bytes / 1024).toFixed(0)} KB</span>
                            <a
                              href="#download"
                              onClick={(e) => { e.preventDefault(); alert('Downloading ledger document PDF...'); }}
                              className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
                              title="Download PDF"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* SUB TAB 6: SLA COMMS LOGS */}
                {activeSubTab === 'comms' && (
                  <div className="space-y-6 text-left" id="oms_tab_comms">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Transactional SMS / Email Notifications Audit</h4>
                    <p className="text-xs text-slate-500 mt-1">Dispatched notification history and receipt logs with mobile network operators (MNO) and SMPP gateways.</p>

                    <div className="space-y-3">
                      {notifications.map(n => (
                        <div key={n.id} className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-700">{n.title}</span>
                              <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full uppercase">
                                {n.channel}
                              </span>
                            </div>
                            <span className="font-mono text-[10px] text-slate-400">{new Date(n.created_at).toLocaleString()}</span>
                          </div>
                          <p className="text-slate-600 leading-relaxed font-sans">{n.content}</p>
                          <div className="flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-100/70 pt-2 font-mono">
                            <span>Recipient UUID: {n.recipient_user_id}</span>
                            <span className="text-emerald-600 font-semibold">GATEWAY_ACK: DELIVERED</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-slate-400 text-xs my-auto" id="oms_empty_state">
              Select an order transaction from the ledger listing to display operational metadata.
            </div>
          )}
        </div>
      </div>

      {/* 3. SIMULATOR MODAL PANEL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="oms_create_modal">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">Simulate Checkout Orchestration Engine</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="p-6 space-y-4 overflow-y-auto text-left text-xs">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Onboard Buyer Profile</label>
                <select
                  value={newOrderBuyerId}
                  onChange={(e) => setNewOrderBuyerId(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-white focus:outline-hidden focus:border-indigo-500"
                >
                  <option value="buyer-alice">Alice Wanjiku (Registered Standard)</option>
                  <option value="buyer-bob">Bob Otieno (Corporate/Enterprise)</option>
                  <option value="buyer-guest">Simulated Guest Buyer</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Merchant Target Escrow Ledger</label>
                <select
                  value={newOrderMerchantId}
                  onChange={(e) => setNewOrderMerchantId(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-white focus:outline-hidden focus:border-indigo-500"
                >
                  <option value="merchant-skyworld">Sky World Ltd (Corporate)</option>
                  <option value="merchant-autospares-ke">Auto Spares KE (Merchant Partner)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Catalog Product Item</label>
                  <select
                    value={newOrderProduct}
                    onChange={(e) => setNewOrderProduct(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 bg-white focus:outline-hidden focus:border-indigo-500"
                  >
                    <option value="prod-iphone15">iPhone 15 Pro Max (KES 165,000)</option>
                    <option value="prod-microwave">LG NeoChef Microwave (KES 24,500)</option>
                    <option value="prod-brakepads">Bosch Brake Pads (KES 8,500)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={newOrderQty}
                    onChange={(e) => setNewOrderQty(parseInt(e.target.value) || 1)}
                    className="w-full border border-slate-200 rounded-lg p-2 bg-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Checkout Channel</label>
                  <select
                    value={newOrderChannel}
                    onChange={(e) => setNewOrderChannel(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-lg p-2 bg-white focus:outline-hidden focus:border-indigo-500"
                  >
                    <option value="Web">Web Portal</option>
                    <option value="Mobile_App">Mobile Application</option>
                    <option value="Payment_Link">Direct Payment Link</option>
                    <option value="Widget">Embedded Widget</option>
                    <option value="Social_Store">Social Commerce Hub</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Order Business Model</label>
                  <select
                    value={newOrderType}
                    onChange={(e) => setNewOrderType(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-lg p-2 bg-white focus:outline-hidden focus:border-indigo-500"
                  >
                    <option value="Standard">Standard (Full Escrow Hold)</option>
                    <option value="Reservation">Installment Reservation (Stock lock)</option>
                    <option value="Flash_Sale">Flash Sale (20% Auto-Discount)</option>
                  </select>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-lg space-y-2 font-mono">
                <h5 className="font-sans font-bold text-slate-800">Ledger Compliance Protocol</h5>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  Upon clicking submit, the platform checkout orchestration executes standard PL/pgSQL validation routines: reserving stock in inventories, creating system receipts, generating cryptographically verified invoices, and broadcasting transactional notifications.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer"
              >
                Orchestrate checkout & Lock Escrow
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
