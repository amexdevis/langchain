import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper function to lazy-initialize GoogleGenAI
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// ----------------------------------------------------
// API ENDPOINTS
// ----------------------------------------------------

app.get("/api/config", (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  res.json({
    apiKeyLoaded: !!apiKey && apiKey !== "MY_GEMINI_API_KEY"
  });
});

// 1. POST /api/build-icp - Compile Answers into dry ICP Definition
app.post("/api/build-icp", async (req, res) => {
  const { answers } = req.body;
  
  if (!answers) {
    return res.status(400).json({ error: "Answers are required" });
  }

  const ai = getGeminiClient();

  if (!ai) {
    // Elegant fallback mock data
    return res.json({
      name: `${answers.q1 || "B2B SaaS"} ICP Profile`,
      summary: `Targeting decision-makers like ${answers.q3 || "VPs"} seeking assistance with ${answers.q4 || "Lead Generation Development"}.`,
      industries: [answers.q1 || "Software & Technology", "B2B Services"],
      company_size: answers.q2 || "50-500 employees",
      revenue_range: "$5M - $50M ARR",
      job_titles: answers.q3 ? answers.q3.split(",").map((t: string) => t.trim()) : ["VP of Sales", "Growth Lead"],
      geo: answers.q5 || "North America",
      pain_points: answers.q4 ? [answers.q4, "High outbound sales friction", "Low conversion rates"] : ["Manual prospecting", "Poor data hygiene"]
    });
  }

  try {
    const prompt = `Based on these onboarding quiz responses, construct a comprehensive, professionally formatted B2B Ideal Customer Profile (ICP).
    Responses:
    1. Ideal Industry/Customer Type: ${answers.q1}
    2. Target Company Size/Revenue: ${answers.q2}
    3. Target Job Titles / Stakeholders: ${answers.q3}
    4. Key Problems Solved / Pain Points: ${answers.q4}
    5. Target Geographic Regions: ${answers.q5}
    
    Format the output exactly matching the response schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional B2B Sales Strategist and ICP Architect. Define a rich, granular Ideal Customer Profile based on user parameters.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["name", "summary", "industries", "company_size", "revenue_range", "job_titles", "geo", "pain_points"],
          properties: {
            name: { type: Type.STRING, description: "A punchy, descriptive name for this ICP profile (e.g. Mid-Market SaaS Marketing Stakeholders)" },
            summary: { type: Type.STRING, description: "A rich 2-sentence summary outline of this ideal profile." },
            industries: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of top 2-3 target industries." },
            company_size: { type: Type.STRING, description: "Preferred employee headcount range." },
            revenue_range: { type: Type.STRING, description: "Target company ARR/Revenue bracket." },
            job_titles: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific target decision-maker job titles." },
            geo: { type: Type.STRING, description: "Preferred location criteria." },
            pain_points: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Top 3 core business challenges they face." },
          }
        }
      }
    });

    if (response.text) {
      return res.json(JSON.parse(response.text.trim()));
    } else {
      throw new Error("No response text returned from Gemini");
    }
  } catch (err: any) {
    console.error("Gemini ICP Build Error:", err);
    res.status(500).json({ error: err.message || "Failed to generate ICP via AI." });
  }
});

// 2. POST /api/suggest-leads - Generate highly targeted mock leads for custom ICP
app.post("/api/suggest-leads", async (req, res) => {
  const { icp, count = 5 } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    // Generate intelligent programmatic mockup leads to support flawless operation
    const mockIndustries = icp?.industries || ["SaaS & Software", "Digital Agency"];
    const targetTitle = icp?.job_titles?.[0] || "VP of Growth";
    const baseIndustry = mockIndustries[0];

    const fallbackLeads = Array.from({ length: count }).map((_, idx) => {
      const names = [
        ["Sarah", "Jenkins", "sarah.j@elevatetech.io", "ElevateTech"],
        ["David", "Miller", "d.miller@growthflow.co", "GrowthFlow"],
        ["Amanda", "Cruz", "amanda.c@nexusventures.net", "NexusVentures"],
        ["Raj", "Patel", "rpatel@dataloop.ai", "DataLoop AI"],
        ["Liam", "O'Connor", "liam@cloudforge.systems", "CloudForge"]
      ];
      const personArr = names[idx % names.length];
      return {
        id: `lead_${Date.now()}_${idx}`,
        first_name: personArr[0],
        last_name: personArr[1],
        email: personArr[2],
        phone: `+1 (555) 012-${80 + idx}`,
        company: personArr[3],
        title: targetTitle,
        industry: baseIndustry,
        location: icp?.geo || "United States (Remote)",
        score: Math.floor(Math.random() * 20) + 80, // High score
        enrichment_data: {
          funding: ["Series A ($4.2M)", "Seed ($1.5M)", "Bootstrapped", "Series B ($12M)"][idx % 4],
          techStack: "HubSpot, Tailwind CSS, Google Workspace, Segment",
          headcount: icp?.company_size || "50-200 employees",
          revenue: icp?.revenue_range || "$2M - $10M ARR"
        },
        tags: ["AI Suggested", "ICP Fit"],
        status: "New",
        created_at: new Date().toISOString()
      };
    });

    return res.json(fallbackLeads);
  }

  try {
    const prompt = `Generate ${count} high-quality, ultra-realistic mock B2B lead records that closely match this Ideal Customer Profile:
    - Industries: ${icp.industries?.join(", ") || "Any"}
    - Headcount/Size: ${icp.company_size || "Any"}
    - Revenue Bracket: ${icp.revenue_range || "Any"}
    - Match Stakeholders: ${icp.job_titles?.join(", ") || "Decision makers"}
    - Geography: ${icp.geo || "Any"}
    - Primary Pain points solved: ${icp.pain_points?.join(", ") || "Scaling, revenue growth"}

    For each lead, supply a fully populated, highly realistic, custom business profile matching the requested schema. Ensure name, title, and emails match the specific company.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional B2B lead enrichment and generation expert. Generate realistic mock sales lead sheets based on ideal customer profiles.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ["first_name", "last_name", "email", "phone", "company", "title", "industry", "location", "score", "enrichment_data", "tags"],
            properties: {
              first_name: { type: Type.STRING },
              last_name: { type: Type.STRING },
              email: { type: Type.STRING, description: "A professional-looking domain email matching the company name." },
              phone: { type: Type.STRING, description: "A realistic United States office or mobile phone number." },
              company: { type: Type.STRING },
              title: { type: Type.STRING, description: "Strictly relevant job titles specified in the ICP." },
              industry: { type: Type.STRING },
              location: { type: Type.STRING, description: "A specific city and state matching regional criteria." },
              score: { type: Type.INTEGER, description: "ICP match score between 75 and 100 based on fit qualities." },
              enrichment_data: {
                type: Type.OBJECT,
                required: ["funding", "techStack", "headcount", "revenue"],
                properties: {
                  funding: { type: Type.STRING, description: "Funding status e.g. Series A ($8M), Seed ($2M), Bootstrapped, or Self-Funded" },
                  techStack: { type: Type.STRING, description: "A comma separated list of 3-4 professional tools they likely use (e.g. HubSpot, Mixpanel, Webflow, React)" },
                  headcount: { type: Type.STRING },
                  revenue: { type: Type.STRING },
                }
              },
              tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A listing of 2 short classification tags." },
            }
          }
        }
      }
    });

    if (response.text) {
      const generated = JSON.parse(response.text.trim()).map((lead: any, index: number) => ({
        ...lead,
        id: `lead_${Date.now()}_${index}`,
        status: "New",
        created_at: new Date().toISOString()
      }));
      return res.json(generated);
    } else {
      throw new Error("No response text returned from Gemini");
    }
  } catch (err: any) {
    console.error("Gemini Suggest Leads Error:", err);
    res.status(500).json({ error: err.message || "Failed to generate suggested leads." });
  }
});

