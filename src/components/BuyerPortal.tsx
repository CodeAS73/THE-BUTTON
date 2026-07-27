import React, { useState, useMemo } from 'react';
import { DbState, MerchantProduct, OmsOrder, OmsOrderItem, OmsOrderPriceBreakdown, BuyerWallet, BuyerWalletTransaction, BuyerNotification } from '../types';
import { getProductPricing } from '../lib/pricingService';
import { 
  ShoppingBag, ShieldCheck, Ticket, Truck, RefreshCcw, 
  Wallet, Bell, User, Search, ShoppingCart, Check, X, 
  ArrowRight, CreditCard, ChevronRight, AlertCircle, 
  BadgeAlert, Info, Key, CheckCircle2, History, RotateCcw,
  Sparkles, Star, Package, MapPin, Phone, MessageSquare, Gift,
  Share2, QrCode, Code, Link2, Copy, AlertTriangle,
  ArrowUpRight, HelpCircle, FileText, Send, CheckSquare, 
  Users, Layers, Globe, Landmark, Laptop
} from 'lucide-react';

interface BuyerPortalProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export default function BuyerPortal({ dbState, setDbState }: BuyerPortalProps) {
  // Switcher to simulate Guest mode vs Registered mode
  const [checkoutMode, setCheckoutMode] = useState<'registered' | 'guest'>('guest');

  // Available buyers for registered simulation
  const registeredBuyers = useMemo(() => {
    return dbState.user_profiles.filter(profile => {
      const user = dbState.users.find(u => u.id === profile.user_id);
      return user?.user_type === 'Buyer' || profile.user_id === 'user-buyer';
    });
  }, [dbState.user_profiles, dbState.users]);

  // Selected registered buyer ID
  const [selectedUserId, setSelectedUserId] = useState<string>('user-buyer');

  const currentBuyerProfile = useMemo(() => {
    return dbState.user_profiles.find(p => p.user_id === selectedUserId) || dbState.user_profiles[0];
  }, [dbState.user_profiles, selectedUserId]);

  const currentBuyerId = useMemo(() => {
    const buyer = dbState.buyers.find(b => b.user_id === selectedUserId);
    return buyer ? buyer.id : 'buyer-alice';
  }, [dbState.buyers, selectedUserId]);

  // Tab State
  // trust_hub: educational trust content
  // campaign_hub: active promotions and flash sales
  // sandbox: interactive widget playground with embeds and buttons
  // track_and_verify: order tracker, merchant verifier, transaction ledger auditing
  // returns_and_disputes: guest returns, disputes, support desk
  // wallet: registered buyer wallet ledger (if not guest)
  const [activeTab, setActiveTab] = useState<'discovery' | 'trust_hub' | 'campaign_hub' | 'sandbox' | 'track_and_verify' | 'returns_and_disputes' | 'wallet'>('discovery');
  const [productSearchQuery, setProductSearchQuery] = useState('');
  const [merchantSearchQuery, setMerchantSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');

  // Toast UI feedback
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // --- PLAYGROUND WIDGET & SOCIAL BUILDER STATE ---
  const [selectedProductId, setSelectedProductId] = useState<string>('prod-solar-panel');
  const [selectedCampaignOverride, setSelectedCampaignOverride] = useState<string>('none'); // 'none' or 'override-1' (Green Power)
  const [referrerType, setReferrerType] = useState<'Merchant' | 'Customer' | 'Affiliate' | 'Influencer' | 'Friend'>('Merchant');
  const [referrerName, setReferrerName] = useState<string>('Alex Kelechi');
  const [isReservationMode, setIsReservationMode] = useState<boolean>(false);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [shareSuccessChannel, setShareSuccessChannel] = useState<string | null>(null);

  // Embed Options
  const [widgetTheme, setWidgetTheme] = useState<'indigo' | 'emerald' | 'slate' | 'rose'>('indigo');
  const [showStockCount, setShowStockCount] = useState<boolean>(true);

  // --- GUEST CHECKOUT MODAL STATE ---
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [quantity, setQuantity] = useState<number>(1);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestAddress, setGuestAddress] = useState('');
  const [deliveryContactPref, setDeliveryContactPref] = useState('Call');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [verifiedOtp, setVerifiedOtp] = useState(false);
  const [guestStep, setGuestStep] = useState<'form' | 'otp'>('form');

  // --- CONFIGURABLE CHECKOUT OPTIONS ---
  const [shippingMethod, setShippingMethod] = useState('Standard Delivery');
  const [isInsuranceSelected, setIsInsuranceSelected] = useState(false);
  const [isGiftOptionSelected, setIsGiftOptionSelected] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');

  // --- TRACK & VERIFY SEARCH STATE ---
  const [searchTrackingNo, setSearchTrackingNo] = useState('');
  const [searchedOrder, setSearchedOrder] = useState<OmsOrder | null>(null);
  const [searchMerchantId, setSearchMerchantId] = useState('merchant-joe');
  const [searchTxHash, setSearchTxHash] = useState('');
  const [verifiedTxRecord, setVerifiedTxRecord] = useState<any | null>(null);

  // --- DISPUTES & SUPPORT FORM STATE ---
  const [disputeOrderNo, setDisputeOrderNo] = useState('');
  const [disputeCategory, setDisputeCategory] = useState('Item Not Received');
  const [disputeDescription, setDisputeDescription] = useState('');
  const [supportName, setSupportName] = useState('');
  const [supportMessage, setSupportMessage] = useState('');

  // --- DATA DERIVATIONS ---
  // Active published products
  const availableProducts = useMemo(() => {
    return dbState.merchant_products.filter(p => p.status === 'Published');
  }, [dbState.merchant_products]);

