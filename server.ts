import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = 3000;

// Supabase Configuration
const SUPABASE_PROJECT_ID = "sobemdvnvqbsmnxuwzif";

function sanitizeSupabaseUrl(rawUrl?: string): string {
  if (!rawUrl || typeof rawUrl !== "string") {
    return `https://${SUPABASE_PROJECT_ID}.supabase.co`;
  }
  let trimmed = rawUrl.trim();
  if (!trimmed || trimmed === "undefined" || trimmed === "null" || trimmed === '""') {
    return `https://${SUPABASE_PROJECT_ID}.supabase.co`;
  }
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }
  return trimmed.replace(/\/+$/, '');
}

function sanitizeSupabaseKey(rawKey?: string): string {
  const DEFAULT_KEY = "sb_publishable_kaHYeAkCYs0ErPhVmumlvw_NTL_BbZM";
  if (!rawKey || typeof rawKey !== "string") {
    return DEFAULT_KEY;
  }
  const trimmed = rawKey.trim();
  if (!trimmed || trimmed === "undefined" || trimmed === "null" || trimmed === '""') {
    return DEFAULT_KEY;
  }
  return trimmed;
}

const rawServerUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const rawServerKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

export const SUPABASE_URL = sanitizeSupabaseUrl(rawServerUrl);
export const SUPABASE_ANON_KEY = sanitizeSupabaseKey(rawServerKey);

