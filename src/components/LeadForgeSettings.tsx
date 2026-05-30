import React, { useState } from "react";
import { ICPProfile } from "../types";
import { Sliders, CreditCard, ShieldCheck, Users, ToggleLeft, Key, Sparkles, AlertCircle, CheckCircle, HelpCircle, Loader } from "lucide-react";

interface SettingsProps {
  icp: ICPProfile;
  apiKeyLoaded: boolean;
  onUpdateICP: (icp: ICPProfile) => void;
  onUpgradePlan: (plan: string) => void;
  activePlan: string;
}

export function LeadForgeSettings({ icp, apiKeyLoaded, onUpdateICP, onUpgradePlan, activePlan }: SettingsProps) {
  // ICP Config Inputs
  const [icpName, setIcpName] = useState(icp.name);
  const [icpSize, setIcpSize] = useState(icp.company_size);
  const [icpRevenue, setIcpRevenue] = useState(icp.revenue_range);
  const [icpGeo, setIcpGeo] = useState(icp.geo);
  
  // Custom states
  const [members, setMembers] = useState(["amexdevis@gmail.com", "collaborator.1@leadforge.co"]);
  const [newMember, setNewMember] = useState("");
  const [integrationHubspot, setIntegrationHubspot] = useState(true);
  const [integrationSalesforce, setIntegrationSalesforce] = useState(false);
  const [integrationZapier, setIntegrationZapier] = useState(true);

  const handleUpdateICP = () => {
    onUpdateICP({
      ...icp,
      name: icpName,
      company_size: icpSize,
      revenue_range: icpRevenue,
      geo: icpGeo
    });
    alert("Target Ideal Customer Profile updated successfully!");
  };

  const handleAddMember = () => {
    if (!newMember.trim() || !newMember.includes("@")) return;
    setMembers([...members, newMember.trim()]);
    setNewMember("");
  };

  const handleRemoveMember = (idx: number) => {
    setMembers(members.filter((_, i) => i !== idx));
  };

  const pricingPlans = [
    {
      name: "Starter",
      usd: 49,
      perKs: "500",
      seats: 1,
      features: ["Lead Search", "Basic enrichment", "CSV exports"]
    },
    {
      name: "Growth",
      usd: 149,
      perKs: "2,500",
      seats: 3,
      features: ["All Starter features", "AI Scoring Grade", "AI outreach copywriter", "Campaign manager", "CRM Integrations"]
    },
    {
      name: "Pro",
      usd: 399,
      perKs: "10,000",
      seats: 10,
      features: ["All Growth features", "AI smart lead suggestions", "Priority support nodes", "White-label reporting", "Zapier integration"]
    }
  ];

  return (
    <div className="space-y-8 pb-20 text-slate-100">
      
      {/* Top Header Row */}
      <div className="border-b border-slate-850 pb-5">
        <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center">
          <Sliders className="w-5 h-5 text-indigo-400 mr-2" /> Forge Platform Settings & Billing
        </h1>
        <p className="text-xs text-slate-400">Configure corporate targets parameters, assign user seats permissions, link integrations, and review SaaS subscriptions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: ICP and Integrations */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section 1: Target customer parameters */}
          <div className="p-5 bg-slate-950/25 backdrop-blur-md border border-slate-900 rounded-2xl space-y-4 shadow-sm">
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center">
              <Sparkles className="w-4 h-4 text-indigo-400 mr-2" /> Global Ideal Customer Profile (ICP) Criteria
            </h3>
            
            <div className="grid grid-cols-2 gap-4 text-xs font-sans">
              <div className="space-y-1.5 col-span-2">
                <label className="text-[10px] font-bold text-slate-550 uppercase tracking-widest">ICP Naming Template</label>
                <input
                  type="text"
                  value={icpName}
                  onChange={(e) => setIcpName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 text-slate-200 focus:ring-1.5 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-550 uppercase tracking-widest">Workforce Headcount Threshold</label>
                <input
                  type="text"
                  value={icpSize}
                  onChange={(e) => setIcpSize(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 text-slate-200 focus:ring-1.5 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-550 uppercase tracking-widest">Revenue Range Bracket</label>
                <input
                  type="text"
                  value={icpRevenue}
                  onChange={(e) => setIcpRevenue(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 text-slate-200 focus:ring-1.5 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1.5 col-span-2">
                <label className="text-[10px] font-bold text-slate-550 uppercase tracking-widest">Target Regions & Geographics</label>
                <input
                  type="text"
                  value={icpGeo}
                  onChange={(e) => setIcpGeo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 text-slate-200 focus:ring-1.5 focus:ring-indigo-500"
                />
              </div>
            </div>

            <button
              id="update-icp-settings-btn"
              onClick={handleUpdateICP}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-550 transition shadow-md cursor-pointer"
            >
              Update Sourcing Criteria
            </button>
          </div>

          {/* Section 2: Integrations switches */}
          <div className="p-5 bg-slate-950/25 backdrop-blur-md border border-slate-900 rounded-2xl space-y-4 shadow-sm">
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center">
              <ToggleLeft className="w-4 h-4 text-indigo-400 mr-2" strokeWidth={2.5} /> CRM & Pipeline Automations
            </h3>
            <p className="text-xs text-slate-400 font-sans">Toggle automated webhook dispatches to sync leads successfully qualified in LeadForge into external systems.</p>

            <div className="space-y-3.5 pt-1 text-xs font-sans">
              <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-850">
                <div className="space-y-0.5">
                  <span className="font-semibold text-slate-200 block">HubSpot CRM Integration</span>
                  <span className="text-[10px] text-slate-500">Automatically push 'Meeting Booked' leads to deals pipelines</span>
                </div>
                <input
                  id="hubspot-toggle"
                  type="checkbox"
                  checked={integrationHubspot}
                  onChange={(e) => setIntegrationHubspot(e.target.checked)}
                  className="rounded border-slate-800 bg-slate-950 text-indigo-500 focus:ring-0 w-4 h-4 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-850">
                <div className="space-y-0.5">
                  <span className="font-semibold text-slate-200 block">Salesforce Sales Cloud</span>
                  <span className="text-[10px] text-slate-500">Sync contact list entities for marketing assignments</span>
                </div>
                <input
                  id="salesforce-toggle"
                  type="checkbox"
                  checked={integrationSalesforce}
                  onChange={(e) => setIntegrationSalesforce(e.target.checked)}
                  className="rounded border-slate-800 bg-slate-950 text-indigo-500 focus:ring-0 w-4 h-4 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-850">
                <div className="space-y-0.5">
                  <span className="font-semibold text-slate-200 block">Zapier & Make webhooks</span>
                  <span className="text-[10px] text-slate-500">Dispatch JSON events triggers directly to automation routes</span>
                </div>
                <input
                  id="zapier-toggle"
                  type="checkbox"
                  checked={integrationZapier}
                  onChange={(e) => setIntegrationZapier(e.target.checked)}
                  className="rounded border-slate-800 bg-slate-950 text-indigo-500 focus:ring-0 w-4 h-4 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Section 3: SaaS Stripe plans subscription options */}
          <div className="p-5 bg-slate-950/25 backdrop-blur-md border border-slate-900 rounded-2xl space-y-4 shadow-sm">
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center">
              <CreditCard className="w-4 h-4 text-indigo-400 mr-2" /> Global Billing & Membership Plans
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-sans text-xs">
              {pricingPlans.map((plan) => (
                <div
                  key={plan.name}
                  id={`pricing-plan-${plan.name.toLowerCase()}`}
                  className={`p-4 rounded-xl border flex flex-col justify-between space-y-4 ${
                    activePlan === plan.name
                      ? "bg-indigo-950/20 border-indigo-500"
                      : "bg-slate-950/60 border-slate-850"
                  }`}
                >
                  <div className="space-y-1.5">
                    <span className="font-bold text-sm text-white block">{plan.name}</span>
                    <div className="space-x-1 flex items-baseline">
                      <span className="text-2xl font-extrabold text-white">${plan.usd}</span>
                      <span className="text-[10px] text-slate-550">/month</span>
                    </div>
                    <span className="text-[10px] text-indigo-300 block font-semibold">{plan.perKs} lead credits / mo</span>
                  </div>

                  <ul className="space-y-1.5 text-[10.5px] text-slate-400 flex-1">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-start">
                        <CheckCircle className="w-3 h-3 text-indigo-400 mr-1.5 mt-0.5 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    id={`upgrade-to-${plan.name.toLowerCase()}`}
                    onClick={() => {
                      onUpgradePlan(plan.name);
                      alert(`Initiating Stripe checkout handles for requested ${plan.name} Tier...`);
                    }}
                    disabled={activePlan === plan.name}
                    className={`w-full py-1.5 text-center rounded-lg text-[10.5px] font-bold transition duration-200 ${
                      activePlan === plan.name
                        ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 cursor-default"
                        : "bg-indigo-600 hover:bg-indigo-550 text-white shadow"
                    }`}
                  >
                    {activePlan === plan.name ? "Current Active" : `Get ${plan.name}`}
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Key Secrets & Teams list */}
        <div className="space-y-6">
          
          {/* Section 4: Secure Key Secrets Warning panel */}
          <div className="p-5 bg-slate-950/25 backdrop-blur-md border border-slate-900 rounded-2xl space-y-3.5 shadow-sm">
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center">
              <Key className="w-4 h-4 text-indigo-400 mr-2" /> API Secrets & Key Sockets
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 bg-slate-950 border border-slate-850 rounded-xl">
                <span className="text-[11px] text-slate-300">Gemini Key Service</span>
                {apiKeyLoaded ? (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-450 border border-emerald-500/20">
                    <ShieldCheck className="w-3 h-3 mr-1" /> ACTIVE
                  </span>
                ) : (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-450 border border-amber-500/20">
                    <AlertCircle className="w-3 h-3 mr-1" /> OFFLINE MOCKED
                  </span>
                )}
              </div>

              <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-1 text-[10.5px] text-slate-450 font-sans leading-relaxed">
                <span className="text-[9.5px] font-bold text-slate-500 uppercase block tracking-wider mb-0.5">Key Handling Notice</span>
                <p>
                  To secure credentials, LeadForge runs all Gemini queries server-side within the Express backend. This protects key headers from exposure in browser source streams.
                </p>
                <p className="pt-1.5 border-t border-slate-900 mt-1.5 text-slate-500">
                  Configure keys inside your host container config files or using the Secrets panel in AI Studio dashboard.
                </p>
              </div>
            </div>
          </div>

          {/* Section 5: User seats allocation permissions list */}
          <div className="p-5 bg-slate-950/25 backdrop-blur-md border border-slate-900 rounded-2xl space-y-4 shadow-sm">
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center">
              <Users className="w-4 h-4 text-indigo-400 mr-2" /> Team Members & Seat Allocations
            </h3>
            
            <div className="flex items-center justify-between text-xs py-2 border-t border-b border-slate-850">
              <span className="text-slate-500">Seat Utilization</span>
              <span className="font-bold text-white font-mono">{members.length} / 5 Assigned</span>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {members.map((member, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-900 text-xs text-slate-350">
                  <span className="truncate mr-2 font-mono text-[11px]">{member}</span>
                  {idx > 0 && (
                    <button
                      onClick={() => handleRemoveMember(idx)}
                      className="text-xs text-red-400 hover:text-red-300 transition"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="space-y-1.5 pt-1 text-xs">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Invite Team Collaborator</label>
              <div className="flex space-x-2">
                <input
                  id="invite-member-input"
                  type="email"
                  value={newMember}
                  onChange={(e) => setNewMember(e.target.value)}
                  placeholder="collaborator@company.com"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 text-slate-200 text-xs"
                />
                <button
                  id="invite-member-btn"
                  onClick={handleAddMember}
                  disabled={!newMember.trim() || !newMember.includes("@")}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-550 transition disabled:opacity-50 shrink-0 cursor-pointer"
                >
                  Invite
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