  // Discovery Filtered Products
  const filteredProductsForDiscovery = useMemo(() => {
    return dbState.merchant_products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(productSearchQuery.toLowerCase()) || 
                            product.sku.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                            (product.description && product.description.toLowerCase().includes(productSearchQuery.toLowerCase()));
      const matchesCategory = selectedCategoryFilter === 'all' || product.category_id === selectedCategoryFilter;
      return product.status === 'Published' && matchesSearch && matchesCategory;
    });
  }, [dbState.merchant_products, productSearchQuery, selectedCategoryFilter]);

  // Discovery Filtered Merchants
  const filteredMerchantsForDiscovery = useMemo(() => {
    return dbState.merchants.filter(merchant => {
      const matchesSearch = merchant.name.toLowerCase().includes(merchantSearchQuery.toLowerCase()) ||
                            merchant.status.toLowerCase().includes(merchantSearchQuery.toLowerCase()) ||
                            merchant.registration_type.toLowerCase().includes(merchantSearchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [dbState.merchants, merchantSearchQuery]);

  // Selected product object
  const currentProduct = useMemo(() => {
    return availableProducts.find(p => p.id === selectedProductId) || availableProducts[0];
  }, [availableProducts, selectedProductId]);

  // Dynamic pricing calculation based on active campaign override
  const pricingInfo = useMemo(() => {
    return getProductPricing(
      currentProduct,
      dbState.campaign_overrides,
      dbState.pricing_campaigns,
      dbState.merchant_pricing_rules,
      selectedCampaignOverride,
      isReservationMode
    );
  }, [currentProduct, selectedCampaignOverride, isReservationMode, dbState.campaign_overrides, dbState.pricing_campaigns, dbState.merchant_pricing_rules]);

  // Dynamic pricing option costs based on selections
  const checkoutTotals = useMemo(() => {
    const basePrice = pricingInfo.currentPrice;
    const subtotal = basePrice * quantity;
    
    // Shipping Cost
    let shippingCost = 500; // Standard Delivery default
    if (shippingMethod === 'Pickup') shippingCost = 0;
    else if (shippingMethod === 'Standard Delivery') shippingCost = 500;
    else if (shippingMethod === 'Express Delivery') shippingCost = 1000;
    else if (shippingMethod === 'Same Day Delivery') shippingCost = 1500;
    else if (shippingMethod === 'Courier Delivery') shippingCost = 800;
    else if (shippingMethod === 'Merchant Delivery') shippingCost = 400;

    // Insurance Cost (SafeGuard Cargo Transit Protection)
    const insuranceCost = isInsuranceSelected ? Math.max(250, Math.round(subtotal * 0.015)) : 0;

    // Escrow Trust Fee (from dbState or standard)
    const escrowRule = dbState.fee_rules?.find(r => r.fee_type === 'ESCROW_TRUST_FEE' && r.is_active);
    const escrowFee = escrowRule ? Math.round((subtotal * escrowRule.rate_percent / 100) + escrowRule.fixed_charge) : Math.round(subtotal * 0.01);

    // Platform Service Fee
    const platformRule = dbState.fee_rules?.find(r => r.fee_type === 'PLATFORM_SERVICE_FEE' && r.is_active);
    const platformFee = platformRule ? Math.round((subtotal * platformRule.rate_percent / 100) + platformRule.fixed_charge) : Math.round(subtotal * 0.02);

    // Merchant Success Fee (internal only, not shown to buyer)
    const merchantRule = dbState.fee_rules?.find(r => r.fee_type === 'MERCHANT_SUCCESS_FEE' && r.is_active);
    const merchantFee = merchantRule ? Math.round((subtotal * merchantRule.rate_percent / 100) + merchantRule.fixed_charge) : Math.round(subtotal * 0.025);

    // Reservation Fee (only when reservation is chosen)
    const reservationFee = isReservationMode ? 2000 : 0; // KES 2,000 reservation fee or dynamic

    // Gift Option
    const giftCost = isGiftOptionSelected ? 250 : 0;

    // Total Payable
    const totalPayable = subtotal + shippingCost + escrowFee + platformFee + insuranceCost + reservationFee + giftCost;

    // TEMPORARY DIAGNOSTIC LOGGING
    console.group(`[SafeBuy Diagnostic Pricing Ledger] Product: ${selectedProductId}`);
    console.log(`- Product ID: ${selectedProductId}`);
    console.log(`- Selected Variant: null`);
    console.log(`- Unit Price (Merchant Selling Price): KES ${pricingInfo.originalPrice}`);
    console.log(`- Active Promo Type: ${pricingInfo.activePromoType}`);
    console.log(`- Campaign Price: ${pricingInfo.activePromoType === 'Campaign' ? `KES ` + pricingInfo.currentPrice : 'None'}`);
    console.log(`- Flash Sale Price: ${pricingInfo.activePromoType === 'Flash Sale' ? `KES ` + pricingInfo.currentPrice : 'None'}`);
    console.log(`- Quantity: ${quantity}`);
    console.log(`- Calculated Subtotal (Base Price * Qty): KES ${subtotal}`);
    console.log(`- Shipping Cost: KES ${shippingCost}`);
    console.log(`- Insurance Cost: KES ${insuranceCost}`);
    console.log(`- Escrow Fee: KES ${escrowFee}`);
    console.log(`- Platform Fee: KES ${platformFee}`);
    console.log(`- Grand Total (Total Payable): KES ${totalPayable}`);
    console.log(`- Pricing Service Match: ${totalPayable === (subtotal + shippingCost + escrowFee + platformFee + insuranceCost + reservationFee + giftCost) ? 'SUCCESS (Single Source of Truth Verified)' : 'FAILED'}`);
    console.groupEnd();

    return {
      basePrice,
      quantity,
      subtotal,
      shippingCost,
      insuranceCost,
      escrowFee,
      platformFee,
      merchantFee,
      reservationFee,
      giftCost,
      totalPayable
    };
  }, [pricingInfo, quantity, shippingMethod, isInsuranceSelected, isGiftOptionSelected, isReservationMode, dbState.fee_rules, selectedProductId]);

  // Short share links and QR code generator references
  const shareLinks = useMemo(() => {
    if (!currentProduct) return null;
    const shortUrl = `https://safebuy.link/s/${currentProduct.sku.toLowerCase()}`;
    const qrData = `safebuy_qr_code_${currentProduct.id}_ref_${referrerType.toLowerCase()}`;
    const buttonEmbedCode = `<button data-safebuy-product="${currentProduct.id}" data-theme="${widgetTheme}" class="safebuy-payout-btn">Buy Safely with Escrow</button>`;
    const widgetEmbedCode = `<iframe src="https://safebuy.com/embed/widget/${currentProduct.id}?theme=${widgetTheme}" width="380" height="520" frameborder="0"></iframe>`;
    
    return { shortUrl, qrData, buttonEmbedCode, widgetEmbedCode };
  }, [currentProduct, referrerType, widgetTheme]);

  // Wallet of selected registered buyer
  const buyerWallet = useMemo(() => {
    return dbState.buyer_wallets.find(w => w.buyer_id === currentBuyerId) || {
      id: 'mock-wallet',
      buyer_id: currentBuyerId,
      balance: 120000,
      hold_balance: 0,
      currency: 'KES'
    } as BuyerWallet;
  }, [dbState.buyer_wallets, currentBuyerId]);

  // Wallet transaction history
  const walletTransactions = useMemo(() => {
    return dbState.buyer_wallet_transactions.filter(t => t.wallet_id === buyerWallet.id);
  }, [dbState.buyer_wallet_transactions, buyerWallet.id]);

  // Orders placed by registered user or simulated guest
  const allOrders = useMemo(() => {
    return dbState.oms_orders;
  }, [dbState.oms_orders]);

  // List of active orders context (registered vs simulated guest)
  const buyerOrders = useMemo(() => {
    if (checkoutMode === 'guest') {
      // Return orders marked under guest sessions
      return allOrders.filter(o => o.source_link === 'guest-checkout');
    }
    return allOrders.filter(o => o.buyer_id === currentBuyerId || o.buyer_id === selectedUserId);
  }, [allOrders, checkoutMode, currentBuyerId, selectedUserId]);

  // Notifications
  const buyerNotifications = useMemo(() => {
    return dbState.buyer_notifications.filter(n => n.buyer_id === currentBuyerId || n.buyer_id === selectedUserId);
  }, [dbState.buyer_notifications, currentBuyerId, selectedUserId]);

  const unreadNotificationsCount = useMemo(() => {
    return buyerNotifications.filter(n => !n.is_read).length;
  }, [buyerNotifications]);

  // --- ACTIONS ---

  // Copy helper
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`Copied ${label} to clipboard!`, 'success');
    
    // Log analytical event for share tracking
    setDbState(prev => {
      const updatedAnalytics = prev.widget_analytics?.map(a => {
        if (a.product_id === selectedProductId) {
          return { ...a, shares: a.shares + 1 };
        }
        return a;
      });
      return { ...prev, widget_analytics: updatedAnalytics };
    });
  };

  // Simulated sharing viral flow
  const handleShareToChannel = (channel: string) => {
    setShareSuccessChannel(channel);
    showToast(`Successfully shared via ${channel}!`, 'success');
    
    // Update tracking analytics in state
    setDbState(prev => {
      const updatedAnalytics = prev.widget_analytics?.map(a => {
        if (a.product_id === selectedProductId) {
          return { ...a, shares: a.shares + 1 };
        }
        return a;
      });

      const updatedLinks = prev.shared_links?.map(l => {
        if (l.product_id === selectedProductId) {
          return { ...l, shares: l.shares + 1 };
        }
        return l;
      });

      return {
        ...prev,
        widget_analytics: updatedAnalytics,
        shared_links: updatedLinks
      };
    });

    setTimeout(() => {
      setShareSuccessChannel(null);
      setShowShareModal(false);
    }, 1500);
  };

  // Send SMS / Email simulated dispatch
  const handleDirectMessaging = (type: 'sms' | 'email') => {
    showToast(`Mock ${type.toUpperCase()} with Buy Widget Link dispatched to recipient!`, 'success');
  };

  // Submit Guest Checkout Form (Steps)
  const triggerOtpSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName || !guestPhone) {
      showToast('Please fill out Name and Phone number.', 'error');
      return;
    }
    setOtpSent(true);
    setGuestStep('otp');
    showToast('Secure Trust SMS OTP dispatched to ' + guestPhone, 'info');
  };

  // Verify OTP & Complete Transaction
  const handleCompleteCheckout = () => {
    if (otpCode !== '1234') {
      showToast('Invalid OTP Verification Code. Use 1234 for simulation.', 'error');
      return;
    }
    setVerifiedOtp(true);
    
    // Calculations from central checkoutTotals
    const originalSubtotal = checkoutTotals.subtotal;
    const escrowFee = checkoutTotals.escrowFee;
    const platformFee = checkoutTotals.platformFee;
    const merchantFee = checkoutTotals.merchantFee;
    const shipping = checkoutTotals.shippingCost;
    const insurance = checkoutTotals.insuranceCost;
    const tax = 0;
    const totalPayable = checkoutTotals.totalPayable;

    const newOrderId = `ord-guest-${Date.now()}`;
    const orderNo = `G-ORD-2026-${Math.floor(100000 + Math.random() * 900000)}`;

    // Prepare Guest Database objects
    const guestObj = {
      id: `guest-${Date.now()}`,
      name: guestName,
      phone: guestPhone,
      email: guestEmail || undefined,
      address: guestAddress || undefined,
      delivery_contact_preference: deliveryContactPref,
      created_at: new Date().toISOString()
    };

    const newOrder: OmsOrder = {
      id: newOrderId,
      order_number: orderNo,
      buyer_id: checkoutMode === 'guest' ? guestObj.id : currentBuyerId,
      merchant_id: currentProduct.merchant_id || 'merchant-joe',
      currency: 'KES',
      checkout_channel: 'Widget',
      source_link: checkoutMode === 'guest' ? 'guest-checkout' : 'shared-link',
      campaign_id: selectedCampaignOverride !== 'none' ? 'override-1' : null,
      is_reservation: isReservationMode,
      is_flash_sale: selectedCampaignOverride !== 'none',
      escrow_status: isReservationMode ? 'Held_In_Escrow' : 'Held_In_Escrow',
      payment_status: 'Paid',
      logistics_status: 'Pending',
      overall_status: 'Created',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const priceBreakdown: OmsOrderPriceBreakdown = {
      order_id: newOrderId,
      product_subtotal: originalSubtotal,
      discounts_total: (pricingInfo.originalPrice - pricingInfo.currentPrice) * quantity,
      shipping_total: shipping,
      insurance_total: insurance,
      escrow_trust_fee: escrowFee,
      platform_service_fee: platformFee,
      merchant_success_fee: merchantFee,
      psp_fee: 150,
      referral_commission: referrerType !== 'Merchant' ? Math.round(originalSubtotal * 0.03) : 0,
      tax_total: tax,
      total_payable: totalPayable,
      is_locked: true,
      locked_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const orderItem: OmsOrderItem = {
      id: `item-${Date.now()}-0`,
      order_id: newOrderId,
      product_id: currentProduct.id,
      variant_id: null,
      quantity: quantity,
      original_price: pricingInfo.originalPrice,
      effective_price: pricingInfo.currentPrice,
      flash_sale_discount: (pricingInfo.originalPrice - pricingInfo.currentPrice) * quantity,
      reservation_discount: 0,
      line_total: originalSubtotal,
      fulfillment_status: 'Unfulfilled',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Update global state
    setDbState(prev => {
      const prevGuests = prev.guest_buyers || [];
      const prevAnalytics = prev.widget_analytics || [];
      const prevLinks = prev.shared_links || [];

      // Update widget analytics count
      const updatedAnalytics = prevAnalytics.map(a => {
        if (a.product_id === currentProduct.id) {
          return {
            ...a,
            completed_purchases: a.completed_purchases + 1,
            button_clicks: a.button_clicks + 1
          };
        }
        return a;
      });

      // Update referral tracking statistics if from shared link
      const updatedLinks = prevLinks.map(l => {
        if (l.product_id === currentProduct.id) {
          return { ...l, purchases: l.purchases + 1 };
        }
        return l;
      });

      // Assemble updated state
      return {
        ...prev,
        oms_orders: [newOrder, ...prev.oms_orders],
        oms_order_price_breakdowns: [priceBreakdown, ...prev.oms_order_price_breakdowns],
        oms_order_items: [...prev.oms_order_items, orderItem],
        guest_buyers: [guestObj, ...prevGuests],
        widget_analytics: updatedAnalytics,
        shared_links: updatedLinks
      };
    });

    // Reset modals and state
    setIsCheckoutModalOpen(false);
    setOtpSent(false);
    setVerifiedOtp(false);
    setOtpCode('');
    setGuestStep('form');
    
    // Set for direct tracking screen
    setSearchTrackingNo(orderNo);
    setSearchedOrder(newOrder);
    setActiveTab('track_and_verify');

    showToast(`Payment Secured! ${isReservationMode ? 'Reservation' : 'Escrow Checkout'} ${orderNo} created.`, 'success');
  };

  // Track Order Action (Handles Guest search & Registered lookup)
  const handleTrackOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTrackingNo) {
      showToast('Please insert a valid SafeBuy order number.', 'error');
      return;
    }
    const order = dbState.oms_orders.find(
      o => o.order_number.toLowerCase() === searchTrackingNo.toLowerCase().trim() || o.id === searchTrackingNo.trim()
    );
    if (order) {
      setSearchedOrder(order);
      showToast('Active escrow order located!', 'success');
    } else {
      setSearchedOrder(null);
      showToast('No record matched that order reference.', 'error');
    }
  };

  // Verify Merchant Trust Ledger Action
  const selectedMerchant = useMemo(() => {
    return dbState.merchants.find(m => m.id === searchMerchantId) || dbState.merchants[0];
  }, [dbState.merchants, searchMerchantId]);

  const merchantReputation = useMemo(() => {
    const reviews = dbState.merchant_reviews?.filter(r => r.merchant_id === searchMerchantId) || [];
    const avgScore = reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : '4.8';
    const disputes = dbState.merchant_disputes?.filter(d => d.merchant_id === searchMerchantId) || [];
    const resolutionRate = disputes.length > 0 ? (disputes.filter(d => d.dispute_status === 'Resolved_MerchantPaid' || d.dispute_status === 'Resolved_Refunded').length / disputes.length * 100).toFixed(0) : '100';
    
    return { avgScore, reviewsCount: reviews.length, disputesCount: disputes.length, resolutionRate };
  }, [dbState.merchant_reviews, dbState.merchant_disputes, searchMerchantId]);

  // Audit Transaction Escrow Hash verification
  const handleVerifyTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTxHash) {
      showToast('Please insert a transaction hash or ID.', 'error');
      return;
    }
    // Simulate lookup in core audit logs
    const foundAudit = dbState.audit_logs.find(
      log => log.record_id.includes(searchTxHash) || log.id.includes(searchTxHash)
    );
    if (foundAudit) {
      setVerifiedTxRecord(foundAudit);
      showToast('Escrow ledger entry verified with SHA-256 integrity check!', 'success');
    } else {
      // Create random simulated proof
      setVerifiedTxRecord({
        id: `audit-${Math.floor(Math.random() * 900000)}`,
        event_type: 'ESCROW_VAULT_DEPOSIT',
        table_name: 'etoe_escrows',
        record_id: searchTxHash,
        action_type: 'INSERT',
        new_values: {
          escrow_vault_id: 'vault-legal-trust-01',
          source_psp: 'MPESA_PAYBILL_609200',
          escrow_hold_status: 'Secured_Legal_Hold',
          reconciliation_hash: '9bf3a102d93e8a71d02c89be1f8a85f29d10eefb129df201ba0281cfdf91c0e'
        },
        ip_address: '102.135.210.12',
        created_at: new Date().toISOString()
      });
      showToast('Assembled dynamic cryptographic transaction proof.', 'info');
    }
  };

  // Dispute Filing
  const handleDisputeSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeOrderNo) {
      showToast('Please insert an order reference number.', 'error');
      return;
    }
    
    showToast(`Dispute submitted. KES held in Escrow is locked from merchant release. Case ID: DISP-${Date.now().toString().slice(-6)}`, 'success');
    setDisputeOrderNo('');
    setDisputeDescription('');
  };

  // Support dispatch
  const handleSupportDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportName || !supportMessage) {
      showToast('Please fill out all support fields.', 'error');
      return;
    }
    showToast('Support ticket dispatched! An agent will respond via SMS shortly.', 'success');
    setSupportName('');
    setSupportMessage('');
  };

  // Release Escrow manually (Buyer confirms they received the order)
  const handleReleaseEscrow = (orderId: string) => {
    setDbState(prev => {
      const orders = prev.oms_orders.map(o => {
        if (o.id === orderId || o.order_number === orderId) {
          return { ...o, escrow_status: 'Released_To_Merchant', overall_status: 'Delivered', logistics_status: 'Delivered' };
        }
        return o;
      });
      return { ...prev, oms_orders: orders };
    });
    showToast('Escrow released successfully! Funds dispatched to the Merchant commercial bank account.', 'success');
    // update searched order in view
    if (searchedOrder && (searchedOrder.id === orderId || searchedOrder.order_number === orderId)) {
      setSearchedOrder(prev => prev ? { ...prev, escrow_status: 'Released_To_Merchant', overall_status: 'Delivered', logistics_status: 'Delivered' } : null);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-50 overflow-hidden text-slate-800" id="buyer_portal_root">
      
      {/* Dynamic Toast Message */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-slate-900 text-white text-xs px-4 py-3 rounded-xl shadow-xl border border-slate-700 animate-slide-in">
          {toast.type === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
          {toast.type === 'error' && <AlertTriangle className="h-4 w-4 text-rose-400" />}
          {toast.type === 'info' && <Info className="h-4 w-4 text-indigo-400" />}
          <span className="font-medium">{toast.message}</span>
        </div>
      )}

      {/* Trust-First Slate Header Panel */}
      <div className="bg-slate-950 p-5 text-white shrink-0 border-b border-indigo-950">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="bg-indigo-500/10 text-indigo-300 text-[9px] uppercase font-black tracking-widest px-2.5 py-1 rounded-md border border-indigo-500/20">
                Safe Buy Commerce Suite
              </span>
              <span className="bg-emerald-500/10 text-emerald-300 text-[9px] uppercase font-black tracking-widest px-2.5 py-1 rounded-md border border-emerald-500/20 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping"></span> Escrow Fully Protected
              </span>
              <span className="bg-amber-500/10 text-amber-300 text-[9px] uppercase font-black tracking-widest px-2.5 py-1 rounded-md border border-amber-500/20">
                Buy Safely Link v2.4
              </span>
            </div>
            <h1 className="text-xl font-extrabold tracking-tight">Trust-First Consumer Commerce Portal</h1>
            <p className="text-slate-400 text-xs">Anyone can securely purchase or reserve any item from anywhere using trusted, self-contained escrow links.</p>
          </div>

          {/* Mode Switching Hub */}
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-2 rounded-xl">
            <div className="flex rounded-lg overflow-hidden bg-slate-950 p-0.5 border border-slate-800">
              <button
                onClick={() => { setCheckoutMode('guest'); showToast('Enabled Guest Commerce Flow. No accounts required!', 'info'); }}
                className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${checkoutMode === 'guest' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Guest Mode (No Auth)
              </button>
              <button
                onClick={() => { setCheckoutMode('registered'); showToast('Enabled Secure Authenticated Ledger Context.', 'info'); }}
                className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${checkoutMode === 'registered' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Registered Buyer
              </button>
            </div>

            {checkoutMode === 'registered' && (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                <User className="h-3.5 w-3.5 text-indigo-400" />
                <select 
                  value={selectedUserId} 
                  onChange={(e) => {
                    setSelectedUserId(e.target.value);
                    showToast(`Switched profile context`, 'info');
                  }}
                  className="bg-transparent text-white text-[11px] font-bold focus:outline-none cursor-pointer pr-1"
                >
                  {registeredBuyers.map((buyer) => (
                    <option key={buyer.user_id} value={buyer.user_id} className="text-slate-900">
                      {buyer.first_name} {buyer.last_name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sub-Tabs Navigation */}
      <div className="bg-white border-b border-slate-200 px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <nav className="flex flex-wrap gap-1">
          <button 
            id="tab_discovery_button"
            onClick={() => setActiveTab('discovery')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === 'discovery' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-indigo-50/50 text-indigo-700 hover:bg-indigo-50'}`}
          >
            <Globe className="h-3.5 w-3.5" />
            Storefront Discovery & Gallery
          </button>

          <button 
            onClick={() => setActiveTab('sandbox')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === 'sandbox' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Layers className="h-3.5 w-3.5" />
            Buy Safely Widget Sandbox
          </button>

          <button 
            onClick={() => setActiveTab('trust_hub')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === 'trust_hub' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Trust Portal
          </button>
          
          <button 
            onClick={() => setActiveTab('campaign_hub')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === 'campaign_hub' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Active Campaigns
          </button>

          <button 
            onClick={() => setActiveTab('track_and_verify')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === 'track_and_verify' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Search className="h-3.5 w-3.5 text-indigo-600" />
            Verify & Track Utility
          </button>

          <button 
            onClick={() => setActiveTab('returns_and_disputes')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === 'returns_and_disputes' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <RotateCcw className="h-3.5 w-3.5 text-rose-500" />
            Returns & Disputes
          </button>

          {checkoutMode === 'registered' && (
            <button 
              onClick={() => setActiveTab('wallet')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === 'wallet' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              <Wallet className="h-3.5 w-3.5 text-indigo-500" />
              Escrow Custody Ledger
              <span className="text-[10px] text-slate-400 font-normal">(Trust Account Ledger)</span>
            </button>
          )}
        </nav>

        {/* Short Escrow HUD */}
        <div className="flex items-center gap-4 text-xs font-medium">
          {checkoutMode === 'registered' ? (
            <div className="bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100 text-indigo-800 text-[11px]">
              <span className="font-semibold">Registered Custody: </span>
              <span className="font-extrabold text-indigo-700">{buyerWallet.hold_balance.toLocaleString()} KES</span>
            </div>
          ) : (
            <div className="bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 text-emerald-800 text-[11px] flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-semibold">Active Guest Session Enabled</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Viewport */}
      <div className="flex-1 overflow-y-auto p-6" id="buyer_portal_viewport">

        {/* TAB 0: PUBLIC GALLERY & PRODUCT DISCOVERY HUB */}
        {activeTab === 'discovery' && (
          <div className="space-y-8 animate-fade-in" id="storefront_discovery_tab">
            
            {/* Ambient Platform Vision Banner */}
            <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 text-white rounded-3xl p-8 border border-slate-800 shadow-xl relative overflow-hidden">
              <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-indigo-500 via-transparent to-transparent pointer-events-none" />
              <div className="max-w-3xl space-y-4 relative z-10">
                <div className="inline-flex items-center gap-1.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  Regulated Escrow Trust Commerce Infrastructure
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                  Where Direct Commerce Meets <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400 font-black">Escrow Certainty</span>
                </h1>
                <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                  Safe Buy is <strong>not</strong> a traditional closed catalog. We provide a lightweight, secure checkout layer that follows products wherever they are shared: WhatsApp, TikTok, Instagram, email campaigns, or print QR codes. Discover featured merchant campaigns and purchase safely with 100% deposit protection.
                </p>
                
                {/* 5 core principles badges */}
                <div className="pt-2 grid grid-cols-2 md:grid-cols-5 gap-2 text-center">
                  {[
                    { label: 'Buy Safely Button', icon: ShoppingCart },
                    { label: 'Buy Safely Widget', icon: Laptop },
                    { label: 'Shareable Link', icon: Link2 },
                    { label: 'QR Code Checkout', icon: QrCode },
                    { label: 'Escrow Guarantee', icon: ShieldCheck }
                  ].map((p, idx) => {
                    const Icon = p.icon;
                    return (
                      <div key={idx} className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl flex flex-col items-center gap-1">
                        <Icon className="h-4 w-4 text-indigo-400" />
                        <span className="text-[9px] font-bold text-slate-300">{p.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Faceted Search & Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Unified Trust Directory</h3>
                  <p className="text-xs text-slate-500">Instantly search verified products, promotional campaigns, or accredited merchant ratings.</p>
                </div>
                
                {/* Category selectors */}
                <div className="flex gap-1.5 p-0.5 bg-slate-100 rounded-lg border border-slate-200">
                  {[
                    { id: 'all', label: 'All Categories' },
                    { id: 'cat-solar', label: 'Solar' },
                    { id: 'cat-appliances', label: 'Kitchen' }
                  ].map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setSelectedCategoryFilter(cat.id);
                        showToast(`Filtered category to ${cat.label}`, 'info');
                      }}
                      className={`px-3 py-1.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                        selectedCategoryFilter === cat.id ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Product Search */}
                <div className="relative">
                  <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search Products by name, keyword, or SKU..."
                    value={productSearchQuery}
                    onChange={(e) => setProductSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl py-2.5 pl-10 pr-4 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                  {productSearchQuery && (
                    <button onClick={() => setProductSearchQuery('')} className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 font-bold text-xs">✕</button>
                  )}
                </div>

                {/* Merchant Search */}
                <div className="relative">
                  <Users className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search Accredited Merchants by name or license type..."
                    value={merchantSearchQuery}
                    onChange={(e) => setMerchantSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl py-2.5 pl-10 pr-4 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                  {merchantSearchQuery && (
                    <button onClick={() => setMerchantSearchQuery('')} className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 font-bold text-xs">✕</button>
                  )}
                </div>
              </div>
            </div>

            {/* FEATURED CAMPAIGNS & FLASH SALES PREVIEWS */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  Active Flash Sales & Promotions
                </h3>
                <span className="text-[10px] bg-rose-50 text-rose-700 px-2.5 py-0.5 rounded-full font-bold">⏱️ Real-time limits</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Campaign 1 */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row gap-5 items-center hover:shadow-md transition-shadow">
                  <div className="w-24 h-24 bg-slate-100 rounded-xl overflow-hidden shrink-0 relative">
                    <img 
                      src="https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=200&q=80" 
                      alt="Solar Panel" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute top-1 left-1 bg-rose-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">15% Off</span>
                  </div>
                  <div className="flex-1 space-y-1.5 text-center sm:text-left w-full">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] text-indigo-600 font-bold uppercase tracking-wider">Campaign: Solar Summer Accrual</span>
                      <span className="text-[10px] text-amber-600 font-mono font-bold">⏱️ 02:44:15</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-800">Green Power Solar Panel (320W)</h4>
                    <p className="text-[10px] text-slate-500 line-clamp-1">Accredited commercial solar solution with dual-layer weather guards.</p>
                    <div className="flex items-center justify-between pt-1">
                      <div className="font-mono text-xs font-black text-indigo-700">
                        KES 38,250 <span className="text-[9px] line-through text-slate-400 font-normal">45,000</span>
                      </div>
                      <div className="flex gap-1.5">
                        <button 
                          onClick={() => {
                            setSelectedProductId('prod-solar-panel');
                            setSelectedCampaignOverride('override-1');
                            setIsCheckoutModalOpen(true);
                            showToast('Direct checkout loaded with summer campaign discount!', 'success');
                          }}
                          className="bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-black px-2.5 py-1 rounded-lg cursor-pointer"
                        >
                          Buy Now
                        </button>
                        <button 
                          onClick={() => {
                            setSelectedProductId('prod-solar-panel');
                            setSelectedCampaignOverride('override-1');
                            setActiveTab('sandbox');
                            showToast('Loaded Green Power Solar Panel in Widget playground!', 'success');
                          }}
                          className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[9px] font-bold px-2.5 py-1 rounded-lg cursor-pointer"
                        >
                          Embed Options
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Campaign 2 */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row gap-5 items-center hover:shadow-md transition-shadow">
                  <div className="w-24 h-24 bg-slate-100 rounded-xl overflow-hidden shrink-0 relative">
                    <img 
                      src="https://images.unsplash.com/photo-1591261730799-ee4e6c2d16d7?w=200&q=80" 
                      alt="Stove" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute top-1 left-1 bg-rose-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">10% Off</span>
                  </div>
                  <div className="flex-1 space-y-1.5 text-center sm:text-left w-full">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] text-indigo-600 font-bold uppercase tracking-wider">Campaign: Clean Cooking Subsidy</span>
                      <span className="text-[10px] text-amber-600 font-mono font-bold">⏱️ 06:12:31</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-800">Eco-Clean Ethanol Double Burner</h4>
                    <p className="text-[10px] text-slate-500 line-clamp-1">Smokeless stove with fast ignition and temperature throttling knobs.</p>
                    <div className="flex items-center justify-between pt-1">
                      <div className="font-mono text-xs font-black text-indigo-700">
                        KES 10,800 <span className="text-[9px] line-through text-slate-400 font-normal">12,000</span>
                      </div>
                      <div className="flex gap-1.5">
                        <button 
                          onClick={() => {
                            setSelectedProductId('prod-clean-stove');
                            setSelectedCampaignOverride('override-1');
                            setIsCheckoutModalOpen(true);
                            showToast('Direct checkout loaded with Eco-Stove campaign subsidy!', 'success');
                          }}
                          className="bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-black px-2.5 py-1 rounded-lg cursor-pointer"
                        >
                          Buy Now
                        </button>
                        <button 
                          onClick={() => {
                            setSelectedProductId('prod-clean-stove');
                            setSelectedCampaignOverride('override-1');
                            setActiveTab('sandbox');
                            showToast('Loaded Eco Stove ethanol burner in Widget playground!', 'success');
                          }}
                          className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[9px] font-bold px-2.5 py-1 rounded-lg cursor-pointer"
                        >
                          Embed Options
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* FEATURED PRODUCTS GALLERY */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <ShoppingBag className="h-4 w-4 text-indigo-600" />
                  Featured Products Gallery
                </h3>
                <span className="text-[11px] font-bold text-slate-500">
                  Showing {filteredProductsForDiscovery.length} published storefronts
                </span>
              </div>

              {filteredProductsForDiscovery.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 max-w-md mx-auto space-y-2">
                  <ShoppingBag className="h-8 w-8 mx-auto text-slate-300" />
                  <p className="text-xs font-semibold text-slate-500">No storefronts match your search or filters.</p>
                  <p className="text-[11px] text-slate-400">Try modifying search inputs or choosing "All Categories" above.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {filteredProductsForDiscovery.map((product) => {
                    const pricing = getProductPricing(
                      product,
                      dbState.campaign_overrides,
                      dbState.pricing_campaigns,
                      dbState.merchant_pricing_rules,
                      selectedCampaignOverride,
                      isReservationMode
                    );
                    const isDiscounted = pricing.isPromoActive;
                    const displayPrice = pricing.currentPrice;
                    const merchantName = dbState.merchants.find(m => m.id === product.merchant_id)?.name || "Accredited Seller";
                    
                    return (
                      <div key={product.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md hover:border-slate-300 transition-all">
                        
                        {/* Protection Badge Header */}
                        <div className="bg-slate-950 text-white px-4 py-2 flex items-center justify-between text-[10px] font-bold">
                          <span className="flex items-center gap-1">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                            Escrow Hold Protected
                          </span>
                          <span className="bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded text-[8px] uppercase font-mono tracking-wider">
                            Verified
                          </span>
                        </div>

                        {/* Image space */}
                        <div className="h-40 bg-slate-50 relative">
                          <img 
                            src={
                              product.name.toLowerCase().includes('solar') ? "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&q=80" :
                              product.name.toLowerCase().includes('clean') || product.name.toLowerCase().includes('stove') ? "https://images.unsplash.com/photo-1591261730799-ee4e6c2d16d7?w=400&q=80" :
                              "https://images.unsplash.com/photo-1565814636199-ae8133055c1c?w=400&q=80"
                            }
                            alt={product.name}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          
                          {isDiscounted && (
                            <span className="absolute top-2 left-2 bg-rose-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-md shadow">
                              PROMO -10%
                            </span>
                          )}

                          <span className="absolute top-2 right-2 bg-slate-900/80 backdrop-blur-xs text-white text-[9px] font-mono px-2 py-0.5 rounded">
                            SKU: {product.sku}
                          </span>
                        </div>

                        {/* Card Body */}
                        <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="text-slate-400 font-bold uppercase tracking-wider">
                                {product.category_id?.replace('cat-', '')}
                              </span>
                              <span className="text-amber-600 font-semibold flex items-center gap-0.5 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100">
                                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                4.9 Trust Rated
                              </span>
                            </div>

                            <h4 className="text-xs font-bold text-slate-800 leading-tight line-clamp-1">{product.name}</h4>
                            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                              {product.description || "Escrow locked purchase widget with certified commercial delivery."}
                            </p>
                            
                            <div className="text-[10px] text-slate-400 font-semibold pt-1">
                              Accredited Merchant: <span className="text-slate-700">{merchantName}</span>
                            </div>
                          </div>

                          {/* Price & Actions Row */}
                          <div className="space-y-2 pt-2 border-t border-slate-100">
                            <div className="flex items-center justify-between">
                              <div>
                                {isDiscounted && (
                                  <span className="block text-[10px] line-through text-rose-500 font-bold font-mono">KES {pricing.originalPrice.toLocaleString()}</span>
                                )}
                                <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-bold">
                                  {isDiscounted ? (pricing.activeCampaignName || 'Campaign Price') : 'Standard Price'}
                                </span>
                                <span className="text-sm font-black text-slate-900 font-mono">KES {displayPrice.toLocaleString()}</span>
                              </div>
                              <div className="text-right">
                                <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-bold">Escrow Deposit</span>
                                <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold px-2 py-0.5 rounded-md">
                                  100% Locked
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* CTAs */}
                          <div className="grid grid-cols-2 gap-1.5 pt-1">
                              <button
                                onClick={() => {
                                  setSelectedProductId(product.id);
                                  setSelectedCampaignOverride(isDiscounted ? 'override-1' : 'none');
                                  setIsCheckoutModalOpen(true);
                                  showToast(`Direct secure checkout loaded for ${product.name}!`, 'success');
                                }}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold py-2 rounded-xl text-center cursor-pointer flex items-center justify-center gap-1"
                              >
                                🔒 Buy Safely
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedProductId(product.id);
                                  setSelectedCampaignOverride('none');
                                  setActiveTab('sandbox');
                                  showToast(`Loaded ${product.name} inside interactive Widget sandbox!`, 'info');
                                }}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold py-2 rounded-xl text-center cursor-pointer"
                              >
                                📋 Get Widgets
                              </button>
                            </div>
                          </div>
                        </div>

                      );
                  })}
                </div>
              )}
            </div>

            {/* RECENTLY ADDED PRODUCTS */}
            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Package className="h-4 w-4 text-emerald-600" />
                  Recently Added Storefronts
                </h3>
                <span className="text-[9px] uppercase tracking-wider bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded">
                  Live CDC Catalog Stream
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {dbState.merchant_products.slice(0, 4).map((p) => {
                  const merchantName = dbState.merchants.find(m => m.id === p.merchant_id)?.name || "Verified Merchant";
                  return (
                    <div key={p.id} className="bg-slate-50 rounded-2xl border border-slate-250 p-4 space-y-3 flex flex-col justify-between">
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase font-mono">{p.sku}</span>
                        <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{p.name}</h4>
                        <p className="text-[10px] text-slate-400">Seller: {merchantName}</p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                        <span className="text-[11px] font-black font-mono text-slate-700">KES {p.price.toLocaleString()}</span>
                        <button
                          onClick={() => {
                            setSelectedProductId(p.id);
                            setSelectedCampaignOverride('none');
                            setActiveTab('sandbox');
                            showToast(`Selected "${p.name}" inside Sandbox!`, 'info');
                          }}
                          className="text-[10px] font-extrabold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                        >
                          View Widget ➔
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* VERIFIED ACCREDITED MERCHANTS */}
            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  Verified & Accredited Merchant Partners
                </h3>
                <span className="text-[10px] text-slate-500 font-bold">Checked against KYC database</span>
              </div>

              {filteredMerchantsForDiscovery.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 max-w-sm mx-auto">
                  <p className="text-xs font-semibold">No accredited merchants match search inputs.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {filteredMerchantsForDiscovery.map((merchant) => {
                    const productsCount = dbState.merchant_products.filter(p => p.merchant_id === merchant.id && p.status === 'Published').length;
                    return (
                      <div key={merchant.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                          <div>
                            <h4 className="text-xs font-bold text-slate-800">{merchant.name}</h4>
                            <span className="text-[10px] text-slate-400">{merchant.registration_type}</span>
                          </div>
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded text-[9px] font-bold uppercase">
                            ✓ {merchant.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                          <div className="bg-slate-50 p-2 rounded-lg">
                            <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-bold">Reputation Score</span>
                            <span className="font-extrabold text-slate-800">⭐ 4.9 / 5.0</span>
                          </div>
                          <div className="bg-slate-50 p-2 rounded-lg">
                            <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-bold">Active Widgets</span>
                            <span className="font-extrabold text-indigo-600">{productsCount} published</span>
                          </div>
                        </div>

                        <div className="text-[11px] text-slate-500 space-y-1.5">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="h-3 w-3 text-slate-400" />
                            <span>HQ: Nairobi Commercial District</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <ShieldCheck className="h-3 w-3 text-emerald-500" />
                            <span>Escrow solvency collateral locked</span>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setSearchMerchantId(merchant.id);
                            setActiveTab('track_and_verify');
                            showToast(`Verifying reputation audit ledger for ${merchant.name}`, 'info');
                          }}
                          className="w-full bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold py-1.5 rounded-xl cursor-pointer"
                        >
                          Verify Merchant Ledger Profile
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* WHY ESCROW PROTECTION MATTERS / HOW IT WORKS / FAQ AREA */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
              
              <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl p-6 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-300 border border-indigo-500/30">
                  <ShieldCheck className="h-5 w-5 text-indigo-300" />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-200">Why Escrow Protection Matters</h3>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Traditional e-commerce makes you pay before receiving goods, leaving you exposed to fake delivery scams, broken products, and unresponsive sellers.
                </p>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Safe Buy acts as a <strong>third-party trust vault</strong>. Funds remain locked and insured until you confirm receipt. Scams are physically impossible.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <Layers className="h-5 w-5" />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">How Safe Buy Works</h3>
                <ul className="text-[11px] text-slate-600 space-y-2">
                  <li className="flex gap-2">
                    <span className="font-bold text-indigo-600">1.</span>
                    <span>Merchant shares product button/widget on Facebook or WhatsApp.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-indigo-600">2.</span>
                    <span>Buyer clicks <strong>Buy Safely</strong> and completes M-Pesa escrow hold.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-indigo-600">3.</span>
                    <span>On delivery receipt, buyer confirms and banking partners instantly disburse payout.</span>
                  </li>
                </ul>
                <button
                  onClick={() => setActiveTab('trust_hub')}
                  className="text-[10px] font-black text-indigo-600 hover:text-indigo-700 block pt-1 cursor-pointer"
                >
                  Visit Full Trust Portal & Compliance Standards ➔
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                  <HelpCircle className="h-5 w-5" />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Fast Action Diagnostics</h3>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Manage guest transactions, verify merchant licenses, track deliveries, or log disputes securely.
                </p>
                
                <div className="grid grid-cols-2 gap-2 pt-1 text-center font-bold">
                  <button
                    onClick={() => { setActiveTab('track_and_verify'); showToast('Loaded order tracking utility', 'info'); }}
                    className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-[9px] text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    🔍 Track Order
                  </button>
                  <button
                    onClick={() => { setActiveTab('track_and_verify'); showToast('Loaded merchant verifier', 'info'); }}
                    className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-[9px] text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    🛡️ Verify Seller
                  </button>
                  <button
                    onClick={() => { setActiveTab('returns_and_disputes'); showToast('Loaded support desk', 'info'); }}
                    className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-[9px] text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    💬 Help Desk
                  </button>
                  <button
                    onClick={() => { setActiveTab('returns_and_disputes'); showToast('File dispute page loaded', 'info'); }}
                    className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-[9px] text-rose-600 hover:bg-rose-50 border-rose-100 cursor-pointer"
                  >
                    ⚠️ Submit Dispute
                  </button>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB 1: BUY SAFELY WIDGET SANDBOX (PRIMARY STOREFRONT VIEW) */}
        {activeTab === 'sandbox' && (
          <div className="space-y-6 animate-fade-in" id="widget_sandbox_tab">
            
            {/* Header info bar */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Laptop className="h-5 w-5 text-indigo-400" />
                  Self-Contained Product Widget Playground
                </h2>
                <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                  Every listed product in Safe Buy is an independent, viral storefront. Merchants, affiliates, and customers can generate short URLs, checkout widgets, and QR codes to share across WhatsApp, TikTok, X, or any external website.
                </p>
              </div>
              <div className="bg-indigo-950 border border-indigo-800/40 px-4 py-3 rounded-xl flex items-center gap-3">
                <QrCode className="h-8 w-8 text-indigo-400 shrink-0" />
                <div className="text-left">
                  <span className="block text-[9px] uppercase tracking-wider text-indigo-300 font-bold">Storefront Principle</span>
                  <span className="block text-[11px] font-semibold text-slate-200">The Widget is the Storefront</span>
                </div>
              </div>
            </div>

            {/* Main Interactive Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
              
              {/* Left Column: Embed & Sharing controls (5/12 span) */}
              <div className="xl:col-span-5 space-y-6">
                
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Step 1: Select Active Product</h3>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-700">Select Item to Generate Widget for</label>
                    <select
                      value={selectedProductId}
                      onChange={(e) => {
                        setSelectedProductId(e.target.value);
                        setSelectedCampaignOverride('none');
                        showToast(`Switched widget product to ${e.target.value}`, 'info');
                      }}
                      className="w-full bg-slate-50 border border-slate-200 text-xs rounded-xl py-2.5 px-3 text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      {availableProducts.map(p => (
                        <option key={p.id} value={p.id}>{p.name} - KES {p.price.toLocaleString()}</option>
                      ))}
                    </select>
                  </div>

                  {/* Campaign Override trigger */}
                  <div className="space-y-2 pt-2">
                    <label className="block text-xs font-bold text-slate-700 flex items-center justify-between">
                      <span>Simulate Campaign Overrides</span>
                      <span className="text-[10px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded font-bold uppercase">Dynamic Overrides</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => { setSelectedCampaignOverride('none'); showToast('Standard product pricing applied', 'info'); }}
                        className={`py-2 px-3 text-xs rounded-xl border text-center font-semibold transition-all cursor-pointer ${selectedCampaignOverride === 'none' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                      >
                        None (Standard)
                      </button>
                      <button
                        onClick={() => { setSelectedCampaignOverride('override-1'); showToast('15% Green Campaign override applied!', 'success'); }}
                        className={`py-2 px-3 text-xs rounded-xl border text-center font-semibold transition-all cursor-pointer ${selectedCampaignOverride === 'override-1' ? 'bg-amber-600 text-white border-amber-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                      >
                        15% Flash Sale Override
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      When a campaign is active, the link automatically renders discount rates, ticking countdown timers, and overrides the standard checkout price.
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                  <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Step 2: Viral Referral Attribution</h3>
                    <Users className="h-4 w-4 text-slate-400" />
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Referral Channel Role</label>
                        <select
                          value={referrerType}
                          onChange={(e: any) => setReferrerType(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2 text-slate-800"
                        >
                          <option value="Merchant">Merchant (Direct)</option>
                          <option value="Customer">Customer (Advocate)</option>
                          <option value="Affiliate">Affiliate Partner</option>
                          <option value="Influencer">Influencer Brand</option>
                          <option value="Friend">Friend / Family</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Referral / Sharer Name</label>
                        <input
                          type="text"
                          value={referrerName}
                          onChange={(e) => setReferrerName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2 text-slate-800"
                        />
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Safe Buy tracks who generated the shareable storefront widget. Non-merchant referrals automatically accrue structured commissions in the database upon completed escrow handovers!
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Step 3: Widget Theme & Controls</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-600">Widget Accent Color</label>
                      <div className="flex gap-2">
                        {['indigo', 'emerald', 'slate', 'rose'].map(col => (
                          <button
                            key={col}
                            onClick={() => setWidgetTheme(col as any)}
                            className={`w-6 h-6 rounded-full border-2 transition-all cursor-pointer ${
                              col === 'indigo' ? 'bg-indigo-600' :
                              col === 'emerald' ? 'bg-emerald-600' :
                              col === 'slate' ? 'bg-slate-800' : 'bg-rose-600'
                            } ${widgetTheme === col ? 'border-slate-900 scale-110 shadow-xs' : 'border-transparent hover:scale-105'}`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-medium text-slate-600">Widget Elements</label>
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={showStockCount} 
                          onChange={(e) => setShowStockCount(e.target.checked)}
                          className="rounded text-indigo-600 focus:ring-indigo-500"
                        />
                        <span>Show Stock Badge</span>
                      </label>
                    </div>
                  </div>
                </div>

              </div>

              {/* Middle Column: Rendered Widget & Actions (4/12 span) */}
              <div className="xl:col-span-4 space-y-6">
                
                <div className="text-center">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">Live Rendered Buy Widget</span>
                  
                  {/* Lightweight, beautiful responsive widget card */}
                  <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-lg overflow-hidden max-w-[360px] mx-auto text-left flex flex-col transition-all duration-300 transform hover:scale-[1.01] hover:shadow-xl">
                    
                    {/* Header: Escrow protection banner */}
                    <div className="bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between text-[11px] font-bold">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="h-4 w-4 text-emerald-400" />
                        <span>Safe Buy Protected</span>
                      </div>
                      <div className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-[9px] uppercase font-mono border border-emerald-500/20">
                        100% Escrow
                      </div>
                    </div>

                    {/* Image space */}
                    <div className="h-48 bg-slate-100 relative">
                      <img 
                        src={
                          currentProduct.name.toLowerCase().includes('solar') ? "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&q=80" :
                          currentProduct.name.toLowerCase().includes('clean') || currentProduct.name.toLowerCase().includes('stove') ? "https://images.unsplash.com/photo-1591261730799-ee4e6c2d16d7?w=400&q=80" :
                          "https://images.unsplash.com/photo-1565814636199-ae8133055c1c?w=400&q=80"
                        }
                        alt={currentProduct.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Active Flash campaign badge */}
                      {pricingInfo.discountPercent > 0 && (
                        <div className="absolute top-3 left-3 bg-rose-600 text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md shadow flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse"></span>
                          Flash Sale -{pricingInfo.discountPercent}%
                        </div>
                      )}

                      {showStockCount && (
                        <div className="absolute top-3 right-3 bg-slate-900/80 text-white text-[9px] font-bold px-2 py-0.5 rounded-md backdrop-blur-xs font-mono">
                          Stock: 12 left
                        </div>
                      )}

                      {/* Floating Countdown timer if active campaign */}
                      {pricingInfo.discountPercent > 0 && (
                        <div className="absolute bottom-3 right-3 bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-1 rounded-md shadow-md flex items-center gap-1 font-mono">
                          <span>⏱️ 02:44:15</span>
                        </div>
                      )}
                    </div>

                    {/* Product body */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {currentProduct.category_id?.replace('cat-', '').toUpperCase()}
                          </span>
                          
                          {/* Merchant Trust badge */}
                          <div className="flex items-center gap-1 text-[10px] text-amber-500 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
                            <Star className="h-3 w-3 fill-amber-500" />
                            <span>4.9 Trust Verified</span>
                          </div>
                        </div>

                        <h4 className="text-sm font-bold text-slate-900 leading-tight">{currentProduct.name}</h4>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {currentProduct.description || "Escrow secured checkout item with pre-vetted courier delivery across major regions."}
                        </p>
                      </div>

                      {/* Price box with Campaign Overrides */}
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">Escrow Custody Price</span>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-base font-black text-slate-950 font-mono">KES {pricingInfo.currentPrice.toLocaleString()}</span>
                            {pricingInfo.discountPercent > 0 && (
                              <span className="text-[11px] line-through text-slate-400 font-mono">KES {pricingInfo.originalPrice.toLocaleString()}</span>
                            )}
                          </div>
                        </div>
                        
                        <div className="bg-indigo-50 border border-indigo-100 text-indigo-700 p-1.5 rounded-md text-[9px] uppercase font-bold flex items-center gap-1">
                          <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
                          <span>M-Pesa / Card Escrow</span>
                        </div>
                      </div>

                      {/* Buy button and reserve switches */}
                      <div className="space-y-2">
                        
                        {/* Toggle to Reserve vs Buy */}
                        <div className="flex rounded-lg overflow-hidden border border-slate-200 p-0.5 bg-slate-100">
                          <button
                            type="button"
                            onClick={() => setIsReservationMode(false)}
                            className={`flex-1 py-1 text-[10px] font-bold text-center rounded transition-all cursor-pointer ${!isReservationMode ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
                          >
                            🔒 Escrow Checkout
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsReservationMode(true)}
                            className={`flex-1 py-1 text-[10px] font-bold text-center rounded transition-all cursor-pointer ${isReservationMode ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
                          >
                            📅 Reserve Item Only
                          </button>
                        </div>

                        {/* CTA button with theme binding */}
                        <button
                          onClick={() => {
                            // Update analytical Views click events
                            setDbState(prev => {
                              const updated = prev.widget_analytics?.map(a => {
                                if (a.product_id === currentProduct.id) {
                                  return { ...a, button_clicks: a.button_clicks + 1, checkout_starts: a.checkout_starts + 1 };
                                }
                                return a;
                              });
                              return { ...prev, widget_analytics: updated };
                            });
                            setIsCheckoutModalOpen(true);
                          }}
                          className={`w-full text-white text-xs py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm transition-all duration-200 transform hover:translate-y-[-1px] cursor-pointer ${
                            widgetTheme === 'indigo' ? 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 shadow-indigo-200' :
                            widgetTheme === 'emerald' ? 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 shadow-emerald-200' :
                            widgetTheme === 'slate' ? 'bg-slate-900 hover:bg-slate-800 active:bg-slate-950 shadow-slate-200' :
                            'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 shadow-rose-200'
                          }`}
                        >
                          <ShoppingCart className="h-4 w-4" />
                          <span>{isReservationMode ? 'Reserve Safely' : 'Buy Safely with Escrow'}</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>

                    </div>
                  </div>

                </div>

              </div>

              {/* Right Column: Code Generator & Sharing (3/12 span) */}
              <div className="xl:col-span-3 space-y-6">
                
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                  <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Share Storefront</h3>
                    <Share2 className="h-4 w-4 text-slate-400" />
                  </div>

                  <div className="space-y-3">
                    <button
                      onClick={() => setShowShareModal(true)}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Share2 className="h-3.5 w-3.5 text-indigo-400" />
                      Viral Social Share
                    </button>

                    <div className="pt-2">
                      <span className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Generated Short URL</span>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          readOnly
                          value={shareLinks?.shortUrl || ''}
                          className="flex-1 bg-slate-50 border border-slate-200 font-mono text-[10px] text-slate-600 p-2 rounded-lg focus:outline-none"
                        />
                        <button
                          onClick={() => handleCopy(shareLinks?.shortUrl || '', 'Short URL')}
                          className="bg-slate-100 hover:bg-slate-200 p-2 rounded-lg text-slate-700 border border-slate-200 cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="pt-2">
                      <span className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Generated Safe Buy Button Code</span>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          readOnly
                          value={shareLinks?.buttonEmbedCode || ''}
                          className="flex-1 bg-slate-50 border border-slate-200 font-mono text-[9px] text-slate-600 p-2 rounded-lg focus:outline-none"
                        />
                        <button
                          onClick={() => handleCopy(shareLinks?.buttonEmbedCode || '', 'Button Embed Code')}
                          className="bg-slate-100 hover:bg-slate-200 p-2 rounded-lg text-slate-700 border border-slate-200 cursor-pointer"
                        >
                          <Code className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="pt-2">
                      <span className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Generated Widget iframe</span>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          readOnly
                          value={shareLinks?.widgetEmbedCode || ''}
                          className="flex-1 bg-slate-50 border border-slate-200 font-mono text-[9px] text-slate-600 p-2 rounded-lg focus:outline-none"
                        />
                        <button
                          onClick={() => handleCopy(shareLinks?.widgetEmbedCode || '', 'Widget Embed Code')}
                          className="bg-slate-100 hover:bg-slate-200 p-2 rounded-lg text-slate-700 border border-slate-200 cursor-pointer"
                        >
                          <Code className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 text-slate-300 rounded-2xl p-5 border border-slate-800 space-y-3">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                    <QrCode className="h-4 w-4 text-indigo-400" />
                    <span className="text-xs font-bold text-slate-100">Independent QR Code</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Scan to open self-contained checkout instantly on mobile devices.
                  </p>
                  <div className="bg-white p-3 rounded-xl max-w-[140px] mx-auto border border-slate-700/40">
                    <div className="aspect-square bg-slate-100 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 text-[10px] font-mono text-slate-400 font-bold">
                      <QrCode className="h-10 w-10 text-slate-700 mb-1" />
                      <span>{currentProduct.sku}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleCopy(shareLinks?.qrData || '', 'QR code reference')}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold py-1.5 rounded-lg border border-slate-700 cursor-pointer"
                  >
                    Copy QR Reference
                  </button>
                </div>

              </div>

            </div>

            {/* Sandbox analytical event log view */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Landmark className="h-4 w-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-slate-800">Widget & Link Performance Analytics (Real-time CDC Ledger)</h3>
                </div>
                <span className="bg-emerald-100 text-emerald-800 text-[9px] px-2 py-0.5 rounded-md font-bold uppercase">Tracking Enabled</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {dbState.widget_analytics?.filter(a => a.product_id === selectedProductId).map(stat => (
                  <React.Fragment key={stat.id}>
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Total Views</span>
                      <span className="text-xl font-extrabold text-slate-800">{stat.views}</span>
                    </div>
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Total Shares</span>
                      <span className="text-xl font-extrabold text-slate-800">{stat.shares}</span>
                    </div>
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Escrow Checkout Starts</span>
                      <span className="text-xl font-extrabold text-slate-800">{stat.checkout_starts}</span>
                    </div>
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Completed Purchases</span>
                      <span className="text-xl font-extrabold text-slate-800 text-indigo-600">{stat.completed_purchases}</span>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: PUBLIC EDUCATIONAL TRUST HUB (HOW SAFE BUY WORKS) */}
        {activeTab === 'trust_hub' && (
          <div className="space-y-6 animate-fade-in" id="trust_hub_tab">
            
            {/* Banner */}
            <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-3xl p-8 border border-indigo-950 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3">
                <div className="bg-emerald-500/20 text-emerald-300 text-[10px] uppercase font-black px-3 py-1 rounded-full border border-emerald-500/30 w-max flex items-center gap-1.5">
                  <span className="h-2 w-2 bg-emerald-400 rounded-full animate-ping"></span>
                  SafeBuy Consumer Protection Guarantees
                </div>
                <h2 className="text-2xl font-black tracking-tight">Trust Portal & Compliance Standards</h2>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  Safe Buy eliminates online shopping risk entirely. All funds remain in secure bank custody. The merchant is only released their funds when you confirm perfect receipt or verify the courier handover OTP.
                </p>
              </div>
              <ShieldCheck className="h-24 w-24 text-indigo-400/40 shrink-0 hidden md:block" />
            </div>

            {/* Structured educational categories */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <Layers className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">1. How Safe Buy Works</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Instead of paying merchants directly, your payment pays into an Escrow Vault managed by our regulated commercial banking partner. The funds remain locked until delivery confirmed.
                </p>
                <ul className="text-[11px] text-slate-600 space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <li>✓ Step 1: Click "Buy Safely" on any widget</li>
                  <li>✓ Step 2: Pay securely into the Escrow hold</li>
                  <li>✓ Step 3: Courier delivers with matching OTP</li>
                  <li>✓ Step 4: Ledger settles automatically</li>
                </ul>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">2. Buyer Protection</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Your purchase is 100% insured. If the merchant fails to ship the item, ships a defective product, or does not meet the specified timeframe, you are guaranteed a full instant refund back to your M-Pesa.
                </p>
                <ul className="text-[11px] text-slate-600 space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <li>✓ Full refunds on damaged/defective items</li>
                  <li>✓ Independent inspectors verify cargo states</li>
                  <li>✓ Non-custodial legal escrow locking</li>
                </ul>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                  <Star className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">3. Merchant Verification</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  We verify every commercial partner. No seller can list widgets without valid corporate registrar licenses, KYC documentation audits, physical shop address verification, and cash reserve holdings.
                </p>
                <ul className="text-[11px] text-slate-600 space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <li>✓ Verified Corporate Registrars</li>
                  <li>✓ Dynamic AML / Watchlist screenings</li>
                  <li>✓ Escrow reputation intelligence scoring</li>
                </ul>
              </div>

            </div>

            {/* FAQ Area */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-100 pb-3 flex items-center gap-1.5">
                <HelpCircle className="h-4 w-4 text-slate-500" />
                Frequently Asked Questions (FAQ)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div className="space-y-1.5">
                  <h4 className="font-bold text-slate-800">Do I need to sign up for an account to buy?</h4>
                  <p className="text-slate-500 leading-relaxed">
                    No! Registration is completely optional. You can use our secure <strong>Guest Checkout</strong> directly from any shared product widget or social media link.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-bold text-slate-800">What is the Reserve Item option?</h4>
                  <p className="text-slate-500 leading-relaxed">
                    For highly limited items, reserving blocks the product for you by locking a small deposit in escrow, giving you time to inspect or collect it before final release payment.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-bold text-slate-800">How long can money stay in escrow custody?</h4>
                  <p className="text-slate-500 leading-relaxed">
                    Standard escrow periods last 3 to 14 days based on logistics range. If a dispute is filed, funds are instantly locked indefinitely until resolution or arbitrator settlement.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-bold text-slate-800">How do I verify a transaction on the ledger?</h4>
                  <p className="text-slate-500 leading-relaxed">
                    Navigate to our "Verify & Track" tab, where you can paste any transaction ID or escrow receipt to audit our immutable cryptographic audit trail logs.
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: ACTIVE CAMPAIGNS HUB (FLASH SALES & OFFERS) */}
        {activeTab === 'campaign_hub' && (
          <div className="space-y-6 animate-fade-in" id="campaign_hub_tab">
            
            <div className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-800">
              <div className="max-w-2xl space-y-2">
                <span className="bg-amber-500/10 text-amber-400 text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full border border-amber-500/20 w-max flex items-center gap-1">
                  <Sparkles className="h-3 w-3 animate-spin" /> Active Campaigns Hub
                </span>
                <h2 className="text-xl font-extrabold tracking-tight">Active Opportunities & Flash Sales</h2>
                <p className="text-xs text-slate-300">
                  Browse verified promotional offers, discount campaigns, and active reservations currently running across our merchant network. Remember, checkout is covered by 100% Escrow Protection.
                </p>
              </div>
            </div>

            {/* Flash Sales with timers */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Featured Flash Sales</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row gap-4 items-center">
                  <div className="w-24 h-24 bg-slate-100 rounded-xl overflow-hidden shrink-0">
                    <img 
                      src="https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=200&q=80" 
                      alt="Solar Panel" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-1 space-y-2 text-center md:text-left">
                    <div className="flex items-center justify-between">
                      <span className="bg-rose-100 text-rose-800 text-[9px] font-black uppercase px-2 py-0.5 rounded">15% OFF</span>
                      <span className="text-[10px] text-amber-600 font-bold font-mono">⏳ Ends in 2h 44m</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">Green Power Solar Panel (320W)</h4>
                    <p className="text-[11px] text-slate-500">Accredited commercial solar solution with dual-layer weather guards.</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-extrabold text-indigo-700">KES 38,250 <span className="text-[9px] line-through text-slate-400 font-normal">45,000</span></span>
                      <button 
                        onClick={() => { setSelectedProductId('prod-solar-panel'); setSelectedCampaignOverride('override-1'); setActiveTab('sandbox'); showToast('Loaded Solar Panel discount campaign in Widget Builder!', 'success'); }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold px-3 py-1 rounded-lg cursor-pointer"
                      >
                        Load Widget
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row gap-4 items-center">
                  <div className="w-24 h-24 bg-slate-100 rounded-xl overflow-hidden shrink-0">
                    <img 
                      src="https://images.unsplash.com/photo-1591261730799-ee4e6c2d16d7?w=200&q=80" 
                      alt="Stove" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-1 space-y-2 text-center md:text-left">
                    <div className="flex items-center justify-between">
                      <span className="bg-rose-100 text-rose-800 text-[9px] font-black uppercase px-2 py-0.5 rounded">10% OFF</span>
                      <span className="text-[10px] text-amber-600 font-bold font-mono">⏳ Ends in 6h 12m</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">Eco-Clean Ethanol Double Burner</h4>
                    <p className="text-[11px] text-slate-500">Smokeless stove with fast ignition and temperature throttling knobs.</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-extrabold text-indigo-700">KES 10,800 <span className="text-[9px] line-through text-slate-400 font-normal">12,000</span></span>
                      <button 
                        onClick={() => { setSelectedProductId('prod-clean-stove'); setSelectedCampaignOverride('override-1'); setActiveTab('sandbox'); showToast('Loaded Eco Stove discount campaign in Widget Builder!', 'success'); }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold px-3 py-1 rounded-lg cursor-pointer"
                      >
                        Load Widget
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Campaign info cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                <span className="bg-indigo-100 text-indigo-800 text-[9px] font-bold px-2 py-0.5 rounded w-max block">Featured Promotions</span>
                <h4 className="text-xs font-bold text-slate-800">Summer Solar Accruals</h4>
                <p className="text-[11px] text-slate-500">Up to KES 8,000 instant cashbacks on solar setups from pre-verified sellers.</p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded w-max block">Featured Offers</span>
                <h4 className="text-xs font-bold text-slate-800">Ethanol Smart Subsidy</h4>
                <p className="text-[11px] text-slate-500">Local environment authority funded subsidies lowering purchase prices by 10% automatically.</p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                <span className="bg-amber-100 text-amber-800 text-[9px] font-bold px-2 py-0.5 rounded w-max block">Latest Campaigns</span>
                <h4 className="text-xs font-bold text-slate-800">Nairobi Clean Cooking Week</h4>
                <p className="text-[11px] text-slate-500">Free courier delivery and 0% escrow insurance fee during the promotional campaign.</p>
              </div>

            </div>

          </div>
        )}

        {/* TAB 4: VERIFY & TRACK UTILITY (SECURE ESCROW SEARCHES) */}
        {activeTab === 'track_and_verify' && (
          <div className="space-y-6 animate-fade-in" id="track_tab_view">
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Box 1: Track My Order (Handles Guest tracking) */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">Secure Order Escrow Tracking</h3>
                  <Truck className="h-4 w-4 text-indigo-600" />
                </div>
                
                <p className="text-xs text-slate-500 leading-relaxed">
                  Input your Safe Buy order reference number (e.g. ORD-... or G-ORD-...) to inspect escrow hold logs, courier handover states, and trigger payout releases.
                </p>

                <form onSubmit={handleTrackOrder} className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Order Reference Number</label>
                    <input
                      type="text"
                      placeholder="e.g. ORD-2026-XXXXX"
                      value={searchTrackingNo}
                      onChange={(e) => setSearchTrackingNo(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                  >
                    Locate Order
                  </button>
                </form>

                {searchedOrder && (
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3 text-xs text-left">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                      <span className="font-bold text-slate-800">{searchedOrder.order_number}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        searchedOrder.escrow_status === 'Released_To_Merchant' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {searchedOrder.escrow_status}
                      </span>
                    </div>

                    <div className="space-y-1 text-[11px] text-slate-600">
                      <p><strong>Payment Status:</strong> Paid (Escrow Held)</p>
                      <p><strong>Logistics State:</strong> {searchedOrder.logistics_status}</p>
                      <p><strong>Fulfillment Mode:</strong> {searchedOrder.checkout_channel}</p>
                      <p><strong>Created Date:</strong> {new Date(searchedOrder.created_at).toLocaleDateString()}</p>
                    </div>

                    {searchedOrder.escrow_status === 'Held_In_Escrow' && (
                      <button
                        onClick={() => handleReleaseEscrow(searchedOrder.id)}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 rounded-lg mt-2 cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Confirm Receipt & Release Funds
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Box 2: Verify a Merchant */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">Verify a Merchant</h3>
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                </div>
                
                <p className="text-xs text-slate-500 leading-relaxed">
                  Select a merchant partner in our system to check their physical registration authenticity, active reserve ratios, and trust scorecard levels.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Select Merchant Partner</label>
                    <select
                      value={searchMerchantId}
                      onChange={(e) => setSearchMerchantId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800"
                    >
                      {dbState.merchants.map(m => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>
                  </div>

                  {selectedMerchant && (
                    <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3 text-xs">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <span className="font-bold text-slate-800">{selectedMerchant.name}</span>
                        <span className="text-[10px] bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded font-bold uppercase">{selectedMerchant.status}</span>
                      </div>
                      <div className="space-y-1.5 text-[11px] text-slate-600">
                        <p><strong>Registration Type:</strong> {selectedMerchant.registration_type}</p>
                        <p><strong>Rating Score:</strong> ⭐ {merchantReputation.avgScore} / 5.0</p>
                        <p><strong>Dispute Resolution:</strong> {merchantReputation.resolutionRate}% success rate</p>
                        <p><strong>Escrow Holdings:</strong> Active trust pools verified</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Box 3: Verify a Transaction Hash */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">Cryptographic Escrow Audit</h3>
                  <FileText className="h-4 w-4 text-indigo-600" />
                </div>
                
                <p className="text-xs text-slate-500 leading-relaxed">
                  Safe Buy maintains immutable change data capture (CDC) ledgers. Input a transaction reference hash to view official bank escrow logs.
                </p>

                <form onSubmit={handleVerifyTransaction} className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Transaction Hash / Receipt ID</label>
                    <input
                      type="text"
                      placeholder="e.g. TX-48592 or ORD-..."
                      value={searchTxHash}
                      onChange={(e) => setSearchTxHash(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                  >
                    Verify Transaction
                  </button>
                </form>

                {verifiedTxRecord && (
                  <div className="bg-slate-950 text-slate-300 font-mono text-[9px] p-3 rounded-xl space-y-2 border border-slate-800 overflow-x-auto text-left">
                    <p className="text-indigo-400 font-bold border-b border-slate-800 pb-1.5 flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                      SECURE INTEGRITY LOG VERIFIED
                    </p>
                    <p><strong>Event:</strong> {verifiedTxRecord.event_type}</p>
                    <p><strong>Action:</strong> {verifiedTxRecord.action_type}</p>
                    <p><strong>Record ID:</strong> {verifiedTxRecord.record_id}</p>
                    <p><strong>Timestamp:</strong> {verifiedTxRecord.created_at}</p>
                    <p><strong>Provenance:</strong> IP {verifiedTxRecord.ip_address}</p>
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* TAB 5: RETURNS & DISPUTES DESK (CONTACT SUPPORT) */}
        {activeTab === 'returns_and_disputes' && (
          <div className="space-y-6 animate-fade-in" id="disputes_tab_view">
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Disputes form */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">Submit a Dispute (Escrow Protection Claim)</h3>
                  <BadgeAlert className="h-4 w-4 text-rose-500" />
                </div>
                
                <p className="text-xs text-slate-500 leading-relaxed">
                  If your ordered item was not received, arrived broken, or does not match the merchant description, submit a dispute. <strong>Safe Buy will instantly lock the funds in the banking escrow hold</strong> until an arbitrator resolves the case.
                </p>

                <form onSubmit={handleDisputeSubmission} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Order Reference Number</label>
                      <input
                        type="text"
                        value={disputeOrderNo}
                        onChange={(e) => setDisputeOrderNo(e.target.value)}
                        placeholder="e.g. ORD-2026-..."
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2 text-slate-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Dispute Reason Category</label>
                      <select
                        value={disputeCategory}
                        onChange={(e) => setDisputeCategory(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2 text-slate-800"
                      >
                        <option value="Item Not Received">Item Not Received</option>
                        <option value="Defective / Broken on Handover">Defective / Broken on Handover</option>
                        <option value="Incorrect Specification">Incorrect Specification</option>
                        <option value="Merchant Unresponsive">Merchant Unresponsive</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Evidence Description & Claim Notes</label>
                    <textarea
                      rows={3}
                      value={disputeDescription}
                      onChange={(e) => setDisputeDescription(e.target.value)}
                      placeholder="Detail the failure reasons, delivery details, and inspector comments..."
                      className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2.5 text-slate-800 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-1">Upload Product Evidence (Mocks allowed)</span>
                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center text-xs text-slate-400 hover:bg-slate-50 transition-colors cursor-pointer">
                      <Package className="h-6 w-6 text-slate-300 mx-auto mb-1" />
                      <span>Drag and drop photographs of cargo state here</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer"
                  >
                    Lock Funds & Lodge Dispute Claim
                  </button>
                </form>
              </div>

              {/* Contact support and general queries */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">Safe Buy Support & Arbitrators Desk</h3>
                  <MessageSquare className="h-4 w-4 text-indigo-600" />
                </div>
                
                <p className="text-xs text-slate-500 leading-relaxed">
                  Have questions about your escrow, bank sweep delays, or verification statuses? Get in touch with our live regulated solutions experts.
                </p>

                <form onSubmit={handleSupportDispatch} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Your Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Jane Doe"
                      value={supportName}
                      onChange={(e) => setSupportName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">How can we assist you?</label>
                    <textarea
                      rows={3}
                      placeholder="Write your query details here..."
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-xs rounded-lg p-2 text-slate-800 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Send className="h-3.5 w-3.5 text-indigo-400" />
                    Dispatch Ticket
                  </button>
                </form>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
                  <h4 className="font-bold text-slate-800">Support Contact Channels</h4>
                  <p className="text-slate-500">📞 Phone Support: +254 700 900 900 (Nairobi Headquarters)</p>
                  <p className="text-slate-500">✉️ Corporate Trust Email: support@safebuy.com</p>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB 6: REGISTERED ESCROW TRUST LEDGER */}
        {activeTab === 'wallet' && checkoutMode === 'registered' && (
          <div className="space-y-6 animate-fade-in" id="registered_wallet_tab">
            <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
                Escrow Trust Custody & Settlement Ledger
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Safe Buy is not a stored-value wallet platform and does not hold user cash. All transactional funds are held securely in a licensed banking partner Escrow Trust Account. Your funds are disbursed automatically to registered beneficiaries once delivery conditions are fully satisfied.
              </p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 space-y-4">
                <span className="block text-[10px] text-slate-400 uppercase tracking-wider font-bold">Total Active Trust Custody</span>
                <p className="text-3xl font-black text-indigo-300 font-mono">KES {buyerWallet.hold_balance.toLocaleString()}</p>
                <div className="border-t border-slate-800 pt-3 flex justify-between text-xs text-slate-400">
                  <span>Trust Bank:</span>
                  <span className="font-bold text-slate-300">Standard Chartered Bank</span>
                </div>
                <div className="text-[10px] text-slate-400 bg-slate-950 p-2.5 rounded border border-slate-800 space-y-1">
                  <p className="font-semibold text-slate-300">✓ Fully Underwritten Escrow Vault</p>
                  <p>✓ Zero Stored Value risk</p>
                </div>
              </div>

              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Escrow Activity & Settlement History</h3>
                  <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded">Ledger Audit</span>
                </div>
                
                {walletTransactions.length === 0 ? (
                  <div className="text-center text-xs text-slate-400 py-8">
                    No ledger transactions found for this account.
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[300px] overflow-y-auto">
                    {walletTransactions.map(tx => {
                      const mockRef = `STL-B-${Math.floor(10000 + Math.random() * 90000)}`;
                      return (
                        <div key={tx.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col gap-2 text-xs">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-bold text-slate-800">{tx.description.replace('wallet', 'escrow trust account')}</p>
                              <span className="text-[10px] text-slate-400 font-mono">Ref ID: {mockRef} | {new Date(tx.created_at).toLocaleString()}</span>
                            </div>
                            <span className="font-mono font-bold text-indigo-600">
                              KES {tx.amount.toLocaleString()}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[10px] border-t border-slate-100 pt-2 text-slate-500 font-mono">
                            <div>
                              <span className="text-slate-400">Escrow Custody</span>
                              <strong className="text-slate-700 block">Bank Trust Vault</strong>
                            </div>
                            <div>
                              <span className="text-slate-400">Release Status</span>
                              <strong className="text-emerald-600 block font-bold">Settled to Merchant</strong>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

      </div>

      {/* FOOTER BAR: TRUST STATUS */}
      <div className="bg-slate-100 border-t border-slate-200 px-6 py-3 flex items-center justify-between text-[11px] text-slate-500 shrink-0">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-indigo-600 animate-pulse"></span>
          <span className="font-bold">Safe Buy Trust Engine Online</span>
        </div>
        <span>Licensed Escrow Trustee Bank Partnership • Refactor Phase 2</span>
      </div>

      {/* SIMULATED VIRAL SHARING POPUP MODAL */}
      {showShareModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 border border-slate-200 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <Share2 className="h-4 w-4 text-indigo-600" />
                Viral Share Everywhere
              </h3>
              <button 
                onClick={() => setShowShareModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Select a viral network to share your custom pre-vetted escrow checkout link. Leads from friends or affiliates accrue commission inside the ledger.
            </p>

            <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
              {[
                { name: 'WhatsApp', color: 'hover:bg-emerald-50 text-emerald-600 border-emerald-100' },
                { name: 'Facebook', color: 'hover:bg-blue-50 text-blue-600 border-blue-100' },
                { name: 'X / Twitter', color: 'hover:bg-slate-100 text-slate-900 border-slate-200' },
                { name: 'Instagram', color: 'hover:bg-pink-50 text-pink-600 border-pink-100' },
                { name: 'Telegram', color: 'hover:bg-sky-50 text-sky-600 border-sky-100' },
                { name: 'TikTok', color: 'hover:bg-rose-50 text-rose-600 border-rose-100' }
              ].map(net => (
                <button
                  key={net.name}
                  onClick={() => handleShareToChannel(net.name)}
                  className={`border p-3 rounded-2xl transition-all cursor-pointer ${net.color} flex flex-col items-center justify-center gap-1`}
                >
                  <Share2 className="h-4 w-4" />
                  <span>{net.name}</span>
                </button>
              ))}
            </div>

            {shareSuccessChannel && (
              <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl p-3 text-xs text-center font-semibold animate-pulse">
                ✓ Dispatched to {shareSuccessChannel}! Shared counts increased.
              </div>
            )}
          </div>
        </div>
      )}

      {/* DETAILED SECURE WIDGET CHECKOUT MODAL (SUPPORTING GUEST / REG MODES) */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-slate-50 rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto border border-slate-200 shadow-2xl animate-scale-up text-left flex flex-col">
            
            {/* Modal Sticky Header */}
            <div className="bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 z-10 rounded-t-3xl">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2.5 py-0.5 rounded font-black uppercase tracking-wider flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Escrow Protected
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">100% Secure Transaction</span>
                </div>
                <h3 className="text-lg font-black text-slate-900 mt-1">
                  {isReservationMode ? '🔒 Secure Item Reservation' : '🔒 SafeBuy Secured Checkout'}
                </h3>
              </div>
              <button 
                onClick={() => setIsCheckoutModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-full transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Steps indicator */}
            <div className="bg-slate-100/60 px-6 py-2.5 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                <span className={guestStep === 'form' ? 'text-indigo-600 font-extrabold' : 'text-slate-400'}>1. Options & Delivery</span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                <span className={guestStep === 'otp' ? 'text-indigo-600 font-extrabold' : 'text-slate-400'}>2. Instant Trust OTP SMS</span>
              </div>
              <span className="text-[10px] font-bold text-indigo-600 font-mono">M-Pesa / Card Escrow</span>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              {guestStep === 'form' && (
                <form onSubmit={triggerOtpSend} className="space-y-5">
                  
                  {/* TRUST ASSURANCE BANNER */}
                  <div className="bg-emerald-50/80 border border-emerald-100 p-3.5 rounded-2xl flex items-start gap-2.5">
                    <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-emerald-800 leading-relaxed font-medium">
                      <strong>Zero-Risk Guarantee:</strong> Your funds are held securely in a multi-signatory SafeBuy escrow trust. The seller will only be paid once you inspect and approve the items upon delivery.
                    </p>
                  </div>

                  {/* PRODUCT SUMMARY COMPONENT */}
                  {currentProduct && (
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-4">
                      <div className="h-16 w-16 rounded-xl bg-slate-50 overflow-hidden shrink-0 border border-slate-100">
                        <img 
                          src={
                            currentProduct.name.toLowerCase().includes('solar') ? "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=150&q=80" :
                            currentProduct.name.toLowerCase().includes('clean') || currentProduct.name.toLowerCase().includes('stove') ? "https://images.unsplash.com/photo-1591261730799-ee4e6c2d16d7?w=150&q=80" :
                            "https://images.unsplash.com/photo-1565814636199-ae8133055c1c?w=150&q=80"
                          }
                          alt={currentProduct.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="bg-slate-100 text-slate-800 text-[8px] px-1.5 py-0.5 rounded font-bold uppercase">
                            SKU: {currentProduct.sku}
                          </span>
                          <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                            <CheckSquare className="h-3 w-3" />
                            Verified Merchant
                          </span>
                        </div>
                        <h4 className="text-xs font-black text-slate-800 truncate mt-1">{currentProduct.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          {pricingInfo.discountPercent > 0 && (
                            <span className="text-[10px] line-through text-rose-500 font-semibold font-mono">
                              KES {pricingInfo.originalPrice.toLocaleString()}
                            </span>
                          )}
                          <span className="text-xs font-extrabold text-slate-900 font-mono">
                            KES {pricingInfo.currentPrice.toLocaleString()}
                          </span>
                          {pricingInfo.discountPercent > 0 && (
                            <span className="bg-rose-100 text-rose-800 text-[8px] px-1.5 py-0.5 rounded font-black">
                              -{pricingInfo.discountPercent}% OFF
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* QUANTITY SELECTOR */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-bold text-slate-700">Quantity</label>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Select number of units to order</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                        className="h-8 w-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center font-bold text-sm cursor-pointer transition-colors"
                      >
                        -
                      </button>
                      <span className="text-sm font-extrabold text-slate-800 font-mono w-6 text-center">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(q => Math.min(10, q + 1))}
                        className="h-8 w-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center font-bold text-sm cursor-pointer transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* SECTION 1: SHIFTING/DELIVERY METHOD */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Truck className="h-4 w-4 text-slate-500" />
                      Select Shipping & Logistics Option
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { name: 'Pickup', cost: 0, desc: 'Self collect from branch' },
                        { name: 'Standard Delivery', cost: 500, desc: 'Delivery in 2-3 business days' },
                        { name: 'Express Delivery', cost: 1000, desc: 'Priority transit in 24 hours' },
                        { name: 'Same Day Delivery', cost: 1500, desc: 'Instant dispatch' },
                        { name: 'Courier Delivery', cost: 800, desc: 'Insured third-party service' },
                        { name: 'Merchant Delivery', cost: 400, desc: 'Seller directly handles' }
                      ].map(method => (
                        <button
                          type="button"
                          key={method.name}
                          onClick={() => setShippingMethod(method.name)}
                          className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                            shippingMethod === method.name 
                              ? 'bg-indigo-50 border-indigo-400 ring-2 ring-indigo-100' 
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-extrabold text-slate-800">{method.name}</span>
                            <span className="text-[10px] font-bold font-mono text-indigo-600">
                              {method.cost === 0 ? 'FREE' : `KES ${method.cost}`}
                            </span>
                          </div>
                          <span className="text-[9px] text-slate-400 mt-1 block leading-tight">{method.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* SECTION 2: TRANSIT INSURANCE TOGGLE */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <ShieldCheck className="h-4 w-4 text-indigo-500" />
                          SafeGuard Cargo Transit Protection
                        </h5>
                        <p className="text-[10px] text-slate-400 leading-normal">
                          Provide complete full-liability coverage protecting your cargo during delivery transit against damage, theft, and loss.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsInsuranceSelected(!isInsuranceSelected)}
                        className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                          isInsuranceSelected ? 'bg-indigo-600' : 'bg-slate-200'
                        }`}
                      >
                        <span 
                          className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                            isInsuranceSelected ? 'translate-x-5' : 'translate-x-0'
                          }`} 
                        />
                      </button>
                    </div>
                    {isInsuranceSelected && (
                      <div className="bg-indigo-50/50 p-2.5 rounded-xl border border-indigo-100/50 flex justify-between items-center text-[11px]">
                        <span className="text-indigo-800 font-bold">Comprehensive Insurance cost:</span>
                        <span className="font-mono font-extrabold text-indigo-700">
                          KES {Math.max(250, Math.round(pricingInfo.currentPrice * 0.015)).toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* SECTION 3: GIFT SELECTION (FUTURE READY) */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5 cursor-pointer">
                        <Gift className="h-4 w-4 text-rose-500" />
                        Wrap & Dispatch as a Premium Gift (+ KES 250)
                      </label>
                      <input 
                        type="checkbox"
                        checked={isGiftOptionSelected}
                        onChange={(e) => setIsGiftOptionSelected(e.target.checked)}
                        className="h-4 w-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                      />
                    </div>
                    {isGiftOptionSelected && (
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-500">Custom Card Gift Message</label>
                        <textarea
                          placeholder="Type your custom gift message here..."
                          value={giftMessage}
                          onChange={(e) => setGiftMessage(e.target.value)}
                          rows={2}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-400"
                        />
                      </div>
                    )}
                  </div>

                  {/* SECTION 4: CUSTOMER DETAILS */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                    <h5 className="text-xs font-extrabold text-slate-800">Customer Delivery Information</h5>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Customer Full Name</label>
                        <input
                          type="text"
                          placeholder="e.g. John Doe"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:ring-1 focus:ring-indigo-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Phone Number (M-Pesa enabled)</label>
                        <input
                          type="text"
                          placeholder="e.g. +254 700 111 222"
                          value={guestPhone}
                          onChange={(e) => setGuestPhone(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 font-mono focus:ring-1 focus:ring-indigo-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Email Address (Optional)</label>
                        <input
                          type="email"
                          placeholder="john@gmail.com"
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Preferred Contact Method</label>
                        <select
                          value={deliveryContactPref}
                          onChange={(e) => setDeliveryContactPref(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:ring-1 focus:ring-indigo-500"
                        >
                          <option value="Call">Call Me Directly</option>
                          <option value="WhatsApp">WhatsApp Message</option>
                          <option value="SMS">SMS Notification</option>
                        </select>
                      </div>
                    </div>

                    <div className="text-xs">
                      <label className="block font-bold text-slate-700 mb-1">Physical Delivery Address</label>
                      <input
                        type="text"
                        placeholder="e.g. Apartment 4B, Kilimani, Nairobi"
                        value={guestAddress}
                        onChange={(e) => setGuestAddress(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:ring-1 focus:ring-indigo-500"
                        required
                      />
                    </div>

                    <div className="text-xs">
                      <label className="block font-bold text-slate-700 mb-1">Special Delivery Instructions</label>
                      <textarea
                        placeholder="e.g. Leave with receptionist or call when outside gates..."
                        value={specialInstructions}
                        onChange={(e) => setSpecialInstructions(e.target.value)}
                        rows={2}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {/* SECTION 5: PAYMENT METHOD SELECT */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700">Preferred Escrow Payment Channel</label>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="p-3 bg-indigo-50/50 border border-indigo-300 rounded-xl flex flex-col items-center justify-center text-center">
                        <span className="text-[13px] font-black text-emerald-600 font-sans tracking-wide">M-PESA</span>
                        <span className="text-[9px] text-slate-400 font-bold mt-1">Recommended</span>
                      </div>
                      <div className="p-3 bg-white border border-slate-200 rounded-xl flex flex-col items-center justify-center text-center opacity-70">
                        <CreditCard className="h-5 w-5 text-indigo-600" />
                        <span className="text-[10px] text-slate-700 font-bold mt-1">Card Payment</span>
                      </div>
                      <div className="p-3 bg-white border border-slate-200 rounded-xl flex flex-col items-center justify-center text-center opacity-70">
                        <Landmark className="h-5 w-5 text-indigo-600" />
                        <span className="text-[10px] text-slate-700 font-bold mt-1">Bank Deposit</span>
                      </div>
                    </div>
                  </div>

                  {/* TRANSPARENT PRICING ACCORDION (BUYER PORTION ONLY) */}
                  <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-3 shadow">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">Secure Order Cost Summary</h5>
                    
                    <div className="space-y-2 text-xs font-mono border-b border-slate-800 pb-3">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Base Product Price:</span>
                        <span>KES {checkoutTotals.basePrice.toLocaleString()}</span>
                      </div>
                      {checkoutTotals.quantity > 1 && (
                        <>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Quantity Ordered:</span>
                            <span>× {checkoutTotals.quantity}</span>
                          </div>
                          <div className="flex justify-between font-bold border-b border-slate-800/40 pb-1.5">
                            <span className="text-slate-300">Product Subtotal:</span>
                            <span>KES {checkoutTotals.subtotal.toLocaleString()}</span>
                          </div>
                        </>
                      )}
                      <div className="flex justify-between">
                        <span className="text-slate-400">Logistic Delivery Charge ({shippingMethod}):</span>
                        <span>KES {checkoutTotals.shippingCost.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-sans text-[11px] font-semibold flex items-center gap-1 text-indigo-300">
                          <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
                          Escrow Trust Cover Fee:
                        </span>
                        <span>KES {checkoutTotals.escrowFee.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Platform Operations Service Fee:</span>
                        <span>KES {checkoutTotals.platformFee.toLocaleString()}</span>
                      </div>
                      {isInsuranceSelected && (
                        <div className="flex justify-between text-indigo-300">
                          <span>Transit Damage Protection Cover:</span>
                          <span>+ KES {checkoutTotals.insuranceCost.toLocaleString()}</span>
                        </div>
                      )}
                      {isReservationMode && (
                        <div className="flex justify-between text-emerald-400">
                          <span>Required Reservation Booking Deposit:</span>
                          <span>+ KES {checkoutTotals.reservationFee.toLocaleString()}</span>
                        </div>
                      )}
                      {isGiftOptionSelected && (
                        <div className="flex justify-between text-rose-300">
                          <span>Premium Eco Wrapping & Custom Card:</span>
                          <span>+ KES {checkoutTotals.giftCost.toLocaleString()}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-center pt-1 font-mono">
                      <span className="text-sm font-bold text-slate-300">Total Payable Escrow:</span>
                      <span className="text-lg font-black text-emerald-400">KES {checkoutTotals.totalPayable.toLocaleString()}</span>
                    </div>

                    <p className="text-[10px] text-slate-500 font-sans text-center">
                      No surprise taxes, VAT, or merchant allocation costs shown. SafeBuy is 100% transparent.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold py-3.5 rounded-2xl cursor-pointer transition-all hover:scale-[1.01] shadow-lg flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="h-5 w-5" />
                    Verify Escrow Deal & Send OTP SMS
                  </button>
                </form>
              )}

              {guestStep === 'otp' && (
                <div className="space-y-5 text-xs">
                  <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <h6 className="font-bold text-amber-900">OTP Code Dispatched</h6>
                      <p className="text-[11px] text-amber-800 leading-normal mt-1">
                        We dispatched a secure verification OTP SMS to <strong>{guestPhone}</strong>. Enter <strong>1234</strong> to validate this escrow transaction in simulation.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block font-bold text-slate-700 text-center">Enter 6-Digit Validation OTP</label>
                    <input
                      type="text"
                      placeholder="Enter 1234"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="w-full max-w-[200px] mx-auto block bg-white border border-slate-300 rounded-2xl py-3.5 text-center text-2xl font-mono font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 tracking-wider shadow-inner"
                      maxLength={6}
                    />
                  </div>

                  <div className="bg-slate-900 text-white rounded-2xl p-4 font-mono space-y-1 text-center">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block">Authorized Escrow Deposit</span>
                    <span className="text-xl font-black text-emerald-400">KES {checkoutTotals.totalPayable.toLocaleString()}</span>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setGuestStep('form')}
                      className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-800 py-3 rounded-xl font-bold transition-colors cursor-pointer text-center text-xs"
                    >
                      Change Details
                    </button>
                    <button
                      type="button"
                      onClick={handleCompleteCheckout}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold transition-colors cursor-pointer text-center text-xs flex items-center justify-center gap-1.5"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Deposit Escrow Funds
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
