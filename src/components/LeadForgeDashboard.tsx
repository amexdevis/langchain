import React from "react";
import { Lead, ICPProfile, Campaign } from "../types";
import { Users, FileText, Send, CheckCircle, TrendingUp, Sparkles, Sliders, ArrowUpRight, ArrowRight, Zap } from "lucide-react";
import { motion } from "motion/react";

interface DashboardProps {
  leads: Lead[];
  campaigns: Campaign[];
  icp: ICPProfile;
  onNavigate: (tab: string) => void;
  onSelectLead: (lead: Lead) => void;
}

export function LeadForgeDashboard({ leads, campaigns, icp, onNavigate, onSelectLead }: DashboardProps) {
  const topLeads = [...leads].sort((a, b) => b.score - a.score).slice(0, 4);
  const activeCampaigns = campaigns.filter(c => c.status === "Active");
  const totalLeadsCount = leads.length;
  const contactedLeadsCount = leads.filter(l => l.status !== "New").length;
  const conversionsCount = leads.filter(l => l.status === "Closed Won" || l.status === "Meeting Booked").length;

  const stats = [
    {
      label: "Leads Sourced",
      value: totalLeadsCount,
      change: "+18% this week",
      icon: <Users className="w-5 h-5 text-indigo-400" />,
      color: "from-indigo-500/15 border-indigo-500/20 text-indigo-400"
    },
    {
      label: "Campaign Delivery",
      value: campaigns.reduce((acc, c) => acc + c.sentCount, 0),
      change: "Stable sending score",
      icon: <Send className="w-5 h-5 text-violet-400" />,
      color: "from-violet-500/15 border-violet-500/20 text-violet-400"
    },
    {
      label: "Active Outreach",
      value: contactedLeadsCount,
      change: `${Math.round((contactedLeadsCount / (totalLeadsCount || 1)) * 100)}% contact rate`,
      icon: <FileText className="w-5 h-5 text-teal-400" />,
      color: "from-teal-500/15 border-teal-500/20 text-teal-400"
    },
    {
      label: "Conversions",
      value: conversionsCount,
      change: "2 opportunities won",
      icon: <CheckCircle className="w-5 h-5 text-emerald-400" />,
      color: "from-emerald-500/15 border-emerald-500/20 text-emerald-400"
    }
  ];

  const activityLog = [
    { text: "Lead Charlotte Vance enriched successfully (Score: 95)", time: "10 mins ago", type: "enrich" },
    { text: "Campaign 'Q2 Enterprise Tech Outreach' sent 14 sequences", time: "2 hrs ago", type: "campaign" },
    { text: "Lead Elena Rostova status updated to 'Meeting Booked'", time: "4 hrs ago", type: "crm" },
    { text: "API credential authorized successfully", time: "1 day ago", type: "config" },
  ];

  return (
    <div className="space-y-8 text-slate-100">
      {/* Banner / ICP Indicator */}
      <motion.div 
        id="dashboard-header-panel"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-r from-slate-950/70 to-indigo-950/20 p-6 rounded-2xl border border-slate-900/80 overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 tracking-wider">
                <Sparkles className="w-3 h-3 mr-1" /> ACTIVE ICP TARGETED
              </span>
              <span className="text-xs text-slate-700">|</span>
              <span className="text-[11px] font-mono text-slate-400">Match Efficiency Optimized</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white font-display">{icp.name}</h1>
            <p className="text-sm text-slate-400">{icp.summary}</p>
          </div>

          <button
            id="adjust-icp-btn"
            onClick={() => onNavigate("settings")}
            className="flex items-center space-x-2 px-4.5 py-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-850/80 text-xs font-semibold text-slate-250 border border-slate-800/80 transition-all duration-150 shadow-sm hover:text-white hover:border-indigo-500/30 cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            <span>Refine Target Profile</span>
          </button>
        </div>
      </motion.div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <motion.div
            id={`dashboard-stat-card-${idx}`}
            key={stat.label}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            className="flex flex-col justify-between p-5 rounded-2xl glass-panel-interactive relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{stat.label}</span>
              <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-900">
                {stat.icon}
              </div>
            </div>
            
            <div className="mt-4 space-y-1">
              <div className="text-2xl md:text-3xl font-extrabold text-white tracking-tight font-display">{stat.value}</div>
              <span className="text-[11px] font-medium text-slate-400 flex items-center">
                <TrendingUp className="w-3 h-3 text-emerald-450 mr-1" /> {stat.change}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hot Leads / Lead Score Engine List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-2">
            <div className="space-y-0.5">
              <h3 className="text-base font-bold text-white tracking-tight flex items-center font-display">
                <Zap className="w-4 h-4 text-indigo-400 mr-1.5 animate-pulse" /> High ICP Match Scoring Leads
              </h3>
              <p className="text-xs text-slate-400">AI-priority queues calculated dynamically based on fit accuracy</p>
            </div>
            
            <button
              id="dashboard-all-leads-btn"
              onClick={() => onNavigate("leads")}
              className="group flex items-center text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
            >
              <span>Sourcing Engine</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          <div className="rounded-2xl border border-slate-900/80 bg-slate-950/30 backdrop-blur-md overflow-hidden">
            <div className="divide-y divide-slate-900/80">
              {topLeads.map((lead) => (
                <div 
                  key={lead.id} 
                  id={`dashboard-lead-${lead.id}`}
                  onClick={() => onSelectLead(lead)}
                  className="p-4 hover:bg-slate-900/40 transition cursor-pointer flex items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-semibold text-white tracking-tight truncate font-display">
                        {lead.first_name} {lead.last_name}
                      </span>
                      <span className="text-xs text-slate-400 font-medium truncate">@{lead.company}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-slate-400">
                      <span>{lead.title}</span>
                      <span>•</span>
                      <span>{lead.location}</span>
                    </div>
                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {lead.tags.map((tag, i) => (
                        <span key={i} className="px-2 py-0.5 rounded text-[9px] font-medium bg-slate-900/60 text-slate-350 border border-slate-800/60">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Score circle */}
                  <div className="flex items-center space-x-3 shrink-0">
                    <div className="text-right">
                      <div className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-450 border border-emerald-500/20">
                        {lead.status}
                      </div>
                    </div>
                    <div className="relative flex items-center justify-center w-11 h-11 rounded-full border border-slate-900 bg-slate-950 font-mono">
                      <span className="text-xs font-bold text-indigo-400">{lead.score}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Operational activity feed & CTAs */}
        <div className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white tracking-tight font-display">Recent Forge Activity</h3>
            <div className="rounded-2xl border border-slate-900/80 bg-slate-950/20 backdrop-blur-md p-5 space-y-4">
              <div className="space-y-3">
                {activityLog.map((log, idx) => (
                  <div key={idx} className="flex items-start space-x-3 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0 animate-pulse" />
                    <div className="space-y-1 min-w-0">
                      <p className="text-slate-300 leading-relaxed font-sans">{log.text}</p>
                      <span className="text-[10px] text-slate-500 block font-mono">{log.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-500/20 bg-indigo-950/10 p-5 space-y-3 relative overflow-hidden shadow-glow">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl" />
            <span className="inline-flex text-[9px] font-bold text-indigo-300 bg-indigo-500/15 px-2 py-0.5 rounded border border-indigo-500/25 uppercase tracking-widest leading-none">
              Campaign QuickLaunch
            </span>
            <p className="text-xs leading-relaxed text-slate-300 font-sans">
              Need more pipeline? Run personalized cold sequences targeting decision-makers with 1 click.
            </p>
            <button
              id="dashboard-campaign-cta"
              onClick={() => onNavigate("campaigns")}
              className="flex items-center space-x-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-550 px-4 py-2.5 rounded-xl transition shadow-md w-full justify-center cursor-pointer"
            >
              <span>Build Active Campaign</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
