/**
 * LeadForge TypeScript Type Definitions
 */

export interface ICPProfile {
  name: string;
  summary: string;
  industries: string[];
  company_size: string;
  revenue_range: string;
  job_titles: string[];
  geo: string;
  pain_points: string[];
}

export interface EnrichmentData {
  funding: string;
  techStack: string;
  headcount: string;
  revenue: string;
}

export interface Lead {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company: string;
  title: string;
  industry: string;
  location: string;
  score: number;
  enrichment_data: EnrichmentData;
  tags: string[];
  status: "New" | "Contacted" | "In Discovery" | "Meeting Booked" | "Closed Won";
  notes?: string[];
  tasks?: string[];
  created_at: string;
  aiSummarized?: AISummary;
}

export interface AISummary {
  background: string;
  companyProfile: string;
  keyPainPoints: string[];
  outreachStrategy: string;
  recommendedValueProp: string;
}

export interface ScoreExplanation {
  score: number;
  explanation: string;
  intentSignals: string[];
  matchingICPPercentage: number;
  gaps: string[];
}

export interface OutreachStep {
  step: number;
  type: string;
  subject: string;
  body: string;
}

export interface OutreachSequence {
  subjectSuggestions: string[];
  personalizationTokens: {
    first_name: string;
    company: string;
    pain_point: string;
  };
  sequence: OutreachStep[];
}

export interface Campaign {
  id: string;
  name: string;
  status: "Draft" | "Warm-up" | "Active" | "Paused" | "Completed";
  leadCount: number;
  sentCount: number;
  openCount: number;
  replyCount: number;
  steps: OutreachStep[];
  created_at: string;
}

export interface SavedSearch {
  id: string;
  name: string;
  filters: {
    industry: string;
    title: string;
    location: string;
    companySize: string;
    minScore: number;
  };
  resultCount: number;
}