export const supabaseServer = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Supabase Health & Status Endpoint
app.get("/api/supabase/status", async (req, res) => {
  try {
    const { data, error } = await supabaseServer.from("action_logs").select("count", { count: "exact", head: true });
    let tableExists = true;
    if (error && error.code === "42P01") {
      tableExists = false;
    }
    res.json({
      status: "ok",
      connected: true,
      project_id: SUPABASE_PROJECT_ID,
      supabase_url: SUPABASE_URL,
      action_logs_table_exists: tableExists,
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    res.status(500).json({
      status: "error",
      connected: false,
      error: err.message,
      project_id: SUPABASE_PROJECT_ID,
      supabase_url: SUPABASE_URL
    });
  }
});

// Endpoint to log actions directly to Supabase backend
app.post("/api/supabase/action", async (req, res) => {
  try {
    const { action_type, module, actor_id, actor_name, actor_role, details } = req.body;
    const timestamp = new Date().toISOString();

    const record = {
      action_type: action_type || "GENERIC_ACTION",
      module: module || "GENERAL",
      actor_id: actor_id || "system",
      actor_name: actor_name || "Frontend User",
      actor_role: actor_role || "Operator",
      details: details || {},
      created_at: timestamp
    };

    const { data, error } = await supabaseServer.from("action_logs").insert([record]).select();

    if (error) {
      // Fallback write to audit_logs if action_logs table isn't created yet
      const { data: auditData, error: auditError } = await supabaseServer.from("audit_logs").insert([{
        action: action_type,
        entity_type: module,
        entity_id: actor_id || "system",
        performed_by: actor_name || "Frontend User",
        new_values: details || {},
        created_at: timestamp
      }]).select();

      if (auditError) {
        console.warn("Supabase server audit_logs fallback write error:", auditError.message);
        return res.json({ success: false, note: "Action processed; Supabase table creation required for permanent DB persistence", error: error.message });
      }
      return res.json({ success: true, table: "audit_logs", data: auditData });
    }

    res.json({ success: true, table: "action_logs", data });
  } catch (err: any) {
    console.error("Error in /api/supabase/action:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Endpoint to sync/upsert arbitrary state records into Supabase backend tables
app.post("/api/supabase/sync", async (req, res) => {
  try {
    const { table, records } = req.body;
    if (!table || !records || !Array.isArray(records)) {
      return res.status(400).json({ error: "Missing required 'table' (string) or 'records' (array) parameter" });
    }

    const { data, error } = await supabaseServer.from(table).upsert(records).select();

    if (error) {
      console.warn(`Supabase server sync error on table '${table}':`, error.message);
      return res.status(400).json({ success: false, error: error.message, table });
    }

    res.json({ success: true, table, synced_count: data?.length || 0, data });
  } catch (err: any) {
    console.error("Error in /api/supabase/sync:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Lazy initialize GoogleGenAI client to avoid crashing on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is not defined. Please add it via AI Studio Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Check if Gemini API is available
app.get("/api/ai/health", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY;
  res.json({ status: "ok", ai_available: hasKey });
});

// Endpoint 1: Fraud Detection
app.post("/api/ai/fraud-detection", async (req, res) => {
  try {
    const { eventContext } = req.body;
    const ai = getAIClient();
    const prompt = `Perform fraud detection analysis on the following transaction/event context:
${JSON.stringify(eventContext, null, 2)}

Provide a structured risk assessment identifying if this event looks like fraud, impossible travel, escrow bypass, or collusion.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            is_fraudulent: { type: Type.BOOLEAN, description: "True if high risk or fraud is detected" },
            risk_label: { type: Type.STRING, description: "Risk category: Safe, Low, Medium, High, Block" },
            confidence: { type: Type.NUMBER, description: "Confidence score between 0.0 and 1.0" },
            explanation: { type: Type.STRING, description: "Detailed explanation of the findings and patterns detected" },
            supporting_evidence: { type: Type.STRING, description: "Key data points and indicators supporting this analysis" },
            recommended_action: { type: Type.STRING, description: "Specific operational action recommended (e.g. Request OTP, Freeze Wallet, Hold Escrow, Approve)" }
          },
          required: ["is_fraudulent", "risk_label", "confidence", "explanation", "supporting_evidence", "recommended_action"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Fraud Detection error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint 2: Product Moderation
app.post("/api/ai/product-moderation", async (req, res) => {
  try {
    const { productDetails } = req.body;
    const ai = getAIClient();
    const prompt = `Moderate the following product listing to ensure compliance with our platform policies (no weapons, prohibited drugs, counterfeit goods, explicit items, extreme scams):
${JSON.stringify(productDetails, null, 2)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            moderation_status: { type: Type.STRING, description: "Status: Approved, Flagged, Rejected" },
            flags: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "List of specific policy violations found (e.g. Prohibited Substance, Suspicious Claims, Brand Copyright)" 
            },
            confidence: { type: Type.NUMBER, description: "Confidence score of the moderation decision between 0.0 and 1.0" },
            reasoning: { type: Type.STRING, description: "Detailed rationale for the decision and specific phrases or attributes that triggered flags" },
            suggested_edits: { type: Type.STRING, description: "How the merchant can fix the listing to make it compliant" }
          },
          required: ["moderation_status", "flags", "confidence", "reasoning", "suggested_edits"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Product Moderation error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint 3: Image Verification
app.post("/api/ai/image-verification", async (req, res) => {
  try {
    const { base64Image, mimeType, productDescription } = req.body;
    const ai = getAIClient();
    
    // Extract base64 representation cleanly
    const cleanedBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");
    
    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: cleanedBase64,
      }
    };
    const textPart = {
      text: `Analyze this product image and verify if it matches the following description, is authentic (not a stock photo placeholder/watermark), and is compliant:
Description: ${productDescription || "Not provided"}`
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matches_description: { type: Type.BOOLEAN, description: "True if the image matches the textual description" },
            verification_status: { type: Type.STRING, description: "Status: Verified, Suspicious, Violating" },
            confidence: { type: Type.NUMBER, description: "Confidence score between 0.0 and 1.0" },
            detected_objects: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Key objects, branding, or text labels detected in the image" 
            },
            anomalies_detected: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Any stock watermarks, blurry quality, photoshop edits, or prohibited content signs" 
            },
            reasoning: { type: Type.STRING, description: "Detailed visual analysis and justification of compliance/authenticity" }
          },
          required: ["matches_description", "verification_status", "confidence", "detected_objects", "anomalies_detected", "reasoning"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Image Verification error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint 4: Dispute Recommendations
app.post("/api/ai/dispute-recommendation", async (req, res) => {
  try {
    const { disputeContext } = req.body;
    const ai = getAIClient();
    const prompt = `Analyze this transaction dispute case logs between a buyer and a merchant to recommend the most equitable settlement under our Escrow and Dispute policy rules:
${JSON.stringify(disputeContext, null, 2)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommended_resolution: { type: Type.STRING, description: "Recommended outcome (e.g. Refund Buyer 100%, Pay Merchant 100%, 50/50 Split, Hold Escrow For Inspection)" },
            liable_party: { type: Type.STRING, description: "Who is primarily at fault: Buyer, Merchant, Courier, Shared, None" },
            confidence_score: { type: Type.NUMBER, description: "Confidence score between 0.0 and 1.0" },
            policy_basis: { type: Type.STRING, description: "Specific platform policies or legal principles justifying this outcome" },
            detailed_reasoning: { type: Type.STRING, description: "Step-by-step logic of how the claim, evidence timeline, and shipping logs were weighed" },
            suggested_next_steps: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Action items for the dispute arbiter (e.g. check courier logs, verify unboxing video hash, trigger refund)" 
            }
          },
          required: ["recommended_resolution", "liable_party", "confidence_score", "policy_basis", "detailed_reasoning", "suggested_next_steps"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Dispute Recommendation error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint 5: Duplicate Listings
app.post("/api/ai/duplicate-listings", async (req, res) => {
  try {
    const { listingA, listingB } = req.body;
    const ai = getAIClient();
    const prompt = `Compare these two product listings to check if Listing B is a copycat duplicate, spam spamming, or fraudulent clones of Listing A:
Listing A:
${JSON.stringify(listingA, null, 2)}

Listing B:
${JSON.stringify(listingB, null, 2)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            is_duplicate: { type: Type.BOOLEAN, description: "True if highly similar, cloned, or spam copycat" },
            similarity_percentage: { type: Type.NUMBER, description: "Similarity score from 0 to 100" },
            confidence: { type: Type.NUMBER, description: "Confidence score between 0.0 and 1.0" },
            shared_attributes: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Listing fields that are near-identical (e.g. Title, Description, SKU, Price)" 
            },
            cloning_indicators: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Specific markers indicating copycat or sybil merchant behavior" 
            },
            comparison_summary: { type: Type.STRING, description: "Textual comparison summarizing duplicate analysis" },
            recommended_action: { type: Type.STRING, description: "Recommended action (e.g. Flag Listing B, Delist Listing B, Merge Listings, None)" }
          },
          required: ["is_duplicate", "similarity_percentage", "confidence", "shared_attributes", "cloning_indicators", "comparison_summary", "recommended_action"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Duplicate Listings error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint 6: Risk Scoring
app.post("/api/ai/risk-scoring", async (req, res) => {
  try {
    const { entityProfile } = req.body;
    const ai = getAIClient();
    const prompt = `Calculate the comprehensive multi-dimensional risk components (0 to 100) and provide an audit score report for the following entity (User/Merchant/Courier/Product):
${JSON.stringify(entityProfile, null, 2)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overall_risk_score: { type: Type.INTEGER, description: "Calculated risk score from 0 (Safe) to 100 (Critical Fraud)" },
            risk_classification: { type: Type.STRING, description: "Classification: Safe, Low_Risk, Medium_Risk, High_Risk, Block" },
            components: {
              type: Type.OBJECT,
              properties: {
                user_risk: { type: Type.INTEGER },
                merchant_risk: { type: Type.INTEGER },
                buyer_risk: { type: Type.INTEGER },
                product_risk: { type: Type.INTEGER },
                order_risk: { type: Type.INTEGER },
                wallet_risk: { type: Type.INTEGER },
                escrow_risk: { type: Type.INTEGER },
                device_risk: { type: Type.INTEGER }
              },
              required: ["user_risk", "merchant_risk", "buyer_risk", "product_risk", "order_risk", "wallet_risk", "escrow_risk", "device_risk"]
            },
            key_risk_drivers: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Primary factors increasing the risk scoring indices" 
            },
            mitigation_factors: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Positive trust signals that reduced the risk scoring indices" 
            },
            audit_narrative: { type: Type.STRING, description: "Textual narrative summarizing how the risk indices were computed" }
          },
          required: ["overall_risk_score", "risk_classification", "components", "key_risk_drivers", "mitigation_factors", "audit_narrative"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Risk Scoring error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint 7: Conversation Summary
app.post("/api/ai/conversation-summary", async (req, res) => {
  try {
    const { messages } = req.body;
    const ai = getAIClient();
    const prompt = `Summarize the following support conversation or buyer-merchant dispute exchange. Extract core complaints, claims, sentiment velocity, and actionable settlement dockets:
${JSON.stringify(messages, null, 2)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            one_sentence_summary: { type: Type.STRING, description: "A concise, clear single-sentence summary of the conversation" },
            comprehensive_executive_summary: { type: Type.STRING, description: "Detailed, well-structured multi-paragraph executive summary" },
            overall_sentiment: { type: Type.STRING, description: "Sentiment category: Strongly Positive, Positive, Neutral, Frustrated, Hostile, Panicked" },
            sentiment_score_velocity: { type: Type.NUMBER, description: "Numeric sentiment from -1.0 (strongly negative) to +1.0 (strongly positive)" },
            key_buyer_claims: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Core statements or grievances raised by the buyer" 
            },
            key_merchant_claims: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Core statements, rebuttals, or details raised by the merchant" 
            },
            unresolved_pain_points: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Pain points or questions that have not yet been settled" 
            },
            actionable_next_steps: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Specific task suggestions for the support team or automation triggers" 
            }
          },
          required: ["one_sentence_summary", "comprehensive_executive_summary", "overall_sentiment", "sentiment_score_velocity", "key_buyer_claims", "key_merchant_claims", "unresolved_pain_points", "actionable_next_steps"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Conversation Summary error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Set up Vite development server or production static server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server with Vite middleware running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start full-stack server:", err);
});