// 3. POST /api/score-lead - Detailed ICP Fit score & explainability
app.post("/api/score-lead", async (req, res) => {
  const { lead, icp } = req.body;
  
  if (!lead || !icp) {
    return res.status(400).json({ error: "Lead and ICP data are required" });
  }

  const ai = getGeminiClient();

  if (!ai) {
    // Generate dynamic calculated score fallback
    let score = 70;
    const notes: string[] = [];
    const gaps: string[] = [];

    // Simple heuristic
    if (lead.industry && icp.industries?.some((ind: string) => lead.industry.toLowerCase().includes(ind.toLowerCase()))) {
      score += 15;
      notes.push("Direct Industry Alignment");
    } else {
      gaps.push("Industry mismatch with ICP target list");
    }

    if (lead.title && icp.job_titles?.some((t: string) => lead.title.toLowerCase().includes(t.toLowerCase()))) {
      score += 15;
      notes.push("Decision Maker Stakeholder Confirmed");
    } else {
      gaps.push("Non-standard title (secondary stakeholder)");
    }

    score = Math.min(score, 100);

    return res.json({
      score: score,
      explanation: `Lead is scoring ${score}/100. It shows excellent alignment in terms of location and stakeholder title (${lead.title}). However, company growth signals suggest a smaller team scale than our optimal premium tier.`,
      intentSignals: [
        `Company uses tools like Salesforce & Segment`,
        `Hiring active roles related to their Growth department`,
        `Recently expanded localized coverage in ${lead.location}`
      ],
      matchingICPPercentage: score,
      gaps: gaps.length ? gaps : ["No major gaps identified"]
    });
  }

  try {
    const prompt = `Calculate an accurate Ideal Customer Profile (ICP) alignment score (1 to 100) and provide an expert sales-level assessment.
    
    Lead details:
    - Name: ${lead.first_name || ""} ${lead.last_name || ""}
    - Title: ${lead.title}
    - Company: ${lead.company}
    - Industry: ${lead.industry}
    - Location: ${lead.location}
    - Team Size: ${lead.enrichment_data?.headcount || "Unknown"}
    - Revenue: ${lead.enrichment_data?.revenue || "Unknown"}
    
    ICP Parameters:
    - Industries Target: ${icp.industries?.join(", ")}
    - Target Stakeholder Titles: ${icp.job_titles?.join(", ")}
    - Company Size Target: ${icp.company_size}
    - Target Geography: ${icp.geo}
    - Problems Addressed: ${icp.pain_points?.join(", ")}
    
    Supply a comprehensive evaluation covering: scoring, exact visual fit breakdown percentage, clear reasoning, intent signals detected, and critical mismatch gaps.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an elite B2B sales development advisor. Evaluate enterprise fit against criteria and provide detailed, actionable lead score explanations.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["score", "explanation", "intentSignals", "matchingICPPercentage", "gaps"],
          properties: {
            score: { type: Type.INTEGER, description: "Integer score from 1 to 100 representing ICP alignment." },
            explanation: { type: Type.STRING, description: "A high-quality, professional 3-sentence explanation stating why they scored this." },
            intentSignals: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 realistic trigger signals (e.g. Funding, hiring, tech stack match, industry trends)." },
            matchingICPPercentage: { type: Type.INTEGER, description: "A visual percentage gauge matching the ICP." },
            gaps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of exact alignment mismatches or risks." }
          }
        }
      }
    });

    if (response.text) {
      return res.json(JSON.parse(response.text.trim()));
    } else {
      throw new Error("No response text returned from Gemini");
    }
  } catch (err: any) {
    console.error("Gemini Scoring Error:", err);
    res.status(500).json({ error: err.message || "Failed to score lead." });
  }
});

// 4. POST /api/generate-email - Multi-step personalized outbound campaign sequences
app.post("/api/generate-email", async (req, res) => {
  const { leadName, companyName, painPoints, tone, title, industry } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    // Highly personalized offline generators
    return res.json({
      subjectSuggestions: [
        `Improving outbound pipeline for ${companyName}?`,
        `Quick question regarding ${leadName}'s growth strategy`,
        `Solving outbound friction at ${companyName}`
      ],
      personalizationTokens: {
        first_name: leadName.split(" ")[0],
        company: companyName,
        pain_point: painPoints || "finding high-value accounts",
        title: title || "Leader"
      },
      sequence: [
        {
          step: 1,
          type: "Email",
          subject: `Scaling conversion rate at ${companyName}`,
          body: `Hi ${leadName.split(" ")[0]},\n\nI noticed your work as ${title} in the ${industry} sector. Many organizations in your space struggle with ${painPoints || "driving consistent pipeline growth"}.\n\nWe recently rolled out LeadForge to automate lead qualification and micro-personalize outreach sequences. Our partners are seeing a substantial increase in responses.\n\nWould you be open to an 8-minute chat next Thursday afternoon to see if this aligns with your growth targets?\n\nBest,\n[Your Name]\nLeadForge`
        },
        {
          step: 2,
          type: "LinkedIn Message",
          subject: "LinkedIn Connection",
          body: `Hi ${leadName.split(" ")[0]}! Came across your profile focusing on ${industry} initiatives at ${companyName}. I shared an email earlier regarding automation for ${painPoints || "prospecting efficiency"}, would love to connect and keep in touch here as well!`
        }
      ]
    });
  }

  try {
    const prompt = `Create a highly tailored 2-step outbound sequence targeting ${leadName} (${title} at ${companyName}) in the ${industry} sector.
    
    Context Details:
    - Primary Pain points: ${painPoints}
    - Voice/Tone style: ${tone}
    
    Step 1: Write a high-converting cold email (including dynamic fallback subject ideas).
    Step 2: Write a matching LinkedIn Connection / follow-up touchpoint.
    Provide the logical personalization tokens used in double curly brackets.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a master of B2B cold copywriting and growth marketing psychology. Write short, punchy copy that triggers high response rates. Avoid robotic, over-used corporate greetings.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["subjectSuggestions", "personalizationTokens", "sequence"],
          properties: {
            subjectSuggestions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 high-converting, curiosity-driven cold email subject line options." },
            personalizationTokens: {
              type: Type.OBJECT,
              required: ["first_name", "company", "pain_point"],
              properties: {
                first_name: { type: Type.STRING },
                company: { type: Type.STRING },
                pain_point: { type: Type.STRING },
              }
            },
            sequence: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["step", "type", "subject", "body"],
                properties: {
                  step: { type: Type.INTEGER, description: "Step number in outreach (e.g. 1, 2)." },
                  type: { type: Type.STRING, description: "Type of touchpoint: e.g. Email or LinkedIn." },
                  subject: { type: Type.STRING, description: "Subject line (or empty for LinkedIn)." },
                  body: { type: Type.STRING, description: "The full personalized message copy. Keep it neat, under 150 words, with natural line breaks." },
                }
              }
            }
          }
        }
      }
    });

    if (response.text) {
      return res.json(JSON.parse(response.text.trim()));
    } else {
      throw new Error("No response text returned from Gemini");
    }
  } catch (err: any) {
    console.error("Gemini Copywriter Error:", err);
    res.status(500).json({ error: err.message || "Failed to generate outreach sequence." });
  }
});

// 5. POST /api/summarize-lead - Intelligent professional briefing sheet
app.post("/api/summarize-lead", async (req, res) => {
  const { lead } = req.body;
  if (!lead) {
    return res.status(400).json({ error: "Lead details are required" });
  }

  const ai = getGeminiClient();

  if (!ai) {
    return res.json({
      background: `${lead.first_name} is an experienced business leader working as ${lead.title} at ${lead.company}. They have spent multiple years navigating challenges in the ${lead.industry} industry.`,
      companyProfile: `${lead.company} is an active operator in the ${lead.industry} space with typical growth targets. They use professional tools and are actively hiring in key areas.`,
      keyPainPoints: [
        `Scaling operational productivity in the ${lead.industry} sector`,
        `Filtering high-quality outbound focus leads efficiently`,
        `Ensuring reliable contact enrichment and delivery rates`
      ],
      outreachStrategy: `Connect with a highly personalized opening reference about ${lead.company}'s market and propose a short, value-focused introductory solution.`,
      recommendedValueProp: `Suggest an automated demo of LeadForge demonstrating how modern sales teams are generating qualified opportunities with minimal administrative friction.`
    });
  }

  try {
    const prompt = `Conduct an in-depth, strategic summary briefing for the B2B Sales Representative about this lead:
    Name: ${lead.first_name} ${lead.last_name}
    Title: ${lead.title}
    Company: ${lead.company}
    Industry: ${lead.industry}
    Location: ${lead.location}
    Enrichment Tech stack: ${lead.enrichment_data?.techStack || "Unknown"}
    Enrichment Funding status: ${lead.enrichment_data?.funding || "Unknown"}
    
    Synthesize their business role, the likely strategic pain points of a company at their size & industry, and the most high-performing value statement we can lead with.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a master B2B briefing specialist. Prepare hyper-focused strategic sales intel profiles that help reps conduct successful discovery calls.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["background", "companyProfile", "keyPainPoints", "outreachStrategy", "recommendedValueProp"],
          properties: {
            background: { type: Type.STRING, description: "A summary profile on the individual background and stakeholder role context." },
            companyProfile: { type: Type.STRING, description: "Brief profiling of their company size, tech adoption, and market positioning." },
            keyPainPoints: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 highly specific strategic/tactical pains they are dealing with today." },
            outreachStrategy: { type: Type.STRING, description: "The single best communication route or icebreaker angle." },
            recommendedValueProp: { type: Type.STRING, description: "The tailored elevator pitch to mention on a call." }
          }
        }
      }
    });

    if (response.text) {
      return res.json(JSON.parse(response.text.trim()));
    } else {
      throw new Error("No response text returned from Gemini");
    }
  } catch (err: any) {
    console.error("Gemini Summarize Lead Error:", err);
    res.status(500).json({ error: err.message || "Failed to summarize lead background." });
  }
});

// ----------------------------------------------------
// VITE DEV SERVER / PRODUCTION CONFIG
// ----------------------------------------------------

async function start() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode with Vite Middleware
    console.log("Starting server in DEVELOPMENT mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode serving static files
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LeadForge Fullstack Server successfully running on http://localhost:${PORT}`);
  });
}

start();
