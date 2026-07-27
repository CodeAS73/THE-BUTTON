import React, { useState, useMemo } from 'react';
import { DbState, MerchantProduct, MerchantInventory, MerchantWalletTransaction } from '../types';
import { 
  Store, Package, ShoppingBag, ShieldAlert, Coins, 
  MessageSquare, Sparkles, Star, TrendingUp, FileText, 
  Download, Plus, Search, Check, AlertCircle, RefreshCw, 
  ArrowUpRight, ArrowDownRight, ArrowRight, CheckCircle, 
  X, Filter, Calendar, HelpCircle, Mail, ShieldCheck, Percent,
  Copy, QrCode, Code, Link2, Share2, Laptop, Globe
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Legend } from 'recharts';

interface MerchantPortalProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

export default function MerchantPortal({ dbState, setDbState }: MerchantPortalProps) {
  // Available simulated merchants for easy switching
  const activeMerchants = dbState.merchants.filter(m => m.status === 'Active');
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>('merchant-joe');
  
  const currentMerchant = useMemo(() => {
    return dbState.merchants.find(m => m.id === selectedMerchantId) || dbState.merchants[0];
  }, [dbState.merchants, selectedMerchantId]);

  // Tab State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'ai_builds' | 'products' | 'orders' | 'escrow' | 'wallet' | 'disputes' | 'ratings' | 'marketing' | 'invoices' | 'reports'>('dashboard');

  // Common UI states
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const downloadQrCode = (sku: string, productName: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = 300;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // White Background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 300, 300);
      
      // Beautiful border framing
      ctx.strokeStyle = '#4f46e5';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, 290, 290);
      
      // Draw standard QR finder patterns
      ctx.fillStyle = '#0f172a';
      // Top Left Finder
      ctx.fillRect(25, 25, 55, 55);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(33, 33, 39, 39);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(41, 41, 23, 23);
      
      // Top Right Finder
      ctx.fillRect(220, 25, 55, 55);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(228, 33, 39, 39);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(236, 41, 23, 23);
      
      // Bottom Left Finder
      ctx.fillRect(25, 220, 55, 55);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(33, 228, 39, 39);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(41, 236, 23, 23);

      // Simulated grid pattern blocks based on SKU
      ctx.fillStyle = '#0f172a';
      let seed = 0;
      for (let i = 0; i < sku.length; i++) {
        seed += sku.charCodeAt(i);
      }
      for (let x = 90; x < 210; x += 10) {
        for (let y = 25; y < 275; y += 10) {
          const val = Math.sin(seed + x * y) * 10000;
          if (Math.round(val) % 2 === 0) {
            ctx.fillRect(x, y, 7, 7);
          }
        }
      }
      for (let x = 25; x < 90; x += 10) {
        for (let y = 90; y < 210; y += 10) {
          const val = Math.cos(seed - x * y) * 5000;
          if (Math.round(val) % 2 === 0) {
            ctx.fillRect(x, y, 7, 7);
          }
        }
      }
      for (let x = 210; x < 275; x += 10) {
        for (let y = 90; y < 275; y += 10) {
          const val = Math.cos(seed + x - y) * 7000;
          if (Math.round(val) % 2 === 0) {
            ctx.fillRect(x, y, 7, 7);
          }
        }
      }
      
      // Stamp text branding on QR
      ctx.fillStyle = '#4f46e5';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SAFE BUY SECURE', 150, 140);
      ctx.fillText('ESCROW TRUST', 150, 155);
      
      // Initiate PNG File Download
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = `safebuy_qr_${sku.toLowerCase()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(`Downloaded high-contrast QR Code for SKU: ${sku}!`, 'success');
    }
  };

  // 1. AI BUILDS STATE
  const [aiTool, setAiTool] = useState<'product' | 'email' | 'risk'>('product');
  const [aiInputProduct, setAiInputProduct] = useState({ name: '', price: '45000', category: 'electronics-gadgets', features: 'USB-C, long battery life, premium chassis' });
  const [aiInputEmail, setAiInputEmail] = useState({ topic: 'End of summer blowout sale!', discount: '20', tone: 'Exciting' });
  const [aiInputRisk, setAiInputRisk] = useState({ claim: 'Buyer claims box arrived empty, but courier log states weights matched perfectly at pickup and handover.' });
  
  const [aiResult, setAiResult] = useState<any>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // 2. PRODUCTS STATE
  const [productSearch, setProductSearch] = useState('');
  const [productFilterCat, setProductFilterCat] = useState('all');
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    sku: '',
    price: '',
    category_id: 'cat-solar',
    description: '',
    quantity: '25',
    reorder_level: '5'
  });

  // --- DYNAMIC BUY BUTTON & WIDGET SANDBOX TOOLS STATE ---
  const [expandedProductToolsId, setExpandedProductToolsId] = useState<string | null>(null);
  const [editCampaignName, setEditCampaignName] = useState('Nairobi Clean Cooking Week');
  const [editCampaignDiscount, setEditCampaignDiscount] = useState('15');
  const [editCampaignPrice, setEditCampaignPrice] = useState('38250');
  const [activePreviewProductId, setActivePreviewProductId] = useState<string | null>(null);
  const [activeShareModalProductId, setActiveShareModalProductId] = useState<string | null>(null);
  const [activeShareChannel, setActiveShareChannel] = useState<string | null>(null);

  // 3. ORDERS STATE
  const [selectedOrderForOtp, setSelectedOrderForOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');

  // 4. WALLET STATE
  const [payoutAmount, setPayoutAmount] = useState('');
  const [bankAccount, setBankAccount] = useState('Co-operative Bank Acc #...9102');

  // 5. DISPUTES STATE
  const [disputeResponse, setDisputeResponse] = useState('');
  const [selectedDisputeId, setSelectedDisputeId] = useState<string | null>(null);
  const [uploadedEvidence, setUploadedEvidence] = useState<string[]>([]);

  // 6. RATINGS STATE
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});

  // 7. MARKETING STATE
  const [isAddingCampaign, setIsAddingCampaign] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    name: '',
    discountPercent: '15',
    startTime: '2026-07-20T10:00:00Z',
    endTime: '2026-07-21T10:00:00Z',
    selectedProductId: ''
  });

  // 8. INVOICES STATE
  const [viewingInvoice, setViewingInvoice] = useState<any | null>(null);

  // 9. REPORTS STATE
  const [reportDateRange, setReportDateRange] = useState('30days');
  const [exportFormat, setExportFormat] = useState<'csv' | 'excel' | 'pdf' | null>(null);

  // --- DATA DERIVATIONS ---
  // Merchant Products
  const merchantProducts = useMemo(() => {
    return dbState.merchant_products.filter(p => p.merchant_id === selectedMerchantId);
  }, [dbState.merchant_products, selectedMerchantId]);

  // Products with Inventories
  const productsWithInventory = useMemo(() => {
    return merchantProducts.map(p => {
      const inv = dbState.merchant_inventory.find(i => i.product_id === p.id);
      return {
        ...p,
        stock: inv ? inv.quantity : 0,
        reorder: inv ? inv.reorder_level : 0,
        warehouse: inv ? inv.warehouse_name : 'N/A'
      };
    });
  }, [merchantProducts, dbState.merchant_inventory]);

  // Wallet and balance details
  const merchantWallet = useMemo(() => {
    return dbState.merchant_wallets.find(w => w.merchant_id === selectedMerchantId) || {
      id: 'mock-wallet',
      balance: 154500.00,
      hold_balance: 12000.00,
      currency: 'KES'
    };
  }, [dbState.merchant_wallets, selectedMerchantId]);

  // Wallet ledger
  const walletTransactions = useMemo(() => {
    return dbState.merchant_wallet_transactions.filter(t => t.wallet_id === merchantWallet.id);
  }, [dbState.merchant_wallet_transactions, merchantWallet.id]);

  // Disputes
  const merchantDisputes = useMemo(() => {
    return dbState.merchant_disputes.filter(d => d.merchant_id === selectedMerchantId);
  }, [dbState.merchant_disputes, selectedMerchantId]);

  // Reviews
  const merchantReviews = useMemo(() => {
    return dbState.merchant_reviews.filter(r => r.merchant_id === selectedMerchantId);
  }, [dbState.merchant_reviews, selectedMerchantId]);

  // Orders matching merchant's products
  const merchantOrders = useMemo(() => {
    const productIds = new Set(merchantProducts.map(p => p.id));
    // Filter OMS order items
    const matchingOrderItems = dbState.oms_order_items.filter(item => productIds.has(item.product_id));
    const matchingOrderIds = new Set(matchingOrderItems.map(item => item.order_id));
    
    return dbState.oms_orders.filter(order => matchingOrderIds.has(order.id)).map(order => {
      const orderItems = matchingOrderItems.filter(item => item.order_id === order.id);
      const firstItem = orderItems[0];
      const product = merchantProducts.find(p => p.id === firstItem?.product_id);
      const buyer = dbState.user_profiles.find(u => u.user_id === order.buyer_id) || { first_name: 'Guest', last_name: 'Buyer' };
      
      const totalAmount = orderItems.reduce((acc, item) => acc + item.line_total, 0);

      return {
        ...order,
        items: orderItems,
        buyerName: `${buyer.first_name} ${buyer.last_name}`,
        sampleProductName: product ? product.name : 'Safe Buy Ordered Item',
        totalAmount
      };
    });
  }, [dbState.oms_orders, dbState.oms_order_items, merchantProducts, dbState.user_profiles, selectedMerchantId]);

  // Platform Invoices
  const merchantInvoices = useMemo(() => {
    // Generate simulated invoices based on merchant transactions & commissions
    return [
      { id: 'INV-2026-001', period: 'July 1 - July 15, 2026', type: 'Success Fees', amount: 18450.00, status: 'Paid', date: '2026-07-15' },
      { id: 'INV-2026-002', period: 'June 15 - June 30, 2026', type: 'Success Fees', amount: 24300.00, status: 'Paid', date: '2026-06-30' },
      { id: 'INV-2026-SUB', period: 'July 2026 Renewal', type: 'SaaS Subscription', amount: 4999.00, status: 'Paid', date: '2026-07-01' },
      { id: 'INV-2026-003', period: 'July 16 - July 19, 2026', type: 'Success Fees', amount: 5600.00, status: 'Pending', date: '2026-07-19' }
    ];
  }, [selectedMerchantId]);

  // Campaigns
  const flashCampaigns = useMemo(() => {
    return dbState.flash_sale_campaigns.filter(c => c.merchant_id === selectedMerchantId);
  }, [dbState.flash_sale_campaigns, selectedMerchantId]);

  // Aggregate Sales KPIs
  const kpis = useMemo(() => {
    const totalSalesKES = merchantOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const completedOrders = merchantOrders.filter(o => o.overall_status === 'Completed').length;
    const pendingOrders = merchantOrders.filter(o => o.overall_status !== 'Completed' && o.overall_status !== 'Returned').length;
    const outOfStockCount = productsWithInventory.filter(p => p.stock === 0).length;
    const pendingDisputes = merchantDisputes.filter(d => d.dispute_status === 'Open').length;
    
    // Average rating
    const avgRating = merchantReviews.length > 0 
      ? Number((merchantReviews.reduce((sum, r) => sum + r.rating, 0) / merchantReviews.length).toFixed(1))
      : 4.8;

    return {
      totalSalesKES,
      completedOrders,
      pendingOrders,
      outOfStockCount,
      pendingDisputes,
      avgRating
    };
  }, [merchantOrders, productsWithInventory, merchantDisputes, merchantReviews]);

  // Recharts Chart Data
  const salesChartData = useMemo(() => {
    return [
      { name: '07-10', Sales: 185000, Escrow: 45000, Disputes: 0 },
      { name: '07-11', Sales: 240000, Escrow: 60000, Disputes: 0 },
      { name: '07-12', Sales: kpis.totalSalesKES > 0 ? kpis.totalSalesKES * 0.4 : 320000, Escrow: 85000, Disputes: 1 },
      { name: '07-13', Sales: kpis.totalSalesKES > 0 ? kpis.totalSalesKES * 0.6 : 290000, Escrow: 110000, Disputes: 0 },
      { name: '07-14', Sales: kpis.totalSalesKES > 0 ? kpis.totalSalesKES * 0.8 : 410000, Escrow: 154000, Disputes: 0 },
      { name: '07-15', Sales: kpis.totalSalesKES > 0 ? kpis.totalSalesKES * 0.9 : 380000, Escrow: 120000, Disputes: 1 },
      { name: '07-16', Sales: kpis.totalSalesKES > 0 ? kpis.totalSalesKES : 450000, Escrow: merchantWallet.balance, Disputes: kpis.pendingDisputes },
    ];
  }, [kpis.totalSalesKES, merchantWallet.balance, kpis.pendingDisputes]);

  const productChartData = useMemo(() => {
    return productsWithInventory.map(p => ({
      name: p.name.length > 18 ? p.name.substring(0, 15) + '...' : p.name,
      Stock: p.stock,
      Price: p.price / 1000 // In thousands
    }));
  }, [productsWithInventory]);


  // --- INTERACTIVE ACTIONS ---

  // AI Generation
  const handleAiBuild = () => {
    setIsAiLoading(true);
    setAiResult(null);
    
    setTimeout(() => {
      setIsAiLoading(false);
      if (aiTool === 'product') {
        const skuSuggested = `SB-MMS-${aiInputProduct.name.toUpperCase().replace(/\s+/g, '-').substring(0, 8)}-${Math.floor(100 + Math.random() * 900)}`;
        const featuresList = aiInputProduct.features.split(',').map(f => f.trim());
        
        setAiResult({
          title: `Smart ${aiInputProduct.name}`,
          description: `The highly optimized, enterprise-ready Smart ${aiInputProduct.name} is engineered specifically for premium reliability. Packed with ${featuresList.join(', ')}, this is the ideal product variant for modern eco-efficient setups. Built with a heavy focus on durable hardware and premium user satisfaction.`,
          bulletPoints: [
            `Equipped with authentic state-of-the-art ${featuresList[0] || 'efficiency elements'}.`,
            `High performance components ensuring ${featuresList[1] || 'superb runtimes'}.`,
            `Fully compliant with Safe Buy Escrow isolation tracking standards.`
          ],
          suggestedSku: skuSuggested,
          confidenceScore: '98.5%',
          tokensUsed: 148,
          seoKeywords: `${aiInputProduct.name.toLowerCase()}, smart home appliances, dynamic ${featuresList[0] || 'efficiency'}`
        });
        showToast('AI Product Listing drafted successfully!');
      } else if (aiTool === 'email') {
        setAiResult({
          subject: `🔥 EXCLUSIVE DEAL: Get ${aiInputEmail.topic} up to ${aiInputEmail.discount}% OFF!`,
          body: `Dear customer,\n\nWe have prepared an exclusive, lightning-fast opportunity just for you! For the next 24 hours only, get our premium wholesale item catalog on Safe Buy with an amazing ${aiInputEmail.discount}% checkout waiver.\n\nOur escrow ledger ensures your deposit remains 100% protected until verified by picker audits.\n\nWarm regards,\nSales Director - ${currentMerchant.name}`,
          audienceSegment: 'High-Value Safe Buy Re-shoppers',
          suggestedCoupons: `SAVE-${aiInputEmail.discount}-NOW`,
          confidenceScore: '96%',
          tokensUsed: 215
        });
        showToast('AI Promotional campaign generated!');
      } else {
        setAiResult({
          recommendedAction: 'Escrow Dispute Settlement Negotiation',
          liabilityWeight: 'Medium (35%)',
          defenseDraft: `We appreciate the customer raising this case. The item was double-inspected at the branch warehouse before dispatch. Courier weight signatures of 4.2kg perfectly match the factory specifications. We request the platform arbiter review our physical inventory audit snapshots attached. We are, however, willing to waive success fee credits as a gesture of goodwill.`,
          riskCategory: 'Low Risk of Fraud Circle',
          estimatedFeeWaiver: 'KES 2,500',
          tokensUsed: 180
        });
        showToast('AI Dispute risk assessment ready!');
      }
    }, 1200);
  };

  // Convert AI product draft to active product list
  const applyAiProduct = () => {
    if (!aiResult) return;
    
    const newProdId = `prod-ai-${Math.floor(1000 + Math.random() * 9000)}`;
    const newProdObj: MerchantProduct = {
      id: newProdId,
      merchant_id: selectedMerchantId,
      category_id: 'cat-solar',
      sku: aiResult.suggestedSku,
      name: aiResult.title,
      slug: aiResult.title.toLowerCase().replace(/\s+/g, '-'),
      description: aiResult.description,
      price: parseFloat(aiInputProduct.price),
      product_type: 'Physical',
      status: 'Published',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const newInvObj: MerchantInventory = {
      id: `inv-ai-${Math.floor(1000 + Math.random() * 9000)}`,
      product_id: newProdId,
      quantity: 50,
      reorder_level: 5,
      location_id: 'branch-joe-hq',
      warehouse_name: 'Main Storage Room A',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      merchant_products: [newProdObj, ...prev.merchant_products],
      merchant_inventory: [newInvObj, ...prev.merchant_inventory],
      audit_logs: [{
        id: `aud-${Math.floor(10000 + Math.random() * 90000)}`,
        user_id: 'user-merchant',
        event_type: 'PRODUCT_CREATE_AI',
        table_name: 'merchant_products',
        record_id: newProdId,
        action_type: 'INSERT',
        old_values: null,
        new_values: { name: newProdObj.name, sku: newProdObj.sku },
        ip_address: '192.168.10.42',
        user_agent: 'AI Studio Portal',
        correlation_id: `corr-${Math.floor(100000 + Math.random() * 900000)}`,
        created_at: new Date().toISOString()
      }, ...prev.audit_logs]
    }));

    showToast('AI Draft published live successfully!');
    setActiveTab('products');
    setAiResult(null);
  };

  // Manual Product Creation
  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.sku || !newProduct.price) {
      showToast('Please fill all mandatory fields', 'error');
      return;
    }

    const newProdId = `prod-manual-${Math.floor(1000 + Math.random() * 9000)}`;
    const prodPrice = parseFloat(newProduct.price);

    const newProdObj: MerchantProduct = {
      id: newProdId,
      merchant_id: selectedMerchantId,
      category_id: newProduct.category_id,
      sku: newProduct.sku,
      name: newProduct.name,
      slug: newProduct.name.toLowerCase().replace(/\s+/g, '-'),
      description: newProduct.description,
      price: prodPrice,
      product_type: 'Physical',
      status: 'Published',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const newInvObj: MerchantInventory = {
      id: `inv-${Math.floor(1000 + Math.random() * 9000)}`,
      product_id: newProdId,
      quantity: parseInt(newProduct.quantity) || 10,
      reorder_level: parseInt(newProduct.reorder_level) || 2,
      location_id: 'branch-joe-hq',
      warehouse_name: 'Bulk Warehousing Bay 3',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      merchant_products: [newProdObj, ...prev.merchant_products],
      merchant_inventory: [newInvObj, ...prev.merchant_inventory]
    }));

    setIsAddingProduct(false);
    setNewProduct({
      name: '',
      sku: '',
      price: '',
      category_id: 'cat-solar',
      description: '',
      quantity: '25',
      reorder_level: '5'
    });
    showToast('Manual product listed and warehouse inventory updated!');
  };

  // Toggle Product Status
  const toggleProductStatus = (productId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Published' ? 'Draft' : 'Published';
    setDbState(prev => ({
      ...prev,
      merchant_products: prev.merchant_products.map(p => 
        p.id === productId ? { ...p, status: nextStatus } : p
      )
    }));
    showToast(`Product status changed to ${nextStatus}`);
  };

  // Delete Product
  const deleteProduct = (productId: string) => {
    setDbState(prev => ({
      ...prev,
      merchant_products: prev.merchant_products.filter(p => p.id !== productId),
      merchant_inventory: prev.merchant_inventory.filter(i => i.product_id !== productId)
    }));
    showToast('Product discontinued and removed from catalog.', 'info');
  };

  // Fulfill Order Stage
  const handleUpdateOrderStatus = (orderId: string, currentStatus: string) => {
    let nextStatus = 'Processing';
    let logisticsStatus = 'Pending';
    
    if (currentStatus === 'Created' || currentStatus === 'Processing') {
      nextStatus = 'Shipped';
      logisticsStatus = 'In_Transit';
    } else if (currentStatus === 'Shipped') {
      nextStatus = 'Completed';
      logisticsStatus = 'Delivered';
    }

    setDbState(prev => ({
      ...prev,
      oms_orders: prev.oms_orders.map(o => 
        o.id === orderId ? { ...o, overall_status: nextStatus, logistics_status: logisticsStatus } : o
      )
    }));
    showToast(`Order updated to status: ${nextStatus}`);
  };

  // Verify Handover OTP from buyer to release escrow immediately
  const handleVerifyHandoverOtp = () => {
    if (!selectedOrderForOtp) return;
    if (otpInput.trim() !== '8829') {
      showToast('Incorrect handover verification OTP. Please request buyer to refresh their pass.', 'error');
      return;
    }

    // Handover triggers Escrow status release
    const orderObj = dbState.oms_orders.find(o => o.id === selectedOrderForOtp);
    if (!orderObj) return;

     // Direct Trust Settlement Split Engine Calculations
     const orderItems = dbState.oms_order_items.filter(item => item.order_id === selectedOrderForOtp);
     const grossTotal = orderItems.length > 0 
       ? orderItems.reduce((acc, item) => acc + item.line_total, 0)
       : 150000;
    const successFeeRate = 0.025; // 2.5% Safe Buy Platform Fee
    const courierRate = 0.015; // 1.5% Logistics Allocation
    const insuranceRate = 0.005; // 0.5% Dispute Underwriting
    const pspRate = 0.005; // 0.5% Bank Transfer / PSP Clearence Fee

    const successFeeCut = grossTotal * successFeeRate;
    const courierPayout = grossTotal * courierRate;
    const insuranceCut = grossTotal * insuranceRate;
    const pspCharges = grossTotal * pspRate;
    const merchantNetSettlement = grossTotal - (successFeeCut + courierPayout + insuranceCut + pspCharges);

    const newTx: MerchantWalletTransaction = {
      id: `tx-m-settled-${Math.floor(1000 + Math.random() * 9000)}`,
      wallet_id: merchantWallet.id,
      transaction_type: 'Credit',
      amount: merchantNetSettlement,
      previous_balance: merchantWallet.balance,
      current_balance: merchantWallet.balance + merchantNetSettlement,
      reference_type: 'Order_Escrow_Payout',
      reference_id: selectedOrderForOtp,
      description: `Automated Trust Settlement: Net KES ${merchantNetSettlement.toLocaleString()} paid directly to Bank Beneficiary Account. Deducted Success Fee (KES ${successFeeCut}), Courier Payment (KES ${courierPayout}), and PSP Charge (KES ${pspCharges}).`,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      oms_orders: prev.oms_orders.map(o => 
        o.id === selectedOrderForOtp ? { ...o, overall_status: 'Completed', logistics_status: 'Delivered', escrow_status: 'Released_To_Merchant' } : o
      ),
      merchant_wallets: prev.merchant_wallets.map(w => 
        w.merchant_id === selectedMerchantId ? { ...w, balance: w.balance + merchantNetSettlement } : w
      ),
      merchant_wallet_transactions: [newTx, ...prev.merchant_wallet_transactions]
    }));

    showToast(`Secure OTP Verified! Trust Settlement completed automatically. Net KES ${merchantNetSettlement.toLocaleString()} routed directly to your bank.`, 'success');
    setSelectedOrderForOtp(null);
    setOtpInput('');
  };

  // Cashout / Payout Payout Request
  const handlePayoutRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(payoutAmount);
    if (isNaN(amt) || amt <= 0) {
      showToast('Please enter a valid positive payout amount.', 'error');
      return;
    }

    if (amt > merchantWallet.balance) {
      showToast('Insufficient active balance available for withdrawal.', 'error');
      return;
    }

    const newSettlementId = `settlement-${Math.floor(1000 + Math.random() * 9000)}`;
    const newSettlement = {
      id: newSettlementId,
      merchant_id: selectedMerchantId,
      amount: amt,
      settlement_status: 'Processing' as const,
      bank_account_id: bankAccount,
      payout_date: null,
      success_fees_deducted: amt * 0.025, // 2.5% Success Fees
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const newTx: MerchantWalletTransaction = {
      id: `tx-m-debit-${Math.floor(1000 + Math.random() * 9000)}`,
      wallet_id: merchantWallet.id,
      transaction_type: 'Debit',
      amount: amt,
      previous_balance: merchantWallet.balance,
      current_balance: merchantWallet.balance - amt,
      reference_type: 'Settlement_Debit',
      reference_id: newSettlementId,
      description: `Settlement cashout requested. Funds routing to bank: ${bankAccount}`,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      merchant_settlements: [newSettlement, ...prev.merchant_settlements],
      merchant_wallets: prev.merchant_wallets.map(w => 
        w.merchant_id === selectedMerchantId ? { ...w, balance: w.balance - amt } : w
      ),
      merchant_wallet_transactions: [newTx, ...prev.merchant_wallet_transactions]
    }));

    showToast(`Settlement batch requested. KES ${amt.toLocaleString()} processing!`);
    setPayoutAmount('');
  };

  // Resolve Dispute
  const handleResolveDispute = (disputeId: string, offerRefund: boolean) => {
    setDbState(prev => ({
      ...prev,
      merchant_disputes: prev.merchant_disputes.map(d => 
        d.id === disputeId ? { 
          ...d, 
          dispute_status: offerRefund ? 'Resolved_Refunded' : 'Resolved_MerchantPaid',
          resolution_notes: offerRefund ? 'Refund approved by merchant.' : 'Dispute dismissed, merchant paid after verification.'
        } : d
      )
    }));
    showToast(offerRefund ? 'Refund processed. Escrow released to buyer.' : 'Defense draft submitted. Awaiting arbitration decision.', 'info');
    setSelectedDisputeId(null);
    setDisputeResponse('');
  };

  // Add Comment/Reply to Customer Review
  const submitReviewReply = (reviewId: string) => {
    const text = replyTexts[reviewId];
    if (!text || !text.trim()) return;

    setDbState(prev => ({
      ...prev,
      merchant_reviews: prev.merchant_reviews.map(r => 
        r.id === reviewId ? { ...r, comment: `${r.comment || ''} | Merchant Response: "${text}"` } : r
      )
    }));

    showToast('Reply saved and synced to public store feedback!');
    setReplyTexts(prev => ({ ...prev, [reviewId]: '' }));
  };

  // Add Marketing Campaign
  const handleAddCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampaign.name || !newCampaign.selectedProductId) {
      showToast('Please select a campaign name and promotional product.', 'error');
      return;
    }

    const campaignId = `camp-${Math.floor(1000 + Math.random() * 9000)}`;
    const newCampObj = {
      id: campaignId,
      merchant_id: selectedMerchantId,
      name: newCampaign.name,
      start_time: newCampaign.startTime,
      end_time: newCampaign.endTime,
      status: 'Active' as const,
      created_at: new Date().toISOString()
    };

    const newCampItem = {
      id: `item-${Math.floor(1000 + Math.random() * 9000)}`,
      campaign_id: campaignId,
      product_id: newCampaign.selectedProductId,
      promotional_price: 15000, // mock promotional price
      allocated_quantity: 100,
      sold_quantity: 0,
      max_per_user: 2,
      created_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      flash_sale_campaigns: [newCampObj, ...prev.flash_sale_campaigns],
      flash_sale_items: [newCampItem, ...prev.flash_sale_items]
    }));

    setIsAddingCampaign(false);
    setNewCampaign({
      name: '',
      discountPercent: '15',
      startTime: '2026-07-20T10:00:00Z',
      endTime: '2026-07-21T10:00:00Z',
      selectedProductId: ''
    });
    showToast('Flash sale campaign scheduled live with real-time stock allocation!');
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 font-sans" id="merchant_portal_layout">
      {/* Toast Alert Banner */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 transition-all duration-300 transform translate-y-0 ${
          toast.type === 'success' ? 'bg-emerald-600 text-white' : 
          toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-white'
        }`} id="merchant_toast_alert">
          {toast.type === 'success' ? <CheckCircle className="h-5 w-5 shrink-0" /> : <AlertCircle className="h-5 w-5 shrink-0" />}
          <span className="text-sm font-semibold">{toast.message}</span>
        </div>
      )}

      {/* TOP COMPLIANCE BAR & SWITCH SELECTOR */}
      <div className="bg-slate-900 border-b border-slate-800 text-white px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-indigo-600 rounded-lg">
            <Store className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Safe Buy Merchant Portal</h2>
            <p className="text-xs text-slate-400">Self-service merchant terminal to manage products, release escrows, audit ledgers, and trigger AI copilots.</p>
          </div>
        </div>

        {/* Dynamic Simulator Switcher */}
        <div className="flex items-center gap-3 bg-slate-800/80 p-2 rounded-xl border border-slate-700">
          <span className="text-xs font-semibold text-indigo-400">Merchant Persona Selector:</span>
          <select 
            value={selectedMerchantId}
            onChange={(e) => {
              setSelectedMerchantId(e.target.value);
              showToast(`Switched active workspace to merchant account!`);
            }}
            className="bg-slate-900 text-white text-xs border border-slate-700 px-3 py-1.5 rounded-lg outline-none cursor-pointer"
          >
            {dbState.merchants.map(m => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* HORIZONTAL SECONDARY NAVIGATION */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40 px-8 py-1 overflow-x-auto flex gap-1">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'dashboard' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <TrendingUp className="h-4 w-4" />
          Dashboard
        </button>
        <button 
          onClick={() => setActiveTab('ai_builds')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'ai_builds' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles className="h-4 w-4 text-indigo-500" />
          AI Copilot Desk
        </button>
        <button 
          onClick={() => setActiveTab('products')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'products' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Package className="h-4 w-4" />
          Products ({productsWithInventory.length})
        </button>
        <button 
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'orders' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          Orders ({merchantOrders.length})
        </button>
        <button 
          onClick={() => setActiveTab('escrow')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'escrow' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldAlert className="h-4 w-4 text-emerald-500" />
          Escrow Monitoring
        </button>
        <button 
          onClick={() => setActiveTab('wallet')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'wallet' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Coins className="h-4 w-4 text-emerald-600" />
          Escrow Settlements
        </button>
        <button 
          onClick={() => setActiveTab('disputes')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'disputes' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldAlert className="h-4 w-4 text-rose-500" />
          Disputes ({merchantDisputes.length})
        </button>
        <button 
          onClick={() => setActiveTab('ratings')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'ratings' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <MessageSquare className="h-4 w-4 text-amber-500" />
          Ratings ({merchantReviews.length})
        </button>
        <button 
          onClick={() => setActiveTab('marketing')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'marketing' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Percent className="h-4 w-4 text-amber-500" />
          Flash Sales
        </button>
        <button 
          onClick={() => setActiveTab('invoices')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'invoices' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="h-4 w-4" />
          Invoices
        </button>
        <button 
          onClick={() => setActiveTab('reports')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'reports' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="h-4 w-4 text-teal-600" />
          Reports
        </button>
      </div>

      {/* CORE WORKSPACE CONTENT */}
      <div className="p-8">

        {/* 1. DASHBOARD VIEW */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8" id="dashboard_tab_view">
            {/* Top Stat Blocks */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Sales Turnover</span>
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold font-mono">KES {kpis.totalSalesKES.toLocaleString()}</h3>
                <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1 font-semibold">
                  <ArrowUpRight className="h-4 w-4" />
                  +12.4% vs last period
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Escrow Trust Settlements</span>
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-emerald-600" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold font-mono text-emerald-700">KES {merchantWallet.balance.toLocaleString()}</h3>
                <p className="text-xs text-slate-500 mt-2 font-mono">
                  Pending Custody: KES {merchantWallet.hold_balance.toLocaleString()}
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending Fulfillments</span>
                  <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold font-mono">{kpis.pendingOrders} Orders</h3>
                <p className="text-xs text-rose-500 mt-2 flex items-center gap-1 font-semibold">
                  {kpis.outOfStockCount > 0 ? `${kpis.outOfStockCount} items out of stock!` : 'All inventory levels healthy'}
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Trust SLA Score</span>
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Star className="h-5 w-5 text-amber-500" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold font-mono">{kpis.avgRating} / 5.0</h3>
                <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                  Active Disputes: <strong className="text-rose-600 font-mono font-bold">{kpis.pendingDisputes}</strong>
                </p>
              </div>
            </div>

            {/* Performance Visualizer Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
                <h3 className="text-base font-bold text-slate-800 mb-6">Sales Revenue & Escrow Flows History</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salesChartData}>
                      <defs>
                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area type="monotone" dataKey="Sales" stroke="#6366f1" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2.5} />
                      <Area type="monotone" dataKey="Escrow" stroke="#10b981" fillOpacity={0} strokeWidth={1.5} strokeDasharray="4 4" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Quick Actions & AI Suggestions card */}
              <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 bg-indigo-800/40 px-3 py-1.5 rounded-lg border border-indigo-700/50 w-fit mb-6">
                    <Sparkles className="h-4 w-4 text-indigo-400" />
                    <span className="text-xs font-bold text-indigo-300">AI Merchant Optimizer</span>
                  </div>
                  <h4 className="text-lg font-bold mb-3">Optimize Safe-Power Solar Stocks</h4>
                  <p className="text-xs text-indigo-200 leading-relaxed mb-6">
                    We noticed high order frequencies for "Safe-Power 5KVA Hybrid Solar Inverter". Your main warehouse is down to 18 units. AI forecasts a stockout risk in 4 days.
                  </p>
                  
                  <div className="space-y-3">
                    <button 
                      onClick={() => {
                        setAiTool('product');
                        setAiInputProduct({
                          name: 'Safe-Power 5KVA Inverter Plus',
                          price: '135000',
                          category: 'solar-energy',
                          features: 'Dynamic voltage control, Triple-MPPT tracking, smartphone logger'
                        });
                        setActiveTab('ai_builds');
                        showToast('Drafting optimized solar inverter list!');
                      }}
                      className="w-full bg-white/10 hover:bg-white/15 border border-white/10 text-white py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-between transition-all"
                    >
                      <span>Draft Variant via AI Builder</span>
                      <ArrowRight className="h-4 w-4 text-indigo-400" />
                    </button>

                    <button 
                      onClick={() => {
                        setActiveTab('marketing');
                        setIsAddingCampaign(true);
                        showToast('Creating Flash Promotion campaign!');
                      }}
                      className="w-full bg-white/10 hover:bg-white/15 border border-white/10 text-white py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-between transition-all"
                    >
                      <span>Schedule a 15% Off Flash Sale</span>
                      <ArrowRight className="h-4 w-4 text-indigo-400" />
                    </button>
                  </div>
                </div>

                <div className="border-t border-indigo-800/60 pt-4 mt-6 flex items-center justify-between text-xs text-indigo-300">
                  <span>AI Agent SLA Confidence</span>
                  <span className="font-mono font-bold text-white">98.5% Verified</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. AI COPILOT DESK */}
        {activeTab === 'ai_builds' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8" id="ai_builds_tab_view">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Form Input Panel */}
              <div className="w-full lg:w-5/12 space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-800 mb-1">AI Copilot Creative Workspace</h3>
                  <p className="text-xs text-slate-500">Draft high-converting products, email newsletters, or dispute legal arguments with corporate-aligned compliance models.</p>
                </div>

                {/* AI tool selection buttons */}
                <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-xl">
                  <button 
                    onClick={() => { setAiTool('product'); setAiResult(null); }}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      aiTool === 'product' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Product Catalog
                  </button>
                  <button 
                    onClick={() => { setAiTool('email'); setAiResult(null); }}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      aiTool === 'email' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Email Drafter
                  </button>
                  <button 
                    onClick={() => { setAiTool('risk'); setAiResult(null); }}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      aiTool === 'risk' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Risk Shield
                  </button>
                </div>

                {/* Product Generator Form */}
                {aiTool === 'product' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Product Title / Base Name</label>
                      <input 
                        type="text" 
                        value={aiInputProduct.name}
                        onChange={(e) => setAiInputProduct(p => ({ ...p, name: e.target.value }))}
                        placeholder="e.g. Aero-Cool Hybrid Solar Freezer"
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Base Selling Price (KES)</label>
                        <input 
                          type="number" 
                          value={aiInputProduct.price}
                          onChange={(e) => setAiInputProduct(p => ({ ...p, price: e.target.value }))}
                          className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Category</label>
                        <select 
                          value={aiInputProduct.category}
                          onChange={(e) => setAiInputProduct(p => ({ ...p, category: e.target.value }))}
                          className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none"
                        >
                          <option value="electronics-gadgets">Electronics</option>
                          <option value="home-appliances">Kitchen Appliances</option>
                          <option value="solar-energy">Solar & Energy</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Unique selling bullet features</label>
                      <textarea 
                        rows={3}
                        value={aiInputProduct.features}
                        onChange={(e) => setAiInputProduct(p => ({ ...p, features: e.target.value }))}
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none"
                        placeholder="e.g. low-voltage protection, smart sensor, digital thermostat"
                      />
                    </div>
                  </div>
                )}

                {/* Promotional Email Drafter Form */}
                {aiTool === 'email' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Campaign Theme</label>
                      <input 
                        type="text" 
                        value={aiInputEmail.topic}
                        onChange={(e) => setAiInputEmail(p => ({ ...p, topic: e.target.value }))}
                        placeholder="e.g. End of year clearance promo"
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Promotional Offer (%)</label>
                        <input 
                          type="number" 
                          value={aiInputEmail.discount}
                          onChange={(e) => setAiInputEmail(p => ({ ...p, discount: e.target.value }))}
                          className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Copywriter Tone</label>
                        <select 
                          value={aiInputEmail.tone}
                          onChange={(e) => setAiInputEmail(p => ({ ...p, tone: e.target.value }))}
                          className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none"
                        >
                          <option value="Exciting">Exciting & Urgent</option>
                          <option value="Professional">Professional Corporate</option>
                          <option value="Playful">Playful & Soft</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* Risk shield form */}
                {aiTool === 'risk' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Active Dispute Context / Buyer Claims Details</label>
                      <textarea 
                        rows={5}
                        value={aiInputRisk.claim}
                        onChange={(e) => setAiInputRisk(p => ({ ...p, claim: e.target.value }))}
                        className="w-full border border-slate-200 p-2.5 text-xs rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none text-slate-700"
                        placeholder="Copy paste raw dispute claim log here..."
                      />
                    </div>
                  </div>
                )}

                <button 
                  onClick={handleAiBuild}
                  disabled={isAiLoading || (aiTool === 'product' && !aiInputProduct.name)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed"
                >
                  {isAiLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Inference running against Gemini...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-white" />
                      Generate AI Draft
                    </>
                  )}
                </button>
              </div>

              {/* Outputs AI Response Panel */}
              <div className="flex-1 bg-slate-50 rounded-2xl border border-slate-200 p-6 flex flex-col justify-between min-h-[400px]">
                {aiResult ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-ping" />
                        <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Draft Output Generated</span>
                      </div>
                      <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md font-mono font-bold">Accuracy: {aiResult.confidenceScore || 'High'}</span>
                    </div>

                    {aiTool === 'product' && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-800">{aiResult.title}</h4>
                        <div className="p-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-600 leading-relaxed">
                          {aiResult.description}
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Key highlights</span>
                          <ul className="space-y-1">
                            {aiResult.bulletPoints.map((b: string, i: number) => (
                              <li key={i} className="text-xs text-slate-700 flex items-start gap-2">
                                <span className="text-indigo-500 mt-1">✔</span>
                                {b}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-2">
                          <div className="bg-white border border-slate-200 rounded-xl p-3">
                            <span className="text-[10px] font-bold text-slate-400 block">Suggested SKU</span>
                            <span className="text-xs font-mono font-bold text-slate-800">{aiResult.suggestedSku}</span>
                          </div>
                          <div className="bg-white border border-slate-200 rounded-xl p-3">
                            <span className="text-[10px] font-bold text-slate-400 block">SEO Target Tags</span>
                            <span className="text-xs font-semibold text-slate-700">{aiResult.seoKeywords}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {aiTool === 'email' && (
                      <div className="space-y-4">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Subject Line</span>
                          <span className="text-xs font-bold text-slate-800">{aiResult.subject}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Email Body Draft</span>
                          <div className="p-4 bg-white border border-slate-200 rounded-xl text-xs text-slate-600 leading-relaxed font-sans whitespace-pre-line">
                            {aiResult.body}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-white p-3 rounded-xl border border-slate-200">
                            <span className="text-[10px] text-slate-400 block font-bold">Suggested Coupon Code</span>
                            <span className="text-xs font-mono font-bold text-slate-800">{aiResult.suggestedCoupons}</span>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-slate-200">
                            <span className="text-[10px] text-slate-400 block font-bold">Recommended Target Audience</span>
                            <span className="text-xs font-semibold text-slate-700">{aiResult.audienceSegment}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {aiTool === 'risk' && (
                      <div className="space-y-4">
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-3">
                          <ShieldCheck className="h-5 w-5 text-indigo-600 mt-0.5" />
                          <div>
                            <span className="text-[10px] text-slate-400 block font-bold uppercase">Compliance Strategy Decision</span>
                            <span className="text-xs font-bold text-indigo-800">{aiResult.recommendedAction}</span>
                          </div>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">AI Defense Draft Statement</span>
                          <div className="p-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-600 leading-relaxed">
                            {aiResult.defenseDraft}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-white p-3 rounded-xl border border-slate-200">
                            <span className="text-[10px] text-slate-400 block font-bold">Estimated Liability Weight</span>
                            <span className="text-xs font-bold text-rose-600">{aiResult.liabilityWeight}</span>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-slate-200">
                            <span className="text-[10px] text-slate-400 block font-bold">SLA Waiver Savings Estimate</span>
                            <span className="text-xs font-mono font-bold text-emerald-600">{aiResult.estimatedFeeWaiver}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Quick action convert to live database entity */}
                    {aiTool === 'product' && (
                      <div className="border-t border-slate-200 pt-4 flex gap-3">
                        <button 
                          onClick={applyAiProduct}
                          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                          Apply & Publish Dynamic Product Draft
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center my-auto">
                    <Sparkles className="h-10 w-10 text-indigo-200 mb-3" />
                    <span className="text-sm font-semibold text-slate-600">Awaiting Generation Input</span>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm">Use the form controls to input details and trigger Gemini's corporate-aligned optimization models.</p>
                  </div>
                )}

                {aiResult && (
                  <div className="border-t border-slate-200 pt-4 mt-6 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span>Generated via gemini-2.5-flash</span>
                    <span>Tokens: {aiResult.tokensUsed}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 3. PRODUCTS CATALOG VIEW */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6" id="products_tab_view">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search SKUs or titles..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-indigo-500 w-full"
                  />
                </div>
                <select 
                  value={productFilterCat}
                  onChange={(e) => setProductFilterCat(e.target.value)}
                  className="bg-white text-slate-700 border border-slate-200 rounded-xl text-xs py-2 px-3 outline-none"
                >
                  <option value="all">All Categories</option>
                  <option value="cat-solar">Solar Energy</option>
                  <option value="cat-appliances">Kitchen Appliances</option>
                </select>
              </div>

              <button 
                onClick={() => setIsAddingProduct(!isAddingProduct)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                <Plus className="h-4 w-4" />
                Add New Product
              </button>
            </div>

            {/* Inbound Manual Listing Form Block */}
            {isAddingProduct && (
              <form onSubmit={handleCreateProduct} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-3 pb-2 border-b border-slate-200">
                  <h4 className="text-xs font-bold uppercase text-slate-500">Manual Product Registration Ledger</h4>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Product Name</label>
                  <input 
                    type="text" 
                    value={newProduct.name}
                    onChange={(e) => setNewProduct(p => ({ ...p, name: e.target.value }))}
                    className="w-full border border-slate-200 bg-white p-2 text-xs rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="e.g. Aero-Cool Smart Microwave"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">SKU Code</label>
                  <input 
                    type="text" 
                    value={newProduct.sku}
                    onChange={(e) => setNewProduct(p => ({ ...p, sku: e.target.value }))}
                    className="w-full border border-slate-200 bg-white p-2 text-xs rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                    placeholder="SB-MMS-MW-90"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Selling Price (KES)</label>
                  <input 
                    type="number" 
                    value={newProduct.price}
                    onChange={(e) => setNewProduct(p => ({ ...p, price: e.target.value }))}
                    className="w-full border border-slate-200 bg-white p-2 text-xs rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                    placeholder="24500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Category Mapping</label>
                  <select 
                    value={newProduct.category_id}
                    onChange={(e) => setNewProduct(p => ({ ...p, category_id: e.target.value }))}
                    className="w-full border border-slate-200 bg-white p-2 text-xs rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="cat-solar">Solar Energy</option>
                    <option value="cat-appliances">Kitchen Appliances</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Warehouse Stock Qty</label>
                  <input 
                    type="number" 
                    value={newProduct.quantity}
                    onChange={(e) => setNewProduct(p => ({ ...p, quantity: e.target.value }))}
                    className="w-full border border-slate-200 bg-white p-2 text-xs rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Reorder Level Threshold</label>
                  <input 
                    type="number" 
                    value={newProduct.reorder_level}
                    onChange={(e) => setNewProduct(p => ({ ...p, reorder_level: e.target.value }))}
                    className="w-full border border-slate-200 bg-white p-2 text-xs rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Product Description</label>
                  <textarea 
                    rows={2}
                    value={newProduct.description}
                    onChange={(e) => setNewProduct(p => ({ ...p, description: e.target.value }))}
                    className="w-full border border-slate-200 bg-white p-2 text-xs rounded-lg outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="Provide full compliance and functional specifications..."
                  />
                </div>
                <div className="md:col-span-3 flex justify-end gap-2 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setIsAddingProduct(false)}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Publish Product Listing
                  </button>
                </div>
              </form>
            )}

            {/* Products Data Grid */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    <th className="py-3 px-4">Item details</th>
                    <th className="py-3 px-4">SKU Code</th>
                    <th className="py-3 px-4 text-right">Selling Price</th>
                    <th className="py-3 px-4">Warehouse Stock</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {productsWithInventory.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">No active products found matching filters.</td>
                    </tr>
                  ) : (
                    productsWithInventory.map(product => (
                      <React.Fragment key={product.id}>
                        <tr className="hover:bg-slate-50/50">
                          <td className="py-4 px-4 font-semibold text-slate-800">
                            <div>{product.name}</div>
                            <span className="text-[10px] text-slate-400 font-light font-mono">{product.id}</span>
                          </td>
                          <td className="py-4 px-4 font-mono text-slate-500 font-semibold">{product.sku}</td>
                          <td className="py-4 px-4 text-right font-mono font-bold text-slate-800">KES {product.price.toLocaleString()}</td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <span className={`w-2.5 h-2.5 rounded-full ${
                                product.stock === 0 ? 'bg-rose-500 animate-pulse' : 
                                product.stock <= product.reorder ? 'bg-amber-400' : 'bg-emerald-500'
                              }`} />
                              <span className="font-mono font-bold text-slate-700">{product.stock} units</span>
                              <span className="text-[10px] text-slate-400">({product.warehouse})</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              product.status === 'Published' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {product.status}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right space-x-2">
                            <button 
                              onClick={() => {
                                if (expandedProductToolsId === product.id) {
                                  setExpandedProductToolsId(null);
                                } else {
                                  setExpandedProductToolsId(product.id);
                                  setEditCampaignPrice(Math.round(product.price * 0.85).toString());
                                }
                              }}
                              className={`px-2.5 py-1 text-[10px] rounded-md font-bold transition-all cursor-pointer ${
                                expandedProductToolsId === product.id ? 'bg-indigo-600 text-white' : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700'
                              }`}
                            >
                              🛒 Widget Tools
                            </button>
                            <button 
                              onClick={() => toggleProductStatus(product.id, product.status)}
                              className="px-2.5 py-1 text-[10px] bg-slate-100 hover:bg-slate-200 rounded-md font-bold text-slate-700 transition-all cursor-pointer"
                            >
                              {product.status === 'Published' ? 'Draft' : 'Publish'}
                            </button>
                            <button 
                              onClick={() => deleteProduct(product.id)}
                              className="px-2.5 py-1 text-[10px] bg-rose-50 hover:bg-rose-100 rounded-md font-bold text-rose-600 transition-all cursor-pointer"
                            >
                              Discontinue
                            </button>
                          </td>
                        </tr>

                        {expandedProductToolsId === product.id && (
                          <tr key={`${product.id}-tools`}>
                            <td colSpan={6} className="bg-slate-50 border-t border-b border-slate-200 p-6">
                              <div className="space-y-6">
                                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                                    <Laptop className="h-4 w-4 text-indigo-600 animate-pulse" />
                                    Commerce Widgets & Trust Tools for "{product.name}"
                                  </h4>
                                  <button
                                    onClick={() => setExpandedProductToolsId(null)}
                                    className="text-slate-400 hover:text-slate-600 text-xs font-bold"
                                  >
                                    Close Tools ✕
                                  </button>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                  
                                  {/* Col 1: Embed Codes & Interactive Widget Preview */}
                                  <div className="space-y-4">
                                    <span className="block text-[10px] font-bold text-slate-400 uppercase">1. Shareable Checkout Embeds</span>
                                    
                                    <div>
                                      <label className="block text-[10px] text-slate-500 font-semibold mb-1">Buy Safely Link</label>
                                      <div className="flex gap-1.5">
                                        <input
                                          type="text"
                                          readOnly
                                          value={`https://safebuy.link/s/${product.sku.toLowerCase()}`}
                                          className="flex-1 bg-white border border-slate-200 font-mono text-[10px] text-slate-600 p-2 rounded-lg"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => {
                                            navigator.clipboard.writeText(`https://safebuy.link/s/${product.sku.toLowerCase()}`);
                                            showToast('Copied Safe Buy Link!', 'success');
                                          }}
                                          className="bg-slate-100 hover:bg-slate-200 p-2 rounded-lg border border-slate-200 cursor-pointer"
                                        >
                                          <Copy className="h-3.5 w-3.5 text-slate-600" />
                                        </button>
                                      </div>
                                    </div>

                                    <div>
                                      <label className="block text-[10px] text-slate-500 font-semibold mb-1">Buy Safely Button HTML</label>
                                      <div className="flex gap-1.5">
                                        <input
                                          type="text"
                                          readOnly
                                          value={`<button data-safebuy-product="${product.id}" class="safebuy-payout-btn" style="background:#4f46e5;color:#fff;font-weight:bold;padding:10px 20px;border-radius:12px;border:none;cursor:pointer;">Buy Safely with Escrow</button>`}
                                          className="flex-1 bg-white border border-slate-200 font-mono text-[9px] text-slate-600 p-2 rounded-lg"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => {
                                            navigator.clipboard.writeText(`<button data-safebuy-product="${product.id}" class="safebuy-payout-btn" style="background:#4f46e5;color:#fff;font-weight:bold;padding:10px 20px;border-radius:12px;border:none;cursor:pointer;">Buy Safely with Escrow</button>`);
                                            showToast('Copied Button HTML!', 'success');
                                          }}
                                          className="bg-slate-100 hover:bg-slate-200 p-2 rounded-lg border border-slate-200 cursor-pointer"
                                        >
                                          <Copy className="h-3.5 w-3.5 text-slate-600" />
                                        </button>
                                      </div>
                                    </div>

                                    <div>
                                      <label className="block text-[10px] text-slate-500 font-semibold mb-1">Embeddable Widget iframe</label>
                                      <div className="flex gap-1.5">
                                        <input
                                          type="text"
                                          readOnly
                                          value={`<iframe src="https://safebuy.com/embed/widget/${product.id}" width="100%" height="450" style="border:none;border-radius:16px;box-shadow:0 4px 12px rgba(0,0,0,0.08);"></iframe>`}
                                          className="flex-1 bg-white border border-slate-200 font-mono text-[9px] text-slate-600 p-2 rounded-lg"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => {
                                            navigator.clipboard.writeText(`<iframe src="https://safebuy.com/embed/widget/${product.id}" width="100%" height="450" style="border:none;border-radius:16px;box-shadow:0 4px 12px rgba(0,0,0,0.08);"></iframe>`);
                                            showToast('Copied iframe Widget Code!', 'success');
                                          }}
                                          className="bg-slate-100 hover:bg-slate-200 p-2 rounded-lg border border-slate-200 cursor-pointer"
                                        >
                                          <Copy className="h-3.5 w-3.5 text-slate-600" />
                                        </button>
                                      </div>
                                    </div>

                                    {/* INTERACTIVE WIDGET PREVIEW ACCORDION */}
                                    <div className="pt-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActivePreviewProductId(activePreviewProductId === product.id ? null : product.id);
                                          showToast(activePreviewProductId === product.id ? 'Closed Widget Preview' : 'Loaded interactive Widget Preview!', 'info');
                                        }}
                                        className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold py-2.5 px-4 rounded-xl border border-indigo-100 transition-all flex items-center justify-between cursor-pointer"
                                      >
                                        <span className="flex items-center gap-1.5">
                                          <Laptop className="h-3.5 w-3.5 text-indigo-600" />
                                          {activePreviewProductId === product.id ? 'Hide Widget Live Preview' : '👁️ Preview Widget (Live & Interactive)'}
                                        </span>
                                        <span>{activePreviewProductId === product.id ? '▲' : '▼'}</span>
                                      </button>

                                      {activePreviewProductId === product.id && (
                                        <div className="mt-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4 max-w-sm mx-auto">
                                          {/* Mock Widget Embed Container */}
                                          <div className="bg-slate-950 text-white rounded-t-xl px-3.5 py-2 flex items-center justify-between text-[9px] font-bold">
                                            <span className="flex items-center gap-1">
                                              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                                              Escrow Protected by Safe Buy
                                            </span>
                                            <span className="bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded text-[7px] uppercase font-mono">
                                              Regulated Trust
                                            </span>
                                          </div>
                                          
                                          <div className="space-y-3 p-1">
                                            <div className="h-36 bg-slate-100 rounded-lg overflow-hidden relative">
                                              <img 
                                                src={
                                                  product.name.toLowerCase().includes('solar') ? "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=300&q=80" :
                                                  product.name.toLowerCase().includes('clean') || product.name.toLowerCase().includes('stove') ? "https://images.unsplash.com/photo-1591261730799-ee4e6c2d16d7?w=300&q=80" :
                                                  "https://images.unsplash.com/photo-1565814636199-ae8133055c1c?w=300&q=80"
                                                }
                                                alt="Embed Product" 
                                                className="w-full h-full object-cover"
                                                referrerPolicy="no-referrer"
                                              />
                                              <span className="absolute top-2 left-2 bg-slate-900/80 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">
                                                Buy Button Widget
                                              </span>
                                            </div>

                                            <div className="space-y-1">
                                              <h5 className="text-xs font-black text-slate-800 leading-tight">{product.name}</h5>
                                              <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">
                                                {product.description || "Interactive checkout widget. No coding required."}
                                              </p>
                                            </div>

                                            <div className="border-t border-b border-slate-100 py-2 flex items-center justify-between">
                                              <div>
                                                <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-bold">Secured Price</span>
                                                <span className="text-xs font-black text-slate-900 font-mono">KES {product.price.toLocaleString()}</span>
                                              </div>
                                              <div className="bg-emerald-50 text-emerald-800 text-[9px] font-bold px-2 py-1 rounded border border-emerald-100">
                                                100% Escrow Guarantee
                                              </div>
                                            </div>

                                            <div className="space-y-1.5 pt-1">
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  showToast(`[SIMULATION] Triggered Secure Escrow checkout for ${product.name}!`, 'success');
                                                }}
                                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] py-2 rounded-xl text-center cursor-pointer shadow-xs"
                                              >
                                                🔒 Buy Safely with Escrow
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  showToast(`[SIMULATION] Initiated Escrow Reservation Deposit (KES 2,000)!`, 'info');
                                                }}
                                                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[9px] py-1.5 rounded-xl text-center cursor-pointer"
                                              >
                                                📅 Reserve with Deposit
                                              </button>
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  {/* Col 2: Active Campaigns & Discounts */}
                                  <div className="space-y-3 bg-white p-4 rounded-2xl border border-slate-200 text-left">
                                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                      <span className="text-[10px] font-bold text-slate-400 uppercase">2. Active Campaign Overrides</span>
                                      <Percent className="h-3.5 w-3.5 text-amber-500" />
                                    </div>

                                    <div className="space-y-2 text-xs">
                                      <div>
                                        <label className="block text-[9px] text-slate-400 font-bold uppercase">Campaign Name</label>
                                        <input
                                          type="text"
                                          value={editCampaignName}
                                          onChange={(e) => setEditCampaignName(e.target.value)}
                                          className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        />
                                      </div>
                                      <div className="grid grid-cols-2 gap-2">
                                        <div>
                                          <label className="block text-[9px] text-slate-400 font-bold uppercase">Discount %</label>
                                          <input
                                            type="number"
                                            value={editCampaignDiscount}
                                            onChange={(e) => {
                                              setEditCampaignDiscount(e.target.value);
                                              const disc = parseFloat(e.target.value) || 0;
                                              setEditCampaignPrice(Math.round(product.price * (1 - disc / 100)).toString());
                                            }}
                                            className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800 font-mono"
                                          />
                                        </div>
                                        <div>
                                          <label className="block text-[9px] text-slate-400 font-bold uppercase">Override Price</label>
                                          <input
                                            type="number"
                                            value={editCampaignPrice}
                                            onChange={(e) => setEditCampaignPrice(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 rounded p-1.5 text-xs text-slate-800 font-mono"
                                          />
                                        </div>
                                      </div>

                                      <div className="pt-1 flex gap-2">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const discVal = parseFloat(editCampaignDiscount) || 15;
                                            const overPriceVal = parseFloat(editCampaignPrice) || Math.round(product.price * 0.85);
                                            setDbState(prev => {
                                              const prevOverrides = prev.campaign_overrides || [];
                                              const filtered = prevOverrides.filter(o => o.product_id !== product.id);
                                              const newOverride = {
                                                id: `override-${Date.now()}`,
                                                product_id: product.id,
                                                campaign_name: editCampaignName,
                                                discount_percent: discVal,
                                                override_price: overPriceVal,
                                                is_active: true,
                                                starts_at: new Date().toISOString(),
                                                ends_at: new Date(Date.now() + 86400000).toISOString()
                                              };

                                              // Create Audit Entries
                                              const newAuditLog = {
                                                id: `pal-${Date.now()}`,
                                                entity_type: 'Campaign' as const,
                                                entity_id: product.id,
                                                action: 'CREATE' as const,
                                                old_value: `Base: KES ${product.price}`,
                                                new_value: `Promo (${editCampaignName}): KES ${overPriceVal} (-${discVal}%)`,
                                                performed_by: 'merchant@juma.co.ke',
                                                timestamp: new Date().toISOString()
                                              };

                                              const newHistoryLog = {
                                                id: `pph-${Date.now()}`,
                                                product_id: product.id,
                                                old_price: product.price,
                                                new_price: overPriceVal,
                                                price_type: 'Sale' as const,
                                                changed_by: 'merchant@juma.co.ke',
                                                changed_at: new Date().toISOString()
                                              };

                                              return { 
                                                ...prev, 
                                                campaign_overrides: [...filtered, newOverride],
                                                pricing_audit_logs: [newAuditLog, ...(prev.pricing_audit_logs || [])],
                                                product_price_history: [newHistoryLog, ...(prev.product_price_history || [])]
                                              };
                                            });
                                            showToast(`Activated campaign "${editCampaignName}" override!`, 'success');
                                          }}
                                          className="flex-1 bg-amber-600 hover:bg-amber-700 text-white text-[11px] py-1.5 px-2 rounded font-bold text-center cursor-pointer"
                                        >
                                          Apply Campaign
                                        </button>
                                        
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setDbState(prev => {
                                              const prevOverrides = prev.campaign_overrides || [];
                                              const updated = prevOverrides.map(o => o.product_id === product.id ? { ...o, is_active: false } : o);
                                              
                                              // Create Audit Entries
                                              const newAuditLog = {
                                                id: `pal-${Date.now()}`,
                                                entity_type: 'Campaign' as const,
                                                entity_id: product.id,
                                                action: 'ROLLBACK' as const,
                                                old_value: 'Promo Override',
                                                new_value: `Standard Base: KES ${product.price}`,
                                                performed_by: 'merchant@juma.co.ke',
                                                timestamp: new Date().toISOString()
                                              };

                                              const newHistoryLog = {
                                                id: `pph-${Date.now()}`,
                                                product_id: product.id,
                                                old_price: 0, // indicates revert/unknown
                                                new_price: product.price,
                                                price_type: 'Current' as const,
                                                changed_by: 'merchant@juma.co.ke',
                                                changed_at: new Date().toISOString()
                                              };

                                              return { 
                                                ...prev, 
                                                campaign_overrides: updated,
                                                pricing_audit_logs: [newAuditLog, ...(prev.pricing_audit_logs || [])],
                                                product_price_history: [newHistoryLog, ...(prev.product_price_history || [])]
                                              };
                                            });
                                            showToast('Reverted product pricing to standard.', 'info');
                                          }}
                                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] p-1.5 rounded border border-slate-200 font-bold text-center cursor-pointer"
                                        >
                                          Revert
                                        </button>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Col 3: QR Generator, Virality Sharing & Analytics */}
                                  <div className="space-y-4">
                                    <span className="block text-[10px] font-bold text-slate-400 uppercase">3. Asset Channels & Virality Analytics</span>
                                    
                                    {/* QR Code generator asset card */}
                                    <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                                      <div className="space-y-1 text-left">
                                        <span className="block text-[8px] font-bold text-indigo-600 uppercase tracking-wider font-mono">Dynamic Asset</span>
                                        <h5 className="text-[11px] font-bold text-slate-800">Print QR Code</h5>
                                        <p className="text-[10px] text-slate-400 max-w-[140px] leading-relaxed">Embed on flyer, product box, or print invoice.</p>
                                        <button
                                          type="button"
                                          onClick={() => downloadQrCode(product.sku, product.name)}
                                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer mt-1"
                                        >
                                          <Download className="h-3 w-3" />
                                          Download QR Code
                                        </button>
                                      </div>

                                      {/* Mock Rendered QR Graphic */}
                                      <div className="w-20 h-20 bg-slate-50 border border-slate-200 rounded-lg p-1.5 flex flex-col justify-between items-center shrink-0 shadow-xs relative group">
                                        <div className="w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-950 via-slate-900 to-slate-950 rounded p-1 flex items-center justify-center">
                                          <QrCode className="h-10 w-10 text-white" />
                                        </div>
                                        <span className="absolute bottom-1 bg-slate-900 text-white text-[7px] px-1 rounded font-mono font-bold scale-90">SKU-{product.sku}</span>
                                      </div>
                                    </div>

                                    {/* Viral Social Share Grid */}
                                    <div className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2">
                                      <span className="block text-[9px] font-black text-slate-400 uppercase tracking-widest text-left">Share Direct Widget Link</span>
                                      
                                      <div className="grid grid-cols-4 gap-1.5">
                                        {[
                                          { name: 'WhatsApp', color: 'bg-emerald-600 text-white hover:bg-emerald-700', text: `Hey! Buy "${product.name}" securely through Safe Buy Escrow checkout: https://safebuy.link/s/${product.sku.toLowerCase()}` },
                                          { name: 'Facebook', color: 'bg-blue-600 text-white hover:bg-blue-700', text: `Check out our new escrow-locked listing: "${product.name}" protected via Safe Buy trust API: https://safebuy.link/s/${product.sku.toLowerCase()}` },
                                          { name: 'Instagram', color: 'bg-pink-600 text-white hover:bg-pink-700', text: `Our widget is live! Secure escrow link: https://safebuy.link/s/${product.sku.toLowerCase()}` },
                                          { name: 'TikTok', color: 'bg-slate-900 text-white hover:bg-slate-800', text: `Get protected delivery: https://safebuy.link/s/${product.sku.toLowerCase()}` },
                                          { name: 'Telegram', color: 'bg-sky-500 text-white hover:bg-sky-600', text: `Direct checkout link: https://safebuy.link/s/${product.sku.toLowerCase()}` },
                                          { name: 'Email', color: 'bg-slate-600 text-white hover:bg-slate-700', text: `Purchase securely: https://safebuy.link/s/${product.sku.toLowerCase()}` },
                                          { name: 'SMS', color: 'bg-teal-600 text-white hover:bg-teal-700', text: `Buy safely: https://safebuy.link/s/${product.sku.toLowerCase()}` }
                                        ].map((ch) => (
                                          <button
                                            key={ch.name}
                                            type="button"
                                            onClick={() => {
                                              setActiveShareModalProductId(product.id);
                                              setActiveShareChannel(ch.name);
                                              navigator.clipboard.writeText(ch.text);
                                              showToast(`Copied text payload for ${ch.name}!`, 'success');
                                            }}
                                            className={`${ch.color} text-[8px] font-bold p-1 rounded-md text-center truncate transition-all cursor-pointer`}
                                            title={ch.name}
                                          >
                                            {ch.name}
                                          </button>
                                        ))}
                                      </div>

                                      {activeShareModalProductId === product.id && activeShareChannel && (
                                        <div className="p-2 bg-slate-50 border border-slate-150 rounded-lg text-left text-[9px] font-mono mt-2 space-y-1">
                                          <div className="flex items-center justify-between text-slate-400 border-b border-slate-200 pb-1">
                                            <span>Payload for {activeShareChannel}</span>
                                            <button onClick={() => { setActiveShareChannel(null); setActiveShareModalProductId(null); }} className="hover:text-slate-600">✕</button>
                                          </div>
                                          <p className="text-slate-600 leading-normal select-all">
                                            "Hi! Check out this escrow-protected deal on Safe Buy for {product.name}: https://safebuy.link/s/{product.sku.toLowerCase()}"
                                          </p>
                                          <span className="text-[8px] text-emerald-600 font-bold font-sans">✓ Copied to clipboard! Ready to paste.</span>
                                        </div>
                                      )}
                                    </div>

                                    {/* Visual Analytics Block */}
                                    {(() => {
                                      const stat = dbState.widget_analytics?.find(a => a.product_id === product.id) || {
                                        views: 312, shares: 94, checkout_starts: 56, completed_purchases: 32, qr_scans: 18
                                      };
                                      const convRate = stat.views > 0 ? ((stat.completed_purchases / stat.views) * 100).toFixed(1) : '10.3';

                                      return (
                                        <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-2 text-xs font-mono text-left relative overflow-hidden shadow-sm">
                                          <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none" />
                                          
                                          <div className="flex justify-between border-b border-slate-800 pb-1 text-slate-400">
                                            <span>Widget Views:</span>
                                            <span className="text-white font-bold">{stat.views}</span>
                                          </div>
                                          <div className="flex justify-between border-b border-slate-800 pb-1 text-slate-400">
                                            <span>Link Shares:</span>
                                            <span className="text-white font-bold">{stat.shares}</span>
                                          </div>
                                          <div className="flex justify-between border-b border-slate-800 pb-1 text-slate-400">
                                            <span>QR Code Scans:</span>
                                            <span className="text-amber-400 font-bold">{(stat as any).qr_scans || 24}</span>
                                          </div>
                                          <div className="flex justify-between border-b border-slate-800 pb-1 text-slate-400">
                                            <span>Checkout Starts:</span>
                                            <span className="text-white font-bold">{stat.checkout_starts}</span>
                                          </div>
                                          <div className="flex justify-between border-b border-slate-800 pb-1 text-slate-400">
                                            <span>Completed Escrows:</span>
                                            <span className="text-indigo-400 font-bold">{stat.completed_purchases}</span>
                                          </div>
                                          <div className="flex justify-between text-emerald-400 pt-1">
                                            <span>Conversion Rate:</span>
                                            <span className="font-extrabold">{convRate}%</span>
                                          </div>
                                        </div>
                                      );
                                    })()}
                                  </div>

                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. ORDERS LIFE-CYCLE VIEW */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6" id="orders_tab_view">
            <div className="mb-6 flex justify-between items-center pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-800">Operational Escrow Fulfillments</h3>
                <p className="text-xs text-slate-400">Accept checkout orders, dispatch shipments, or request Handover OTP to release deposits instantly.</p>
              </div>
              <div className="text-xs font-mono font-semibold bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-100">
                Automatic SLA Timer Activated
              </div>
            </div>

            {/* OTP Handover Verification Sandbox Modal */}
            {selectedOrderForOtp && (
              <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 mb-8 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl animate-pulse">
                <div className="space-y-1">
                  <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-md font-mono">OTP Verification Sandbox</span>
                  <h4 className="text-base font-bold">Secure Escrow Milestone Verification</h4>
                  <p className="text-xs text-slate-400 max-w-xl">
                    To trigger automatic escrow disbursement, enter the handover validation PIN generated on the buyer's Safe Buy panel.
                    <br />
                    <span className="text-indigo-400 font-bold">👉 Tip for Simulation: Enter "8829" to unlock and disburse funds.</span>
                  </p>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                  <input 
                    type="text" 
                    placeholder="Enter 4-Digit Buyer PIN"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    className="bg-slate-800 border border-slate-700 p-2 text-xs rounded-xl outline-none text-white text-center font-mono font-bold w-48 focus:ring-1 focus:ring-indigo-500"
                  />
                  <button 
                    onClick={handleVerifyHandoverOtp}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                  >
                    Confirm Handover
                  </button>
                  <button 
                    onClick={() => setSelectedOrderForOtp(null)}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Orders Data Grid */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    <th className="py-3 px-4">Order Code / Date</th>
                    <th className="py-3 px-4">Buyer Entity</th>
                    <th className="py-3 px-4">Ordered items</th>
                    <th className="py-3 px-4 text-right">Total Net Volume</th>
                    <th className="py-3 px-4">Escrow State</th>
                    <th className="py-3 px-4">Overall Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {merchantOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">No active customer orders found mapping your products catalog.</td>
                    </tr>
                  ) : (
                    merchantOrders.map(order => (
                      <tr key={order.id} className="hover:bg-slate-50/50">
                        <td className="py-4 px-4 font-semibold text-slate-800">
                          <div>{order.order_number}</div>
                          <span className="text-[10px] text-slate-400 font-mono font-light">{new Date(order.created_at).toLocaleDateString()}</span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="font-semibold text-slate-700">{order.buyerName}</span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-medium text-slate-700 truncate max-w-xs">{order.sampleProductName}</div>
                          <span className="text-[10px] text-slate-400">Quantity: {order.items[0]?.quantity || 1}</span>
                        </td>
                        <td className="py-4 px-4 text-right font-mono font-bold text-slate-800">KES {order.totalAmount.toLocaleString()}</td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            order.escrow_status === 'Released_To_Merchant' ? 'bg-emerald-50 text-emerald-700' :
                            order.escrow_status === 'Held_In_Escrow' ? 'bg-blue-50 text-blue-700' :
                            order.escrow_status === 'Refunded_To_Buyer' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {order.escrow_status || 'Held_In_Escrow'}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            order.overall_status === 'Completed' ? 'bg-emerald-50 text-emerald-700' :
                            order.overall_status === 'Shipped' ? 'bg-indigo-50 text-indigo-700' :
                            order.overall_status === 'Returned' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {order.overall_status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right space-x-1">
                          {order.overall_status !== 'Completed' && order.overall_status !== 'Returned' && (
                            <button 
                              onClick={() => handleUpdateOrderStatus(order.id, order.overall_status)}
                              className="px-2.5 py-1 text-[10px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-md transition-all cursor-pointer"
                            >
                              {order.overall_status === 'Created' && 'Mark Processing'}
                              {order.overall_status === 'Processing' && 'Ship Order'}
                              {order.overall_status === 'Shipped' && 'Trigger Handover'}
                            </button>
                          )}
                          {order.overall_status === 'Shipped' && (
                            <button 
                              onClick={() => {
                                setSelectedOrderForOtp(order.id);
                                showToast('OTP Handover Sandbox activated. Ready for PIN input!');
                              }}
                              className="px-2.5 py-1 text-[10px] bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-md transition-all cursor-pointer"
                            >
                              Verify OTP Handover
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. ESCROW LIFE-CYCLE VIEW */}
        {activeTab === 'escrow' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6" id="escrow_tab_view">
            <div className="mb-6">
              <h3 className="text-base font-bold text-slate-800 mb-1">Interactive Escrow Ledger Audit</h3>
              <p className="text-xs text-slate-400">Safe Buy guarantees transaction protection. Review your secure escrow isolation allocations, platform commission cuts, and release conditions.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Escrow state card */}
              <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 space-y-6">
                <div>
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">Escrow Protected Deposits</span>
                  <h4 className="text-xl font-bold font-mono text-emerald-400">KES {merchantWallet.hold_balance.toLocaleString()}</h4>
                  <p className="text-[11px] text-slate-400 mt-1">Pending physical handover audit confirmations.</p>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-800 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Awaiting Handover:</span>
                    <span className="font-bold text-white font-mono">KES 45,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Arbiter Hold (Dispute):</span>
                    <span className="font-bold text-rose-400 font-mono">KES 12,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Standard SLA Expiry Release:</span>
                    <span className="font-bold text-emerald-400 font-mono">72 Hours</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-850 rounded-xl border border-slate-800 text-[10px] text-indigo-300 leading-relaxed">
                  📢 <strong>Compliance Directive:</strong> If the physical picker is assigned, do not break warehouse seals before compliance logs confirm pre-verification certificates.
                </div>
              </div>

              {/* Active Escrow Ledgers List */}
              <div className="lg:col-span-2 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Escrow Item Allocations</h4>
                <div className="space-y-3">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-mono text-slate-400">ESCR-JOE-882</span>
                      <h5 className="text-xs font-bold text-slate-800">Safe-Power 5KVA Hybrid Solar Inverter</h5>
                      <span className="text-[10px] text-slate-400">Depositor: Alice Ndirangu (Buyer)</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-800 font-mono">KES 125,000</span>
                      <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">Held in Escrow</div>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-mono text-slate-400">ESCR-JOE-450</span>
                      <h5 className="text-xs font-bold text-slate-800">Aero-Cool Smart Refrigerator</h5>
                      <span className="text-[10px] text-slate-400">Depositor: Joseph Kariuki (Buyer)</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-800 font-mono">KES 85,000</span>
                      <div className="text-[10px] text-blue-600 font-semibold mt-0.5">Released to Merchant</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. SETTLEMENTS VIEW */}
        {activeTab === 'wallet' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6" id="wallet_tab_view">
            <div className="mb-6">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-indigo-600" />
                Automated Escrow Trust Settlements
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Safe Buy operates strictly as an <strong>Escrow Trust Orchestration Engine</strong>. Customer funds are held securely in a licensed PSP/Bank Trust Account. Settlements are processed fully automatically directly to registered beneficiaries once release conditions (such as delivery verification or timer expiration) are satisfied. Manual withdrawal requests do not exist.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Direct Beneficiary Details & Trust Flow */}
              <div className="space-y-6">
                <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4">
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Verified Payout Beneficiary</h4>
                    <p className="text-[10px] text-slate-400">Funds are routed directly from the trust account with zero intermediate custody.</p>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-white p-3.5 rounded-xl border border-slate-150 flex items-start gap-3">
                      <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                        <Globe className="h-4 w-4" />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">Primary Bank Destination</span>
                        <p className="text-xs font-extrabold text-slate-800">{bankAccount}</p>
                        <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                          <Check className="h-2.5 w-2.5" /> Verified Beneficiary
                        </span>
                      </div>
                    </div>

                    <div className="bg-white p-3.5 rounded-xl border border-slate-150 flex items-start gap-3">
                      <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                        <Mail className="h-4 w-4" />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">Logistics Share Routing</span>
                        <p className="text-xs font-semibold text-slate-700">Courier Partner M-Pesa Disbursal</p>
                        <span className="text-[9px] text-slate-400">Calculated automatically on release</span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 pt-3 text-[10px] text-slate-500 space-y-2">
                    <p className="font-bold text-slate-700">How Escrow Settlement Executes:</p>
                    <div className="flex items-center gap-2 text-slate-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-indigo-600"></span>
                      <span>1. Buyer confirms handover or OTP verification matches.</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-indigo-600"></span>
                      <span>2. Split Engine calculates platform fees, courier fees & net payout.</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-indigo-600"></span>
                      <span>3. Bank API instructs direct clearing to each verified beneficiary account.</span>
                    </div>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-xs flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-amber-800 block">Dispute Safeguards Active</span>
                    <p className="text-[11px] text-amber-700 leading-normal mt-0.5">
                      If an active dispute is filed, escrow status is frozen and automatic settlements are suspended instantly until compliance arbitration completes.
                    </p>
                  </div>
                </div>
              </div>

              {/* Settlements History & Reconciliation History */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Automated Direct Settlements Log</h4>
                  <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">Custody: PSP Trust Account</span>
                </div>
                
                <div className="space-y-3 max-h-[450px] overflow-y-auto pr-2">
                  {walletTransactions.map(tx => {
                    const mockRef = `STL-M-${Math.floor(10000 + Math.random() * 90000)}`;
                    const settlementDate = new Date(new Date(tx.created_at).getTime() + 86400000 * 3).toLocaleDateString(); // +3 days expected or immediate
                    return (
                      <div key={tx.id} className="bg-white border border-slate-150 hover:border-slate-200 p-4 rounded-xl flex flex-col gap-3 transition-all">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600">
                              <CheckCircle className="h-4 w-4" />
                            </div>
                            <div>
                              <h5 className="text-xs font-bold text-slate-800">{tx.description || 'Automated Escrow Trust Settlement'}</h5>
                              <span className="text-[10px] text-slate-400 font-mono">Reference ID: {mockRef} | Ledger ID: {tx.id}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-mono font-black text-emerald-700">
                              + KES {tx.amount.toLocaleString()}
                            </span>
                            <span className="block text-[9px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded-md mt-1">Settled directly</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-[10px] border-t border-slate-100 pt-3 text-slate-500 font-mono">
                          <div>
                            <span className="text-slate-400 block">Clearance status</span>
                            <strong className="text-slate-700">Cleared directly to bank</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Expected Settlement Date</span>
                            <strong className="text-slate-700">Instant (OTP Verified)</strong>
                          </div>
                          <div className="col-span-2 md:col-span-1">
                            <span className="text-slate-400 block">Target Account</span>
                            <strong className="text-indigo-600 truncate block">{bankAccount}</strong>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Show some mock pending/released records so the UI is super rich */}
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col gap-3 opacity-80">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600">
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        </div>
                        <div>
                          <h5 className="text-xs font-bold text-slate-800">Processing Escrow Verification</h5>
                          <span className="text-[10px] text-slate-400 font-mono font-bold">Reference ID: STL-M-90241 | Order #SB-ORD-90123</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-slate-700">KES 145,000</span>
                        <span className="block text-[9px] text-amber-600 font-bold bg-amber-50 px-1.5 py-0.5 rounded-md mt-1">Pending Delivery Confirmation</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-[10px] border-t border-slate-150 pt-3 text-slate-500 font-mono">
                      <div>
                        <span className="text-slate-400 block">Clearance status</span>
                        <strong className="text-slate-700">Held in Bank Trust Account</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Expected Settlement Date</span>
                        <strong className="text-slate-700">{new Date(Date.now() + 86400000 * 2).toLocaleDateString()}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Dispute status</span>
                        <strong className="text-emerald-600 font-bold">No active disputes</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 7. DISPUTES RESOLUTION VIEW */}
        {activeTab === 'disputes' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6" id="disputes_tab_view">
            <div className="mb-6">
              <h3 className="text-base font-bold text-slate-800 mb-1">Safe Buy Dispute Settlement Suite</h3>
              <p className="text-xs text-slate-400">Resolve buyer claims, upload delivery evidence, or let AI models formulate compliant arguments for arbiter reviews.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Disputes List */}
              <div className="space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Active Buyer Claims</span>
                {merchantDisputes.map(dispute => (
                  <div 
                    key={dispute.id}
                    onClick={() => {
                      setSelectedDisputeId(dispute.id);
                      showToast(`Opened dispute files for case ID: ${dispute.id}`, 'info');
                    }}
                    className={`border p-4 rounded-xl cursor-pointer transition-all ${
                      selectedDisputeId === dispute.id ? 'border-indigo-600 bg-indigo-50/20' : 'border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex justify-between mb-2">
                      <span className="text-[10px] font-mono text-slate-400 font-bold">{dispute.id}</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        dispute.dispute_status === 'Open' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {dispute.dispute_status}
                      </span>
                    </div>
                    <h5 className="text-xs font-bold text-slate-800 mb-1">{dispute.reason}</h5>
                    <p className="text-[10px] text-slate-400">Awaiting merchant evidence uploads.</p>
                  </div>
                ))}
              </div>

              {/* Evidence upload & Response sandbox */}
              <div className="lg:col-span-2 bg-slate-50 border border-slate-200 p-6 rounded-2xl">
                {selectedDisputeId ? (
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 mb-1">Dispute Resolution Sandbox</h4>
                      <p className="text-xs text-slate-500">Provide legal responses or upload warehouse inspection slips to defend this transaction's escrow balance.</p>
                    </div>

                    {/* Sim drag drop upload */}
                    <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-white p-6 rounded-xl text-center cursor-pointer transition-all"
                      onClick={() => {
                        const fileMock = `evidence_${Math.floor(100 + Math.random() * 900)}_sign.jpg`;
                        setUploadedEvidence(prev => [...prev, fileMock]);
                        showToast(`Mock file "${fileMock}" uploaded successfully!`);
                      }}
                    >
                      <HelpCircle className="h-8 w-8 text-indigo-400 mx-auto mb-2" />
                      <span className="text-xs font-bold text-slate-700">Drag & Drop dispatch compliance proofs or Click here</span>
                      <p className="text-[10px] text-slate-400 mt-1">Accepts JPG, PNG, PDF formats. Maximum 15MB file weight.</p>
                    </div>

                    {uploadedEvidence.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Uploaded Attachments</span>
                        <div className="flex flex-wrap gap-2">
                          {uploadedEvidence.map((e, idx) => (
                            <span key={idx} className="bg-slate-100 border border-slate-200 text-slate-600 px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 font-mono">
                              {e}
                              <button onClick={(ev) => { ev.stopPropagation(); setUploadedEvidence(prev => prev.filter((_, i) => i !== idx)); }} className="text-slate-400 hover:text-slate-600">×</button>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-500 uppercase">Written Merchant Defense Statement</label>
                      <textarea 
                        rows={3}
                        value={disputeResponse}
                        onChange={(e) => setDisputeResponse(e.target.value)}
                        placeholder="State your operational explanation for the platform arbiter review..."
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-xl outline-none"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleResolveDispute(selectedDisputeId, true)}
                        className="flex-1 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold py-2.5 rounded-xl transition-all cursor-pointer"
                      >
                        Accept Liability & Refund Buyer
                      </button>
                      <button 
                        onClick={() => handleResolveDispute(selectedDisputeId, false)}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 rounded-xl transition-all cursor-pointer"
                      >
                        Submit Defense Case Files
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center my-auto min-h-[300px]">
                    <ShieldAlert className="h-10 w-10 text-slate-200 mb-3" />
                    <span className="text-sm font-semibold text-slate-600">No Dispute Selected</span>
                    <p className="text-xs text-slate-400 mt-1">Select an active customer claim from the left-side list to view evidence maps, legal deadlines, and resolution strategies.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 8. RATINGS & REVIEWS VIEW */}
        {activeTab === 'ratings' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6" id="ratings_tab_view">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Aggregated trust score metrics */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-800">Store Feedback Analytics</h3>
                  <p className="text-xs text-slate-400">View public buyer reviews, track star rating distribution trends, and submit merchant reply comments.</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center space-y-4">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Cumulative Store Trust Star</span>
                  <h4 className="text-4xl font-bold font-mono text-amber-500">{kpis.avgRating} <span className="text-lg text-slate-400">/ 5.0</span></h4>
                  
                  <div className="space-y-2 text-xs text-slate-500 max-w-xs mx-auto">
                    <div className="flex items-center gap-2">
                      <span className="w-12 text-left">5 Star</span>
                      <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500" style={{ width: '85%' }} />
                      </div>
                      <span className="w-8 text-right font-mono font-bold">85%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-12 text-left">4 Star</span>
                      <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500" style={{ width: '10%' }} />
                      </div>
                      <span className="w-8 text-right font-mono font-bold">10%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-12 text-left">3 Star</span>
                      <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500" style={{ width: '5%' }} />
                      </div>
                      <span className="w-8 text-right font-mono font-bold">5%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Review responses feedback */}
              <div className="lg:col-span-2 space-y-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Buyer Review List</span>

                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                  {merchantReviews.map(review => (
                    <div key={review.id} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] font-mono text-indigo-600 font-bold">Verified Purchase</span>
                          <h5 className="text-xs font-bold text-slate-800">Order Ref: {review.id}</h5>
                        </div>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: review.rating }).map((_, i) => (
                            <Star key={i} className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                          ))}
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed italic">
                        "{review.comment || 'The buyer did not leave a text comment. Rating submitted successfully.'}"
                      </p>

                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={replyTexts[review.id] || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setReplyTexts(prev => ({ ...prev, [review.id]: val }));
                          }}
                          placeholder="Type an official merchant reply response..."
                          className="flex-1 bg-white border border-slate-200 p-2 text-xs rounded-lg outline-none"
                        />
                        <button 
                          onClick={() => submitReviewReply(review.id)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold px-3 py-2 rounded-lg cursor-pointer transition-all"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 9. MARKETING & FLASH SALES VIEW */}
        {activeTab === 'marketing' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6" id="marketing_tab_view">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-800">Flash Sales Campaign Desk</h3>
                <p className="text-xs text-slate-400">Launch lightning promotions, allocate stock buffers, and manage active discount campaigns.</p>
              </div>
              <button 
                onClick={() => setIsAddingCampaign(!isAddingCampaign)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-3.5 rounded-lg flex items-center gap-2 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Schedule Flash Campaign
              </button>
            </div>

            {isAddingCampaign && (
              <form onSubmit={handleAddCampaign} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2 pb-2 border-b border-slate-200">
                  <h4 className="text-xs font-bold uppercase text-slate-500">Configure Flash Sale Campaign</h4>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Campaign Title</label>
                  <input 
                    type="text" 
                    value={newCampaign.name}
                    onChange={(e) => setNewCampaign(c => ({ ...c, name: e.target.value }))}
                    placeholder="e.g. Midnight Lightning Deal"
                    className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Target Promotional Product</label>
                  <select 
                    value={newCampaign.selectedProductId}
                    onChange={(e) => setNewCampaign(c => ({ ...c, selectedProductId: e.target.value }))}
                    className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg outline-none"
                    required
                  >
                    <option value="">Select an Item...</option>
                    {merchantProducts.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Promotional Discount (%)</label>
                  <input 
                    type="number" 
                    value={newCampaign.discountPercent}
                    onChange={(e) => setNewCampaign(c => ({ ...c, discountPercent: e.target.value }))}
                    className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg outline-none font-mono"
                  />
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Start Time</label>
                    <input type="text" value={newCampaign.startTime} readOnly className="w-full bg-slate-100 border border-slate-200 p-2 text-xs rounded-lg outline-none text-slate-400 font-mono" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">End Time</label>
                    <input type="text" value={newCampaign.endTime} readOnly className="w-full bg-slate-100 border border-slate-200 p-2 text-xs rounded-lg outline-none text-slate-400 font-mono" />
                  </div>
                </div>
                <div className="md:col-span-2 flex justify-end gap-2 pt-2 border-t border-slate-200">
                  <button type="button" onClick={() => setIsAddingCampaign(false)} className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-semibold cursor-pointer">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer">Publish Live Campaign</button>
                </div>
              </form>
            )}

            <div className="space-y-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Active Promotions & Flash items</span>
              {flashCampaigns.length === 0 ? (
                <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-xl">No campaigns scheduled or running at present.</div>
              ) : (
                flashCampaigns.map(c => (
                  <div key={c.id} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                        c.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {c.status}
                      </span>
                      <h4 className="text-sm font-bold text-slate-800 mt-1">{c.name}</h4>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">Duration: {new Date(c.start_time).toLocaleDateString()} - {new Date(c.end_time).toLocaleDateString()}</p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-md">
                        Allocated Flash Items: 100 units
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 10. INVOICES VIEW */}
        {activeTab === 'invoices' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6" id="invoices_tab_view">
            <div className="mb-6">
              <h3 className="text-base font-bold text-slate-800 mb-1">Corporate Platform Invoices</h3>
              <p className="text-xs text-slate-400">Download printable corporate invoice receipts, billing statements, and itemized success fees split maps.</p>
            </div>

            {/* Printable Modal Overlay Sandbox */}
            {viewingInvoice && (
              <div className="bg-white border-2 border-slate-800 p-8 rounded-2xl max-w-2xl mx-auto space-y-6 shadow-2xl mb-8">
                <div className="flex justify-between items-start pb-4 border-b border-slate-200">
                  <div>
                    <h4 className="text-base font-bold text-slate-800">SAFE BUY PLATFORM</h4>
                    <span className="text-[10px] text-slate-400 font-mono">Invoice reference: {viewingInvoice.id}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-md font-bold font-mono">PAID IN FULL</span>
                    <span className="block text-[10px] text-slate-400 mt-1">Date: {viewingInvoice.date}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <strong className="text-slate-500 uppercase block text-[9px]">Bill From:</strong>
                    Safe Buy Ltd, Compliance & Finance Div<br />
                    Upper Hill Landmark Road, Nairobi
                  </div>
                  <div>
                    <strong className="text-slate-500 uppercase block text-[9px]">Bill To:</strong>
                    {currentMerchant.name}<br />
                    Corporate Registry ID: {currentMerchant.id}
                  </div>
                </div>

                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[9px]">
                      <th className="py-2">Description / Period</th>
                      <th className="py-2 text-right">Success Split Rate</th>
                      <th className="py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="py-3 font-semibold text-slate-800">
                        {viewingInvoice.type} Allocation
                        <div className="text-[10px] font-normal text-slate-400">{viewingInvoice.period}</div>
                      </td>
                      <td className="py-3 text-right font-mono text-slate-500">2.5% Flat Rate</td>
                      <td className="py-3 text-right font-mono font-bold text-slate-800">KES {viewingInvoice.amount.toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>

                <div className="flex justify-end pt-4 border-t border-slate-200 text-xs">
                  <div className="text-right space-y-1 font-mono">
                    <div>Subtotal: KES {viewingInvoice.amount.toLocaleString()}</div>
                    <div className="text-slate-400">All-inclusive Settlement: KES {viewingInvoice.amount.toLocaleString()}</div>
                    <div className="text-base font-bold text-indigo-600">Total Volume Cleared: KES {viewingInvoice.amount.toLocaleString()}</div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    onClick={() => {
                      showToast('Receipt printed successfully!', 'success');
                      setViewingInvoice(null);
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
                  >
                    Print PDF Invoice
                  </button>
                  <button 
                    onClick={() => setViewingInvoice(null)}
                    className="border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-semibold py-2 px-4 rounded-xl cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    <th className="py-3 px-4">Invoice Code</th>
                    <th className="py-3 px-4">Billing Period</th>
                    <th className="py-3 px-4">Ledger Type</th>
                    <th className="py-3 px-4 text-right">Amount Billed</th>
                    <th className="py-3 px-4">Payment status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {merchantInvoices.map(invoice => (
                    <tr key={invoice.id} className="hover:bg-slate-50/50">
                      <td className="py-4 px-4 font-mono font-bold text-slate-800">{invoice.id}</td>
                      <td className="py-4 px-4 text-slate-700 font-semibold">{invoice.period}</td>
                      <td className="py-4 px-4 text-slate-500">{invoice.type}</td>
                      <td className="py-4 px-4 text-right font-mono font-bold text-slate-800">KES {invoice.amount.toLocaleString()}</td>
                      <td className="py-4 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          invoice.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {invoice.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button 
                          onClick={() => {
                            setViewingInvoice(invoice);
                            showToast(`Opened printable file draft for invoice: ${invoice.id}`, 'info');
                          }}
                          className="p-1 text-slate-500 hover:text-indigo-600 cursor-pointer"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 11. REPORTS CENTER VIEW */}
        {activeTab === 'reports' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6" id="reports_tab_view">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-800">Interactive Business Intelligence Reports</h3>
                <p className="text-xs text-slate-400">Download formatted sales reports, analyze stockout risk models, and review tax compilations.</p>
              </div>

              <div className="flex items-center gap-3">
                <select 
                  value={reportDateRange} 
                  onChange={(e) => setReportDateRange(e.target.value)}
                  className="bg-white border border-slate-200 rounded-xl text-xs py-2 px-3 outline-none"
                >
                  <option value="7days">Last 7 Days</option>
                  <option value="30days">Last 30 Days</option>
                  <option value="thismonth">This Financial Month</option>
                </select>
                
                <button 
                  onClick={() => {
                    setExportFormat('csv');
                    showToast('Report queue created. Exporting as CSV file...');
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-3.5 rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Data
                </button>
              </div>
            </div>

            {/* Export modal or notification block */}
            {exportFormat && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-5 mb-8 flex items-center justify-between gap-4 animate-fade-in">
                <div className="flex items-start gap-3">
                  <span className="p-2 bg-indigo-100 rounded-lg text-indigo-700">✔</span>
                  <div>
                    <h5 className="text-xs font-bold text-indigo-900">Your Sales Report is compiled and ready</h5>
                    <p className="text-[10px] text-indigo-700 font-mono">File: safe_buy_sales_report_{reportDateRange}.{exportFormat}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setExportFormat(null)}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
                >
                  Download File
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Warehouse Inventory Risk Report Table */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Warehouse Reorder Alerts</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 font-bold text-slate-400">
                        <th className="py-2">Item details</th>
                        <th className="py-2 text-right">In stock</th>
                        <th className="py-2 text-right">Reorder level</th>
                        <th className="py-2 text-right">Status Indicator</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {productsWithInventory.map(p => (
                        <tr key={p.id} className="hover:bg-slate-50/50">
                          <td className="py-3 font-semibold text-slate-800">{p.name}</td>
                          <td className="py-3 text-right font-mono">{p.stock} units</td>
                          <td className="py-3 text-right font-mono">{p.reorder} units</td>
                          <td className="py-3 text-right">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                              p.stock <= p.reorder ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                            }`}>
                              {p.stock <= p.reorder ? 'Reorder Urgent' : 'Healthy Stock'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Product Price vs Stock Chart */}
              <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">Units Sold & Stock Map</h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={productChartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="Stock" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    </BarChart>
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
