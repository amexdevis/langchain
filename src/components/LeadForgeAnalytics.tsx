import React from "react";
import { Campaign, Lead } from "../types";
import { BarChart2, TrendingUp, Download, PieChart, Info, RefreshCw, Send, CheckCircle, Mail, HelpCircle } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";
import { motion } from "motion/react";

interface AnalyticsProps {
  leads: Lead[];
  campaigns: Campaign[];
}

export function LeadForgeAnalytics({ leads, campaigns }: AnalyticsProps) {
  
  // 1. Leads over time mock plot data
  const leadGenerationData = [
    { date: "May 24", leads: 4 },
    { date: "May 25", leads: 8 },
    { date: "May 26", leads: 14 },
    { date: "May 27", leads: 22 },
    { date: "May 28", leads: 31 },
    { date: "May 29", leads: 45 },
    { date: "May 30", leads: leads.length }
  ];

  // 2. Campaign conversions plot data
  const campaignPerformanceData = campaigns.map((c) => ({
    name: c.name.slice(0, 16) + "...",
    Sent: c.sentCount,
    Opened: c.openCount,
    Replied: c.replyCount
  }));

  // 3. Simple aggregate statistics calculations
  const totalSent = campaigns.reduce((acc, c) => acc + c.sentCount, 0);
  const totalOpened = campaigns.reduce((acc, c) => acc + c.openCount, 0);
  const totalReplied = campaigns.reduce((acc, c) => acc + c.replyCount, 0);

  const avgOpenRate = totalSent ? Math.round((totalOpened / totalSent) * 100) : 0;
  const avgReplyRate = totalSent ? Math.round((totalReplied / totalSent) * 100) : 0;

  const funnelData = [
    { stage: "Sourced Prospects", count: leads.length, color: "#6366f1" },
    { stage: "Drips Dispatched", count: totalSent, color: "#8b5cf6" },
    { stage: "Outreach Opened", count: totalOpened, color: "#ec4899" },
    { stage: "Outreach Replied", count: totalReplied, color: "#14b8a6" }
  ];

  // Simulator for CSV summaries
  const handleDownloadPDF = () => {
    alert("Compiling comprehensive analytics dashboard into vector PDF... Download will execute momentarily.");
  };

  return (
    <div className="space-y-6 pb-20 text-slate-100">
      
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-5">
        <div className="space-y-0.5">
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center">
            <BarChart2 className="w-5 h-5 text-indigo-400 mr-2" /> Analytics & Reporting Suite
          </h1>
          <p className="text-xs text-slate-400">Review real-time conversions, campaign performance rates, and download structured reporting decks.</p>
        </div>

        <button
          id="download-pdf-report-btn"
          onClick={handleDownloadPDF}
          className="flex items-center space-x-1.5 px-4.5 py-2 rounded-xl text-xs font-bold bg-slate-850 hover:bg-slate-750 text-slate-100 border border-slate-770 transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download PDF Report</span>
        </button>
      </div>

      {/* Grid Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-slate-950/25 backdrop-blur-md border border-slate-900 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-550">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Outbounds Dispatched</span>
            <Send className="w-4 h-4 text-indigo-450" />
          </div>
          <div className="text-2xl md:text-3xl font-extrabold text-white font-mono">{totalSent}</div>
          <span className="text-[10px] text-slate-500 flex items-center">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-450 mr-1" /> Active domain sending
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-950/25 backdrop-blur-md border border-slate-900 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-550">
            <span className="text-[10px] font-bold uppercase tracking-wider">Average Open Rate</span>
            <Mail className="w-4 h-4 text-violet-455" />
          </div>
          <div className="text-2xl md:text-3xl font-extrabold text-white font-mono">{avgOpenRate}%</div>
          <span className="text-[10px] text-indigo-400 font-semibold">Industry benchmark: 42%</span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-950/25 backdrop-blur-md border border-slate-900 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-550">
            <span className="text-[10px] font-bold uppercase tracking-wider">Average Reply Rate</span>
            <CheckCircle className="w-4 h-4 text-teal-450" />
          </div>
          <div className="text-2xl md:text-3xl font-extrabold text-indigo-400 font-mono">{avgReplyRate}%</div>
          <span className="text-[10px] text-emerald-450 font-bold">Excellent fit conversion index</span>
        </div>
      </div>

      {/* Visual Workspace charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left: Sourcing growth over time Area plot */}
        <div className="bg-slate-950/25 backdrop-blur-md border border-slate-900 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white tracking-tight font-display">Leads Generated Over Time</span>
            <span className="text-[10px] text-slate-500 font-semibold font-mono">Real-time Sourced Track</span>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={leadGenerationData} margin={{ top: 0, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="leadsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#161f36" vertical={false} />
                <XAxis dataKey="date" stroke="#475569" fontSize={11} tickLine={false} />
                <YAxis stroke="#475569" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#05070a", borderColor: "#161f36", color: "#f3f4f6", borderRadius: "12px" }} />
                <Area type="monotone" dataKey="leads" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#leadsGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Campaigns conversion levels Bar plot */}
        <div className="bg-slate-950/25 backdrop-blur-md border border-slate-900 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white tracking-tight font-display">Campaign Conversion Performance</span>
            <span className="text-[10px] text-slate-500 font-semibold font-mono">Drip metrics compare</span>
          </div>

          <div className="h-64 w-full pt-4">
            {campaignPerformanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={campaignPerformanceData} margin={{ top: 0, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#161f36" vertical={false} />
                  <XAxis dataKey="name" stroke="#475569" fontSize={10} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={11} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: "#05070a", borderColor: "#161f36", borderRadius: "12px" }} />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: "11px", color: "#64748b" }} />
                  <Bar dataKey="Sent" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Opened" fill="#ec4899" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Replied" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-550">Run campaign outbounds to populate analysis databases.</div>
            )}
          </div>
        </div>

        {/* Funnel conversion tracking levels */}
        <div className="bg-slate-950/25 backdrop-blur-md border border-slate-900 rounded-2xl p-5 space-y-4 lg:col-span-2 shadow-sm">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-white tracking-tight font-display">Conversion Funnel Stages</h3>
            <p className="text-xs text-slate-400 font-sans">Track leakage rates across all sourced databases down to closed opportunity pipelines</p>
          </div>

          <div className="space-y-3.5 pt-2">
            {funnelData.map((item, idx) => {
              const prevItem = funnelData[0];
              const ratio = prevItem.count ? Math.round((item.count / prevItem.count) * 100) : 0;
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-350">{item.stage}</span>
                    <div className="space-x-2 font-mono text-slate-450">
                      <span className="font-bold text-white">{item.count}</span>
                      {idx > 0 && (
                        <span>({ratio}% conversion)</span>
                      )}
                    </div>
                  </div>
                  <div className="h-2.5 w-full bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${ratio || 100}%`, backgroundColor: item.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
