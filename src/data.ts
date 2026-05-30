import { Lead, ICPProfile, Campaign, SavedSearch } from "./types";

export const DEFAULT_ICP: ICPProfile = {
  name: "Mid-Market Tech & FinTech Innovators",
  summary: "High-growth B2B Software and Tech-enabled FinTech companies undergoing rapid outbound scaling, typically localized in coastal hub markets with $5M-$50M ARR.",
  industries: ["SaaS", "Financial Technology", "Enterprise IT"],
  company_size: "50-250 employees",
  revenue_range: "$5M - $25M ARR",
  job_titles: ["VP of Revenue", "Chief Growth Officer", "Director of Sales Operations"],
  geo: "North America & UK",
  pain_points: [
    "Saturated client response rates for general outreach",
    "High engineering setup times for data enrichment tools",
    "Unqualified pipeline leaks in transition to account reps"
  ]
};

export const INITIAL_SAVED_SEARCHES: SavedSearch[] = [
  {
    id: "search_1",
    name: "SaaS VPs of Growth - US West",
    filters: {
      industry: "SaaS",
      title: "VP of Growth",
      location: "CA, WA",
      companySize: "50-200",
      minScore: 85
    },
    resultCount: 142
  },
  {
    id: "search_2",
    name: "FinTech Sales Ops Leaders",
    filters: {
      industry: "FinTech",
      title: "Sales Ops",
      location: "New York",
      companySize: "100-500",
      minScore: 90
    },
    resultCount: 64
  }
];

