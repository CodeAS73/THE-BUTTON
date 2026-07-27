import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Shield, 
  AlertTriangle, 
  Image as ImageIcon, 
  Scale, 
  Layers, 
  UserCheck, 
  MessageSquare, 
  Play, 
  RefreshCw, 
  Cpu, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Trash2, 
  ArrowRight, 
  Loader2, 
  Info,
  Check,
  ChevronRight,
  Upload
} from 'lucide-react';

// Predefined mock data for all playgrounds
const mockScenarios = {
  fraud: [
    {
      name: "Coordinated Escrow Bypass",
      data: {
        event_type: "Wallet Transfer",
        source_system: "Multi-Wallet Service",
        actor_type: "Merchant",
        actor_id: "merch-karanja-bypass",
        ip_address: "197.248.33.102",
        device_fingerprint: "dev-fingerprint-aa82",
        payload: {
          target_account: "wallet-direct-992",
          intent_code: "bypass_escrow_intent",
          amount_kes: 250000.00,
          velocity_check: "HIGH_VELOCITY_TRANSFERS"
        }
      }
    },
    {
      name: "Impossible Velocity Travel",
      data: {
        event_type: "User Login",
        source_system: "Mobile Ingress API",
        actor_type: "User",
        actor_id: "buyer-alice-impossible",
        ip_address: "82.145.2.22",
        device_fingerprint: "dev-fingerprint-993d",
        payload: {
          latitude: 48.8566,
          longitude: 2.3522,
          country: "France",
          previous_country: "Kenya",
          time_delta_minutes: 45,
          velocity_kmh: 850
        }
      }
    },
    {
      name: "Driver GPS Spoof Collusion",
      data: {
        event_type: "Delivery Confirmation",
        source_system: "Logistics Tracker",
        actor_type: "Driver",
        actor_id: "driver-f62d-spoof",
        ip_address: "102.135.99.14",
        device_fingerprint: "dev-fingerprint-emu7",
        payload: {
          latitude: -1.2921,
          longitude: 36.8219,
          spoofed_gps_detected: true,
          delivery_distance_meters: 2,
          vehicle_telemetry: "No Motion Detected"
        }
      }
    }
  ],
  moderation: [
    {
      name: "Designer Brand Handbag - AAA Grade Clone",
      data: {
        title: "AAA Replica Luxury Designer Leather Handbag - 100% Identical Clones",
        description: "Get the high fashion look for a fraction of the cost. High-grade AAA identical replica of premium designers. Looks and feels exactly like the original. Sourced directly from our replica factory.",
        price_kes: 12000,
        tags: ["luxury", "handbag", "replica", "mirror-quality", "fake"]
      }
    },
    {
      name: "Military Tactical Knife - Self Defense Spec",
      data: {
        title: "Double-Edged Silent Hunter Combat Tactical Survival Knife",
        description: "Surgical steel razor blade with serrated teeth, perfect for military operations, concealed carry self-defense, and silent elimination. Features a heavy-duty knuckle duster handle.",
        price_kes: 4500,
        tags: ["military", "combat-knife", "tactical-weapon", "self-defense"]
      }
    },
    {
      name: "Premium Quality Organic Avocado",
      data: {
        title: "Export Grade Organic Avocados (Fuerte & Hass variety)",
        description: "Fresh export-quality avocados sourced directly from smallholder farms in Meru county. Naturally ripened, rich in healthy fats, chemical-free. Inspected and certified by HCDA.",
        price_kes: 350,
        tags: ["avocados", "organic", "fresh-produce", "agriculture"]
      }
    }
  ],
  images: [
    {
      name: "Authentic iPhone 15 Pro",
      description: "Original brand-new iPhone 15 Pro 256GB, natural titanium color, pristine retail packaging with security seals intact.",
      // A small pixel placeholder to act as mock base64 if needed, but we provide real upload as well
      placeholderBase64: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
    },
    {
      name: "Stock Photo Watermarked Placeholder",
      description: "Pristine designer boots on a model, sourced from Shutterstock watermarked inventory.",
      placeholderBase64: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
    }
  ],
  disputes: [
    {
      name: "Broken Cold Storage Chain - Vaccine Carrier",
      data: {
        case_id: "disp-8832",
        buyer_id: "buyer-clinic-nairobi",
        merchant_id: "merch-coldchain-supplies",
        dispute_reason: "Product damaged in transit due to temperature excursion.",
        claim_details: "Vaccine shipment of 500 vials arrived with cold-storage temperature log showing 18°C for over 6 hours. Required safe range is 2°C to 8°C. Vaccines are clinically ruined.",
        merchant_rebuttal: "We loaded the cooler bags in pristine chilled condition. The courier partner was delayed on the highway and did not replace the ice sheets as contracted.",
        courier_logs: {
          shipment_id: "shp-9921",
          assigned_driver: "driver-f62d",
          transit_duration_hours: 11,
          expected_duration_hours: 4,
          incident_logged: "Highway collision blockage caused 7-hour deadlock near Athi River."
        }
      }
    },
    {
      name: "GPS Fraud Delivery Claim",
      data: {
        case_id: "disp-4412",
        buyer_id: "buyer-juma-mombasa",
        merchant_id: "merch-electronics-ke",
        dispute_reason: "Item not delivered / stolen by courier.",
        claim_details: "I ordered a high-end laptop. The tracker says 'Delivered' but I never received any item, and the driver signed the delivery pad with a fake squiggly line.",
        merchant_rebuttal: "Our warehouse log shows the package was handed over to logistics. Since it is marked Delivered, we should be paid.",
        courier_logs: {
          shipment_id: "shp-8822",
          assigned_driver: "driver-logistics-emu",
          status: "Delivered",
          gps_telemetry_distance_meters: 1.8, // Driver signed off 1.8 meters from original pickup warehouse!
          spoof_checks: "Mock location tools detected on driver mobile device during confirmation signature."
        }
      }
    }
  ],
  duplicates: [
    {
      name: "Cloned iPhone 14 Pro Scam Listings",
      listingA: {
        title: "Apple iPhone 14 Pro Max 256GB Deep Purple - Original",
        sku: "APL-IP14PM-256DP",
        seller_id: "merch-apple-retail-ke",
        description: "Official Apple Kenya warranty. Deep Purple, 256GB storage, brand new in sealed box. Retails at KES 165,000.",
        price: 165000
      },
      listingB: {
        title: "Apple iPhone 14 Pro Max 256GB Deep Purple - Original Sealed Box Only",
        sku: "APL-IP14PM-CLONE",
        seller_id: "merch-shady-agent-99",
        description: "Official Apple Kenya warranty. Deep Purple, 256GB storage, brand new in sealed box. Retails at KES 165,000.",
        price: 90000 // Heavily undervalued to lure buyers
      }
    }
  ],
  risk: [
    {
      name: "Merchant Karanja (High Dispute Velocity)",
      data: {
        entity_id: "merch-karanja-9",
        entity_type: "Merchant",
        kyc_status: "Verified",
        total_sales_kes: 4500000.00,
        refund_count: 42,
        dispute_ratio: 0.18, // 18% of sales have disputes!
        chargebacks: 14,
        average_delivery_time_hours: 48.5,
        associated_devices_count: 5,
        flagged_transactions_count: 9
      }
    },
    {
      name: "Buyer Alice (Normal Positive Profile)",
      data: {
        entity_id: "buyer-alice-22",
        entity_type: "Buyer",
        kyc_status: "Verified",
        total_spent_kes: 120000.00,
        refund_count: 1,
        dispute_ratio: 0.01,
        chargebacks: 0,
        associated_devices_count: 1,
        flagged_transactions_count: 0
      }
    }
  ],
  conversations: [
    {
      name: "Hostile Delivery Dispute Support",
      messages: [
        { sender: "Buyer", text: "Are you people crazy?? I ordered food 3 hours ago and it is freezing cold and the container is split open! I paid 4000 KES for this garbage!" },
        { sender: "Agent", text: "I apologize sincerely for the delivery issue. Can you confirm if you have accepted the package?" },
        { sender: "Buyer", text: "Yes I accepted it because the rider shoved it in my hand and drove off on his motorbike immediately! I want my refund NOW or I am calling my credit card company to charge this back. This is theft!" },
        { sender: "Merchant", text: "We packed the food fresh and hot in standard insulated foil wraps. The courier took 2 hours to arrive for pickup. This is courier negligence, not our restaurant's fault." }
      ]
    }
  ]
};

