/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { DbState, Buyer, BuyerProfile, BuyerContact, BuyerAddress, BuyerWallet, BuyerWalletTransaction, BuyerOrder, BuyerOrderItem, BuyerReservation, BuyerDispute, BuyerDisputeMessage, BuyerReview, BuyerRating, BuyerTrustScore, BuyerNotification, ShoppingCart, BuyerRefund, BuyerWarningHistory } from '../types';
import { 
  Users, ShoppingCart as ShoppingCartIcon, ShieldAlert, DollarSign, Gift, Star, Award, BarChart3, HelpCircle, 
  Search, Plus, Filter, Check, X, ArrowUpRight, ArrowDownLeft, Calendar, FileText, 
  MessageSquare, UserCheck, Shield, ChevronRight, Activity, Percent, Compass, Bell, AlertCircle, RefreshCw
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  BarChart, Bar, PieChart, Pie, Cell, Legend 
} from 'recharts';

interface BMSProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

type TabType = 'directory' | 'wallet' | 'cart' | 'orders' | 'disputes' | 'trust' | 'bi';

export default function BuyerManagementSystem({ dbState, setDbState }: BMSProps) {
  const [activeTab, setActiveTab] = useState<TabType>('directory');
  
  // State for Searching / Filtering in Directory
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedBuyerId, setSelectedBuyerId] = useState<string>('buyer-alice');

  // Form states for adding new buyer
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBuyer, setNewBuyer] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    buyerType: 'Registered' as Buyer['buyer_type'],
    companyName: '',
    taxId: '',
    addressLine1: '',
    city: '',
    country: 'Kenya',
    initialDeposit: '0.00'
  });

  // Wallet states
  const [walletAmount, setWalletAmount] = useState('');
  const [walletTxType, setWalletTxType] = useState<'Credit' | 'Debit'>('Credit');
  const [walletTxRef, setWalletTxRef] = useState('Refund');
  const [walletTxDesc, setWalletTxDesc] = useState('');

  // Cart/Reservation states
  const [selectedProductForCart, setSelectedProductForCart] = useState<string>('');
  const [cartQuantity, setCartQuantity] = useState(1);
  const [selectedProductForRes, setSelectedProductForRes] = useState<string>('');
  const [resDeposit, setResDeposit] = useState('2000.00');

  // Dispute States
  const [activeDisputeId, setActiveDisputeId] = useState<string>('dispute-b-alice-1');
  const [newDisputeMessage, setNewDisputeMessage] = useState('');
  const [arbitrationDecision, setArbitrationDecision] = useState<'Refund_Full' | 'Refund_Partial' | 'Payout_Merchant' | 'Dismissed'>('Refund_Full');
  const [arbitrationAmount, setArbitrationAmount] = useState('0.00');
  const [arbitrationReason, setArbitrationReason] = useState('');

  // Notifications state
  const [showNotifPanel, setShowNotifPanel] = useState(false);

  // Helper to get active buyer info
  const selectedBuyer = useMemo(() => {
    return dbState.buyers.find(b => b.id === selectedBuyerId) || dbState.buyers[0];
  }, [dbState.buyers, selectedBuyerId]);

  const selectedProfile = useMemo(() => {
    if (!selectedBuyer) return null;
    return dbState.buyer_profiles.find(p => p.buyer_id === selectedBuyer.id);
  }, [dbState.buyer_profiles, selectedBuyer]);

  const selectedWallet = useMemo(() => {
    if (!selectedBuyer) return null;
    return dbState.buyer_wallets.find(w => w.buyer_id === selectedBuyer.id);
  }, [dbState.buyer_wallets, selectedBuyer]);

  const selectedContacts = useMemo(() => {
    if (!selectedBuyer) return [];
    return dbState.buyer_contacts.filter(c => c.buyer_id === selectedBuyer.id);
  }, [dbState.buyer_contacts, selectedBuyer]);

  const selectedAddresses = useMemo(() => {
    if (!selectedBuyer) return [];
    return dbState.buyer_addresses.filter(a => a.buyer_id === selectedBuyer.id);
  }, [dbState.buyer_addresses, selectedBuyer]);

  const selectedOrders = useMemo(() => {
    if (!selectedBuyer) return [];
    return dbState.buyer_orders.filter(o => o.buyer_id === selectedBuyer.id);
  }, [dbState.buyer_orders, selectedBuyer]);

  const selectedReservations = useMemo(() => {
    if (!selectedBuyer) return [];
    return dbState.buyer_reservations.filter(r => r.buyer_id === selectedBuyer.id);
  }, [dbState.buyer_reservations, selectedBuyer]);

  const selectedDisputes = useMemo(() => {
    if (!selectedBuyer) return [];
    return dbState.buyer_disputes.filter(d => d.buyer_id === selectedBuyer.id);
  }, [dbState.buyer_disputes, selectedBuyer]);

  // Recalculates Trust Score using trigger rules
  const handleRecalculateTrust = (buyerId: string) => {
    const trustRecord = dbState.buyer_trust_scores.find(t => t.buyer_id === buyerId);
    if (!trustRecord) return;

    let baseScore = 100;
    baseScore -= (trustRecord.cancelled_orders * 5);
    baseScore -= (trustRecord.failed_payments * 15);
    baseScore -= (trustRecord.abuse_flags * 35);
    baseScore += (trustRecord.total_purchases * 2);

    const clampedScore = Math.max(1, Math.min(100, baseScore));

    setDbState(prev => ({
      ...prev,
      buyer_trust_scores: prev.buyer_trust_scores.map(t => 
        t.buyer_id === buyerId ? { ...t, trust_score: clampedScore, updated_at: new Date().toISOString() } : t
      ),
      audit_logs: [
        {
          id: `audit-${Date.now()}`,
          table_name: 'buyer_trust_scores',
          record_id: buyerId,
          action_type: 'UPDATE',
          performed_by: 'System Trigger',
          previous_values: { trust_score: trustRecord.trust_score },
          new_values: { trust_score: clampedScore },
          correlation_id: `corr-${Date.now()}`,
          created_at: new Date().toISOString()
        },
        ...prev.audit_logs
      ]
    }));
  };

  // Convert Guest to Registered Buyer
  const handleConvertGuest = (buyerId: string) => {
    const matchedUser = dbState.users.find(u => u.user_type === 'Buyer' && !dbState.buyers.some(b => b.user_id === u.id));
    
    if (!matchedUser) {
      alert("No vacant unmapped system user. Create a standard User in the Identity tab first.");
      return;
    }

    setDbState(prev => {
      const updatedBuyers = prev.buyers.map(b => 
        b.id === buyerId ? { 
          ...b, 
          user_id: matchedUser.id, 
          buyer_type: 'Registered' as const, 
          updated_at: new Date().toISOString() 
        } : b
      );

      // Add audit
      const audit = {
        id: `audit-${Date.now()}`,
        table_name: 'buyers',
        record_id: buyerId,
        action_type: 'UPDATE',
        performed_by: 'Operations Staff',
        previous_values: { buyer_type: 'Guest', user_id: null },
        new_values: { buyer_type: 'Registered', user_id: matchedUser.id },
        correlation_id: `corr-${Date.now()}`,
        created_at: new Date().toISOString()
      };

      return {
        ...prev,
        buyers: updatedBuyers,
        audit_logs: [audit, ...prev.audit_logs]
      };
    });
  };

  // Onboard New Buyer
  const handleOnboardBuyer = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `buyer-${Date.now().toString().slice(-6)}`;
    const newWalletId = `wallet-${Date.now().toString().slice(-6)}`;
    const newCartId = `cart-${Date.now().toString().slice(-6)}`;

    const buyerEntry: Buyer = {
      id: newId,
      user_id: null, // Initial guest or decoupled registration
      buyer_type: newBuyer.buyerType,
      status: 'Active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: 'user-admin',
      updated_by: 'user-admin',
      deleted_at: null
    };

    const profileEntry: BuyerProfile = {
      id: `profile-${newId}`,
      buyer_id: newId,
      first_name: newBuyer.firstName,
      last_name: newBuyer.lastName,
      company_name: newBuyer.buyerType === 'Corporate' || newBuyer.buyerType === 'Institutional' ? newBuyer.companyName : null,
      tax_id: newBuyer.buyerType === 'Corporate' || newBuyer.buyerType === 'Institutional' ? newBuyer.taxId : null,
      avatar_url: null,
      birth_date: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const contactEntry: BuyerContact = {
      id: `contact-${newId}`,
      buyer_id: newId,
      contact_type: 'Primary',
      full_name: `${newBuyer.firstName} ${newBuyer.lastName}`,
      email: newBuyer.email,
      phone: newBuyer.phone,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const addressEntry: BuyerAddress = {
      id: `address-${newId}`,
      buyer_id: newId,
      address_type: 'Shipping',
      recipient_name: `${newBuyer.firstName} ${newBuyer.lastName}`,
      address_line1: newBuyer.addressLine1 || 'Moi Avenue Plot 4',
      address_line2: null,
      city: newBuyer.city || 'Nairobi',
      state: null,
      country: newBuyer.country,
      zip_code: '00100',
      is_default: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const walletEntry: BuyerWallet = {
      id: newWalletId,
      buyer_id: newId,
      balance: parseFloat(newBuyer.initialDeposit) || 0.00,
      hold_balance: 0.00,
      currency: 'KES',
      last_reconciliation_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const cartEntry: ShoppingCart = {
      id: newCartId,
      buyer_id: newId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const trustEntry: BuyerTrustScore = {
      buyer_id: newId,
      trust_score: 100,
      total_purchases: 0,
      cancelled_orders: 0,
      failed_payments: 0,
      disputes_filed: 0,
      abuse_flags: 0,
      updated_at: new Date().toISOString()
    };

    // Stored Procedure implementation trigger simulated here
    setDbState(prev => ({
      ...prev,
      buyers: [buyerEntry, ...prev.buyers],
      buyer_profiles: [profileEntry, ...prev.buyer_profiles],
      buyer_contacts: [contactEntry, ...prev.buyer_contacts],
      buyer_addresses: [addressEntry, ...prev.buyer_addresses],
      buyer_wallets: [walletEntry, ...prev.buyer_wallets],
      shopping_carts: [cartEntry, ...prev.shopping_carts],
      buyer_trust_scores: [trustEntry, ...prev.buyer_trust_scores],
      audit_logs: [
        {
          id: `audit-${Date.now()}`,
          table_name: 'buyers',
          record_id: newId,
          action_type: 'INSERT',
          performed_by: 'register_buyer() PL/pgSQL',
          previous_values: null,
          new_values: { ...buyerEntry, first_name: newBuyer.firstName },
          correlation_id: `corr-${Date.now()}`,
          created_at: new Date().toISOString()
        },
        ...prev.audit_logs
      ]
    }));

    setSelectedBuyerId(newId);
    setShowAddModal(false);
    // Reset form
    setNewBuyer({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      buyerType: 'Registered',
      companyName: '',
      taxId: '',
      addressLine1: '',
      city: '',
      country: 'Kenya',
      initialDeposit: '0.00'
    });
  };

  // Wallet Credit/Debit Operations with Trigger Logging
  const handleWalletTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWallet) return;

    const amount = parseFloat(walletAmount);
    if (isNaN(amount) || amount <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    if (walletTxType === 'Debit' && selectedWallet.balance < amount) {
      alert("Insufficient wallet balance for debit.");
      return;
    }

    const previousBalance = selectedWallet.balance;
    const currentBalance = walletTxType === 'Credit' 
      ? previousBalance + amount 
      : previousBalance - amount;

    const newTx: BuyerWalletTransaction = {
      id: `tx-${Date.now()}`,
      wallet_id: selectedWallet.id,
      transaction_type: walletTxType,
      amount,
      previous_balance: previousBalance,
      current_balance: currentBalance,
      reference_type: walletTxRef as any,
      reference_id: selectedBuyer.id,
      description: walletTxDesc || `${walletTxType} of ${amount} KES for ${walletTxRef}`,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      buyer_wallets: prev.buyer_wallets.map(w => 
        w.id === selectedWallet.id ? { ...w, balance: currentBalance, updated_at: new Date().toISOString() } : w
      ),
      buyer_wallet_transactions: [newTx, ...prev.buyer_wallet_transactions],
      audit_logs: [
        {
          id: `audit-${Date.now()}`,
          table_name: 'buyer_wallets',
          record_id: selectedWallet.id,
          action_type: 'UPDATE',
          performed_by: walletTxType === 'Credit' ? 'credit_buyer_wallet()' : 'debit_buyer_wallet()',
          previous_values: { balance: previousBalance },
          new_values: { balance: currentBalance, tx_type: walletTxType, tx_amount: amount },
          correlation_id: `corr-${Date.now()}`,
          created_at: new Date().toISOString()
        },
        ...prev.audit_logs
      ]
    }));

    setWalletAmount('');
    setWalletTxDesc('');
  };

  // Add Item to Shopping Cart
  const handleAddToCart = () => {
    if (!selectedProductForCart) return;
    const cart = dbState.shopping_carts.find(c => c.buyer_id === selectedBuyer.id);
    if (!cart) return;

    const product = dbState.merchant_products.find(p => p.id === selectedProductForCart);
    if (!product) return;

    const newItem = {
      id: `cartitem-${Date.now()}`,
      cart_id: cart.id,
      product_id: product.id,
      quantity: cartQuantity,
      added_at: new Date().toISOString(),
      override_price: null
    };

    setDbState(prev => {
      // Check if already in cart
      const existing = prev.shopping_cart_items.find(i => i.cart_id === cart.id && i.product_id === product.id);
      let updatedItems;
      if (existing) {
        updatedItems = prev.shopping_cart_items.map(i => 
          i.id === existing.id ? { ...i, quantity: i.quantity + cartQuantity } : i
        );
      } else {
        updatedItems = [newItem, ...prev.shopping_cart_items];
      }

      return {
        ...prev,
        shopping_cart_items: updatedItems,
        buyer_conversion_metrics: prev.buyer_conversion_metrics.map(m => 
          m.buyer_id === selectedBuyer.id ? { ...m, cart_additions: m.cart_additions + 1 } : m
        )
      };
    });

    setCartQuantity(1);
    setSelectedProductForCart('');
  };

  // Simulated Checkout to create Order & clear Cart
  const handleCheckoutSimulated = () => {
    const cart = dbState.shopping_carts.find(c => c.buyer_id === selectedBuyer.id);
    if (!cart) return;

    const cartItems = dbState.shopping_cart_items.filter(i => i.cart_id === cart.id);
    if (cartItems.length === 0) {
      alert("Cart is empty.");
      return;
    }

    // Calculate total
    let total = 0;
    const orderItems: BuyerOrderItem[] = [];
    const newOrderId = `order-${Date.now().toString().slice(-6)}`;

    cartItems.forEach((item, idx) => {
      const prod = dbState.merchant_products.find(p => p.id === item.product_id);
      if (prod) {
        const price = item.override_price || prod.price;
        const subtotal = price * item.quantity;
        total += subtotal;
        orderItems.push({
          id: `orderitem-${newOrderId}-${idx}`,
          order_id: newOrderId,
          product_id: prod.id,
          quantity: item.quantity,
          unit_price: price,
          subtotal,
          created_at: new Date().toISOString()
        });
      }
    });

    if (selectedWallet && selectedWallet.balance < total) {
      alert("Insufficient wallet balance for secure checkout.");
      return;
    }

    // Debit Wallet and add Order
    const previousBalance = selectedWallet!.balance;
    const currentBalance = previousBalance - total;

    const orderEntry: BuyerOrder = {
      id: newOrderId,
      buyer_id: selectedBuyer.id,
      merchant_id: 'merchant-joe', // Defaults to Joseph's Wholesale
      order_status: 'Paid',
      total_amount: total,
      escrow_status: 'Held',
      payment_status: 'Paid',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: selectedBuyer.id,
      updated_by: selectedBuyer.id,
      deleted_at: null
    };

    setDbState(prev => {
      const newTx: BuyerWalletTransaction = {
        id: `tx-${Date.now()}`,
        wallet_id: selectedWallet!.id,
        transaction_type: 'Debit',
        amount: total,
        previous_balance: previousBalance,
        current_balance: currentBalance,
        reference_type: 'Purchase',
        reference_id: newOrderId,
        description: `MPesa Safe Escrow checkout payment for Order #${newOrderId}`,
        created_at: new Date().toISOString()
      };

      const updatedWallets = prev.buyer_wallets.map(w => 
        w.id === selectedWallet!.id ? { ...w, balance: currentBalance, updated_at: new Date().toISOString() } : w
      );

      // Add to purchase statistics
      const updatedStats = prev.buyer_purchase_statistics.map(s => 
        s.buyer_id === selectedBuyer.id ? { 
          ...s, 
          total_spend: s.total_spend + total,
          total_orders: s.total_orders + 1,
          average_order_value: (s.total_spend + total) / (s.total_orders + 1),
          last_purchase_date: new Date().toISOString()
        } : s
      );

      // Recalculate trust triggers
      const updatedTrust = prev.buyer_trust_scores.map(t => 
        t.buyer_id === selectedBuyer.id ? { ...t, total_purchases: t.total_purchases + 1 } : t
      );

      return {
        ...prev,
        buyer_wallets: updatedWallets,
        buyer_wallet_transactions: [newTx, ...prev.buyer_wallet_transactions],
        buyer_orders: [orderEntry, ...prev.buyer_orders],
        buyer_order_items: [...orderItems, ...prev.buyer_order_items],
        shopping_cart_items: prev.shopping_cart_items.filter(i => i.cart_id !== cart.id),
        buyer_purchase_statistics: updatedStats,
        buyer_trust_scores: updatedTrust,
        buyer_conversion_metrics: prev.buyer_conversion_metrics.map(m => 
          m.buyer_id === selectedBuyer.id ? { ...m, checkouts_completed: m.checkouts_completed + 1, conversion_rate: ((m.checkouts_completed + 1) / m.cart_additions) * 100 } : m
        ),
        audit_logs: [
          {
            id: `audit-${Date.now()}`,
            table_name: 'buyer_orders',
            record_id: newOrderId,
            action_type: 'INSERT',
            performed_by: 'checkout_pipeline() trigger',
            previous_values: null,
            new_values: orderEntry,
            correlation_id: `corr-${Date.now()}`,
            created_at: new Date().toISOString()
          },
          ...prev.audit_logs
        ]
      };
    });

    setTimeout(() => handleRecalculateTrust(selectedBuyer.id), 200);
  };

  // Submit Reservation
  const handleCreateReservation = () => {
    if (!selectedProductForRes) return;
    const prod = dbState.merchant_products.find(p => p.id === selectedProductForRes);
    if (!prod) return;

    const deposit = parseFloat(resDeposit);
    if (isNaN(deposit) || deposit <= 0) return;

    const reservation: BuyerReservation = {
      id: `res-${Date.now().toString().slice(-6)}`,
      buyer_id: selectedBuyer.id,
      product_id: prod.id,
      reservation_amount: deposit,
      outstanding_balance: Math.max(0, prod.price - deposit),
      expiry_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 Days duration
      status: 'Active',
      merchant_approval: 'Approved',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      buyer_reservations: [reservation, ...prev.buyer_reservations],
      audit_logs: [
        {
          id: `audit-${Date.now()}`,
          table_name: 'buyer_reservations',
          record_id: reservation.id,
          action_type: 'INSERT',
          performed_by: 'create_reservation() Stored Procedure',
          previous_values: null,
          new_values: reservation,
          correlation_id: `corr-${Date.now()}`,
          created_at: new Date().toISOString()
        },
        ...prev.audit_logs
      ]
    }));

    setSelectedProductForRes('');
  };

  // Dispute Mediation Thread simulation
  const handleSendDisputeMessage = () => {
    if (!newDisputeMessage.trim()) return;

    const msg: BuyerDisputeMessage = {
      id: `dispmsg-${Date.now()}`,
      dispute_id: activeDisputeId,
      sender_type: 'Buyer',
      sender_id: 'user-buyer',
      message: newDisputeMessage,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      buyer_dispute_messages: [...prev.buyer_dispute_messages, msg]
    }));

    setNewDisputeMessage('');
  };

  // Close Dispute (Arbitrator Action)
  const handleResolveDispute = () => {
    const dispute = dbState.buyer_disputes.find(d => d.id === activeDisputeId);
    if (!dispute) return;

    const refundAmount = parseFloat(arbitrationAmount);

    setDbState(prev => {
      // Create transaction for refund if approved
      let updatedWallets = prev.buyer_wallets;
      let updatedTxs = prev.buyer_wallet_transactions;

      if (refundAmount > 0 && (arbitrationDecision === 'Refund_Full' || arbitrationDecision === 'Refund_Partial')) {
        const wallet = prev.buyer_wallets.find(w => w.buyer_id === dispute.buyer_id);
        if (wallet) {
          const newTx: BuyerWalletTransaction = {
            id: `tx-disp-${Date.now()}`,
            wallet_id: wallet.id,
            transaction_type: 'Credit',
            amount: refundAmount,
            previous_balance: wallet.balance,
            current_balance: wallet.balance + refundAmount,
            reference_type: 'Escrow_Reversal',
            reference_id: dispute.order_id,
            description: `Escrow arbitration reversal refund. Reason: ${arbitrationReason}`,
            created_at: new Date().toISOString()
          };

          updatedWallets = prev.buyer_wallets.map(w => 
            w.id === wallet.id ? { ...w, balance: w.balance + refundAmount, updated_at: new Date().toISOString() } : w
          );
          updatedTxs = [newTx, ...prev.buyer_wallet_transactions];
        }
      }

      // Add warning or update trust statistics if abuse discovered
      const updatedTrust = prev.buyer_trust_scores.map(t => 
        t.buyer_id === dispute.buyer_id ? { 
          ...t, 
          disputes_filed: t.disputes_filed + 1,
          abuse_flags: arbitrationDecision === 'Dismissed' ? t.abuse_flags + 1 : t.abuse_flags
        } : t
      );

      return {
        ...prev,
        buyer_disputes: prev.buyer_disputes.map(d => 
          d.id === activeDisputeId ? { 
            ...d, 
            dispute_status: 'Closed', 
            escrow_hold_active: false,
            resolution_notes: `Arbitrator decision: ${arbitrationDecision}. Amount Refunded: ${refundAmount} KES. ${arbitrationReason}`,
            updated_at: new Date().toISOString()
          } : d
        ),
        buyer_wallets: updatedWallets,
        buyer_wallet_transactions: updatedTxs,
        buyer_trust_scores: updatedTrust,
        audit_logs: [
          {
            id: `audit-${Date.now()}`,
            table_name: 'buyer_disputes',
            record_id: activeDisputeId,
            action_type: 'UPDATE',
            performed_by: 'Staff Arbitrator',
            previous_values: { dispute_status: 'Open' },
            new_values: { dispute_status: 'Closed', decision: arbitrationDecision, refunded: refundAmount },
            correlation_id: `corr-${Date.now()}`,
            created_at: new Date().toISOString()
          },
          ...prev.audit_logs
        ]
      };
    });

    setArbitrationReason('');
    setArbitrationAmount('0.00');
    setTimeout(() => handleRecalculateTrust(dispute.buyer_id), 200);
  };

  // Notification generation helper
  const handleSendNotification = (title: string, message: string) => {
    const notif: BuyerNotification = {
      id: `notif-${Date.now()}`,
      buyer_id: selectedBuyer.id,
      title,
      message,
      notification_type: 'System',
      is_read: false,
      created_at: new Date().toISOString()
    };
    setDbState(prev => ({
      ...prev,
      buyer_notifications: [notif, ...prev.buyer_notifications]
    }));
  };

  // Directory Filtering Logic
  const filteredBuyers = useMemo(() => {
    return dbState.buyers.filter(b => {
      const profile = dbState.buyer_profiles.find(p => p.buyer_id === b.id);
      const contact = dbState.buyer_contacts.find(c => c.buyer_id === b.id);
      const nameMatch = profile 
        ? `${profile.first_name} ${profile.last_name} ${profile.company_name || ''}`.toLowerCase().includes(searchQuery.toLowerCase())
        : false;
      const emailMatch = contact ? contact.email.toLowerCase().includes(searchQuery.toLowerCase()) : false;
      const idMatch = b.id.toLowerCase().includes(searchQuery.toLowerCase());
      
      const searchMatches = searchQuery === '' || nameMatch || emailMatch || idMatch;
      const typeMatches = typeFilter === 'all' || b.buyer_type === typeFilter;
      const statusMatches = statusFilter === 'all' || b.status === statusFilter;

      return searchMatches && typeMatches && statusMatches;
    });
  }, [dbState.buyers, dbState.buyer_profiles, dbState.buyer_contacts, searchQuery, typeFilter, statusFilter]);

  // BI Analytical Data formatting
  const spendingPatternsData = useMemo(() => {
    return dbState.buyer_spending_patterns
      .filter(p => p.buyer_id === selectedBuyer.id)
      .map(p => ({
        name: p.category_name,
        value: parseFloat(p.spend_amount.toFixed(2))
      }));
  }, [dbState.buyer_spending_patterns, selectedBuyer]);

  const purchaseStatsData = useMemo(() => {
    // Generate simulated monthly purchase volume trends
    return [
      { month: 'Jan', spend: 4500, orders: 1 },
      { month: 'Feb', spend: 12000, orders: 3 },
      { month: 'Mar', spend: 8000, orders: 2 },
      { month: 'Apr', spend: 15000, orders: 4 },
      { month: 'May', spend: 6000, orders: 1 },
      { month: 'Jun', spend: 24000, orders: 5 },
      { month: 'Jul', spend: selectedWallet?.balance ? selectedWallet.balance * 0.8 : 10000, orders: 3 }
    ];
  }, [selectedWallet]);

  const COLORS = ['#0f172a', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="flex flex-col gap-6" id="buyer_management_system">
      {/* Overview Status Grid banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="bms_status_grid">
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Active Shoppers</span>
            <p className="text-2xl font-extrabold text-slate-800">{dbState.buyers.filter(b => b.status === 'Active').length}</p>
            <span className="text-xs text-emerald-500 font-medium flex items-center gap-1">
              <Activity className="h-3 w-3" /> +14.2% Growth Month-on-Month
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-slate-700">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Safe Escrow Holdings</span>
            <p className="text-2xl font-extrabold text-slate-800">
              {dbState.buyer_wallets.reduce((acc, curr) => acc + curr.hold_balance, 0).toLocaleString()} KES
            </p>
            <span className="text-xs text-indigo-500 font-medium flex items-center gap-1">
              <Shield className="h-3 w-3" /> 100% Insured Escrow
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-slate-700">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Reservations</span>
            <p className="text-2xl font-extrabold text-slate-800">
              {dbState.buyer_reservations.filter(r => r.status === 'Active').length} Locks
            </p>
            <span className="text-xs text-amber-500 font-medium flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Guaranteed Stock holds
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-slate-700">
            <ShoppingCartIcon className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Open Disputes Rate</span>
            <p className="text-2xl font-extrabold text-slate-800">
              {dbState.buyer_disputes.filter(d => d.dispute_status === 'Open').length} Claims
            </p>
            <span className="text-xs text-red-500 font-medium flex items-center gap-1">
              <ShieldAlert className="h-3 w-3" /> Mediation average 24h SLA
            </span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-slate-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Operations Navigation Tabs */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col">
        <div className="border-b border-slate-200 bg-slate-50/50 p-2 flex flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('directory')}
            className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'directory' 
                ? 'bg-slate-900 text-white shadow-xs' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="h-4 w-4" />
            Shopper Directory
          </button>
          <button
            onClick={() => setActiveTab('wallet')}
            className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'wallet' 
                ? 'bg-slate-900 text-white shadow-xs' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <DollarSign className="h-4 w-4" />
            Wallet Ledger Ledger
          </button>
          <button
            onClick={() => setActiveTab('cart')}
            className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'cart' 
                ? 'bg-slate-900 text-white shadow-xs' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShoppingCartIcon className="h-4 w-4" />
            Cart & Reservations
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'orders' 
                ? 'bg-slate-900 text-white shadow-xs' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="h-4 w-4" />
            Orders & Returns
          </button>
          <button
            onClick={() => setActiveTab('disputes')}
            className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'disputes' 
                ? 'bg-slate-900 text-white shadow-xs' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            CRM disputes ({dbState.buyer_disputes.filter(d => d.dispute_status === 'Open').length})
          </button>
          <button
            onClick={() => setActiveTab('trust')}
            className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'trust' 
                ? 'bg-slate-900 text-white shadow-xs' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Award className="h-4 w-4" />
            Trust & Warning Logs
          </button>
          <button
            onClick={() => setActiveTab('bi')}
            className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'bi' 
                ? 'bg-slate-900 text-white shadow-xs' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            BI & Predictive CLV
          </button>
        </div>

        {/* Dynamic content rendering based on activeTab */}
        <div className="p-6 min-h-[480px]">

          {/* TAB 1: SHOPPER DIRECTORY */}
          {activeTab === 'directory' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="bms_tab_directory">
              {/* Left sidebar directory list */}
              <div className="lg:col-span-1 border-r border-slate-100 pr-0 lg:pr-6 flex flex-col gap-4">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search name, email, ID..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs w-full focus:outline-none focus:border-slate-800"
                    />
                  </div>
                  <button 
                    onClick={() => setShowAddModal(true)}
                    className="bg-slate-900 text-white px-3 py-2 rounded-lg text-xs font-bold hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> Onboard
                  </button>
                </div>

                {/* Filters */}
                <div className="flex gap-2">
                  <select 
                    value={typeFilter} 
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="border border-slate-200 rounded-lg text-[11px] p-2 bg-white flex-1"
                  >
                    <option value="all">All Buyer Types</option>
                    <option value="Guest">Guest</option>
                    <option value="Registered">Registered</option>
                    <option value="Corporate">Corporate</option>
                    <option value="Institutional">Institutional</option>
                  </select>
                  <select 
                    value={statusFilter} 
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border border-slate-200 rounded-lg text-[11px] p-2 bg-white flex-1"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>

                {/* Shopper Card List */}
                <div className="flex flex-col gap-2 overflow-y-auto max-h-[380px] scrollbar-thin">
                  {filteredBuyers.map(b => {
                    const prof = dbState.buyer_profiles.find(p => p.buyer_id === b.id);
                    const isSelected = selectedBuyerId === b.id;
                    const wallet = dbState.buyer_wallets.find(w => w.buyer_id === b.id);
                    
                    return (
                      <div
                        key={b.id}
                        onClick={() => setSelectedBuyerId(b.id)}
                        className={`p-3.5 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                          isSelected 
                            ? 'border-slate-800 bg-slate-50 shadow-xs' 
                            : 'border-slate-100 hover:bg-slate-50/50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm ${
                            b.buyer_type === 'Guest' ? 'bg-amber-100 text-amber-700' :
                            b.buyer_type === 'Corporate' ? 'bg-indigo-100 text-indigo-700' :
                            b.buyer_type === 'Institutional' ? 'bg-purple-100 text-purple-700' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {prof ? prof.first_name[0] : 'B'}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-800">
                              {prof ? `${prof.first_name} ${prof.last_name}` : 'Anonymous Guest'}
                            </span>
                            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                              {b.buyer_type} • {b.id.slice(-6)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[11px] font-bold text-slate-800">
                            {wallet ? `${wallet.balance.toLocaleString()} KES` : '0 KES'}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                            b.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}>
                            {b.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  {filteredBuyers.length === 0 && (
                    <p className="text-center text-xs text-slate-400 py-8">No shoppers matched search.</p>
                  )}
                </div>
              </div>

              {/* Right panel Detail viewer */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                {selectedBuyer ? (
                  <>
                    {/* Header profile block */}
                    <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-extrabold text-lg text-teal-400">
                          {selectedProfile ? selectedProfile.first_name[0] : 'B'}
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <h2 className="text-lg font-bold">
                              {selectedProfile ? `${selectedProfile.first_name} ${selectedProfile.last_name}` : 'Anonymous Guest'}
                            </h2>
                            <span className="bg-slate-800 px-2 py-0.5 text-[10px] font-bold rounded-md text-slate-300">
                              {selectedBuyer.buyer_type}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400">Buyer Entity ID: {selectedBuyer.id}</p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        {selectedBuyer.buyer_type === 'Guest' && (
                          <button
                            onClick={() => handleConvertGuest(selectedBuyer.id)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <UserCheck className="h-4 w-4" /> Convert to Registered Account
                          </button>
                        )}
                        <span className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                          selectedBuyer.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                        }`}>
                          {selectedBuyer.status} Profile
                        </span>
                      </div>
                    </div>

                    {/* Meta segments */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Contacts & Addresses */}
                      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4">
                        <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
                          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Contact Channels</h3>
                          <span className="text-[10px] text-slate-400">Primary channels</span>
                        </div>
                        {selectedContacts.map(c => (
                          <div key={c.id} className="flex flex-col gap-1 text-xs">
                            <p className="text-slate-400">Channel Type: <span className="text-slate-800 font-semibold">{c.contact_type}</span></p>
                            <p className="text-slate-400">Email: <span className="text-slate-800 font-semibold">{c.email}</span></p>
                            <p className="text-slate-400">Phone: <span className="text-slate-800 font-semibold">{c.phone}</span></p>
                          </div>
                        ))}
                        {selectedContacts.length === 0 && <p className="text-xs text-slate-400">No contact channels configured.</p>}

                        <div className="border-b border-slate-100 pt-2 pb-2">
                          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Saved Shipping Vault</h3>
                        </div>
                        {selectedAddresses.map(a => (
                          <div key={a.id} className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <p className="font-bold text-slate-800">{a.recipient_name}</p>
                            <p>{a.address_line1}, {a.city}</p>
                            <p>{a.country} {a.zip_code ? `(${a.zip_code})` : ''}</p>
                            {a.is_default && <span className="inline-block mt-2 bg-indigo-50 text-indigo-700 font-bold text-[9px] px-2 py-0.5 rounded-full">Default Address</span>}
                          </div>
                        ))}
                        {selectedAddresses.length === 0 && <p className="text-xs text-slate-400">No saved shipping addresses.</p>}
                      </div>

                      {/* Recipient Management */}
                      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4">
                        <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
                          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Third-Party Recipients</h3>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">Purchaser !== Recipient</span>
                        </div>
                        {dbState.buyer_recipients.filter(r => r.buyer_id === selectedBuyer.id).map(r => (
                          <div key={r.id} className="text-xs bg-slate-50 p-3 rounded-xl border border-slate-100 flex flex-col gap-1">
                            <div className="flex justify-between items-center">
                              <p className="font-bold text-slate-800">{r.recipient_name}</p>
                              <span className="text-[10px] text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded-full">{r.relationship_to_buyer || 'Self'}</span>
                            </div>
                            <p className="text-slate-500">Phone: <span className="text-slate-800 font-medium">{r.phone_number}</span></p>
                            <p className="text-slate-500">Email: <span className="text-slate-800 font-medium">{r.email || 'N/A'}</span></p>
                            <p className="text-slate-500 italic mt-1 font-sans">"{r.delivery_instructions || 'No delivery instructions configured.'}"</p>
                          </div>
                        ))}
                        {dbState.buyer_recipients.filter(r => r.buyer_id === selectedBuyer.id).length === 0 && (
                          <p className="text-xs text-slate-400 py-4 text-center">No secondary third-party recipients configured.</p>
                        )}
                      </div>
                    </div>

                    {/* Preferences & Ledger balance card */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="bg-emerald-100 text-emerald-800 p-2 rounded-lg">
                          <DollarSign className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Wallet Balance</span>
                          <p className="text-lg font-extrabold text-slate-800">
                            {selectedWallet ? `${selectedWallet.balance.toLocaleString()} KES` : '0.00 KES'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="bg-indigo-100 text-indigo-800 p-2 rounded-lg">
                          <Compass className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Preferences</span>
                          <p className="text-xs font-semibold text-slate-800">
                            Currency: {dbState.buyer_preferences.find(p => p.buyer_id === selectedBuyer.id)?.preferred_currency || 'KES'} • Notification: Push, SMS
                          </p>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                    Please select a buyer from the directory.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: WALLET LEDGER */}
          {activeTab === 'wallet' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="bms_tab_wallet">
              {/* Left Form controls */}
              <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Credit / Debit Stored Procedure</h3>
                  <p className="text-[11px] text-slate-400 mt-1">Triggers automated wallet balance update audits.</p>
                </div>

                <form onSubmit={handleWalletTransaction} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Transaction Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setWalletTxType('Credit')}
                        className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                          walletTxType === 'Credit' 
                            ? 'bg-slate-900 border-slate-900 text-white shadow-xs' 
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        Credit (Inflow)
                      </button>
                      <button
                        type="button"
                        onClick={() => setWalletTxType('Debit')}
                        className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                          walletTxType === 'Debit' 
                            ? 'bg-slate-900 border-slate-900 text-white shadow-xs' 
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        Debit (Outflow)
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Amount (KES)</label>
                    <input
                      type="number"
                      placeholder="e.g. 5000"
                      value={walletAmount}
                      onChange={(e) => setWalletAmount(e.target.value)}
                      className="p-2.5 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:border-slate-800"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Reference Type</label>
                    <select
                      value={walletTxRef}
                      onChange={(e) => setWalletTxRef(e.target.value)}
                      className="p-2.5 border border-slate-200 rounded-lg text-xs bg-white"
                    >
                      <option value="Refund">Refund</option>
                      <option value="Promo">Promo</option>
                      <option value="Deposit">Deposit</option>
                      <option value="Purchase">Purchase</option>
                      <option value="Escrow_Reversal">Escrow Reversal</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Description</label>
                    <textarea
                      placeholder="Reasoning for ledger movement..."
                      value={walletTxDesc}
                      onChange={(e) => setWalletTxDesc(e.target.value)}
                      rows={3}
                      className="p-2.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-800"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-slate-900 text-white py-2.5 rounded-lg text-xs font-bold hover:bg-slate-800 cursor-pointer"
                  >
                    Execute {walletTxType} Procedure
                  </button>
                </form>
              </div>

              {/* Right ledger tables */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-4">
                  <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                    <div>
                      <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Double-Entry Ledger Account Book</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">Auditable records for wallet: {selectedWallet ? selectedWallet.id : 'N/A'}</p>
                    </div>
                    <span className="text-xs font-extrabold bg-slate-50 text-slate-700 border border-slate-100 px-3 py-1.5 rounded-lg">
                      Bal: {selectedWallet ? selectedWallet.balance.toLocaleString() : '0'} KES
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 font-bold">
                          <th className="py-2.5">Transaction ID</th>
                          <th className="py-2.5">Type</th>
                          <th className="py-2.5">Amount</th>
                          <th className="py-2.5">Balance Segment</th>
                          <th className="py-2.5">Ref Type</th>
                          <th className="py-2.5">Date Created</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dbState.buyer_wallet_transactions
                          .filter(t => t.wallet_id === (selectedWallet ? selectedWallet.id : ''))
                          .map(tx => (
                            <tr key={tx.id} className="border-b border-slate-50 text-slate-600 hover:bg-slate-50/50">
                              <td className="py-2.5 font-mono text-[10px] text-slate-400">{tx.id.slice(0, 12)}...</td>
                              <td className="py-2.5">
                                <span className={`inline-flex items-center gap-1 font-bold text-[10px] ${
                                  tx.transaction_type === 'Credit' ? 'text-emerald-600' : 'text-rose-600'
                                }`}>
                                  {tx.transaction_type === 'Credit' ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownLeft className="h-3 w-3" />}
                                  {tx.transaction_type}
                                </span>
                              </td>
                              <td className="py-2.5 font-bold">{tx.amount.toLocaleString()} KES</td>
                              <td className="py-2.5 text-slate-400 font-mono text-[10px]">
                                {tx.previous_balance.toLocaleString()} → {tx.current_balance.toLocaleString()}
                              </td>
                              <td className="py-2.5">
                                <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-bold text-[10px]">
                                  {tx.reference_type}
                                </span>
                              </td>
                              <td className="py-2.5 text-slate-400 text-[10px]">{new Date(tx.created_at).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        {dbState.buyer_wallet_transactions.filter(t => t.wallet_id === (selectedWallet ? selectedWallet.id : '')).length === 0 && (
                          <tr>
                            <td colSpan={6} className="text-center text-slate-400 py-8">No ledger movements recorded on this account.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Promotional Credit Vouchers & Refunds */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4">
                    <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                      <Gift className="h-4 w-4 text-pink-500" /> Active Promo Codes & Vouchers
                    </h4>
                    {dbState.buyer_vouchers.filter(v => v.buyer_id === null || v.buyer_id === selectedBuyer.id).map(v => (
                      <div key={v.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center text-xs">
                        <div className="flex flex-col gap-1">
                          <span className="font-mono font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md self-start">
                            {v.code}
                          </span>
                          <span className="text-slate-400 mt-1">
                            {v.discount_type === 'Percentage' ? `${v.discount_value}% Discount` : `${v.discount_value} KES Flat`}
                          </span>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          v.is_used ? 'bg-slate-200 text-slate-500' : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {v.is_used ? 'Redeemed' : 'Active'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4">
                    <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                      <RefreshCw className="h-4 w-4 text-teal-500" /> Authorized Refunds
                    </h4>
                    {dbState.buyer_refunds.filter(r => r.buyer_id === selectedBuyer.id).map(r => (
                      <div key={r.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-1.5 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-800">{r.amount.toLocaleString()} KES</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            r.refund_status === 'Processed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {r.refund_status}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-mono">Order Ref: {r.order_id.slice(0, 10)}...</p>
                        <p className="text-slate-500 text-[11px]">"{r.reason}"</p>
                      </div>
                    ))}
                    {dbState.buyer_refunds.filter(r => r.buyer_id === selectedBuyer.id).length === 0 && (
                      <p className="text-center text-slate-400 text-xs py-6">No refund requests processed for this shopper.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CART & RESERVATIONS */}
          {activeTab === 'cart' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="bms_tab_cart">
              {/* Shopping Cart Simulator */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-4">
                  <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                    <div>
                      <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Simulated Shopping Cart</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">Configure and checkout a multi-merchant cart.</p>
                    </div>
                    <button
                      onClick={handleCheckoutSimulated}
                      className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="h-4 w-4" /> Secure Escrow Checkout
                    </button>
                  </div>

                  {/* Cart Items List */}
                  <div className="flex flex-col gap-3">
                    {dbState.shopping_cart_items
                      .filter(i => i.cart_id === (dbState.shopping_carts.find(c => c.buyer_id === selectedBuyer.id)?.id || ''))
                      .map(item => {
                        const prod = dbState.merchant_products.find(p => p.id === item.product_id);
                        if (!prod) return null;
                        return (
                          <div key={item.id} className="p-3 border border-slate-100 bg-slate-50 rounded-xl flex items-center justify-between text-xs">
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-slate-700">
                                {prod.name[0]}
                              </div>
                              <div className="flex flex-col">
                                <span className="font-bold text-slate-800">{prod.name}</span>
                                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">SKU: {prod.sku}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-6">
                              <span className="text-slate-500">Qty: <span className="text-slate-800 font-bold">{item.quantity}</span></span>
                              <span className="font-extrabold text-slate-800">{(prod.price * item.quantity).toLocaleString()} KES</span>
                              <button
                                onClick={() => setDbState(prev => ({
                                  ...prev,
                                  shopping_cart_items: prev.shopping_cart_items.filter(i => i.id !== item.id)
                                }))}
                                className="text-rose-500 hover:text-rose-700 cursor-pointer"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    {dbState.shopping_cart_items.filter(i => i.cart_id === (dbState.shopping_carts.find(c => c.buyer_id === selectedBuyer.id)?.id || '')).length === 0 && (
                      <p className="text-center text-slate-400 text-xs py-8">Your cart is empty. Add catalog products below.</p>
                    )}
                  </div>
                </div>

                {/* Add to Cart Catalog */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4">
                  <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Product Catalogue</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {dbState.merchant_products.map(p => (
                      <div key={p.id} className="p-3 border border-slate-100 rounded-xl flex justify-between items-center text-xs hover:border-slate-300">
                        <div className="flex flex-col gap-1">
                          <span className="font-bold text-slate-800">{p.name}</span>
                          <span className="text-slate-500 font-bold">{p.price.toLocaleString()} KES</span>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedProductForCart(p.id);
                            // Auto triggering cart add
                            setTimeout(() => {
                              setSelectedProductForCart(p.id);
                              // We will let the user select and choose quantity
                            }, 50);
                          }}
                          className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                        >
                          Select
                        </button>
                      </div>
                    ))}
                  </div>

                  {selectedProductForCart && (
                    <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-center justify-between gap-4 mt-2">
                      <div className="text-xs text-slate-700 font-semibold">
                        Adding: {dbState.merchant_products.find(p => p.id === selectedProductForCart)?.name}
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="number"
                          min="1"
                          value={cartQuantity}
                          onChange={(e) => setCartQuantity(parseInt(e.target.value) || 1)}
                          className="w-14 p-1.5 border border-slate-200 rounded-lg text-xs text-center font-bold"
                        />
                        <button
                          onClick={handleAddToCart}
                          className="bg-slate-900 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-800 cursor-pointer"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Reservations Engine Panel */}
              <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                    <Award className="h-4 w-4 text-indigo-600" /> Reserve & Hold Stock
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">Locks seller inventory for deposits with automated release rules.</p>
                </div>

                <div className="flex flex-col gap-4">
                  {/* Create reservation form */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Select Product to Lock</label>
                    <select
                      value={selectedProductForRes}
                      onChange={(e) => setSelectedProductForRes(e.target.value)}
                      className="p-2.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:border-slate-800"
                    >
                      <option value="">-- Choose Product --</option>
                      {dbState.merchant_products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({p.price.toLocaleString()} KES)</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Deposit Amount (KES)</label>
                    <input
                      type="number"
                      value={resDeposit}
                      onChange={(e) => setResDeposit(e.target.value)}
                      className="p-2.5 border border-slate-200 rounded-lg text-xs font-mono"
                    />
                  </div>

                  <button
                    onClick={handleCreateReservation}
                    disabled={!selectedProductForRes}
                    className="w-full bg-slate-900 disabled:opacity-50 text-white py-2.5 rounded-lg text-xs font-bold hover:bg-slate-800 cursor-pointer"
                  >
                    Lock Inventory Slot
                  </button>
                </div>

                {/* List active reservations */}
                <div className="border-t border-slate-100 pt-4 flex flex-col gap-3">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Locked Inventory Slots</h4>
                  {selectedReservations.map(res => {
                    const prod = dbState.merchant_products.find(p => p.id === res.product_id);
                    return (
                      <div key={res.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-800">{prod ? prod.name : 'Stock Product'}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            res.status === 'Active' ? 'bg-indigo-50 text-indigo-700 animate-pulse' : 'bg-slate-200 text-slate-500'
                          }`}>
                            {res.status}
                          </span>
                        </div>
                        <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                          <span>Paid: {res.reservation_amount.toLocaleString()} KES</span>
                          <span>Due: {res.outstanding_balance.toLocaleString()} KES</span>
                        </div>
                        <div className="text-[10px] text-slate-400 border-t border-slate-100/50 pt-1 flex justify-between items-center">
                          <span>Expires: {new Date(res.expiry_date).toLocaleDateString()}</span>
                          {res.status === 'Active' && (
                            <button
                              onClick={() => {
                                setDbState(prev => ({
                                  ...prev,
                                  buyer_reservations: prev.buyer_reservations.map(r => 
                                    r.id === res.id ? { 
                                      ...r, 
                                      expiry_date: new Date(new Date(r.expiry_date).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                                      updated_at: new Date().toISOString()
                                    } : r
                                  )
                                }));
                                handleSendNotification("Reservation Extension Approved", `SLA period extended by +7 days for slot ${res.id}`);
                              }}
                              className="text-indigo-600 font-bold hover:underline cursor-pointer"
                            >
                              Extend (+7d)
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {selectedReservations.length === 0 && (
                    <p className="text-center text-slate-400 text-[10px] py-4">No locked slots found for this buyer.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ORDERS & RETURNS */}
          {activeTab === 'orders' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-6" id="bms_tab_orders">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Shopper Purchase Ledgers</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Comprehensive audit trail of transaction lifecycles, cancellations, and partial returns.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-bold">
                      <th className="py-3 px-3">Order ID</th>
                      <th className="py-3 px-3">Merchant</th>
                      <th className="py-3 px-3">Order Status</th>
                      <th className="py-3 px-3">Safe Escrow State</th>
                      <th className="py-3 px-3">Total Cost</th>
                      <th className="py-3 px-3">Transaction Date</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrders.map(order => {
                      const merchant = dbState.merchants.find(m => m.id === order.merchant_id);
                      return (
                        <tr key={order.id} className="border-b border-slate-100 text-slate-600 hover:bg-slate-50/50">
                          <td className="py-3.5 px-3 font-mono text-[11px] text-slate-800 font-bold">#{order.id}</td>
                          <td className="py-3.5 px-3">{merchant ? merchant.name : 'Safe Buy Partner'}</td>
                          <td className="py-3.5 px-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              order.order_status === 'Delivered' ? 'bg-emerald-50 text-emerald-700' :
                              order.order_status === 'Processing' ? 'bg-amber-50 text-amber-700' :
                              'bg-indigo-50 text-indigo-700'
                            }`}>
                              {order.order_status}
                            </span>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="inline-flex items-center gap-1 font-bold text-[10px] text-indigo-600">
                              <Shield className="h-3 w-3" />
                              {order.escrow_status}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 font-bold text-slate-800">{order.total_amount.toLocaleString()} KES</td>
                          <td className="py-3.5 px-3 text-slate-400">{new Date(order.created_at).toLocaleDateString()}</td>
                          <td className="py-3.5 px-3 text-right">
                            <div className="flex justify-end gap-2">
                              {order.order_status !== 'Delivered' && order.order_status !== 'Cancelled' && (
                                <button
                                  onClick={() => {
                                    setDbState(prev => ({
                                      ...prev,
                                      buyer_orders: prev.buyer_orders.map(o => 
                                        o.id === order.id ? { ...o, order_status: 'Cancelled', escrow_status: 'Refunded' } : o
                                      )
                                    }));
                                    handleSendNotification("Order Cancelled", `Refund initiated for Order #${order.id}`);
                                  }}
                                  className="text-[10px] font-bold text-rose-600 hover:bg-rose-50 px-2 py-1 rounded border border-rose-100 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              )}
                              {order.order_status === 'Delivered' && (
                                <button
                                  onClick={() => {
                                    const refundId = `refund-${Date.now().toString().slice(-6)}`;
                                    const refund: BuyerRefund = {
                                      id: refundId,
                                      buyer_id: selectedBuyer.id,
                                      order_id: order.id,
                                      wallet_transaction_id: null,
                                      amount: order.total_amount * 0.5, // 50% partial return simulation
                                      refund_status: 'Pending',
                                      reason: 'Authorized retail return claim initiated from panel.',
                                      processed_at: null,
                                      created_at: new Date().toISOString(),
                                      updated_at: new Date().toISOString()
                                    };
                                    setDbState(prev => ({
                                      ...prev,
                                      buyer_refunds: [refund, ...prev.buyer_refunds]
                                    }));
                                    alert("Partial return refund logged for compliance approval.");
                                  }}
                                  className="text-[10px] font-bold text-indigo-600 hover:bg-indigo-50 px-2 py-1 rounded border border-indigo-100 cursor-pointer"
                                >
                                  Request Return
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {selectedOrders.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center text-slate-400 py-8">No transactional purchase ledgers found on this account.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: DISPUTE MEDIATION */}
          {activeTab === 'disputes' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="bms_tab_disputes">
              {/* Disputes Selector list */}
              <div className="lg:col-span-1 border-r border-slate-100 pr-0 lg:pr-6 flex flex-col gap-3">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Safe Buy Claims & Cases</h4>
                {selectedDisputes.map(disp => (
                  <div
                    key={disp.id}
                    onClick={() => setActiveDisputeId(disp.id)}
                    className={`p-3 border rounded-xl cursor-pointer transition-all ${
                      activeDisputeId === disp.id 
                        ? 'border-slate-800 bg-slate-50' 
                        : 'border-slate-100 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-800">Case ID: {disp.id.slice(0, 10)}...</span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        disp.dispute_status === 'Open' ? 'bg-red-50 text-red-700 animate-pulse' : 'bg-slate-200 text-slate-500'
                      }`}>
                        {disp.dispute_status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-2 truncate">"{disp.reason}"</p>
                  </div>
                ))}
                {selectedDisputes.length === 0 && (
                  <p className="text-center text-xs text-slate-400 py-8">No active claims filed by this shopper.</p>
                )}
              </div>

              {/* Dispute Conversation & Arbitration controls */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                {activeDisputeId ? (
                  (() => {
                    const disputeObj = dbState.buyer_disputes.find(d => d.id === activeDisputeId);
                    if (!disputeObj) return null;
                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Thread Messaging */}
                        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4">
                          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Mediation Chat Trail</h4>
                          <div className="flex flex-col gap-3 h-[250px] overflow-y-auto border border-slate-100 bg-slate-50/50 p-3 rounded-xl scrollbar-thin">
                            {dbState.buyer_dispute_messages
                              .filter(m => m.dispute_id === activeDisputeId)
                              .map(msg => (
                                <div key={msg.id} className={`flex flex-col max-w-[80%] p-2.5 rounded-xl text-xs leading-relaxed ${
                                  msg.sender_type === 'Buyer' 
                                    ? 'bg-slate-800 text-white self-end' 
                                    : msg.sender_type === 'System'
                                    ? 'bg-indigo-50 border border-indigo-100 text-indigo-700 self-center text-center font-sans'
                                    : 'bg-white border border-slate-200 text-slate-700 self-start'
                                }`}>
                                  <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block mb-1">
                                    {msg.sender_type} • {new Date(msg.created_at).toLocaleTimeString()}
                                  </span>
                                  <p>{msg.message}</p>
                                </div>
                              ))}
                          </div>

                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Write mediation feedback..."
                              value={newDisputeMessage}
                              onChange={(e) => setNewDisputeMessage(e.target.value)}
                              className="flex-1 p-2 border border-slate-200 rounded-lg text-xs"
                            />
                            <button
                              onClick={handleSendDisputeMessage}
                              className="bg-slate-900 text-white px-3.5 py-2 rounded-lg text-xs font-bold"
                            >
                              Send
                            </button>
                          </div>
                        </div>

                        {/* Arbitration Control Panel */}
                        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4">
                          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1 text-red-600">
                            <ShieldAlert className="h-4 w-4" /> Operations Arbitration Desk
                          </h4>
                          <p className="text-[11px] text-slate-400">Staff override power to resolve claims and reverse escrow holdings.</p>

                          {disputeObj.dispute_status === 'Open' ? (
                            <div className="flex flex-col gap-3.5 mt-2">
                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Decision Outcome</label>
                                <select
                                  value={arbitrationDecision}
                                  onChange={(e) => setArbitrationDecision(e.target.value as any)}
                                  className="p-2 border border-slate-200 rounded-lg text-xs bg-white font-semibold"
                                >
                                  <option value="Refund_Full">Refund Full Escrow to Buyer</option>
                                  <option value="Refund_Partial">Refund Partial Escrow</option>
                                  <option value="Payout_Merchant">Release Escrow to Merchant</option>
                                  <option value="Dismissed">Dismiss Claim (Abuse Flagged)</option>
                                </select>
                              </div>

                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Refund Amount (KES)</label>
                                <input
                                  type="number"
                                  value={arbitrationAmount}
                                  onChange={(e) => setArbitrationAmount(e.target.value)}
                                  className="p-2 border border-slate-200 rounded-lg text-xs font-mono font-bold"
                                />
                              </div>

                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Resolution Memorandum</label>
                                <textarea
                                  placeholder="Document detailed reasoning for dispute resolution audits..."
                                  value={arbitrationReason}
                                  onChange={(e) => setArbitrationReason(e.target.value)}
                                  rows={3}
                                  className="p-2 border border-slate-200 rounded-lg text-xs"
                                />
                              </div>

                              <button
                                onClick={handleResolveDispute}
                                className="w-full bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-lg text-xs font-bold cursor-pointer"
                              >
                                Commit Arbitrator Decision
                              </button>
                            </div>
                          ) : (
                            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-600 flex flex-col gap-2 mt-4">
                              <p className="font-bold text-slate-800">Case is Closed</p>
                              <p className="italic">"{disputeObj.resolution_notes || 'No notes archived.'}"</p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                    Please select an active claim thread from the list.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: TRUST & RATINGS */}
          {activeTab === 'trust' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="bms_tab_trust">
              {/* Trust scorecard */}
              <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-5">
                <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                  <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Dynamic Trust Score</h3>
                  <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">Recalculating...</span>
                </div>

                {(() => {
                  const trust = dbState.buyer_trust_scores.find(t => t.buyer_id === selectedBuyer.id);
                  if (!trust) return <p className="text-xs text-slate-400">No trust score ledger initialized.</p>;
                  return (
                    <div className="flex flex-col gap-4">
                      {/* Circle Gauge mock */}
                      <div className="h-32 w-32 rounded-full border-4 border-slate-800 flex flex-col items-center justify-center self-center gap-1 bg-slate-50 relative">
                        <span className="text-3xl font-extrabold text-slate-800">{trust.trust_score}%</span>
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Trust Standing</span>
                      </div>

                      {/* Stat parameters */}
                      <div className="grid grid-cols-2 gap-2.5 text-xs font-mono mt-2">
                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100/50">
                          <span className="text-[10px] text-slate-400 block">Orders Done</span>
                          <span className="font-bold text-slate-800">{trust.total_purchases}</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100/50">
                          <span className="text-[10px] text-slate-400 block">Cancellations</span>
                          <span className="font-bold text-slate-800">{trust.cancelled_orders}</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100/50">
                          <span className="text-[10px] text-slate-400 block">Failed Payments</span>
                          <span className="font-bold text-slate-800">{trust.failed_payments}</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100/50">
                          <span className="text-[10px] text-slate-400 block">Abuse Flags</span>
                          <span className="font-bold text-slate-800 text-rose-600">{trust.abuse_flags}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRecalculateTrust(selectedBuyer.id)}
                        className="w-full border border-slate-200 hover:bg-slate-50 text-slate-800 py-2 rounded-lg text-xs font-semibold mt-2 cursor-pointer"
                      >
                        Force Ledger Recalculation
                      </button>
                    </div>
                  );
                })()}
              </div>

              {/* Product Reviews & Warnings lists */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-4">
                  <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Configured Product Reviews</h3>
                  <div className="flex flex-col gap-3">
                    {dbState.buyer_reviews
                      .filter(r => r.buyer_id === selectedBuyer.id)
                      .map(rev => {
                        const prod = dbState.merchant_products.find(p => p.id === rev.product_id);
                        return (
                          <div key={rev.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs flex flex-col gap-1.5">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-slate-800">{prod ? prod.name : 'Safe Buy product'}</span>
                              <div className="flex text-amber-400 gap-0.5">
                                {Array.from({ length: rev.rating }).map((_, i) => <Star key={i} className="h-3 w-3 fill-current" />)}
                              </div>
                            </div>
                            <p className="text-slate-600">"{rev.comment}"</p>
                            <div className="text-[10px] text-slate-400 flex justify-between">
                              <span>Published: {new Date(rev.created_at).toLocaleDateString()}</span>
                              {rev.is_verified_purchase && <span className="text-emerald-600 font-bold flex items-center gap-0.5">Verified Purchase</span>}
                            </div>
                          </div>
                        );
                      })}
                    {dbState.buyer_reviews.filter(r => r.buyer_id === selectedBuyer.id).length === 0 && (
                      <p className="text-center text-slate-400 text-xs py-6">No product reviews configured for this buyer.</p>
                    )}
                  </div>
                </div>

                {/* Warnings */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Compliance Warning History</h3>
                    <button
                      onClick={() => {
                        const warningId = `warn-${Date.now()}`;
                        const warn: BuyerWarningHistory = {
                          id: warningId,
                          buyer_id: selectedBuyer.id,
                          warning_level: 'Medium',
                          reason: 'Repetitive unsubstantiated SLA cancellations detected within 48h.',
                          issued_by: 'user-compliance',
                          created_at: new Date().toISOString(),
                          updated_at: new Date().toISOString()
                        };
                        setDbState(prev => ({
                          ...prev,
                          buyer_warning_history: [warn, ...prev.buyer_warning_history]
                        }));
                        setTimeout(() => handleRecalculateTrust(selectedBuyer.id), 200);
                      }}
                      className="text-[10px] text-rose-700 bg-rose-50 border border-rose-100 px-2 py-1 rounded font-bold cursor-pointer"
                    >
                      Issue warning
                    </button>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {dbState.buyer_warning_history
                      .filter(w => w.buyer_id === selectedBuyer.id)
                      .map(warn => (
                        <div key={warn.id} className="p-3 border border-red-100 bg-red-50/50 rounded-xl text-xs flex justify-between items-start">
                          <div className="flex flex-col gap-1">
                            <span className="font-bold text-red-800">Warning Level: {warn.warning_level}</span>
                            <p className="text-slate-600 mt-0.5">"{warn.reason}"</p>
                            <span className="text-[10px] text-slate-400">Issued at: {new Date(warn.created_at).toLocaleString()}</span>
                          </div>
                          <span className="text-[9px] font-mono text-slate-400 uppercase font-bold">Ref: {warn.id.slice(0, 8)}</span>
                        </div>
                      ))}
                    {dbState.buyer_warning_history.filter(w => w.buyer_id === selectedBuyer.id).length === 0 && (
                      <p className="text-center text-slate-400 text-xs py-6">No compliance watch warnings on this account.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: BUSINESS INTELLIGENCE */}
          {activeTab === 'bi' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="bms_tab_bi">
              {/* Predictive CLV Card */}
              <div className="lg:col-span-1 bg-slate-900 text-white rounded-2xl p-6 flex flex-col gap-6">
                <div>
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-teal-400">Predictive Intelligence Models</h3>
                  <p className="text-xs text-slate-400 mt-1">Machine Learning models calculating Customer Lifetime Value & Retention churn risk.</p>
                </div>

                {(() => {
                  const clv = dbState.buyer_lifetime_value.find(l => l.buyer_id === selectedBuyer.id);
                  if (!clv) return <p className="text-xs text-slate-400">No BI telemetry mappings compiled for guest shopper.</p>;
                  return (
                    <div className="flex flex-col gap-6">
                      <div className="flex flex-col gap-1 bg-slate-800 p-4 rounded-xl border border-slate-700">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Predictive CLV Score</span>
                        <p className="text-3xl font-extrabold text-teal-400 font-mono">{clv.clv_score.toLocaleString()} KES</p>
                        <span className="text-[11px] text-slate-400 mt-1">Estimate of total net-profit value generated over entire duration.</span>
                      </div>

                      <div className="grid grid-cols-2 gap-3.5">
                        <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700 text-xs">
                          <span className="text-[10px] text-slate-400 block mb-1">Retention Index</span>
                          <span className="text-lg font-bold text-emerald-400 font-mono">{clv.retention_score}%</span>
                        </div>
                        <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700 text-xs">
                          <span className="text-[10px] text-slate-400 block mb-1">Churn Probability</span>
                          <span className="text-lg font-bold text-red-400 font-mono">{clv.churn_probability}%</span>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-400 border-t border-slate-800 pt-4">
                        <p className="font-semibold text-slate-300">Model Classification Recommendation:</p>
                        <p className="mt-1">
                          {clv.clv_score > 500000 
                            ? "VIP Corporate Account: Schedule monthly priority logistics courier slots." 
                            : "Standard Consumer: Eligible for personalized welcome and loyalty vouchers."}
                        </p>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Dynamic Recharts charts */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Categorized Spends */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-4">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Spent share by Category</h4>
                    <div className="h-48 w-full">
                      {spendingPatternsData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={spendingPatternsData}
                              cx="50%"
                              cy="50%"
                              innerRadius={50}
                              outerRadius={70}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {spendingPatternsData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => `${value.toLocaleString()} KES`} />
                            <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: 10 }} />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="h-full flex items-center justify-center text-slate-400 text-xs">No spending distribution data compiled.</div>
                      )}
                    </div>
                  </div>

                  {/* Monthly Trend */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-4">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Shopper Purchase volume trend</h4>
                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={purchaseStatsData}>
                          <defs>
                            <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#0f172a" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#0f172a" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 10 }} />
                          <Tooltip formatter={(value) => `${value.toLocaleString()} KES`} />
                          <Area type="monotone" dataKey="spend" stroke="#0f172a" strokeWidth={2} fillOpacity={1} fill="url(#colorSpend)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Conversion Pipelines table */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Conversion & Retention Pipeline</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 font-bold">
                          <th className="py-2">Buyer</th>
                          <th className="py-2">Cart Additions</th>
                          <th className="py-2">Checkouts Initiated</th>
                          <th className="py-2">Checkouts Completed</th>
                          <th className="py-2">Sales Funnel Conversion Rate</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dbState.buyer_conversion_metrics.map(m => {
                          const prof = dbState.buyer_profiles.find(p => p.buyer_id === m.buyer_id);
                          return (
                            <tr key={m.buyer_id} className="border-b border-slate-50 text-slate-600">
                              <td className="py-2.5 font-bold text-slate-800">{prof ? `${prof.first_name} ${prof.last_name}` : 'Shopper'}</td>
                              <td className="py-2.5">{m.cart_additions} items</td>
                              <td className="py-2.5">{m.checkouts_initiated} starts</td>
                              <td className="py-2.5">{m.checkouts_completed} checkouts</td>
                              <td className="py-2.5 font-mono font-bold text-indigo-700">{m.conversion_rate.toFixed(2)}%</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* MODAL WINDOW FOR ADDING NEW BUYER */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
              <h3 className="font-bold text-sm">Onboard New Shopper / Account</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleOnboardBuyer} className="p-5 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">First Name</label>
                  <input
                    type="text"
                    required
                    value={newBuyer.firstName}
                    onChange={(e) => setNewBuyer(prev => ({ ...prev, firstName: e.target.value }))}
                    className="p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Last Name</label>
                  <input
                    type="text"
                    required
                    value={newBuyer.lastName}
                    onChange={(e) => setNewBuyer(prev => ({ ...prev, lastName: e.target.value }))}
                    className="p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Email</label>
                  <input
                    type="email"
                    required
                    value={newBuyer.email}
                    onChange={(e) => setNewBuyer(prev => ({ ...prev, email: e.target.value }))}
                    className="p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Mobile Number</label>
                  <input
                    type="text"
                    required
                    placeholder="+254..."
                    value={newBuyer.phone}
                    onChange={(e) => setNewBuyer(prev => ({ ...prev, phone: e.target.value }))}
                    className="p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Buyer Classification</label>
                <select
                  value={newBuyer.buyerType}
                  onChange={(e) => setNewBuyer(prev => ({ ...prev, buyerType: e.target.value as any }))}
                  className="p-2 border border-slate-200 rounded-lg text-xs bg-white"
                >
                  <option value="Guest">Guest Buyer</option>
                  <option value="Registered">Registered Retail Buyer</option>
                  <option value="Corporate">Corporate Enterprise Buyer</option>
                  <option value="Institutional">Institutional Buyer</option>
                </select>
              </div>

              {(newBuyer.buyerType === 'Corporate' || newBuyer.buyerType === 'Institutional') && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Corporate Name</label>
                    <input
                      type="text"
                      required
                      value={newBuyer.companyName}
                      onChange={(e) => setNewBuyer(prev => ({ ...prev, companyName: e.target.value }))}
                      className="p-2 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Tax PIN / ID</label>
                    <input
                      type="text"
                      required
                      value={newBuyer.taxId}
                      onChange={(e) => setNewBuyer(prev => ({ ...prev, taxId: e.target.value }))}
                      className="p-2 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Initial deposit (KES)</label>
                  <input
                    type="number"
                    value={newBuyer.initialDeposit}
                    onChange={(e) => setNewBuyer(prev => ({ ...prev, initialDeposit: e.target.value }))}
                    className="p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">City</label>
                  <input
                    type="text"
                    value={newBuyer.city}
                    onChange={(e) => setNewBuyer(prev => ({ ...prev, city: e.target.value }))}
                    className="p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 mt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  Confirm Onboarding
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