export const INITIAL_LEADS: Lead[] = [
  {
    id: "lead_1",
    first_name: "Charlotte",
    last_name: "vance",
    email: "charlotte.vance@quantflow.ai",
    phone: "+1 (415) 551-0941",
    company: "QuantFlow AI",
    title: "Chief Growth Officer",
    industry: "SaaS",
    location: "San Francisco, CA",
    score: 95,
    enrichment_data: {
      funding: "Series A ($8.5M)",
      techStack: "HubSpot, React, Segment, PostHog, Vercel",
      headcount: "120 employees",
      revenue: "$12M ARR"
    },
    tags: ["High Intent", "Key Decision Maker"],
    status: "New",
    notes: ["Met initially near TechCrunch SF. Strong interest in outbound personalization automation."],
    tasks: ["Send customized LeadForge PDF summary", "Set up discovery demo call"],
    created_at: "2026-05-28T10:00:00Z"
  },
  {
    id: "lead_2",
    first_name: "Matthew",
    last_name: "Chen",
    email: "m.chen@paystack-secure.com",
    phone: "+1 (212) 607-1185",
    company: "PayStack Secure",
    title: "Director of Sales Operations",
    industry: "Financial Technology",
    location: "New York, NY",
    score: 92,
    enrichment_data: {
      funding: "Series B ($24M)",
      techStack: "Salesforce, Marketo, Amplitude, Angular",
      headcount: "310 employees",
      revenue: "$45M ARR"
    },
    tags: ["CRM Active", "Budget Available"],
    status: "Contacted",
    notes: ["Expressed frustration with dirty CRM lists and outbound delivery drop-offs."],
    tasks: ["Run sample email copywriting test for PayStack products"],
    created_at: "2026-05-29T08:15:00Z"
  },
  {
    id: "lead_3",
    first_name: "Aris",
    last_name: "Thorne",
    email: "aris@nexus-ledger.co",
    phone: "+44 (0) 20 7946 0192",
    company: "Nexus Ledger",
    title: "VP of Revenue",
    industry: "Financial Technology",
    location: "London, UK",
    score: 87,
    enrichment_data: {
      funding: "Seed ($2.1M)",
      techStack: "ActiveCampaign, Mixpanel, Webflow, Node.js",
      headcount: "35 employees",
      revenue: "$2.5M ARR"
    },
    tags: ["Early Adopter", "Fast Scaling"],
    status: "In Discovery",
    notes: ["Completed discovery session. Seeking complete suite to find-enrich-personalize campaigns."],
    tasks: ["Generate multi-step email drip copy"],
    created_at: "2026-05-29T11:40:00Z"
  },
  {
    id: "lead_4",
    first_name: "Elena",
    last_name: "Rostova",
    email: "elena@cyber-armor.io",
    phone: "+1 (617) 502-3329",
    company: "CyberArmor Systems",
    title: "Head of Marketing Ops",
    industry: "Enterprise IT",
    location: "Boston, MA",
    score: 84,
    enrichment_data: {
      funding: "Series C ($48M)",
      techStack: "Marketo, ZoomInfo, Tailwind, Next.js",
      headcount: "450 employees",
      revenue: "$80M ARR"
    },
    tags: ["Data Density High"],
    status: "Meeting Booked",
    notes: ["Demo meeting confirmed for next Tuesday June 3rd, 2PM EST. Focus on HubSpot auto-export integration."],
    tasks: ["Set up sandbox demo credentials env", "Prep team slides"],
    created_at: "2026-05-30T09:00:00Z"
  },
  {
    id: "lead_5",
    first_name: "Marcus",
    last_name: "Foley",
    email: "marcus.foley@coregrid.io",
    phone: "+1 (312) 441-9982",
    company: "CoreGrid Cloud",
    title: "Director of Enterprise Development",
    industry: "Enterprise IT",
    location: "Chicago, IL",
    score: 79,
    enrichment_data: {
      funding: "Bootstrapped",
      techStack: "HubSpot, WordPress, Stripe, React",
      headcount: "95 employees",
      revenue: "$15M ARR"
    },
    tags: ["Highly Analytical"],
    status: "New",
    notes: ["Visited pricing page 4 times. Intent triggers picked up from LinkedIn hiring events."],
    tasks: ["Draft LinkedIn connection request sequence"],
    created_at: "2026-05-30T12:30:00Z"
  },
  {
    id: "lead_6",
    first_name: "Jessica",
    last_name: "Kovacs",
    email: "j.kovacs@apex-relay.co",
    phone: "+1 (206) 881-3091",
    company: "Apex Relay Systems",
    title: "VP of Business Development",
    industry: "SaaS",
    location: "Seattle, WA",
    score: 91,
    enrichment_data: {
      funding: "Series A ($11M)",
      techStack: "Salesforce, Apollo, GTM, React",
      headcount: "140 employees",
      revenue: "$13.5M ARR"
    },
    tags: ["Key Stakeholder", "Rapid Hiring"],
    status: "Closed Won",
    notes: ["Closed Growth Plan deal with 5 user seats! Customer highly satisfied with Lead Scoring accuracy."],
    tasks: [],
    created_at: "2026-05-27T14:20:00Z"
  }
];

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: "camp_1",
    name: "Q2 Enterprise Tech Outreach",
    status: "Active",
    leadCount: 45,
    sentCount: 32,
    openCount: 24,
    replyCount: 9,
    steps: [
      {
        step: 1,
        type: "Email",
        subject: "Streamlining outbounds for {{company}}",
        body: "Hi {{first_name}},\n\nSaw you lead Enterprise IT campaigns. Many tech teams lose hours daily updating enrichment data. LeadForge automates lead-finding and customizes email sequences instantly.\n\nOpen to a brief look?\n\nBest,\n[Admin]"
      },
      {
        step: 2,
        type: "LinkedIn Message",
        subject: "Connection Note",
        body: "Hi {{first_name}}, sent an email regarding workflow scaling at {{company}}. Let's connect here too!"
      }
    ],
    created_at: "2026-05-20T10:00:00Z"
  },
  {
    id: "camp_2",
    name: "FinTech Decision Maker Drips",
    status: "Paused",
    leadCount: 20,
    sentCount: 20,
    openCount: 15,
    replyCount: 2,
    steps: [
      {
        step: 1,
        type: "Email",
        subject: "Quick thought on PayStack industry triggers",
        body: "Hi {{first_name}},\n\nLoved PayStack's recent security release. Outbound pipelines in FinTech require high data integrity. We specialize in locating exact stakeholders and personalizing high-impact sequences.\n\nAre you open for a short call next week?\n\nBest,\n[Admin]"
      }
    ],
    created_at: "2026-05-24T12:00:00Z"
  }
];
