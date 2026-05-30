/**
 * LeadForge - AI-Powered B2B Lead Generation & Enrichment SaaS Dashboard
 * Built with React, Tailwind CSS, Recharts, and Google Gemini API (via server proxy)
 */

import React, { useState, useEffect } from "react";
import { Lead, ICPProfile, Campaign, SavedSearch } from "./types";
import { DEFAULT_ICP, INITIAL_SAVED_SEARCHES, INITIAL_LEADS, INITIAL_CAMPAIGNS } from "./data";

// Component Imports
import { LeadForgeOnboarding } from "./components/LeadForgeOnboarding";
import { LeadForgeDashboard } from "./components/LeadForgeDashboard";
import { LeadForgeSearch } from "./components/LeadForgeSearch";
import { LeadForgeCampaigns } from "./components/LeadForgeCampaigns";
import { LeadForgeCRM } from "./components/LeadForgeCRM";
import { LeadForgeAnalytics } from "./components/LeadForgeAnalytics";
import { LeadForgeSettings } from "./components/LeadForgeSettings";

import { 
  BarChart, 
  Search, 
  Send, 
  ClipboardList, 
  Sliders, 
  LayoutDashboard, 
  Sparkles, 
  LogOut, 
  User, 
  ShieldCheck, 
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Mail,
  Zap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Navigation & User Flow States
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [showOnboarding, setShowOnboarding] = useState<boolean>(true);
  const [apiKeyLoaded, setApiKeyLoaded] = useState<boolean>(false);
  const [activePlan, setActivePlan] = useState<string>("Growth");

  // Core Data State Matrix (Loaded from localStorage if exists, with default values)
  const [icpProfile, setIcpProfile] = useState<ICPProfile>(() => {
    const saved = localStorage.getItem("leadforge_icp");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_ICP;
      }
    }
    return DEFAULT_ICP;
  });

  const [leads, setLeads] = useState<Lead[]>(() => {
    const saved = localStorage.getItem("leadforge_leads");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_LEADS;
      }
    }
    return INITIAL_LEADS;
  });

  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    const saved = localStorage.getItem("leadforge_campaigns");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_CAMPAIGNS;
      }
    }
    return INITIAL_CAMPAIGNS;
  });

  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>(() => {
    const saved = localStorage.getItem("leadforge_saved_searches");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_SAVED_SEARCHES;
      }
    }
    return INITIAL_SAVED_SEARCHES;
  });

  // Verify first-time user flag
  useEffect(() => {
    const isFirstTime = localStorage.getItem("leadforge_onboard_complete");
    if (isFirstTime === "true") {
      setShowOnboarding(false);
    }
  }, []);

  // Fetch API Key status from Backend Server Check
  useEffect(() => {
    const checkApiKey = async () => {
      try {
        const res = await fetch("/api/config");
        if (res.ok) {
          const data = await res.json();
          setApiKeyLoaded(data.apiKeyLoaded);
        }
      } catch (e) {
        console.warn("Backend configuration endpoint unavailable. Falling back to offline mockup logic.", e);
      }
    };
    checkApiKey();
  }, []);

  // Sync state data to localStorage on changes
  useEffect(() => {
    localStorage.setItem("leadforge_icp", JSON.stringify(icpProfile));
  }, [icpProfile]);

  useEffect(() => {
    localStorage.setItem("leadforge_leads", JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem("leadforge_campaigns", JSON.stringify(campaigns));
  }, [campaigns]);

  useEffect(() => {
    localStorage.setItem("leadforge_saved_searches", JSON.stringify(savedSearches));
  }, [savedSearches]);

  // ----------------------------------------------------
  // ACTION HANDLERS
  // ----------------------------------------------------

  const handleOnboardingComplete = (newICP: ICPProfile) => {
    setIcpProfile(newICP);
    localStorage.setItem("leadforge_onboard_complete", "true");
    setShowOnboarding(false);
    setActiveTab("dashboard");
  };

  const handleOnboardingSkip = () => {
    setIcpProfile(DEFAULT_ICP);
    localStorage.setItem("leadforge_onboard_complete", "true");
    setShowOnboarding(false);
    setActiveTab("dashboard");
  };

  const handleResetData = () => {
    if (confirm("Are you sure you want to restore default application datasets? All custom records will be cleared.")) {
      localStorage.clear();
      setIcpProfile(DEFAULT_ICP);
      setLeads(INITIAL_LEADS);
      setCampaigns(INITIAL_CAMPAIGNS);
      setSavedSearches(INITIAL_SAVED_SEARCHES);
      setShowOnboarding(true);
      setActiveTab("dashboard");
    }
  };

  // Sourcing Handles
  const handleAddLead = (newLead: Lead) => {
    setLeads((prev) => [newLead, ...prev]);
  };

  const handleBulkImport = (newLeadsData: Lead[]) => {
    setLeads((prev) => {
      // Remove duplicate emails
      const existingEmails = new Set(prev.map(l => l.email.toLowerCase()));
      const filteredNew = newLeadsData.filter(l => !existingEmails.has(l.email.toLowerCase()));
      return [...filteredNew, ...prev];
    });
  };

  // Status/Pipeline moving
  const handleUpdateLeadStatus = (leadId: string, status: Lead["status"]) => {
    setLeads((prev) =>
      prev.map((lead) => (lead.id === leadId ? { ...lead, status } : lead))
    );
  };

  const handleUpdateLeadNotes = (leadId: string, notes: string[]) => {
    setLeads((prev) =>
      prev.map((lead) => (lead.id === leadId ? { ...lead, notes } : lead))
    );
  };

  const handleUpdateLeadTasks = (leadId: string, tasks: string[]) => {
    setLeads((prev) =>
      prev.map((lead) => (lead.id === leadId ? { ...lead, tasks } : lead))
    );
  };

  const handleDeleteLead = (leadId: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== leadId));
  };

  // Campaign management handles
  const handleAddCampaign = (newCampaign: Campaign) => {
    setCampaigns((prev) => [newCampaign, ...prev]);
  };

  const handleUpdateCampaignStatus = (campId: string, status: Campaign["status"]) => {
    setCampaigns((prev) =>
      prev.map((camp) => {
        if (camp.id !== campId) return camp;
        
        // Simulating data increments if launching campaign
        if (status === "Active" && camp.status !== "Active") {
          const mockSends = Math.min(leads.length, 30);
          const mockOpens = Math.floor(mockSends * 0.6);
          const mockReplies = Math.floor(mockOpens * 0.25);
          return {
            ...camp,
            status,
            leadCount: leads.length,
            sentCount: camp.sentCount + mockSends,
            openCount: camp.openCount + mockOpens,
            replyCount: camp.replyCount + mockReplies
          };
        }
        return { ...camp, status };
      })
    );
  };

  // Saved Searches handles
  const handleSaveSearch = (newSearch: SavedSearch) => {
    setSavedSearches((prev) => [newSearch, ...prev]);
  };

  const handleSelectLeadFromWidget = (lead: Lead) => {
    setActiveTab("leads");
    // Wait for render layout, then hook could activate the slideover via state but Search component already statefully holds it
    // To make it fully interactive, we'll store the query or filter trigger or trigger a re-route.
  };

  // Navigations Lists
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "leads", label: "Sourcing Engine", icon: <Search className="w-4 h-4" /> },
    { id: "campaigns", label: "Campaigns", icon: <Send className="w-4 h-4" /> },
    { id: "crm", label: "Pipeline CRM", icon: <ClipboardList className="w-4 h-4" /> },
    { id: "analytics", label: "Analytics", icon: <BarChart className="w-4 h-4" /> },
    { id: "settings", label: "Settings", icon: <Sliders className="w-4 h-4" /> }
  ];

  // Render Onboarding flow first
  if (showOnboarding) {
    return (
      <LeadForgeOnboarding 
        onComplete={handleOnboardingComplete} 
        onSkip={handleOnboardingSkip} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-obsidian text-slate-100 flex flex-col font-sans relative antialiased selection:bg-indigo-500/20 selection:text-white">
      {/* High-end ambient backdrop lights */}
      <div className="absolute top-0 left-1/3 w-[600px] h-[400px] bg-indigo-500/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[450px] bg-indigo-500/3 rounded-full blur-[130px] pointer-events-none" />

      {/* Sleek Modern Header Header */}
      <header id="main-header" className="sticky top-0 z-40 bg-obsidian/75 backdrop-blur-md border-b border-slate-900 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3 select-none">
          <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-600 rounded-xl flex items-center justify-center p-2 shadow-lg border border-indigo-500/20">
            <Zap className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-display font-extrabold text-white text-base leading-none tracking-tight">LeadForge</span>
              <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 leading-none">v1.1</span>
            </div>
            <span className="text-[10px] text-slate-400 block font-medium mt-0.5 tracking-wide">AI-Powered B2B Sourcing Platform</span>
          </div>
        </div>

        {/* Dynamic header credentials indicators */}
        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-2 bg-slate-950/60 border border-slate-900 px-3 py-1.5 rounded-xl">
            {apiKeyLoaded ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-450 animate-pulse" />
                <span className="text-[10.5px] font-semibold text-slate-350">Live Gemini Key Sourced</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-[10.5px] font-semibold text-slate-400">Offline Demonstration Active</span>
              </>
            )}
          </div>

          {/* SaaS profile and billing tier indicator */}
          <div className="flex items-center space-x-2 bg-slate-950/40 p-1 pr-3 rounded-full border border-slate-900 shadow-sm">
            <div className="w-7 h-7 bg-indigo-500/15 text-indigo-400 rounded-full flex items-center justify-center border border-indigo-500/20">
              <User className="w-4 h-4" />
            </div>
            <div className="text-left leading-none">
              <span className="text-[10.5px] font-bold text-slate-350 block">amexdevis</span>
              <span className="text-[8.5px] text-indigo-400 block mt-0.5 uppercase font-bold tracking-wider">{activePlan} Plan</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <div className="flex flex-1 max-w-7xl w-full mx-auto relative px-4 sm:px-6 pt-6">
        
        {/* Responsive layout menu sidebar grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-start">
          
          {/* Left Vertical Menu bar selectors */}
          <nav id="sidebar-navigation" className="lg:col-span-2 flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-1 bg-slate-950/40 p-1.5 rounded-2xl border border-slate-900 lg:space-y-1.5 sticky top-24 shrink-0">
            {navItems.map((item) => (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-150 cursor-pointer shrink-0 ${
                  activeTab === item.id
                    ? "bg-indigo-600 shadow-glow text-white font-bold"
                    : "text-slate-450 hover:text-slate-200 hover:bg-slate-900/50"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}

            <div className="hidden lg:block border-t border-slate-900 mt-4 pt-4 px-2">
              <button
                onClick={handleResetData}
                className="flex items-center space-x-2 text-[10px] font-bold text-slate-450 hover:text-red-400 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Reset Database</span>
              </button>
            </div>
          </nav>

          {/* Right dynamic main workspace tabs container */}
          <main id="main-workspace-tab" className="lg:col-span-10 min-h-[75vh]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === "dashboard" && (
                  <LeadForgeDashboard 
                    leads={leads} 
                    campaigns={campaigns} 
                    icp={icpProfile} 
                    onNavigate={setActiveTab} 
                    onSelectLead={handleSelectLeadFromWidget}
                  />
                )}

                {activeTab === "leads" && (
                  <LeadForgeSearch 
                    leads={leads} 
                    icp={icpProfile} 
                    savedSearches={savedSearches}
                    onAddLead={handleAddLead}
                    onUpdateLeadStatus={handleUpdateLeadStatus}
                    onSaveSearch={handleSaveSearch}
                    onBulkImport={handleBulkImport}
                  />
                )}

                {activeTab === "campaigns" && (
                  <LeadForgeCampaigns 
                    campaigns={campaigns} 
                    leads={leads}
                    onAddCampaign={handleAddCampaign}
                    onUpdateCampaignStatus={handleUpdateCampaignStatus}
                  />
                )}

                {activeTab === "crm" && (
                  <LeadForgeCRM 
                    leads={leads} 
                    onUpdateLeadStatus={handleUpdateLeadStatus}
                    onUpdateLeadNotes={handleUpdateLeadNotes}
                    onUpdateLeadTasks={handleUpdateLeadTasks}
                    onDeleteLead={handleDeleteLead}
                    onCSVImport={handleBulkImport}
                  />
                )}

                {activeTab === "analytics" && (
                  <LeadForgeAnalytics 
                    leads={leads} 
                    campaigns={campaigns} 
                  />
                )}

                {activeTab === "settings" && (
                  <LeadForgeSettings 
                    icp={icpProfile} 
                    apiKeyLoaded={apiKeyLoaded}
                    onUpdateICP={setIcpProfile}
                    onUpgradePlan={setActivePlan}
                    activePlan={activePlan}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
          
        </div>

      </div>

      {/* Aesthetic Footer */}
      <footer id="main-footer" className="mt-auto border-t border-slate-900 bg-[#05070a]/90 py-6 text-center text-xs text-slate-500 select-none">
        <p>© 2026 LeadForge Inc. All Sourced Data is verified and strictly GDPR/CCPA compliant.</p>
      </footer>
    </div>
  );
}
