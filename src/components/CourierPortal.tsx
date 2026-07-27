import React, { useState, useEffect, useMemo, useRef } from 'react';
import { DbState, DrmsDriver, DrmsDriverProfile, DrmsDriverEarning, DrmsCustomerDriverReview, OmsOrderShipment } from '../types';
import { 
  Truck, Navigation, Wallet, DollarSign, Star, CheckCircle, Clock, MapPin, 
  Phone, User, Package, ChevronRight, Play, Square, Award, AlertCircle, 
  RotateCcw, ArrowRight, ShieldCheck, Camera, FileText, Send, Check, RefreshCw,
  Building, CreditCard, ArrowUpRight, ArrowDownLeft, ThumbsUp, Trash2
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  BarChart, Bar, Legend, Cell 
} from 'recharts';

interface CourierPortalProps {
  dbState: DbState;
  setDbState: React.Dispatch<React.SetStateAction<DbState>>;
}

type TabType = 'deliveries' | 'pickups' | 'pod' | 'gps' | 'earnings' | 'wallet' | 'ratings';

export default function CourierPortal({ dbState, setDbState }: CourierPortalProps) {
  // --- DRIVER SELECTION & STATUS ---
  const activeDrivers = useMemo(() => {
    return dbState.drms_drivers.map(drv => {
      const profile = dbState.drms_driver_profiles.find(p => p.driver_id === drv.id);
      return {
        driver: drv,
        profile: profile || {
          id: 'mock-prof',
          driver_id: drv.id,
          national_id_passport: '30001112',
          full_name: 'Unknown Courier',
          date_of_birth: '1995-01-01',
          gender: 'Other',
          primary_phone: '+254 700 000000',
          email: 'courier@amana.internal',
          emergency_contact_name: 'Contact',
          emergency_contact_phone: '+254 700 000000',
          preferred_language: 'English',
          created_at: new Date().toISOString()
        } as DrmsDriverProfile
      };
    });
  }, [dbState.drms_drivers, dbState.drms_driver_profiles]);

  // Default to first active driver (Francis Kibe Kamau: 'drv-kibe')
  const [selectedDriverId, setSelectedDriverId] = useState<string>('drv-kibe');
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<TabType>('deliveries');

  // Selected driver full details
  const currentDriver = useMemo(() => {
    return activeDrivers.find(d => d.driver.id === selectedDriverId) || activeDrivers[0];
  }, [activeDrivers, selectedDriverId]);

  // Live vehicles matching selected driver
  const currentVehicle = useMemo(() => {
    const va = dbState.drms_driver_vehicle_assignments.find(v => v.driver_id === selectedDriverId && v.status === 'Active');
    return va ? { plate: va.id.toUpperCase().substring(0, 8), type: 'Electric Motorcycle Boda' } : { plate: 'KDK 481E', type: 'Electric Motorcycle Boda' };
  }, [dbState.drms_driver_vehicle_assignments, selectedDriverId]);

  // Live earnings matching current driver
  const driverEarnings = useMemo(() => {
    return dbState.drms_driver_earnings.filter(e => e.driver_id === selectedDriverId);
  }, [dbState.drms_driver_earnings, selectedDriverId]);

  // Live customer feedback reviews matching current driver
  const driverReviews = useMemo(() => {
    return dbState.drms_customer_driver_reviews.filter(r => r.driver_id === selectedDriverId);
  }, [dbState.drms_customer_driver_reviews, selectedDriverId]);

  // Current Driver Stats
  const driverStats = useMemo(() => {
    const stats = dbState.drms_driver_statistics?.find(s => s.driver_id === selectedDriverId);
    const completedTripsCount = driverEarnings.filter(e => e.earning_type === 'Delivery').length;
    const totalCashAmount = driverEarnings.reduce((acc, e) => acc + e.net_amount, 0);

    return {
      trips: stats?.total_trips || completedTripsCount || 12,
      distance: stats?.total_distance_km || 148.5,
      rating: driverReviews.length > 0 
        ? parseFloat((driverReviews.reduce((sum, r) => sum + r.rating, 0) / driverReviews.length).toFixed(2))
        : 4.8,
      totalEarned: totalCashAmount || 3200
    };
  }, [dbState.drms_driver_statistics, selectedDriverId, driverEarnings, driverReviews]);

  // Driver Wallet local balance
  const [walletBalance, setWalletBalance] = useState<number>(12850);
  useEffect(() => {
    // Dynamically scale starting wallet balance to selected driver's performance
    const baseVal = selectedDriverId === 'drv-kibe' ? 14200 
                  : selectedDriverId === 'drv-fatuma' ? 8400 
                  : selectedDriverId === 'drv-mwangi' ? 24500 
                  : selectedDriverId === 'drv-atieno' ? 3100 
                  : 1200;
    setWalletBalance(baseVal);
  }, [selectedDriverId]);

  // --- TRANSIT & SHIPMENT SEED STATES ---
  // Create state of active orders/shipments specifically assigned to our selected driver
  const [shipments, setShipments] = useState<OmsOrderShipment[]>(() => {
    return dbState.oms_order_shipments || [];
  });

  // Keep state shipments in sync with central dbState
  useEffect(() => {
    if (dbState.oms_order_shipments && dbState.oms_order_shipments.length > 0) {
      setShipments(dbState.oms_order_shipments);
    }
  }, [dbState.oms_order_shipments]);

  // Map of shipment ID to dynamic delivery details (mock data for customers & routes since central OMS doesn't have details)
  const [deliveryDetails, setDeliveryDetails] = useState<Record<string, {
    customerName: string;
    customerPhone: string;
    pickupAddress: string;
    deliveryAddress: string;
    otpCode: string;
    eta: string;
    merchandise: string;
    distanceKm: number;
    notes: string;
  }>>({
    'ship-1': {
      customerName: 'Amina Wangari',
      customerPhone: '+254 722 100200',
      pickupAddress: 'Block 4, Nairobi Industrial Area Warehouse',
      deliveryAddress: 'Apt 4B, Kilimani Heights, Wood Avenue',
      otpCode: '58194',
      eta: 'Completed',
      merchandise: '1x iPhone 15 Pro Max, 1x Silicone Case',
      distanceKm: 0,
      notes: 'Please verify the box seal and call on arrival.'
    },
    'ship-2': {
      customerName: 'David Omondi',
      customerPhone: '+254 733 440550',
      pickupAddress: 'Loresho Depot A, Warehouse Road',
      deliveryAddress: 'House 14, Garden Suburb Close, Westlands',
      otpCode: '29831',
      eta: '25 Mins',
      merchandise: '3x Eco-friendly Solar Lanterns, 1x Charging Dock',
      distanceKm: 5.8,
      notes: 'Drop at the security gate if unreachable.'
    }
  });

  // Selected delivery for active action/views
  const [selectedShipmentId, setSelectedShipmentId] = useState<string>('ship-2');

  const activeShipment = useMemo(() => {
    return shipments.find(s => s.id === selectedShipmentId) || shipments[0];
  }, [shipments, selectedShipmentId]);

  // Generate dynamic detail if a shipment doesn't have one in the map
  const getShipmentDetails = (id: string, shipNum: string) => {
    if (deliveryDetails[id]) return deliveryDetails[id];
    // fallback random generation to make portal resilient
    const hash = id.charCodeAt(0) + id.charCodeAt(id.length - 1);
    const otps = ['12849', '94021', '38491', '72039', '45102'];
    const names = ['Karanja Kamau', 'Zainab Juma', 'Shelmith Atieno', 'Peter Kiprop', 'Nancy Mwende'];
    const addresses = ['Hse 12, Karen Plains Road', 'Suite 5, Mirage Tower Westlands', 'Block B, South C Apartments', 'Imara Daima Court House 9', 'Ngong Hills Villas, Section 3'];
    return {
      customerName: names[hash % names.length],
      customerPhone: `+254 711 000${(hash * 3) % 999}`,
      pickupAddress: 'Central Hub Terminal, Mombasa Road',
      deliveryAddress: addresses[hash % addresses.length],
      otpCode: otps[hash % otps.length],
      eta: '18 Mins',
      merchandise: '1x High-Value Retail Package',
      distanceKm: 4.2,
      notes: 'No special delivery instructions.'
    };
  };

  // --- INTERACTIVE ACTIONS & HANDLERS ---
  const updateShipmentStatus = (shipmentId: string, newStatus: OmsOrderShipment['logistics_status']) => {
    // 1. Update local shipments state
    setShipments(prev => prev.map(s => {
      if (s.id === shipmentId) {
        return { ...s, logistics_status: newStatus, updated_at: new Date().toISOString() };
      }
      return s;
    }));

    // 2. Sync back to main database state
    setDbState(prev => {
      const updatedShipments = prev.oms_order_shipments.map(s => {
        if (s.id === shipmentId) {
          return { ...s, logistics_status: newStatus, updated_at: new Date().toISOString() };
        }
        return s;
      });
      return { ...prev, oms_order_shipments: updatedShipments };
    });
  };

  // --- PICKUPS MARKETPLACE STATE ---
  const [availablePickups, setAvailablePickups] = useState<Array<{
    id: string;
    merchantName: string;
    pickupAddr: string;
    deliveryAddr: string;
    price: number;
    distance: number;
    items: string;
    weight: number;
  }>>([
    {
      id: 'pickup-1',
      merchantName: 'Amana Electronics',
      pickupAddr: 'Amana HQ, Industrial Area Block C',
      deliveryAddr: 'Nairobi CBD, Kaunda Street Shop 4',
      price: 450,
      distance: 2.1,
      items: '2x Refurbished Laptops',
      weight: 4.8
    },
    {
      id: 'pickup-2',
      merchantName: 'Jaza Green Grocers',
      pickupAddr: 'Limuru Farms Depot, Outer Ring',
      deliveryAddr: 'Kilimani, Chania Avenue Res 12',
      price: 320,
      distance: 4.7,
      items: '1x Fresh Organic Basket (10kg)',
      weight: 10.0
    },
    {
      id: 'pickup-3',
      merchantName: 'Sahara Apparel',
      pickupAddr: 'Mombasa Road EPZ Hub',
      deliveryAddr: 'Two Rivers Mall, Ground Floor',
      price: 680,
      distance: 12.3,
      items: '5x Denim Jackets Bulk Order',
      weight: 6.2
    }
  ]);

  const acceptPickup = (pickupId: string) => {
    const pickup = availablePickups.find(p => p.id === pickupId);
    if (!pickup) return;

    // Generate new official shipment
    const newShipmentId = `ship-dyn-${Date.now()}`;
    const newShipmentNumber = `SB-SHP-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const newShipmentRecord: OmsOrderShipment = {
      id: newShipmentId,
      order_id: `ord-dyn-${Math.floor(100 + Math.random() * 900)}`,
      shipment_number: newShipmentNumber,
      courier_id: selectedDriverId,
      delivery_method: 'Courier_Marketplace',
      logistics_status: 'Ready_For_Pickup',
      estimated_delivery: new Date(Date.now() + 3600000 * 2).toISOString(),
      actual_delivery: null,
      weight_kg: pickup.weight,
      volume_cbm: 0.02,
      shipping_cost: pickup.price,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Add delivery details map entry
    setDeliveryDetails(prev => ({
      ...prev,
      [newShipmentId]: {
        customerName: 'New Client',
        customerPhone: '+254 700 999888',
        pickupAddress: pickup.pickupAddr,
        deliveryAddress: pickup.deliveryAddr,
        otpCode: String(Math.floor(10000 + Math.random() * 90000)),
        eta: '35 Mins',
        merchandise: pickup.items,
        distanceKm: pickup.distance,
        notes: 'Accepted via open Courier Marketplace.'
      }
    }));

    // Update state & central state
    setShipments(prev => [newShipmentRecord, ...prev]);
    setDbState(prev => ({
      ...prev,
      oms_order_shipments: [newShipmentRecord, ...prev.oms_order_shipments]
    }));

    // Remove from available pickups
    setAvailablePickups(prev => prev.filter(p => p.id !== pickupId));
    setSelectedShipmentId(newShipmentId);
    setActiveTab('deliveries');
  };

  // --- PROOF OF DELIVERY (POD) DRAWING & SIGNATURE ---
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [signatureSubmitted, setSignatureSubmitted] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpSuccess, setOtpSuccess] = useState(false);
  const [packagePhoto, setPackagePhoto] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Setup canvas drawing listeners
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    let x, y;
    
    if ('touches' in e) {
      if (e.touches.length === 0) return;
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }
    
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    let x, y;
    
    if ('touches' in e) {
      e.preventDefault(); // prevent scrolling while drawing
      if (e.touches.length === 0) return;
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }
    
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#312e81'; // Deep Indigo
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setSignatureSubmitted(false);
  };

  const saveSignature = () => {
    setSignatureSubmitted(true);
  };

  const handleSimulatePhoto = (type: 'door' | 'hand' | 'locker') => {
    setUploadingPhoto(true);
    setTimeout(() => {
      if (type === 'door') setPackagePhoto('https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=500&auto=format&fit=crop&q=60'); // mock parcel at door
      if (type === 'hand') setPackagePhoto('https://images.unsplash.com/photo-1566577134770-3d85bb3a9cc4?w=500&auto=format&fit=crop&q=60'); // parcel handed over
      if (type === 'locker') setPackagePhoto('https://images.unsplash.com/photo-1595079676339-1534801ad6cf?w=500&auto=format&fit=crop&q=60'); // delivery locker
      setUploadingPhoto(false);
    }, 800);
  };

  // Submit complete verification
  const verifyAndDeliver = () => {
    const currentDetails = getShipmentDetails(selectedShipmentId, activeShipment?.shipment_number || '');
    if (otpInput.trim() !== currentDetails.otpCode) {
      setOtpError(`Invalid OTP Code! Code must match customer's handshake key: ${currentDetails.otpCode}`);
      return;
    }

    setOtpError('');
    setOtpSuccess(true);

    // Update shipment status in database
    updateShipmentStatus(selectedShipmentId, 'Delivered');

    // Add Driver Earnings Record
    const earningAmount = activeShipment?.shipping_cost || 450;
    const bonusSurge = Math.random() > 0.5 ? 100 : 0;
    const driverTip = Math.floor(50 + Math.random() * 250);
    const netEarning = earningAmount + bonusSurge + driverTip;

    const newEarningRecord: DrmsDriverEarning = {
      id: `earn-dyn-${Date.now()}`,
      driver_id: selectedDriverId,
      order_id: activeShipment?.order_id || 'ord-unknown',
      gross_amount: earningAmount + bonusSurge + driverTip,
      net_amount: netEarning,
      earning_type: 'Delivery',
      payment_status: 'Accrued',
      recorded_at: new Date().toISOString()
    };

    setDbState(prev => ({
      ...prev,
      drms_driver_earnings: [newEarningRecord, ...prev.drms_driver_earnings]
    }));

    // Update local wallet balance with instant accretion
    setWalletBalance(prev => prev + netEarning);

    // Alert of success
    setTimeout(() => {
      alert(`🎉 Package delivered successfully!\n💵 Earning credited: KES ${netEarning} (Base: ${earningAmount}, Tips: ${driverTip})`);
      setOtpInput('');
      setOtpSuccess(false);
      setSignatureSubmitted(false);
      setPackagePhoto(null);
      setActiveTab('deliveries');
    }, 1000);
  };

  // --- GPS LIVE SIMULATOR STATE ---
  const [gpsSimStatus, setGpsSimStatus] = useState<'idle' | 'merchant' | 'transit' | 'near' | 'delivered'>('idle');
  const [gpsProgress, setGpsProgress] = useState(0); // 0 to 100%
  const [gpsCoords, setGpsCoords] = useState({ lat: -1.2825, lng: 36.8205 }); // Nairobi initial coordinates
  const [simSpeed, setSimSpeed] = useState(45); // km/h
  const [simDistanceLeft, setSimDistanceLeft] = useState(5.8); // km
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Smooth coordinates interpolation based on route progress
  const routePoints = [
    { lat: -1.2825, lng: 36.8205, label: 'Merchant Depot' },
    { lat: -1.2882, lng: 36.8251, label: 'Enterprise Rd Junction' },
    { lat: -1.2915, lng: 36.8298, label: 'Langata Roundabout' },
    { lat: -1.2965, lng: 36.8325, label: 'Customer Residence' }
  ];

  const currentInterpolatedCoords = useMemo(() => {
    const segments = routePoints.length - 1;
    const exactSegment = (gpsProgress / 100) * segments;
    const segmentIndex = Math.min(Math.floor(exactSegment), segments - 1);
    const localProgress = exactSegment - segmentIndex;

    const start = routePoints[segmentIndex];
    const end = routePoints[segmentIndex + 1];

    return {
      lat: start.lat + (end.lat - start.lat) * localProgress,
      lng: start.lng + (end.lng - start.lng) * localProgress,
      heading: segmentIndex === 0 ? 'South-East' : segmentIndex === 1 ? 'South' : 'South-West',
      prevStop: start.label,
      nextStop: end.label
    };
  }, [gpsProgress]);

  useEffect(() => {
    setGpsCoords({ lat: currentInterpolatedCoords.lat, lng: currentInterpolatedCoords.lng });
  }, [currentInterpolatedCoords]);

  const handleStartGpsSimulation = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setGpsSimStatus('transit');
    updateShipmentStatus(selectedShipmentId, 'In_Transit');

    timerRef.current = setInterval(() => {
      setGpsProgress(prev => {
        if (prev >= 100) {
          if (timerRef.current) clearInterval(timerRef.current);
          setGpsSimStatus('delivered');
          updateShipmentStatus(selectedShipmentId, 'Out_For_Delivery');
          setSimDistanceLeft(0);
          setSimSpeed(0);
          return 100;
        }

        const nextProgress = prev + 5;
        const distLeft = parseFloat((5.8 * (1 - nextProgress / 100)).toFixed(1));
        setSimDistanceLeft(distLeft);

        // Adjust speedometer randomly around 40-60 km/h
        setSimSpeed(Math.floor(35 + Math.random() * 25));

        if (nextProgress > 85) {
          setGpsSimStatus('near');
        }

        return nextProgress;
      });
    }, 800);
  };

  const handleStopGpsSimulation = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setGpsSimStatus('idle');
    setSimSpeed(0);
  };

  const handleResetGpsSimulation = () => {
    handleStopGpsSimulation();
    setGpsProgress(0);
    setGpsSimStatus('idle');
    setSimDistanceLeft(5.8);
    setSimSpeed(0);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // --- MY WALLET WITHDRAWAL STATE ---
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawChannel, setWithdrawChannel] = useState<'mpesa' | 'bank'>('mpesa');
  const [phoneNo, setPhoneNo] = useState('+254 711 203040');
  const [bankAcc, setBankAcc] = useState('120485938290');
  const [isProcessingWithdrawal, setIsProcessingWithdrawal] = useState(false);
  const [withdrawalSuccessMessage, setWithdrawalSuccessMessage] = useState('');
  const [walletLedger, setWalletLedger] = useState<Array<{
    id: string;
    type: 'earning' | 'payout';
    amount: number;
    description: string;
    date: string;
    status: string;
  }>>([
    { id: 'w-1', type: 'payout', amount: 3500, description: 'M-Pesa Disbursed (+254711***)', date: '2026-07-18T14:20:00Z', status: 'Completed' },
    { id: 'w-2', type: 'earning', amount: 450, description: 'Order Delivery Fee (SB-SHP-12345)', date: '2026-07-18T10:15:00Z', status: 'Completed' },
    { id: 'w-3', type: 'earning', amount: 150, description: 'Customer Satisfaction Tip', date: '2026-07-18T10:15:00Z', status: 'Completed' },
    { id: 'w-4', type: 'payout', amount: 5000, description: 'Bank Transfer (Equity Bank)', date: '2026-07-15T09:00:00Z', status: 'Completed' }
  ]);

  const handleWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = parseFloat(withdrawAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      alert('Please enter a valid withdrawal amount.');
      return;
    }
    if (amountVal > walletBalance) {
      alert('Insufficient wallet balance to perform this withdrawal!');
      return;
    }

    setIsProcessingWithdrawal(true);
    setWithdrawalSuccessMessage('');

    setTimeout(() => {
      // Deduct from wallet
      setWalletBalance(prev => prev - amountVal);
      
      const referenceCode = `WDL-${Math.floor(100000 + Math.random() * 900000)}`;
      const destination = withdrawChannel === 'mpesa' ? `M-Pesa (${phoneNo})` : `Bank Account (${bankAcc})`;

      const newLedgerEntry = {
        id: `w-${Date.now()}`,
        type: 'payout' as const,
        amount: amountVal,
        description: `Disbursed to ${destination}`,
        date: new Date().toISOString(),
        status: 'Completed'
      };

      setWalletLedger(prev => [newLedgerEntry, ...prev]);
      setIsProcessingWithdrawal(false);
      setWithdrawalSuccessMessage(`Payout Request approved! KES ${amountVal.toLocaleString()} has been sent to ${destination}. Ref: ${referenceCode}`);
      setWithdrawAmount('');
    }, 1500);
  };

  // --- RATINGS DISPUTES STATE ---
  const [disputeReviewId, setDisputeReviewId] = useState<string>('');
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeSubmittedMessage, setDisputeSubmittedMessage] = useState('');

  const handleDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeReviewId || !disputeReason.trim()) {
      alert('Please select a review and explain your dispute.');
      return;
    }

    // Submit mock dispute request
    setDisputeSubmittedMessage('Dispute submitted successfully to Compliance & Arbitration Board. Review will be audited within 48 hours.');
    setTimeout(() => {
      setDisputeReason('');
      setDisputeReviewId('');
      setDisputeSubmittedMessage('');
    }, 4000);
  };

  // --- CHART DATA PREPARATIONS ---
  const weeklyEarningsChartData = useMemo(() => {
    // Generate simulated earnings graph
    return [
      { day: 'Mon', Base: 1200, Tips: 150, Surge: 100 },
      { day: 'Tue', Base: 1800, Tips: 350, Surge: 200 },
      { day: 'Wed', Base: 1500, Tips: 200, Surge: 150 },
      { day: 'Thu', Base: 2200, Tips: 450, Surge: 300 },
      { day: 'Fri', Base: 2800, Tips: 600, Surge: 500 },
      { day: 'Sat', Base: 3100, Tips: 750, Surge: 600 },
      { day: 'Sun', Base: 1900, Tips: 400, Surge: 250 },
    ];
  }, []);

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 overflow-y-auto" id="courier_portal_container">
      {/* HEADER SECTION WITH IDENTITY SWITCHER */}
      <div className="bg-slate-950 border-b border-slate-800 p-4 sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-lg text-white">
              <Truck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight text-white">Amana Courier Fleet Hub</h2>
                <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider bg-emerald-500/20 text-emerald-400 rounded border border-emerald-500/30">
                  REAL-TIME GPS LINKED
                </span>
              </div>
              <p className="text-xs text-slate-400">Driver Resource Management, Wallet & POD Terminal</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Identity Switcher */}
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-indigo-400" />
              <span className="text-xs text-slate-300 font-semibold">Active Courier:</span>
              <select
                id="courier_identity_select"
                value={selectedDriverId}
                onChange={(e) => {
                  setSelectedDriverId(e.target.value);
                  // Auto reset GPS when switching drivers
                  handleResetGpsSimulation();
                }}
                className="bg-slate-800 border border-slate-700 text-sm rounded-md px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden text-white font-medium cursor-pointer"
              >
                {activeDrivers.map((item) => (
                  <option key={item.driver.id} value={item.driver.id}>
                    {item.profile.full_name} ({item.driver.driver_number})
                  </option>
                ))}
              </select>
            </div>

            {/* Online Status Toggle */}
            <button
              onClick={() => setIsOnline(!isOnline)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                isOnline 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`} />
              {isOnline ? 'Duty Active (Online)' : 'Duty Paused (Offline)'}
            </button>
          </div>
        </div>
      </div>

      {/* DRIVER SUMMARY SCORECARD */}
      <div className="bg-slate-950/60 p-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded text-indigo-400">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase text-slate-500 font-bold">Courier Profile</p>
              <h4 className="text-sm font-semibold text-white truncate max-w-[150px]">{currentDriver.profile.full_name}</h4>
              <p className="text-[10px] text-slate-400 font-mono">{currentVehicle.plate} ({currentDriver.profile.preferred_language})</p>
            </div>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded text-emerald-400">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase text-slate-500 font-bold">Total Trips Done</p>
              <h4 className="text-sm font-bold text-white">{driverStats.trips} trips completed</h4>
              <p className="text-[10px] text-slate-400 font-mono">{driverStats.distance} km travelled</p>
            </div>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <div className="p-2 bg-yellow-500/10 rounded text-yellow-400">
              <Star className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase text-slate-500 font-bold">Driver Rating</p>
              <div className="flex items-center gap-1">
                <h4 className="text-sm font-bold text-white">{driverStats.rating}</h4>
                <div className="flex text-yellow-500">
                  <Star className="h-3 w-3 fill-yellow-500" />
                </div>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">Based on {driverReviews.length} client ratings</p>
            </div>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded text-purple-400">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase text-slate-500 font-bold">Accrued Courier Earnings</p>
              <h4 className="text-sm font-bold text-emerald-400 font-mono">KES {walletBalance.toLocaleString()}</h4>
              <p className="text-[10px] text-slate-400 font-mono">Scheduled Bank Sweep</p>
            </div>
          </div>
        </div>
      </div>

      {/* CORE TAB NAVIGATION */}
      <div className="bg-slate-900 border-b border-slate-800 sticky top-[73px] z-30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-1 overflow-x-auto py-2 scrollbar-none">
            {[
              { id: 'deliveries', label: 'Active Deliveries', icon: Truck, count: shipments.filter(s => s.courier_id === selectedDriverId && s.logistics_status !== 'Delivered').length },
              { id: 'pickups', label: 'Open Pickups Market', icon: Building, count: availablePickups.length },
              { id: 'pod', label: 'Proof of Delivery (POD)', icon: ShieldCheck, count: shipments.filter(s => s.courier_id === selectedDriverId && s.logistics_status === 'Out_For_Delivery').length },
              { id: 'gps', label: 'GPS Live Navigator', icon: Navigation, count: 0 },
              { id: 'earnings', label: 'Earnings Analysis', icon: DollarSign, count: 0 },
              { id: 'wallet', label: 'Escrow Settlements', icon: Wallet, count: 0 },
              { id: 'ratings', label: 'Client Ratings', icon: Star, count: driverReviews.length }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all shrink-0 cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {tab.count > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-[9px] font-black bg-rose-500 text-white rounded-full">
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* OFFLINE COVER ALERT */}
      {!isOnline && (
        <div className="bg-rose-500/15 border-y border-rose-500/20 p-4 text-center">
          <div className="max-w-lg mx-auto flex flex-col items-center gap-2">
            <AlertCircle className="h-8 w-8 text-rose-400 animate-bounce" />
            <h4 className="font-bold text-white text-sm">Duty Status is currently OFFLINE</h4>
            <p className="text-xs text-slate-300">
              You will not receive any new pickup requests from nearby merchants, and live GPS synchronization with clients is paused. Toggle "Duty Active" above to resume dispatch.
            </p>
          </div>
        </div>
      )}

      {/* CORE WORKSPACE PORTAL WRAPPER */}
      <div className="max-w-7xl w-full mx-auto p-4 flex-1">
        
        {/* TAB 1: ACTIVE DELIVERIES */}
        {activeTab === 'deliveries' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="deliveries_tab_view">
            {/* LEFT: Deliveries List */}
            <div className="lg:col-span-1 space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">My Delivery Queue</h3>
              
              {shipments.filter(s => s.courier_id === selectedDriverId).length === 0 ? (
                <div className="bg-slate-950/40 border border-slate-800 rounded-lg p-8 text-center text-slate-400">
                  <Truck className="h-10 w-10 mx-auto text-slate-600 mb-2" />
                  <p className="text-xs font-semibold">No assigned deliveries yet</p>
                  <p className="text-[11px] text-slate-500 mt-1">Accept a merchant order from the Open Pickups tab to get started.</p>
                </div>
              ) : (
                shipments
                  .filter(s => s.courier_id === selectedDriverId)
                  .map((ship) => {
                    const details = getShipmentDetails(ship.id, ship.shipment_number);
                    const isActive = ship.id === selectedShipmentId;
                    
                    return (
                      <div
                        key={ship.id}
                        onClick={() => setSelectedShipmentId(ship.id)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer ${
                          isActive 
                            ? 'bg-slate-800/80 border-indigo-500 shadow-sm' 
                            : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <span className="text-[10px] font-mono text-slate-400 block">{ship.shipment_number}</span>
                            <h4 className="text-sm font-bold text-white mt-0.5 truncate max-w-[180px]">{details.customerName}</h4>
                          </div>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${
                            ship.logistics_status === 'Delivered' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                            ship.logistics_status === 'In_Transit' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' :
                            ship.logistics_status === 'Out_For_Delivery' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                            'bg-slate-800 text-slate-400'
                          }`}>
                            {ship.logistics_status.replace(/_/g, ' ')}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-slate-300 mt-2 truncate">
                          <MapPin className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                          <span className="truncate">{details.deliveryAddress}</span>
                        </div>

                        <div className="mt-3 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
                          <span className="text-slate-400">Fee: <strong className="text-emerald-400">KES {ship.shipping_cost}</strong></span>
                          <span className="text-slate-400">ETA: <strong className="text-indigo-400">{details.eta}</strong></span>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>

            {/* RIGHT: Selected Delivery Focus Details & Management */}
            <div className="lg:col-span-2">
              {activeShipment ? (
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-6 space-y-6">
                  {/* Shipment Title Banner */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-indigo-400 font-mono font-bold">{activeShipment.shipment_number}</span>
                        <span className="text-slate-600 font-bold">•</span>
                        <span className="text-xs text-slate-400">Order Ref: {activeShipment.order_id}</span>
                      </div>
                      <h2 className="text-lg font-bold text-white mt-1">Delivery Execution Terminal</h2>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400">Current Status:</span>
                      <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full font-bold text-xs uppercase">
                        {activeShipment.logistics_status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>

                  {/* Flow Action Stepper */}
                  <div>
                    <h4 className="text-xs font-bold uppercase text-slate-500 mb-3 tracking-wider">Operational Pipeline Controls</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <button
                        onClick={() => updateShipmentStatus(activeShipment.id, 'Ready_For_Pickup')}
                        className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                          activeShipment.logistics_status === 'Ready_For_Pickup'
                            ? 'bg-indigo-600 text-white border-indigo-500 font-bold'
                            : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        At Warehouse (Ready)
                      </button>

                      <button
                        onClick={() => updateShipmentStatus(activeShipment.id, 'In_Transit')}
                        className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                          activeShipment.logistics_status === 'In_Transit'
                            ? 'bg-indigo-600 text-white border-indigo-500 font-bold'
                            : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        In Transit
                      </button>

                      <button
                        onClick={() => updateShipmentStatus(activeShipment.id, 'Out_For_Delivery')}
                        className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                          activeShipment.logistics_status === 'Out_For_Delivery'
                            ? 'bg-indigo-600 text-white border-indigo-500 font-bold'
                            : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        Out For Delivery
                      </button>

                      <button
                        onClick={() => {
                          setActiveTab('pod');
                        }}
                        className="px-3 py-2 text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 rounded-lg transition-all border border-emerald-500 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Complete with POD
                      </button>
                    </div>
                  </div>

                  {/* Shipment Info Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Pickup Warehouse Details */}
                    <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-800">
                      <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs mb-3">
                        <Building className="h-4 w-4" />
                        <span>MERCHANT PICKUP NODE</span>
                      </div>
                      <p className="text-xs text-white font-semibold">Amana Central Warehouse B</p>
                      <p className="text-xs text-slate-400 mt-1">{getShipmentDetails(activeShipment.id, activeShipment.shipment_number).pickupAddress}</p>
                      
                      <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between text-xs text-slate-400">
                        <span>Parcel Weight: <strong>{activeShipment.weight_kg || '1.2'} kg</strong></span>
                        <span>Surge Pricing: <strong className="text-emerald-400">Standard</strong></span>
                      </div>
                    </div>

                    {/* Customer Drop-off Details */}
                    <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-800">
                      <div className="flex items-center gap-2 text-rose-400 font-bold text-xs mb-3">
                        <MapPin className="h-4 w-4" />
                        <span>CUSTOMER RECIPIENT NODE</span>
                      </div>
                      <p className="text-xs text-white font-bold">{getShipmentDetails(activeShipment.id, activeShipment.shipment_number).customerName}</p>
                      <p className="text-xs text-slate-400 mt-1">{getShipmentDetails(activeShipment.id, activeShipment.shipment_number).deliveryAddress}</p>

                      <div className="mt-3 flex items-center gap-2">
                        <a 
                          href={`tel:${getShipmentDetails(activeShipment.id, activeShipment.shipment_number).customerPhone}`}
                          className="flex items-center gap-1 text-[11px] bg-slate-800 text-indigo-400 px-2.5 py-1 rounded hover:bg-slate-700 transition-colors"
                        >
                          <Phone className="h-3 w-3" />
                          <span>Call Client</span>
                        </a>
                        <span className="text-slate-600">|</span>
                        <span className="text-[11px] text-slate-400 font-mono truncate">{getShipmentDetails(activeShipment.id, activeShipment.shipment_number).customerPhone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Merchandise Details */}
                  <div className="bg-slate-900/40 p-4 rounded-lg border border-slate-850">
                    <div className="flex items-center gap-2 text-slate-400 font-bold text-xs mb-2">
                      <Package className="h-4 w-4 text-slate-400" />
                      <span>SECURED CARGO MANIFEST</span>
                    </div>
                    <p className="text-xs text-slate-300 font-mono">{getShipmentDetails(activeShipment.id, activeShipment.shipment_number).merchandise}</p>
                    <div className="bg-indigo-950/20 text-indigo-300 p-2.5 rounded text-[11px] border border-indigo-900/30 mt-3 flex items-start gap-2">
                      <AlertCircle className="h-3.5 w-3.5 text-indigo-400 shrink-0 mt-0.5" />
                      <div>
                        <strong>Instructions:</strong> {getShipmentDetails(activeShipment.id, activeShipment.shipment_number).notes}
                      </div>
                    </div>
                  </div>

                  {/* Link to GPS Quick Nav */}
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => {
                        setActiveTab('gps');
                        // Auto Trigger live navigation coordinates for active order
                        handleStartGpsSimulation();
                      }}
                      className="px-4 py-2 bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-indigo-600 hover:text-white transition-all cursor-pointer"
                    >
                      <Navigation className="h-4 w-4 animate-pulse" />
                      <span>Launch live GPS route guidance</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-12 text-center text-slate-500">
                  <Package className="h-12 w-12 mx-auto text-slate-700 mb-3" />
                  <p className="text-sm font-semibold text-slate-300">No Delivery Selected</p>
                  <p className="text-xs mt-1">Select an active delivery from the queue to manage, trigger coordinates or execute POD.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: OPEN PICKUPS MARKETPLACE */}
        {activeTab === 'pickups' && (
          <div className="space-y-6" id="pickups_tab_view">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-950/80 p-4 rounded-xl border border-slate-800">
              <div>
                <h2 className="text-base font-bold text-white">Open Pickups Marketplace</h2>
                <p className="text-xs text-slate-400">Accept express delivery tasks from verified local merchants near your location.</p>
              </div>
              <div className="text-xs text-slate-400">
                Sorted by: <strong>Distance (Closest first)</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {availablePickups.length === 0 ? (
                <div className="md:col-span-3 bg-slate-950/40 border border-slate-800 rounded-xl p-16 text-center text-slate-500">
                  <Building className="h-12 w-12 mx-auto text-slate-700 mb-3" />
                  <p className="text-sm font-bold text-slate-300">All Pickups Claimed!</p>
                  <p className="text-xs mt-1">There are currently no new open pickup tenders near Nairobi. Check back in a few minutes or complete your current runs.</p>
                  <button
                    onClick={() => setAvailablePickups([
                      { id: 'pickup-re-1', merchantName: 'Zando Fashion Hub', pickupAddr: 'Westlands Mall Annex, Parklands', deliveryAddr: 'South B, Plainsview Estate Hse 5', price: 480, distance: 3.4, items: '1x Designer Apparel Pack', weight: 1.5 },
                      { id: 'pickup-re-2', merchantName: 'Chapo Express', pickupAddr: 'Nairobi CBD Food Court', deliveryAddr: 'Upperhill, KCB Towers Office 9', price: 250, distance: 1.2, items: '3x Hot Lunch Boxes (Thermo pack)', weight: 3.1 }
                    ])}
                    className="mt-4 px-4 py-2 bg-slate-800 text-white rounded-lg text-xs font-semibold hover:bg-slate-700 transition-all cursor-pointer"
                  >
                    Simulate New Merchant Inquiries
                  </button>
                </div>
              ) : (
                availablePickups.map((p) => (
                  <div key={p.id} className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-slate-700 transition-all">
                    <div>
                      {/* Merchant Header */}
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-indigo-400">Express Tender</span>
                          <h4 className="text-sm font-black text-white mt-0.5">{p.merchantName}</h4>
                        </div>
                        <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2.5 py-1 rounded text-xs font-extrabold">
                          KES {p.price}
                        </span>
                      </div>

                      {/* Route Details */}
                      <div className="space-y-3 my-4">
                        <div className="flex items-start gap-2 text-xs">
                          <Building className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-slate-500 font-semibold text-[10px] uppercase">Pickup Point</p>
                            <p className="text-slate-200">{p.pickupAddr}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2 text-xs">
                          <MapPin className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-slate-500 font-semibold text-[10px] uppercase">Drop-off Point</p>
                            <p className="text-slate-200">{p.deliveryAddr}</p>
                          </div>
                        </div>
                      </div>

                      {/* Manifest Brief */}
                      <div className="bg-slate-900/60 p-3 rounded border border-slate-850 text-xs mb-4">
                        <div className="flex justify-between text-slate-400 mb-1">
                          <span>Payload: <strong>{p.items}</strong></span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Estimated weight: <strong>{p.weight} kg</strong></span>
                          <span>Est. Distance: <strong className="text-indigo-400">{p.distance} km</strong></span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => acceptPickup(p.id)}
                      className="w-full py-2 bg-indigo-600 text-white font-bold text-xs rounded-lg hover:bg-indigo-500 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      <span>Accept Delivery Run</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PROOF OF DELIVERY (POD) */}
        {activeTab === 'pod' && (
          <div className="max-w-3xl mx-auto space-y-6" id="pod_tab_view">
            {activeShipment ? (
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-6 space-y-6">
                {/* Header info */}
                <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <span className="text-xs text-indigo-400 font-mono font-bold">CARGO COMPLETION TERMINAL</span>
                    <h2 className="text-lg font-bold text-white mt-1">Proof of Delivery: {activeShipment.shipment_number}</h2>
                    <p className="text-xs text-slate-400 mt-0.5">Recipient: {getShipmentDetails(activeShipment.id, activeShipment.shipment_number).customerName}</p>
                  </div>
                  
                  <span className="bg-amber-500/15 text-amber-400 border border-amber-500/20 px-3 py-1 rounded text-xs font-bold uppercase">
                    Pending Verification
                  </span>
                </div>

                {/* SECURE HANDSHAKE OTP KEY */}
                <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
                  <div className="flex items-center gap-2 mb-2 text-indigo-400 font-bold text-xs">
                    <ShieldCheck className="h-4 w-4" />
                    <span>STEP 1: RECIPIENT HANDSHAKE OTP VERIFICATION</span>
                  </div>
                  <p className="text-xs text-slate-400 mb-4">
                    The customer must provide the secure 5-digit delivery confirmation passcode sent to their dashboard/SMS.
                  </p>

                  <div className="flex items-center gap-3 max-w-sm">
                    <input
                      type="text"
                      maxLength={5}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 5-digit OTP"
                      className="bg-slate-950 border border-slate-700 text-lg rounded-lg text-center tracking-widest font-bold py-2 w-full text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                    
                    {/* Visual Cheat hint for testing convenience */}
                    <div className="text-[10px] text-slate-500 shrink-0 italic">
                      Customer OTP Hint: <strong className="text-indigo-400 font-mono text-xs">{getShipmentDetails(activeShipment.id, activeShipment.shipment_number).otpCode}</strong>
                    </div>
                  </div>

                  {otpError && (
                    <p className="text-xs text-rose-400 font-semibold mt-2 flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {otpError}
                    </p>
                  )}
                </div>

                {/* PARCEL PHOTO PROOF */}
                <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between text-indigo-400 font-bold text-xs">
                    <div className="flex items-center gap-2">
                      <Camera className="h-4 w-4" />
                      <span>STEP 2: CARGO DEPOSIT PHOTO PROOF</span>
                    </div>
                    {packagePhoto && (
                      <span className="text-emerald-400 flex items-center gap-1 text-[11px]">
                        <Check className="h-3 w-3" /> Photo Recorded
                      </span>
                    )}
                  </div>

                  {packagePhoto ? (
                    <div className="relative rounded-lg overflow-hidden border border-slate-700 max-h-60 bg-slate-950">
                      <img 
                        src={packagePhoto} 
                        alt="Proof of Deposit" 
                        referrerPolicy="no-referrer"
                        className="w-full object-cover h-60 opacity-80" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent flex items-end p-3">
                        <button
                          onClick={() => setPackagePhoto(null)}
                          className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white font-bold text-[10px] rounded flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" /> Retake Photo
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-slate-700 rounded-lg p-6 text-center space-y-3 bg-slate-950/40">
                      <Camera className="h-8 w-8 text-slate-500 mx-auto" />
                      <div>
                        <p className="text-xs text-slate-300 font-semibold">Simulate Camera Snapshot</p>
                        <p className="text-[10px] text-slate-500 mt-1">Select deposit location context below to simulate a real smartphone upload:</p>
                      </div>

                      <div className="flex flex-wrap justify-center gap-2 pt-2">
                        <button
                          onClick={() => handleSimulatePhoto('door')}
                          disabled={uploadingPhoto}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs transition-colors cursor-pointer"
                        >
                          {uploadingPhoto ? 'Uploading...' : 'Parcel at Doorstep'}
                        </button>
                        <button
                          onClick={() => handleSimulatePhoto('hand')}
                          disabled={uploadingPhoto}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs transition-colors cursor-pointer"
                        >
                          Handover to Customer
                        </button>
                        <button
                          onClick={() => handleSimulatePhoto('locker')}
                          disabled={uploadingPhoto}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs transition-colors cursor-pointer"
                        >
                          Deposited in Smart Locker
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* SIGNATURE DRAWING PAD */}
                <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-indigo-400 font-bold text-xs">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      <span>STEP 3: RECIPIENT DIGITAL SIGNATURE</span>
                    </div>
                    {signatureSubmitted && (
                      <span className="text-emerald-400 flex items-center gap-1 text-[11px]">
                        <Check className="h-3 w-3" /> Signature Saved
                      </span>
                    )}
                  </div>
                  
                  <p className="text-[11px] text-slate-400">
                    Draw signature directly inside the canvas box below using mouse/touch screen.
                  </p>

                  <div className="relative bg-white rounded-lg border border-slate-700 h-36 overflow-hidden">
                    <canvas
                      ref={canvasRef}
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      onTouchStart={startDrawing}
                      onTouchMove={draw}
                      onTouchEnd={stopDrawing}
                      width={680}
                      height={144}
                      className="w-full h-full cursor-crosshair"
                    />
                    <div className="absolute top-2 right-2 flex gap-1.5">
                      <button
                        onClick={clearSignature}
                        className="px-2 py-1 bg-slate-800/80 hover:bg-slate-800 text-white rounded text-[10px] font-bold cursor-pointer"
                      >
                        Clear Canvas
                      </button>
                      <button
                        onClick={saveSignature}
                        className="px-2 py-1 bg-indigo-600 text-white hover:bg-indigo-500 rounded text-[10px] font-bold cursor-pointer"
                      >
                        Save Signature
                      </button>
                    </div>
                  </div>
                </div>

                {/* FINAL TERMINATION ACTIONS */}
                <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
                  <button
                    onClick={() => setActiveTab('deliveries')}
                    className="text-slate-400 text-xs hover:text-white"
                  >
                    Cancel and Return
                  </button>

                  <button
                    onClick={verifyAndDeliver}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-2 shadow-lg hover:shadow-emerald-600/10 cursor-pointer"
                  >
                    <CheckCircle className="h-4 w-4" />
                    <span>Authorize Delivery Handover</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-16 text-center text-slate-500">
                <ShieldCheck className="h-12 w-12 mx-auto text-slate-700 mb-3" />
                <p className="text-sm font-bold text-slate-300">No Pending Authorizations</p>
                <p className="text-xs mt-1">Select an active "Out For Delivery" item in the Deliveries queue to complete Proof of Delivery verification.</p>
                <button
                  onClick={() => setActiveTab('deliveries')}
                  className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  View Active Shipments
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: GPS NAV SIMULATOR */}
        {activeTab === 'gps' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="gps_tab_view">
            {/* LEFT: MAP RENDER */}
            <div className="lg:col-span-2 bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between min-h-[480px]">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Navigation className="h-5 w-5 text-indigo-400 animate-pulse" />
                    <h3 className="text-sm font-bold text-white">Live Route Telemetry Map</h3>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
                    Zoom: Auto (18x)
                  </span>
                </div>

                {/* SVG MAP DRAWING */}
                <div className="relative bg-slate-900/40 rounded-lg border border-slate-800 h-96 overflow-hidden flex items-center justify-center">
                  <svg className="w-full h-full" viewBox="0 0 600 380">
                    <defs>
                      <radialGradient id="glow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    {/* Styled Background Grid lines */}
                    <g stroke="#1e293b" strokeWidth="0.5">
                      {Array.from({ length: 15 }).map((_, i) => (
                        <line key={`h-${i}`} x1="0" y1={i * 30} x2="600" y2={i * 30} />
                      ))}
                      {Array.from({ length: 20 }).map((_, i) => (
                        <line key={`v-${i}`} x1={i * 30} y1="0" x2={i * 30} y2="380" />
                      ))}
                    </g>

                    {/* Route Road Waypoints Line */}
                    <polyline
                      points="120,300 240,240 380,140 480,80"
                      fill="none"
                      stroke="#475569"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    
                    {/* Active Transit Progress Overlay */}
                    <polyline
                      points="120,300 240,240 380,140 480,80"
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="600"
                      strokeDashoffset={600 - (600 * (gpsProgress / 100))}
                    />

                    {/* Merchant Warehouse (Start Node) */}
                    <g transform="translate(120, 300)">
                      <circle r="18" fill="#1e293b" stroke="#4f46e5" strokeWidth="2" />
                      <text y="4" textAnchor="middle" fill="#818cf8" fontSize="10" fontWeight="bold">EPZ</text>
                      <text y="-25" textAnchor="middle" fill="#94a3b8" fontSize="10">Merchant Depot</text>
                    </g>

                    {/* Intermediate Milestones */}
                    <circle cx="240" cy="240" r="4" fill="#64748b" />
                    <circle cx="380" cy="140" r="4" fill="#64748b" />

                    {/* Customer House (End Node) */}
                    <g transform="translate(480, 80)">
                      <circle r="18" fill="#1e293b" stroke="#f43f5e" strokeWidth="2" />
                      <text y="4" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="bold">HOME</text>
                      <text y="-25" textAnchor="middle" fill="#94a3b8" fontSize="10">Customer Drop</text>
                    </g>

                    {/* Live Moving Courier Icon */}
                    {(() => {
                      // Calculate segment points
                      const pts = [
                        { x: 120, y: 300 },
                        { x: 240, y: 240 },
                        { x: 380, y: 140 },
                        { x: 480, y: 80 }
                      ];
                      const segments = pts.length - 1;
                      const exactSegment = (gpsProgress / 100) * segments;
                      const segmentIdx = Math.min(Math.floor(exactSegment), segments - 1);
                      const t = exactSegment - segmentIdx;
                      const currentX = pts[segmentIdx].x + (pts[segmentIdx + 1].x - pts[segmentIdx].x) * t;
                      const currentY = pts[segmentIdx].y + (pts[segmentIdx + 1].y - pts[segmentIdx].y) * t;

                      return (
                        <g transform={`translate(${currentX}, ${currentY})`}>
                          <circle r="30" fill="url(#glow)" />
                          <circle r="10" fill="#6366f1" stroke="#ffffff" strokeWidth="2" className="animate-pulse" />
                          <g transform="translate(-10, -32)" className="pointer-events-none">
                            <rect width="20" height="12" rx="3" fill="#111827" stroke="#6366f1" strokeWidth="1" />
                            <text x="10" y="9" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="bold">RIDER</text>
                          </g>
                        </g>
                      );
                    })()}
                  </svg>

                  {/* On-Map HUD indicators */}
                  <div className="absolute bottom-4 left-4 right-4 bg-slate-950/90 border border-slate-800 p-3 rounded-lg flex flex-wrap justify-between gap-3 items-center">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-indigo-500 animate-ping" />
                      <span className="text-[11px] text-slate-300">GPS Link:</span>
                      <strong className="text-xs text-white">{gpsCoords.lat.toFixed(5)}° S, {gpsCoords.lng.toFixed(5)}° E</strong>
                    </div>

                    <div className="flex items-center gap-4 text-[11px] text-slate-400">
                      <span>Direction: <strong className="text-white">{currentInterpolatedCoords.heading}</strong></span>
                      <span>Next Stop: <strong className="text-indigo-400">{currentInterpolatedCoords.nextStop}</strong></span>
                    </div>
                  </div>
                </div>
              </div>

              {/* SIMULATION CONTROL BUTTONS */}
              <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">GPS Simulator:</span>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase ${
                    gpsSimStatus === 'transit' ? 'bg-indigo-500/20 text-indigo-300' :
                    gpsSimStatus === 'near' ? 'bg-yellow-500/20 text-yellow-300 animate-pulse' :
                    gpsSimStatus === 'delivered' ? 'bg-emerald-500/20 text-emerald-300' :
                    'bg-slate-800 text-slate-400'
                  }`}>
                    {gpsSimStatus}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleResetGpsSimulation}
                    className="p-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                    title="Reset Trip"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Reset</span>
                  </button>

                  {gpsSimStatus === 'transit' || gpsSimStatus === 'near' ? (
                    <button
                      onClick={handleStopGpsSimulation}
                      className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Square className="h-4 w-4" />
                      <span>Pause Simulator</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleStartGpsSimulation}
                      disabled={gpsProgress >= 100}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="h-4 w-4 fill-white" />
                      <span>Start Trip Simulation</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT: SPEEDOMETER & TELEMETRY */}
            <div className="space-y-6">
              {/* Telemetry Dashboard */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-6">
                <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">Real-time Telemetry Dashboard</h3>

                {/* Grid stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                    <p className="text-[10px] text-slate-500 font-bold uppercase">Estimated Distance Left</p>
                    <p className="text-xl font-bold text-indigo-400 mt-1">{simDistanceLeft} km</p>
                    <p className="text-[9px] text-slate-500 mt-0.5">Total trip length: 5.8km</p>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                    <p className="text-[10px] text-slate-500 font-bold uppercase">Average Transit Speed</p>
                    <p className="text-xl font-bold text-emerald-400 mt-1">{simSpeed} km/h</p>
                    <p className="text-[9px] text-slate-500 mt-0.5">Limit: 50km/h (Safety Class)</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Route Completion Progress</span>
                    <strong className="text-white">{gpsProgress}%</strong>
                  </div>
                  <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 transition-all duration-300" 
                      style={{ width: `${gpsProgress}%` }}
                    />
                  </div>
                </div>

                {/* Delivery Target Profile */}
                {activeShipment && (
                  <div className="bg-slate-900/40 p-4 rounded-lg border border-slate-850">
                    <h4 className="text-[10px] uppercase text-slate-500 font-bold mb-2">TARGET DELIVERY</h4>
                    <p className="text-xs text-white font-bold">{getShipmentDetails(activeShipment.id, activeShipment.shipment_number).customerName}</p>
                    <p className="text-xs text-slate-400 truncate mt-0.5">{getShipmentDetails(activeShipment.id, activeShipment.shipment_number).deliveryAddress}</p>
                    
                    {gpsProgress >= 100 && (
                      <div className="mt-4 p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg flex flex-col gap-2">
                        <p className="text-xs font-bold flex items-center gap-1">
                          <CheckCircle className="h-4 w-4 shrink-0" />
                          <span>Arrived at Customer drop-off point!</span>
                        </p>
                        <button
                          onClick={() => setActiveTab('pod')}
                          className="w-full mt-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] rounded transition-colors cursor-pointer"
                        >
                          Request Customer OTP & Signature
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Safety Regulations */}
              <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-4 text-xs text-slate-400 space-y-2">
                <p className="font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>Amana Safe Riding Protocols</span>
                </p>
                <p>
                  Always keep your smartphone securely locked in the motorcycle handlebar mount. Speed limit is strictly monitored via GPS telemetry at 50 km/h in suburban roads.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: EARNINGS ANALYSIS */}
        {activeTab === 'earnings' && (
          <div className="space-y-6" id="earnings_tab_view">
            {/* Main Stats Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase">Weekly Net Accrual</p>
                  <p className="text-2xl font-black text-emerald-400 mt-1">KES 14,500</p>
                  <p className="text-[10px] text-slate-400 mt-1">Mon, July 13 - Sun, July 19</p>
                </div>
                <div className="p-3 bg-emerald-500/10 rounded-full text-emerald-400">
                  <DollarSign className="h-6 w-6" />
                </div>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase">Trips Completed</p>
                  <p className="text-2xl font-black text-white mt-1">{driverStats.trips} runs</p>
                  <p className="text-[10px] text-slate-400 mt-1">Avg payload: 3.5 kg / trip</p>
                </div>
                <div className="p-3 bg-indigo-500/10 rounded-full text-indigo-400">
                  <Truck className="h-6 w-6" />
                </div>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-bold uppercase">Platform Comm. Deducted</p>
                  <p className="text-2xl font-black text-rose-400 mt-1">KES 1,850</p>
                  <p className="text-[10px] text-slate-400 mt-1">Flat 10% network escrow fee</p>
                </div>
                <div className="p-3 bg-rose-500/10 rounded-full text-rose-400">
                  <AlertCircle className="h-6 w-6" />
                </div>
              </div>
            </div>

            {/* Recharts Graphical Analysis */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 mb-4">Weekly Earnings Segment Breakdowns</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyEarningsChartData}>
                    <defs>
                      <linearGradient id="colorBase" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorTips" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="day" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }} />
                    <Legend />
                    <Area type="monotone" dataKey="Base" stroke="#6366f1" fillOpacity={1} fill="url(#colorBase)" />
                    <Area type="monotone" dataKey="Tips" stroke="#10b981" fillOpacity={1} fill="url(#colorTips)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Earnings Detailed Ledger */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 mb-4">Detailed Settlement Ledger</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-slate-500 border-b border-slate-800 uppercase font-bold text-[10px]">
                      <th className="pb-3">Reference/ID</th>
                      <th className="pb-3">Trip Payout</th>
                      <th className="pb-3">Type</th>
                      <th className="pb-3">Surge Bonus</th>
                      <th className="pb-3">Customer Tip</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Net Credit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {driverEarnings.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-4 text-center text-slate-500 italic">No historical earnings records for this driver id.</td>
                      </tr>
                    ) : (
                      driverEarnings.map((earn) => {
                        const baseVal = earn.gross_amount * 0.7;
                        const surgeVal = earn.gross_amount * 0.15;
                        const tipVal = earn.gross_amount * 0.15;

                        return (
                          <tr key={earn.id} className="hover:bg-slate-900/40">
                            <td className="py-3 font-mono text-indigo-400">{earn.id.substring(0, 12)}</td>
                            <td className="py-3 font-semibold text-white">KES {baseVal.toFixed(0)}</td>
                            <td className="py-3">{earn.earning_type}</td>
                            <td className="py-3 text-amber-400">+ KES {surgeVal.toFixed(0)}</td>
                            <td className="py-3 text-emerald-400">+ KES {tipVal.toFixed(0)}</td>
                            <td className="py-3">
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold">
                                {earn.payment_status}
                              </span>
                            </td>
                            <td className="py-3 text-right font-bold text-emerald-400">KES {earn.net_amount.toLocaleString()}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: ESCROW EARNINGS LEDGER */}
        {activeTab === 'wallet' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="wallet_tab_view">
            
            {/* LEFT COLUMN: TRUST FLOW & REGISTERED DESTINATION */}
            <div className="lg:col-span-1 space-y-6 text-xs text-slate-300">
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">Escrow Trust Orchestration</h3>
                </div>
                
                <p className="text-slate-400 leading-relaxed">
                  Safe Buy operates strictly as an escrow trustee orchestrator. We do not operate stored-value wallets or hold rider funds. All earnings are calculated instantly upon successful handover and disbursed <strong>directly</strong> from the bank trust account to your verified channel.
                </p>

                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 space-y-3">
                  <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Verified Rider Beneficiary Account</span>
                  
                  <div className="space-y-2">
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between">
                      <div>
                        <p className="font-extrabold text-white">Safaricom M-Pesa</p>
                        <p className="text-[10px] text-slate-400 font-mono">+254 712 345 678</p>
                      </div>
                      <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">Active</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-center justify-between opacity-50">
                      <div>
                        <p className="font-semibold text-slate-400">Secondary: Equity Bank</p>
                        <p className="text-[10px] text-slate-500 font-mono">Acc: ...9283</p>
                      </div>
                      <span className="text-[9px] text-slate-500">Backup</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-3 text-[10px] text-slate-400 space-y-2">
                  <p className="font-bold text-white uppercase tracking-wider text-[9px]">Automated Payout Timeline:</p>
                  <div className="flex gap-2">
                    <span className="h-4 w-4 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold font-mono">1</span>
                    <span>Accept & pickup shipment.</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="h-4 w-4 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold font-mono">2</span>
                    <span>Verify OTP handover on delivery.</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="h-4 w-4 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold font-mono">3</span>
                    <span>System triggers immediate bank trust clearing directly to your verified M-Pesa.</span>
                  </div>
                </div>
              </div>

              {/* Active Dispute Settlement Hold warning */}
              <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-5 text-slate-300">
                <div className="flex items-start gap-2 text-xs">
                  <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-amber-400 block">Dispute Holds Active</span>
                    <p className="text-[11px] text-slate-400 leading-normal mt-1">
                      If a customer flags a shipment as disputed, escrow is placed on hold. Settlement is suspended instantly and released automatically only once resolved or approved by an administrator override.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: RECENT LEDGER ENTRIES */}
            <div className="lg:col-span-2 bg-slate-950/80 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 mb-4">Direct Trust Settlement History</h3>

              <div className="space-y-4">
                {walletLedger.map((ledger) => (
                  <div key={ledger.id} className="p-3 bg-slate-900/60 rounded-lg border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${
                        ledger.type === 'earning' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                      }`}>
                        {ledger.type === 'earning' ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{ledger.description}</p>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{new Date(ledger.date).toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className={`text-xs font-black ${
                        ledger.type === 'earning' ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {ledger.type === 'earning' ? '+' : '-'} KES {ledger.amount}
                      </p>
                      <span className="text-[9px] uppercase font-bold text-slate-500">{ledger.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: RATINGS & CUSTOMER FEEDBACKS */}
        {activeTab === 'ratings' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="ratings_tab_view">
            {/* LEFT COLUMN: SUMMARY RATINGS SCORECARD */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">Performance Scorecard</h3>
                
                <div className="text-center py-4 bg-slate-900/60 rounded-lg border border-slate-850">
                  <p className="text-3xl font-black text-yellow-400">{driverStats.rating}</p>
                  <div className="flex justify-center text-yellow-500 my-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-4 w-4 ${i < Math.floor(driverStats.rating) ? 'fill-yellow-500' : 'text-slate-600'}`} />
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono mt-1">Acceptance Rate: <strong>98.4%</strong></p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">On-Time Handover Rate</span>
                    <strong className="text-emerald-400">96.8%</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">SLA Breach Penalties</span>
                    <strong className="text-slate-300">0</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Service Merit Level</span>
                    <strong className="text-indigo-400">Diamond Tier</strong>
                  </div>
                </div>
              </div>

              {/* DISPUTE SYSTEM FORM */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5">
                <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 mb-4">Dispute a Low Rating</h3>
                <p className="text-xs text-slate-400 mb-4">
                  If you received an unfair review due to cargo damage from warehouse or customer delay, appeal to corporate compliance.
                </p>

                <form onSubmit={handleDispute} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Select Review to Appeal</label>
                    <select
                      value={disputeReviewId}
                      onChange={(e) => setDisputeReviewId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 text-xs rounded-md p-2 text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                      required
                    >
                      <option value="">-- Choose Review --</option>
                      {driverReviews.map((rev) => (
                        <option key={rev.id} value={rev.id}>
                          {rev.rating}★: {rev.review_text?.substring(0, 30)}...
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Reason for Appeal</label>
                    <textarea
                      value={disputeReason}
                      onChange={(e) => setDisputeReason(e.target.value)}
                      placeholder="Explain details of the trip delay, heavy traffic block, or prior package seals issue..."
                      rows={4}
                      className="w-full bg-slate-900 border border-slate-700 rounded-md py-2 px-3 text-xs text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    File Formal Dispute Claim
                  </button>
                </form>

                {disputeSubmittedMessage && (
                  <div className="mt-4 p-3 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded-lg text-xs font-bold">
                    {disputeSubmittedMessage}
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: CLIENT REVIEWS */}
            <div className="lg:col-span-2 bg-slate-950/80 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 mb-4">Customer Experience Log</h3>

              <div className="space-y-4">
                {driverReviews.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 italic">No feedback comments recorded. Keep delivering packages to gather client ratings!</div>
                ) : (
                  driverReviews.map((rev) => (
                    <div key={rev.id} className="p-4 bg-slate-900/60 rounded-lg border border-slate-800 space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">Client ID: {rev.customer_id.substring(0, 8)}</span>
                          <span className="text-slate-600 font-bold">•</span>
                          <span className="text-[10px] text-slate-500">{new Date(rev.created_at).toLocaleDateString()}</span>
                        </div>

                        <div className="flex text-yellow-500">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`h-3 w-3 ${i < rev.rating ? 'fill-yellow-500' : 'text-slate-600'}`} />
                          ))}
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed font-sans">
                        "{rev.review_text || 'No verbal review text left. Star rating only.'}"
                      </p>

                      <div className="pt-2 flex items-center gap-1 text-[10px] text-indigo-400">
                        <ThumbsUp className="h-3 w-3 text-indigo-400" />
                        <span>Cargo verified sealed.</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