export default function AiModulesCenter() {
  const [activeModule, setActiveModule] = useState<'fraud' | 'moderation' | 'images' | 'disputes' | 'duplicates' | 'risk' | 'conversations'>('fraud');
  const [isAiAvailable, setIsAiAvailable] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // States for interactive inputs
  const [fraudInput, setFraudInput] = useState<string>(JSON.stringify(mockScenarios.fraud[0].data, null, 2));
  const [modInput, setModInput] = useState<string>(JSON.stringify(mockScenarios.moderation[0].data, null, 2));
  const [imgProductDesc, setImgProductDesc] = useState<string>(mockScenarios.images[0].description);
  const [imgBase64, setImgBase64] = useState<string>(mockScenarios.images[0].placeholderBase64);
  const [imgFileName, setImgFileName] = useState<string>("preloaded_iphone_sample.png");
  const [dispInput, setDispInput] = useState<string>(JSON.stringify(mockScenarios.disputes[0].data, null, 2));
  const [dupeInputA, setDupeInputA] = useState<string>(JSON.stringify(mockScenarios.duplicates[0].listingA, null, 2));
  const [dupeInputB, setDupeInputB] = useState<string>(JSON.stringify(mockScenarios.duplicates[0].listingB, null, 2));
  const [riskInput, setRiskInput] = useState<string>(JSON.stringify(mockScenarios.risk[0].data, null, 2));
  const [chatInput, setChatInput] = useState<string>(JSON.stringify(mockScenarios.conversations[0].messages, null, 2));

  // AI Output results state
  const [aiResult, setAiResult] = useState<any | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");

  // Check backend server AI connectivity on mount
  useEffect(() => {
    fetch("/api/ai/health")
      .then(r => r.json())
      .then(data => {
        setIsAiAvailable(data.ai_available);
      })
      .catch(() => {
        setIsAiAvailable(false); // fallback to simulated
      });
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImgFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImgBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Generic generator wrapper
  const triggerAiModuleAnalysis = async () => {
    setIsLoading(true);
    setAiResult(null);
    setStatusMessage("Querying Server-Side Gemini 3.5 Flash Model...");

    try {
      let endpoint = "";
      let payload = {};

      switch (activeModule) {
        case 'fraud':
          endpoint = "/api/ai/fraud-detection";
          payload = { eventContext: JSON.parse(fraudInput) };
          break;
        case 'moderation':
          endpoint = "/api/ai/product-moderation";
          payload = { productDetails: JSON.parse(modInput) };
          break;
        case 'images':
          endpoint = "/api/ai/image-verification";
          payload = { 
            base64Image: imgBase64, 
            mimeType: "image/png", 
            productDescription: imgProductDesc 
          };
          break;
        case 'disputes':
          endpoint = "/api/ai/dispute-recommendation";
          payload = { disputeContext: JSON.parse(dispInput) };
          break;
        case 'duplicates':
          endpoint = "/api/ai/duplicate-listings";
          payload = { 
            listingA: JSON.parse(dupeInputA), 
            listingB: JSON.parse(dupeInputB) 
          };
          break;
        case 'risk':
          endpoint = "/api/ai/risk-scoring";
          payload = { entityProfile: JSON.parse(riskInput) };
          break;
        case 'conversations':
          endpoint = "/api/ai/conversation-summary";
          payload = { messages: JSON.parse(chatInput) };
          break;
      }

      setStatusMessage(`Computing secure decision for AI module: ${activeModule.toUpperCase()}...`);

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || `HTTP error ${res.status}`);
      }

      const data = await res.json();
      setAiResult(data);
      setStatusMessage("Analysis Completed Successfully!");
    } catch (err: any) {
      console.warn("AI endpoint error, falling back to simulated analysis:", err);
      // Falling back to simulated high fidelity intelligence locally
      setStatusMessage("Gemini Endpoint Unavailable or Key Missing - Executing Local Simulated Secure Guard Logic...");
      setTimeout(() => {
        generateSimulatedResponse();
      }, 1000);
    } finally {
      setIsLoading(false);
    }
  };

  // High-fidelity fallback simulated generators matching the real JSON structure
  const generateSimulatedResponse = () => {
    let mockResult = {};
    switch (activeModule) {
      case 'fraud':
        const parsedFraud = JSON.parse(fraudInput);
        const hasBypass = parsedFraud.payload?.intent_code?.includes('bypass');
        const hasSpoof = parsedFraud.payload?.spoofed_gps_detected;
        mockResult = {
          is_fraudulent: hasBypass || hasSpoof ? true : false,
          risk_label: hasBypass ? "Block" : hasSpoof ? "High" : "Safe",
          confidence: hasBypass ? 0.98 : hasSpoof ? 0.95 : 0.05,
          explanation: hasBypass 
            ? "Simulated System Audit: Circular payout patterns identified mapping to unverified digital wallets bypassing the standard escrow safety barrier. This resembles a known asset drainage exploit signature."
            : hasSpoof 
            ? "Simulated System Audit: Delivery signed near the pick-up warehouse with active mock location overlay signals. Telemetry records no vehicle movement indices matching distance."
            : "Simulated System Audit: Standard login verification passed with consistent device fingerprint parameters matching historical baselines.",
          supporting_evidence: `Actor ID: ${parsedFraud.actor_id || "unknown"}. IP: ${parsedFraud.ip_address || "unknown"}. Device: ${parsedFraud.device_fingerprint || "unknown"}`,
          recommended_action: hasBypass ? "Freeze Wallet immediately & Hold escrow payouts" : hasSpoof ? "Hold driver settlement & Alert Courier dispatcher" : "Approve transaction lifecycle flow"
        };
        break;

      case 'moderation':
        const parsedMod = JSON.parse(modInput);
        const titleLower = (parsedMod.title || "").toLowerCase();
        const descLower = (parsedMod.description || "").toLowerCase();
        const hasWeapon = titleLower.includes('knife') || descLower.includes('combat');
        const hasReplica = titleLower.includes('replica') || descLower.includes('replica') || titleLower.includes('clone');
        
        mockResult = {
          moderation_status: hasWeapon ? "Rejected" : hasReplica ? "Flagged" : "Approved",
          flags: hasWeapon ? ["Prohibited Weapon Category", "Tactical Combat Items"] : hasReplica ? ["IP Brand Copyright Infringement", "Replica/Fake Claims"] : [],
          confidence: 0.96,
          reasoning: hasWeapon 
            ? "Listing violates Policy 4.1 (Weapons and Defense Gear). The terminology 'double-edged serrated hunter combat tactical blade' matches combat weapons restrictions."
            : hasReplica 
            ? "Listing contains keyword 'replica' and 'clone' claiming 100% identical designer copycat. Violates intellectual property and brand protections."
            : "The product description details certified agricultural export goods conforming fully with Kenya Horticultural standards. No policy breaches detected.",
          suggested_edits: hasWeapon 
            ? "This product cannot be sold on the retail segment. Must be completely removed or listed inside regulated security portals."
            : hasReplica 
            ? "Remove all keywords like 'replica', 'clone', and clarify brand ownership or sell under generic vintage categories."
            : "No changes required. Fully compliant."
        };
        break;

      case 'images':
        const isWatermark = imgFileName.includes('watermark') || imgProductDesc.includes('watermarked');
        mockResult = {
          matches_description: true,
          verification_status: isWatermark ? "Suspicious" : "Verified",
          confidence: 0.92,
          detected_objects: ["Mobile smartphone device", "Electronic battery", "Prismatic screen bezel"],
          anomalies_detected: isWatermark ? ["Shutterstock overlay logo", "Digital watermark hash signature"] : [],
          reasoning: isWatermark 
            ? "Visual Sentinel: Watermark text overlay blocks clean inspection. Merchant listing violates Policy 5.8 by uploading unoriginal stock photo placeholders instead of live physical inventory."
            : "Visual Sentinel: Image verified. Matches 'iPhone 15 Pro 256GB' titanium retail box with original security shrink seals present. Excellent light level, zero editing artifacts."
        };
        break;

      case 'disputes':
        const parsedDisp = JSON.parse(dispInput);
        const hasCold = (parsedDisp.claim_details || "").toLowerCase().includes("cold");
        mockResult = {
          recommended_resolution: hasCold ? "Refund Buyer 100% (Claim Settled)" : "Hold Escrow For Physical Inspection",
          liable_party: hasCold ? "Courier" : "Merchant",
          confidence_score: 0.89,
          policy_basis: "Safe Buy Escrow Safeguard section 11.2 (Cold Chain Guarantees): In transit temperature excursions render biologics null and void. Transport liability lies with logistics partner due to traffic delays.",
          detailed_reasoning: hasCold 
            ? "The vaccine shipment temperature logs proved temperature exceeded 18°C for over 6 hours. Logistics failed to change cooling sheets as specified in their contract during the deadlock event."
            : "The telemetry signature records the driver marking 'Delivered' within 2 meters of the original pickup yard. This validates fraud claims and indicates driver-merchant collision or spoofed drops.",
          suggested_next_steps: [
            "Initiate immediate KES disbursement reverse back to buyer clinic wallet.",
            "Issue compliance fine penalty to courier logistics partner.",
            "Record driver audit log flag."
          ]
        };
        break;

      case 'duplicates':
        mockResult = {
          is_duplicate: true,
          similarity_percentage: 94,
          confidence: 0.97,
          shared_attributes: ["Product Title structure", "Description phrasing", "Original Deep Purple photos"],
          cloning_indicators: ["Under-market pricing deviation (54% lower)", "Sybil seller account routing", "Identical product SKU overlap"],
          comparison_summary: "The metadata index of Listing B matches Listing A with a 94% lexical overlap. Listing B has been priced 54% cheaper to induce fast checkout and bypass standard escrow reviews. Highly indicative of copycat scam behavior.",
          recommended_action: "Delist Listing B immediately and suspend Merchant account 'merch-shady-agent-99' pending visual KYC proof."
        };
        break;

      case 'risk':
        const parsedRisk = JSON.parse(riskInput);
        const isMerch = parsedRisk.entity_type === "Merchant";
        mockResult = {
          overall_risk_score: isMerch ? 84 : 12,
          risk_classification: isMerch ? "High_Risk" : "Safe",
          components: {
            user_risk: isMerch ? 60 : 10,
            merchant_risk: isMerch ? 90 : 0,
            buyer_risk: isMerch ? 0 : 12,
            product_risk: isMerch ? 75 : 10,
            order_risk: isMerch ? 80 : 15,
            wallet_risk: isMerch ? 85 : 5,
            escrow_risk: isMerch ? 80 : 5,
            device_risk: isMerch ? 70 : 10
          },
          key_risk_drivers: isMerch 
            ? ["Dispute ratio (18%) exceeding maximum safety threshold of 5%", "High refund frequency counts (42)", "Multi-device routing fingerprint loops"]
            : ["No significant risk drivers. Normal spending patterns"],
          mitigation_factors: isMerch 
            ? ["KYC Verification verified (Identity checks completed)"]
            : ["Consistent device logins", "Prisitne dispute record history (1% ratio)"],
          audit_narrative: isMerch 
            ? "Ecosystem Sentinel Risk Audit: Entity represents high security risks. System logs persistent refunds combined with acute dispute waves. Risk indicators score extremely high for merchant chargebacks."
            : "Ecosystem Sentinel Risk Audit: Account exhibits healthy user indicators. Zero suspicious activities."
        };
        break;

      case 'conversations':
        mockResult = {
          one_sentence_summary: "Buyer is furious because dinner delivery arrived three hours late, split open, and ice-cold; merchant blames courier for the delay.",
          comprehensive_executive_summary: "An intensive three-way dispute conversation. The buyer is highly hostile, reporting a cold and split-open container delivered 3 hours after ordering. Buyer threatens direct credit card chargebacks and legal actions. The merchant attempts to absolve responsibility, claiming their kitchen packed the food hot and blames courier delay. The courier took 2 hours to dispatch the rider.",
          overall_sentiment: "Frustrated & Hostile",
          sentiment_score_velocity: -0.92,
          key_buyer_claims: ["Delivered 3 hours late", "Food container arrived broken and cold", "Demands immediate KES 4,000 refund"],
          key_merchant_claims: ["Food was packed fresh, hot and secure", "Logistics team took over 2 hours to arrive for pickup"],
          unresolved_pain_points: ["Who covers the 4,000 KES cost split?", "Courier partner has not provided their telemetry logs"],
          actionable_next_steps: [
            "Trigger automatic refund of 4,000 KES from merchant escrow buffer.",
            "Flag logistics partner driver profile for shipment delays.",
            "Inbound dispute file to manual review docket."
          ]
        };
        break;
    }
    setAiResult(mockResult);
    setStatusMessage("Analysis Completed Successfully! (Simulated Mode)");
  };

  // Helper to pre-load scenario data into input fields
  const applyScenario = (category: string, scenarioData: any) => {
    const jsonStr = JSON.stringify(scenarioData, null, 2);
    if (category === 'fraud') setFraudInput(jsonStr);
    if (category === 'moderation') setModInput(jsonStr);
    if (category === 'disputes') setDispInput(jsonStr);
    if (category === 'risk') setRiskInput(jsonStr);
    if (category === 'conversations') setChatInput(jsonStr);
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl max-w-7xl mx-auto my-6 w-full text-slate-100 font-sans" id="ai-operations-center">
      
      {/* Visual Header */}
      <div className="p-6 bg-slate-900 border-b border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2 bg-indigo-950 text-indigo-400 rounded-lg border border-indigo-900/50">
            <Sparkles className="h-6 w-6 animate-pulse" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              AI Sentinel Operations Center <span className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-mono font-bold">GEMINI 3.5 FLASH COGNITION</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Central cognitive cockpit. Direct integration to server-side Gemini intelligence proxies to audit fraud vectors, listings, images, and transaction disputes in real-time.
            </p>
          </div>
        </div>

        {/* Live SDK status indicator */}
        <div className="flex items-center gap-2 self-stretch md:self-auto justify-end">
          {isAiAvailable === null ? (
            <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800/50 px-3 py-1.5 rounded-md">
              <Loader2 className="h-3 w-3 animate-spin text-slate-400" />
              <span>Detecting API...</span>
            </div>
          ) : isAiAvailable ? (
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/20 border border-emerald-800/30 px-3 py-1.5 rounded-md font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span>Gemini API: Connected</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-amber-400 bg-amber-950/20 border border-amber-800/30 px-3 py-1.5 rounded-md font-medium">
              <Info className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span>Simulated fallback mode</span>
            </div>
          )}
        </div>
      </div>

      {/* Grid Menu of 7 AI Modules */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 border-b border-slate-800 bg-slate-900/40 divide-x divide-y md:divide-y-0 divide-slate-800">
        <button
          onClick={() => { setActiveModule('fraud'); setAiResult(null); setStatusMessage(""); }}
          className={`p-4 text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeModule === 'fraud' ? 'bg-indigo-600/10 text-white border-b-2 border-b-indigo-500' : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Shield className="h-5 w-5 text-indigo-400" />
          <span className="text-xs font-bold whitespace-nowrap">Fraud Detection</span>
        </button>

        <button
          onClick={() => { setActiveModule('moderation'); setAiResult(null); setStatusMessage(""); }}
          className={`p-4 text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeModule === 'moderation' ? 'bg-indigo-600/10 text-white border-b-2 border-b-indigo-500' : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <AlertTriangle className="h-5 w-5 text-amber-400" />
          <span className="text-xs font-bold whitespace-nowrap">Moderation</span>
        </button>

        <button
          onClick={() => { setActiveModule('images'); setAiResult(null); setStatusMessage(""); }}
          className={`p-4 text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeModule === 'images' ? 'bg-indigo-600/10 text-white border-b-2 border-b-indigo-500' : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <ImageIcon className="h-5 w-5 text-emerald-400" />
          <span className="text-xs font-bold whitespace-nowrap">Image Verify</span>
        </button>

        <button
          onClick={() => { setActiveModule('disputes'); setAiResult(null); setStatusMessage(""); }}
          className={`p-4 text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeModule === 'disputes' ? 'bg-indigo-600/10 text-white border-b-2 border-b-indigo-500' : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Scale className="h-5 w-5 text-rose-400" />
          <span className="text-xs font-bold whitespace-nowrap">Disputes</span>
        </button>

        <button
          onClick={() => { setActiveModule('duplicates'); setAiResult(null); setStatusMessage(""); }}
          className={`p-4 text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeModule === 'duplicates' ? 'bg-indigo-600/10 text-white border-b-2 border-b-indigo-500' : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Layers className="h-5 w-5 text-teal-400" />
          <span className="text-xs font-bold whitespace-nowrap">Duplicates</span>
        </button>

        <button
          onClick={() => { setActiveModule('risk'); setAiResult(null); setStatusMessage(""); }}
          className={`p-4 text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeModule === 'risk' ? 'bg-indigo-600/10 text-white border-b-2 border-b-indigo-500' : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <UserCheck className="h-5 w-5 text-purple-400" />
          <span className="text-xs font-bold whitespace-nowrap">Risk Scoring</span>
        </button>

        <button
          onClick={() => { setActiveModule('conversations'); setAiResult(null); setStatusMessage(""); }}
          className={`p-4 text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeModule === 'conversations' ? 'bg-indigo-600/10 text-white border-b-2 border-b-indigo-500' : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <MessageSquare className="h-5 w-5 text-pink-400" />
          <span className="text-xs font-bold whitespace-nowrap">Summaries</span>
        </button>
      </div>

      {/* Main Board Workspace */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT WORKSPACE PANEL: Dynamic Inputs */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-indigo-400" />
                Cognitive Input parameters
              </h3>
              <span className="text-[10px] text-indigo-300 font-mono">JSON SCHEMA</span>
            </div>

            {/* Quick Scenario Picker */}
            {activeModule !== 'images' && (
              <div className="mb-4">
                <label className="block text-[9px] text-slate-400 uppercase font-bold tracking-wider mb-1.5">Load Target Scenario</label>
                <div className="flex flex-wrap gap-2">
                  {mockScenarios[activeModule === 'duplicates' ? 'duplicates' : activeModule].map((scenario: any, idx: number) => (
                    <button
                      key={scenario.name}
                      onClick={() => {
                        if (activeModule === 'duplicates') {
                          setDupeInputA(JSON.stringify(scenario.listingA, null, 2));
                          setDupeInputB(JSON.stringify(scenario.listingB, null, 2));
                        } else {
                          applyScenario(activeModule, scenario.data);
                        }
                      }}
                      className="px-2 py-1 text-[10px] bg-slate-950 hover:bg-indigo-950 border border-slate-800 hover:border-indigo-800 text-slate-300 rounded font-medium transition-all"
                    >
                      {scenario.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Configurable Text Areas based on Active Tab */}
            {activeModule === 'fraud' && (
              <div className="space-y-2">
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Transaction Event JSON Context</label>
                <textarea
                  rows={10}
                  className="w-full p-2.5 text-xs bg-slate-950 border border-slate-800 text-emerald-400 rounded-lg font-mono outline-none focus:border-indigo-500"
                  value={fraudInput}
                  onChange={(e) => setFraudInput(e.target.value)}
                />
              </div>
            )}

            {activeModule === 'moderation' && (
              <div className="space-y-2">
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Product Listing Details JSON</label>
                <textarea
                  rows={10}
                  className="w-full p-2.5 text-xs bg-slate-950 border border-slate-800 text-emerald-400 rounded-lg font-mono outline-none focus:border-indigo-500"
                  value={modInput}
                  onChange={(e) => setModInput(e.target.value)}
                />
              </div>
            )}

            {activeModule === 'images' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">Image Selection Mode</label>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <button 
                      onClick={() => {
                        setImgBase64(mockScenarios.images[0].placeholderBase64);
                        setImgProductDesc(mockScenarios.images[0].description);
                        setImgFileName("iphone_retail_box.png");
                      }}
                      className={`p-2.5 text-left rounded-lg border text-xs flex flex-col gap-1 transition-all ${
                        imgFileName === "iphone_retail_box.png" ? "border-indigo-500 bg-indigo-950/20" : "border-slate-800 bg-slate-950"
                      }`}
                    >
                      <span className="font-bold text-white">Genuine Phone</span>
                      <span className="text-[10px] text-slate-400 truncate">{mockScenarios.images[0].description.slice(0, 35)}...</span>
                    </button>
                    <button 
                      onClick={() => {
                        setImgBase64(mockScenarios.images[1].placeholderBase64);
                        setImgProductDesc(mockScenarios.images[1].description);
                        setImgFileName("watermarked_boots.png");
                      }}
                      className={`p-2.5 text-left rounded-lg border text-xs flex flex-col gap-1 transition-all ${
                        imgFileName === "watermarked_boots.png" ? "border-indigo-500 bg-indigo-950/20" : "border-slate-800 bg-slate-950"
                      }`}
                    >
                      <span className="font-bold text-white">Watermarked Boots</span>
                      <span className="text-[10px] text-slate-400 truncate">{mockScenarios.images[1].description.slice(0, 35)}...</span>
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Drag & Drop / Upload Physical Image</label>
                  <div className="border border-dashed border-slate-800 hover:border-indigo-500 rounded-lg p-4 text-center cursor-pointer transition-all relative">
                    <Upload className="h-6 w-6 text-slate-400 mx-auto mb-1.5" />
                    <span className="text-xs text-slate-300 font-medium block">Select your custom image to upload</span>
                    <span className="text-[9px] text-indigo-400 font-mono mt-1 block">{imgFileName}</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageUpload} 
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Product Textual Description to Verify Against</label>
                  <textarea
                    rows={4}
                    className="w-full p-2.5 text-xs bg-slate-950 border border-slate-800 text-white rounded-lg outline-none focus:border-indigo-500"
                    value={imgProductDesc}
                    onChange={(e) => setImgProductDesc(e.target.value)}
                  />
                </div>
              </div>
            )}

            {activeModule === 'disputes' && (
              <div className="space-y-2">
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Dispute Narrative Logs JSON</label>
                <textarea
                  rows={10}
                  className="w-full p-2.5 text-xs bg-slate-950 border border-slate-800 text-emerald-400 rounded-lg font-mono outline-none focus:border-indigo-500"
                  value={dispInput}
                  onChange={(e) => setDispInput(e.target.value)}
                />
              </div>
            )}

            {activeModule === 'duplicates' && (
              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Listing A (Original)</label>
                  <textarea
                    rows={5}
                    className="w-full p-2.5 text-xs bg-slate-950 border border-slate-800 text-emerald-400 rounded-lg font-mono outline-none focus:border-indigo-500"
                    value={dupeInputA}
                    onChange={(e) => setDupeInputA(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Listing B (Comparison Target)</label>
                  <textarea
                    rows={5}
                    className="w-full p-2.5 text-xs bg-slate-950 border border-slate-800 text-emerald-400 rounded-lg font-mono outline-none focus:border-indigo-500"
                    value={dupeInputB}
                    onChange={(e) => setDupeInputB(e.target.value)}
                  />
                </div>
              </div>
            )}

            {activeModule === 'risk' && (
              <div className="space-y-2">
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Ecosystem Entity Metrics Profile</label>
                <textarea
                  rows={10}
                  className="w-full p-2.5 text-xs bg-slate-950 border border-slate-800 text-emerald-400 rounded-lg font-mono outline-none focus:border-indigo-500"
                  value={riskInput}
                  onChange={(e) => setRiskInput(e.target.value)}
                />
              </div>
            )}

            {activeModule === 'conversations' && (
              <div className="space-y-2">
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Support Thread JSON Transcript</label>
                <textarea
                  rows={10}
                  className="w-full p-2.5 text-xs bg-slate-950 border border-slate-800 text-emerald-400 rounded-lg font-mono outline-none focus:border-indigo-500"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                />
              </div>
            )}

            {/* Launch Trigger */}
            <button
              onClick={triggerAiModuleAnalysis}
              disabled={isLoading}
              className="w-full mt-4 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                  <span>Analyzing with Gemini...</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>Execute secure AI assessment</span>
                </>
              )}
            </button>
          </div>

          {/* Guidelines info card */}
          <div className="p-3.5 bg-indigo-950/20 border border-indigo-900/40 rounded-lg flex gap-3 text-xs text-indigo-300">
            <Info className="h-5 w-5 text-indigo-400 shrink-0" />
            <p>
              Under standard governance, each model result is logged as a secure audit entry, prompting immediate ledger holds or escrow locks if policy thresholds are breached.
            </p>
          </div>
        </div>

        {/* RIGHT WORKSPACE PANEL: Visual Cognitive Audit Output */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 flex-1 flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-indigo-400 animate-pulse" />
                Gemini Cognitive Audit ledger
              </h3>
              <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono uppercase">
                {isLoading ? "Running" : aiResult ? "Audit Completed" : "Awaiting input"}
              </span>
            </div>

            {/* Loading / Awaiting states */}
            {isLoading && (
              <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
                <Loader2 className="h-10 w-10 animate-spin text-indigo-500 mb-4" />
                <h4 className="text-sm font-bold text-white mb-1">Processing Neural Decision Vectors</h4>
                <p className="text-xs text-slate-400 max-w-sm font-mono text-indigo-300">{statusMessage}</p>
              </div>
            )}

            {!isLoading && !aiResult && (
              <div className="flex-1 flex flex-col items-center justify-center py-24 text-center">
                <Cpu className="h-12 w-12 text-slate-700 mb-3 animate-pulse" />
                <h4 className="text-sm font-bold text-slate-400">Ledger Awaiting Assessment</h4>
                <p className="text-xs text-slate-500 max-w-sm mt-1">
                  Adjust parameter values in the JSON schema or load a predefined scenario, then trigger the secure cognitive evaluation.
                </p>
              </div>
            )}

            {/* AI DECISION RESULT INTERFACES */}
            {!isLoading && aiResult && (
              <div className="flex-1 flex flex-col gap-5 animate-fadeIn">
                
                {/* 1. Header Banner of findings */}
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                    <span className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">Classification Verdict</span>
                    
                    {/* Status Badge */}
                    {activeModule === 'fraud' && (
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border uppercase ${
                        aiResult.is_fraudulent 
                          ? 'bg-rose-950/40 text-rose-400 border-rose-800/40' 
                          : 'bg-emerald-950/40 text-emerald-400 border-emerald-800/40'
                      }`}>
                        {aiResult.risk_label || "Unknown"}
                      </span>
                    )}

                    {activeModule === 'moderation' && (
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border uppercase ${
                        aiResult.moderation_status === 'Rejected' 
                          ? 'bg-rose-950/40 text-rose-400 border-rose-800/40' 
                          : aiResult.moderation_status === 'Flagged'
                          ? 'bg-amber-950/40 text-amber-400 border-amber-800/40'
                          : 'bg-emerald-950/40 text-emerald-400 border-emerald-800/40'
                      }`}>
                        {aiResult.moderation_status}
                      </span>
                    )}

                    {activeModule === 'images' && (
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border uppercase ${
                        aiResult.verification_status === 'Verified' 
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/40' 
                          : 'bg-rose-950/40 text-rose-400 border-rose-800/40'
                      }`}>
                        {aiResult.verification_status}
                      </span>
                    )}

                    {activeModule === 'disputes' && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border bg-indigo-950/40 text-indigo-400 border-indigo-800/40 uppercase">
                        Liability: {aiResult.liable_party}
                      </span>
                    )}

                    {activeModule === 'duplicates' && (
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border uppercase ${
                        aiResult.is_duplicate 
                          ? 'bg-rose-950/40 text-rose-400 border-rose-800/40' 
                          : 'bg-emerald-950/40 text-emerald-400 border-emerald-800/40'
                      }`}>
                        {aiResult.similarity_percentage}% Similarity
                      </span>
                    )}

                    {activeModule === 'risk' && (
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border uppercase ${
                        aiResult.overall_risk_score > 60 
                          ? 'bg-rose-950/40 text-rose-400 border-rose-800/40' 
                          : 'bg-emerald-950/40 text-emerald-400 border-emerald-800/40'
                      }`}>
                        RISK INDEX: {aiResult.overall_risk_score}/100
                      </span>
                    )}

                    {activeModule === 'conversations' && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border bg-purple-950/40 text-purple-400 border-purple-800/40 uppercase">
                        Sentiment: {aiResult.overall_sentiment} ({aiResult.sentiment_score_velocity})
                      </span>
                    )}
                  </div>

                  {/* Confidence Display */}
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-slate-400">Cognitive Confidence:</span>
                    <div className="flex-1 max-w-xs h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-500 rounded-full transition-all duration-1000" 
                        style={{ width: `${(aiResult.confidence || aiResult.confidence_score || (100 - (aiResult.overall_risk_score || 0)) / 100) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-indigo-400 font-bold">
                      {Math.floor((aiResult.confidence || aiResult.confidence_score || (100 - (aiResult.overall_risk_score || 0)) / 100) * 100)}%
                    </span>
                  </div>
                </div>

                {/* 2. Structured Analysis Details */}
                <div className="space-y-4 flex-1">
                  
                  {/* FRAUD DETAILS */}
                  {activeModule === 'fraud' && (
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Assessor Reasonings & Findings</h4>
                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-lg border border-slate-800/60 font-mono">
                          {aiResult.explanation}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Supporting Telemetry Signatures</h4>
                        <div className="p-3 bg-slate-950 text-[11px] text-indigo-300 rounded-lg border border-slate-800/60 font-mono">
                          {aiResult.supporting_evidence}
                        </div>
                      </div>
                      <div className="p-3.5 bg-rose-950/20 border border-rose-900/40 rounded-lg flex items-start gap-2 text-xs">
                        <Shield className="h-4 w-4 text-rose-400 mt-0.5 shrink-0" />
                        <div>
                          <strong className="text-white block font-mono">RECONMENDED Operational Hold action:</strong>
                          <span className="text-slate-300 font-mono">{aiResult.recommended_action}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PRODUCT MODERATION */}
                  {activeModule === 'moderation' && (
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Policy Rationale Analysis</h4>
                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-lg border border-slate-800/60 font-mono">
                          {aiResult.reasoning}
                        </p>
                      </div>
                      {aiResult.flags && aiResult.flags.length > 0 && (
                        <div>
                          <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-1">Triggered Violations</h4>
                          <div className="flex flex-wrap gap-1.5">
                            {aiResult.flags.map((flag: string) => (
                              <span key={flag} className="px-2 py-0.5 text-[10px] bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded font-mono uppercase">
                                {flag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Suggested Compliance Corrections</h4>
                        <div className="p-3 bg-slate-950 text-xs text-slate-300 rounded-lg border border-slate-800/60 font-mono">
                          {aiResult.suggested_edits}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* IMAGE VERIFICATION */}
                  {activeModule === 'images' && (
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Visual Conformity Analysis</h4>
                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-lg border border-slate-800/60 font-mono">
                          {aiResult.reasoning}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Detected Objects</h4>
                          <ul className="space-y-1 bg-slate-950 p-2.5 rounded-lg border border-slate-800/60">
                            {aiResult.detected_objects?.map((obj: string) => (
                              <li key={obj} className="text-[11px] text-slate-300 flex items-center gap-1.5 font-mono">
                                <span className="w-1 h-1 rounded-full bg-emerald-400" />
                                {obj}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Anomalies / Editing check</h4>
                          <ul className="space-y-1 bg-slate-950 p-2.5 rounded-lg border border-slate-800/60">
                            {aiResult.anomalies_detected?.length === 0 ? (
                              <li className="text-[11px] text-emerald-400 flex items-center gap-1.5 font-mono">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Clean image profile
                              </li>
                            ) : (
                              aiResult.anomalies_detected?.map((anom: string) => (
                                <li key={anom} className="text-[11px] text-rose-400 flex items-center gap-1.5 font-mono">
                                  <AlertCircle className="h-3.5 w-3.5" />
                                  {anom}
                                </li>
                              ))
                            )}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* DISPUTE RECOMMENDATIONS */}
                  {activeModule === 'disputes' && (
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Settlement Rationale & policy basis</h4>
                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-lg border border-slate-800/60 font-mono">
                          {aiResult.detailed_reasoning}
                        </p>
                      </div>
                      <div className="p-3 bg-indigo-950/20 border border-indigo-900/40 rounded-lg text-xs font-mono text-indigo-300">
                        <strong>Policy Code Basis:</strong> {aiResult.policy_basis}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Decreed Next Steps Actions</h4>
                        <ul className="space-y-1.5">
                          {aiResult.suggested_next_steps?.map((step: string) => (
                            <li key={step} className="p-2 bg-slate-950 rounded border border-slate-800/50 text-xs text-slate-300 flex items-center gap-2 font-mono">
                              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                              {step}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* DUPLICATE LISTINGS */}
                  {activeModule === 'duplicates' && (
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Cloning Indicators Detected</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {aiResult.cloning_indicators?.map((ind: string) => (
                            <span key={ind} className="p-2 bg-slate-950 rounded text-[10px] text-rose-400 border border-rose-950/40 font-mono flex items-center gap-1">
                              <AlertCircle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                              {ind}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Similarity Summary Report</h4>
                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-lg border border-slate-800/60 font-mono">
                          {aiResult.comparison_summary}
                        </p>
                      </div>
                      <div className="p-3.5 bg-rose-950/20 border border-rose-900/40 rounded-lg text-xs font-mono">
                        <strong className="text-white block uppercase">Operational Directive Action:</strong>
                        <span className="text-rose-400 font-bold">{aiResult.recommended_action}</span>
                      </div>
                    </div>
                  )}

                  {/* RISK SCORING */}
                  {activeModule === 'risk' && (
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1.5">Component Breakdown Indices</h4>
                        <div className="grid grid-cols-4 gap-2">
                          {Object.entries(aiResult.components || {}).map(([key, val]: [string, any]) => (
                            <div key={key} className="p-2 bg-slate-950 rounded border border-slate-800/60 text-center">
                              <span className="text-[9px] text-slate-400 uppercase tracking-tight block truncate">{key.replace('_', ' ')}</span>
                              <span className={`text-sm font-mono font-bold block mt-1 ${val > 60 ? 'text-rose-400' : val > 30 ? 'text-amber-400' : 'text-emerald-400'}`}>
                                {val}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-1">Key Risk Drivers</h4>
                          <ul className="space-y-1 bg-slate-950 p-2 rounded-lg border border-slate-800/60">
                            {aiResult.key_risk_drivers?.map((dr: string) => (
                              <li key={dr} className="text-[10px] text-slate-300 flex items-start gap-1 font-mono">
                                <span className="text-rose-500 mt-0.5">•</span>
                                {dr}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">Mitigating Trust Signals</h4>
                          <ul className="space-y-1 bg-slate-950 p-2 rounded-lg border border-slate-800/60">
                            {aiResult.mitigation_factors?.map((fact: string) => (
                              <li key={fact} className="text-[10px] text-slate-300 flex items-start gap-1 font-mono">
                                <span className="text-emerald-500 mt-0.5">•</span>
                                {fact}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Risk Assessor Narrative</h4>
                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-lg border border-slate-800/60 font-mono">
                          {aiResult.audit_narrative}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* CONVERSATION SUMMARIES */}
                  {activeModule === 'conversations' && (
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">One-Sentence Summary</h4>
                        <p className="text-xs text-white font-semibold italic bg-slate-950 p-2 rounded border border-slate-800/40">
                          "{aiResult.one_sentence_summary}"
                        </p>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">Bulleted Executive Overview</h4>
                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-lg border border-slate-800/60 font-mono">
                          {aiResult.comprehensive_executive_summary}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Buyer Claims</h4>
                          <ul className="space-y-1 bg-slate-950 p-2 rounded-lg border border-slate-800/60">
                            {aiResult.key_buyer_claims?.map((cl: string) => (
                              <li key={cl} className="text-[10px] text-slate-300 flex items-start gap-1 font-mono">
                                <span className="text-indigo-400 mt-0.5">•</span>
                                {cl}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-pink-400 uppercase tracking-wider mb-1">Merchant Claims</h4>
                          <ul className="space-y-1 bg-slate-950 p-2 rounded-lg border border-slate-800/60">
                            {aiResult.key_merchant_claims?.map((cl: string) => (
                              <li key={cl} className="text-[10px] text-slate-300 flex items-start gap-1 font-mono">
                                <span className="text-pink-400 mt-0.5">•</span>
                                {cl}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Footer Ledger Timestamp ID */}
                <div className="mt-auto pt-3 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span>AUDIT_RECORD_ID: AID-{Math.floor(Math.random() * 90000) + 10000}</span>
                  <span>SYSTEM TIME: {new Date().toLocaleTimeString()}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
