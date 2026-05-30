import React, { useState } from "react";
import { Campaign, Lead, OutreachStep } from "../types";
import { Send, Plus, Trash2, Mail, Users, Sparkles, ChevronRight, Play, Pause, RefreshCw, BarChart2, Radio, CheckCircle, Sliders, Settings } from "lucide-react";
import { motion } from "motion/react";

interface CampaignsProps {
  campaigns: Campaign[];
  leads: Lead[];
  onAddCampaign: (campaign: Campaign) => void;
  onUpdateCampaignStatus: (campId: string, status: Campaign["status"]) => void;
}

export function LeadForgeCampaigns({ campaigns, leads, onAddCampaign, onUpdateCampaignStatus }: CampaignsProps) {
  // Campaign creator states
  const [newCampName, setNewCampName] = useState("");
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(campaigns[0] || null);
  
  // Custom sequence copywriter inputs
  const [writerLead, setWriterLead] = useState<string>("");
  const [writerTone, setWriterTone] = useState<"Formal" | "Casual" | "Bold">("Bold");
  const [writerLoading, setWriterLoading] = useState(false);
  
  // Sending limits configurations states
  const [maxSends, setMaxSends] = useState(150);
  const [warmupRate, setWarmupRate] = useState(15);
  const [selectedTab, setSelectedTab] = useState<"builder" | "settings">("builder");

  // Temporary copy editor sequence
  const [editedSteps, setEditedSteps] = useState<OutreachStep[]>([
    { step: 1, type: "Email", subject: "Sourcing opportunities for {{company}}", body: "Hi {{first_name}},\n\nSaw you manage revenue operations at {{company}}. Many tech teams lose hours daily updating enrichment data. LeadForge automates lead-finding and customizes email sequences instantly.\n\nOpen to a brief look?\n\nBest,\n[Your Name]" },
    { step: 2, type: "LinkedIn", subject: "", body: "Hi {{first_name}}, I shared an email regarding automated CRM operations at {{company}}. Would love to check in for synergies and keep in touch!" }
  ]);

  // Handler to call Gemini email copywriter
  const handleAIGenerateCopy = async () => {
    if (!writerLead) return alert("Please specify a target Lead to personalize for.");
    const selectedObj = leads.find((l) => l.id === writerLead);
    if (!selectedObj) return;

    setWriterLoading(true);
    try {
      const response = await fetch("/api/generate-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadName: `${selectedObj.first_name} ${selectedObj.last_name}`,
          companyName: selectedObj.company,
          title: selectedObj.title,
          industry: selectedObj.industry,
          painPoints: selectedObj.notes?.[0] || "optimizing high-quality B2B response conversions",
          tone: writerTone
        })
      });

      if (response.ok) {
        const payload = await response.json();
        // Set steps
        const mappedSteps = payload.sequence.map((step: any) => ({
          step: step.step,
          type: step.type === "linkedin" ? "LinkedIn" : "Email",
          subject: step.subject || "",
          body: step.body
        }));
        setEditedSteps(mappedSteps);
      } else {
        throw new Error("Failed to write email script");
      }
    } catch (err) {
      console.error(err);
      // Fallback
      setEditedSteps([
        {
          step: 1,
          type: "Email",
          subject: `${writerTone === "Bold" ? "Disrupting Outbound Obstacles" : "Outbound Synergies"} at ${selectedObj.company}`,
          body: `Hi ${selectedObj.first_name},\n\nI was reviewing ${selectedObj.company}'s market scaling targets under your leadership as ${selectedObj.title}. Many organizations lose critical velocity searching for clean enrichment data.\n\nWe engineered LeadForge to automatically crawl and micro-personalize outbound drafts on autopilot. Would you be open to an 8-minute demonstration this coming Wednesday?\n\nBest,\n[Your Name]\nLeadForge`
        },
        {
          step: 2,
          type: "LinkedIn",
          subject: "",
          body: `Hi ${selectedObj.first_name}! Sent over an email regarding ${selectedObj.company}'s revenue discovery setup. Would love to sync up here as well!`
        }
      ]);
    } finally {
      setWriterLoading(false);
    }
  };

  const handleCreateCampaign = () => {
    if (!newCampName.trim()) return;
    const newCamp: Campaign = {
      id: `camp_${Date.now()}`,
      name: newCampName,
      status: "Draft",
      leadCount: 0,
      sentCount: 0,
      openCount: 0,
      replyCount: 0,
      steps: [...editedSteps],
      created_at: new Date().toISOString()
    };
    onAddCampaign(newCamp);
    setSelectedCampaign(newCamp);
    setNewCampName("");
  };

  const addStep = () => {
    setEditedSteps((prev) => [
      ...prev,
      { step: prev.length + 1, type: "Email", subject: "Follow up thoughts", body: "Hi {{first_name}},\n\nWanted to circle back regarding my previous note...\n\nBest,\n[Your Name]" }
    ]);
  };

  const deleteStep = (index: number) => {
    setEditedSteps((prev) => prev.filter((_, idx) => idx !== index).map((step, idx) => ({ ...step, step: idx + 1 })));
  };

  const handleStepEdit = (index: number, key: "subject" | "body" | "type", value: string) => {
    setEditedSteps((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [key]: value };
      return copy;
    });
  };

  // Funnel calculations
  const calculateRate = (rate: number, total: number) => {
    if (!total) return "0%";
    return `${Math.round((rate / total) * 100)}%`;
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-5">
        <div className="space-y-0.5">
          <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight flex items-center">
            <Send className="w-5 h-5 text-indigo-400 mr-2" /> Campaign Outreach Manager
          </h1>
          <p className="text-xs text-slate-400">Design multi-step drip outbounds, toggle automation warm-up nodes, and deploy personalized copywriting streams.</p>
        </div>

        {/* Campaign quick creation */}
        <div className="flex items-center space-x-2.5">
          <input
            id="new-campaign-name-input"
            type="text"
            value={newCampName}
            onChange={(e) => setNewCampName(e.target.value)}
            placeholder="New Campaign Title"
            className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1.5 focus:ring-indigo-500/50 text-xs w-48 sm:w-56"
          />
          <button
            id="create-campaign-btn"
            onClick={handleCreateCampaign}
            disabled={!newCampName.trim()}
            className="flex items-center space-x-1.5 px-4.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-550 text-white transition disabled:opacity-50 disabled:cursor-not-allowed text-center shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Campaign</span>
          </button>
        </div>
      </div>

      {/* Campaigns list cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {campaigns.map((camp) => (
          <div
            key={camp.id}
            id={`campaign-card-${camp.id}`}
            onClick={() => {
              setSelectedCampaign(camp);
              setEditedSteps([...camp.steps]);
            }}
            className={`p-5 rounded-2xl border transition-all duration-150 cursor-pointer flex flex-col justify-between h-42 ${
              selectedCampaign?.id === camp.id
                ? "bg-indigo-950/20 border-indigo-500 shadow-glow"
                : "border-slate-900 bg-slate-950/20 hover:border-slate-800"
            }`}
          >
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-sm tracking-tight text-white truncate">{camp.name}</h3>
                <span className={`px-2 py-0.5 rounded text-[9px] font-semibold border ${
                  camp.status === "Active"
                    ? "bg-emerald-500/10 text-emerald-450 border-emerald-500/20"
                    : camp.status === "Draft"
                    ? "bg-slate-800 text-slate-400 border-slate-700"
                    : "bg-amber-500/10 text-amber-450 border-amber-500/20"
                }`}>
                  {camp.status}
                </span>
              </div>
              <span className="text-[10px] text-slate-500 block">Sourced: {camp.leadCount} matching leads</span>
            </div>

            {/* Funnel delivery indicators */}
            <div className="grid grid-cols-3 gap-2 py-2 border-t border-b border-slate-850/80 my-2 text-center bg-slate-950/20 rounded-lg p-2">
              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-550 font-semibold uppercase font-sans">Sent</span>
                <div className="text-xs font-bold text-slate-200">{camp.sentCount}</div>
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-550 font-semibold uppercase font-sans">Open Rate</span>
                <div className="text-xs font-bold text-slate-200">{calculateRate(camp.openCount, camp.sentCount)}</div>
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-550 font-semibold uppercase font-sans">Reply Rate</span>
                <div className="text-xs font-bold text-indigo-400">{calculateRate(camp.replyCount, camp.sentCount)}</div>
              </div>
            </div>

            {/* Campaign control handles */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] text-slate-550 font-medium font-mono">{camp.steps.length} touchpoint steps</span>
              
              <div className="flex space-x-1.5" onClick={(e) => e.stopPropagation()}>
                {camp.status !== "Active" ? (
                  <button
                    id={`play-campaign-${camp.id}`}
                    onClick={() => onUpdateCampaignStatus(camp.id, "Active")}
                    className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-emerald-400 border border-slate-850 hover:border-emerald-500/20 transition flex items-center space-x-1"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span className="text-[10px] font-bold">Launch</span>
                  </button>
                ) : (
                  <button
                    id={`pause-campaign-${camp.id}`}
                    onClick={() => onUpdateCampaignStatus(camp.id, "Paused")}
                    className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-amber-400 border border-slate-850 hover:border-amber-500/20 transition flex items-center space-x-1"
                  >
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    <span className="text-[10px] font-bold">Pause</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Editor & AI copywriting workspace split */}
      {selectedCampaign && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left panel: Sequence timeline builder */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-850 pb-3">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-white tracking-tight flex items-center">
                  <Sliders className="w-4 h-4 mr-1.5 text-indigo-400" /> Sequence Drip builder
                </span>
                <span className="text-xs text-slate-500">|</span>
                <span className="text-xs text-slate-400 font-semibold truncate max-w-[200px]">{selectedCampaign.name}</span>
              </div>

              {/* View toggle tabs */}
              <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-lg border border-slate-850">
                <button
                  id="tab-builder-btn"
                  onClick={() => setSelectedTab("builder")}
                  className={`px-3 py-1 rounded text-[10px] font-bold transition ${
                    selectedTab === "builder" ? "bg-slate-900 text-white" : "text-slate-450"
                  }`}
                >
                  Steps Editor
                </button>
                <button
                  id="tab-settings-btn"
                  onClick={() => setSelectedTab("settings")}
                  className={`px-3 py-1 rounded text-[10px] font-bold transition flex items-center space-x-1 ${
                    selectedTab === "settings" ? "bg-slate-900 text-purple-400" : "text-slate-450"
                  }`}
                >
                  <Settings className="w-3 h-3" />
                  <span>Limits Node</span>
                </button>
              </div>
            </div>

            {selectedTab === "builder" ? (
              <div className="space-y-4">
                {editedSteps.map((step, idx) => (
                  <motion.div
                    key={idx}
                    id={`sequence-step-group-${idx}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 rounded-2xl bg-slate-900 border border-slate-800/80 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-slate-850 pb-3">
                      <div className="flex items-center space-x-3.5">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-950 border border-slate-850 font-mono text-xs font-bold text-indigo-400">
                          {step.step}
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-white tracking-tight">Outbound Touchpoint</span>
                          <span className="text-[10px] text-slate-500 block">Deploy node sequence delay: +3 Days</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <select
                          id={`step-type-select-${idx}`}
                          value={step.type}
                          onChange={(e) => handleStepEdit(idx, "type", e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-850 text-[10px] font-bold text-slate-300"
                        >
                          <option value="Email">Email Drip</option>
                          <option value="LinkedIn">LinkedIn DM</option>
                        </select>
                        <button
                          id={`delete-step-btn-${idx}`}
                          onClick={() => deleteStep(idx)}
                          className="p-1.5 rounded-lg bg-slate-950 hover:bg-red-950/20 border border-slate-850 hover:border-red-900/40 text-slate-400 hover:text-red-400 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {step.type === "Email" && (
                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Subject Line</label>
                          <input
                            id={`step-subject-input-${idx}`}
                            type="text"
                            value={step.subject}
                            onChange={(e) => handleStepEdit(idx, "subject", e.target.value)}
                            placeholder="Outreach subject..."
                            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 text-slate-250 text-xs focus:ring-1.5 focus:ring-indigo-500"
                          />
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-550 uppercase tracking-wider">
                          <label>Personalized Message Body</label>
                          <span className="font-mono text-[9px] text-slate-600">Tokens Allowed: {"{{first_name}}"}, {"{{company}}"}, {"{{pain_point}}"}</span>
                        </div>
                        <textarea
                          id={`step-body-textarea-${idx}`}
                          value={step.body}
                          onChange={(e) => handleStepEdit(idx, "body", e.target.value)}
                          className="w-full h-34 p-3.5 rounded-xl bg-slate-950 border border-slate-850 text-slate-300 text-xs font-sans leading-relaxed resize-none focus:ring-1.5 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}

                <button
                  id="add-sequence-step-btn"
                  onClick={addStep}
                  className="flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-850 border-dashed text-xs text-slate-400 hover:text-indigo-400 hover:border-indigo-500/40 transition w-full"
                >
                  <Plus className="w-4 h-4" />
                  <span>Insert Next Drip Touchpoint</span>
                </button>
              </div>
            ) : (
              // Settings Configuration view
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800/80 space-y-5 text-xs text-slate-300">
                <h3 className="text-sm font-semibold text-white">Campaign Scheduler & Queue Parameters</h3>
                <p className="text-slate-400 leading-relaxed font-sans">Toggle warm-up parameters to dynamically increment delivery amounts and avoid standard email domain spam filters.</p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Daily Outbound Threshold</label>
                    <input
                      id="campaign-max-sends-input"
                      type="number"
                      value={maxSends}
                      onChange={(e) => setMaxSends(parseInt(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 text-slate-200"
                    />
                    <span className="text-[10px] text-slate-500">Max sequences dispatched per day</span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Active Warm-up Node</label>
                    <input
                      id="campaign-warmup-rate-input"
                      type="number"
                      value={warmupRate}
                      onChange={(e) => setWarmupRate(parseInt(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 text-slate-200"
                    />
                    <span className="text-[10px] text-slate-500">Auto increment size daily: +{warmupRate}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-850 rounded-xl">
                  <div className="space-y-0.5">
                    <span className="text-[11px] text-white font-bold block">Smart Send Intervals</span>
                    <span className="text-[10px] text-slate-500">Crawl and execute drips sequentially with unique delay patterns.</span>
                  </div>
                  <span className="font-semibold text-emerald-450 text-[10px] bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded uppercase tracking-wide">
                    Opt-In Active
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Right panel: AI Copywriting helper */}
          <div className="lg:col-span-5 border border-slate-800/80 bg-slate-900 rounded-2xl p-5 space-y-5">
            <div className="space-y-1">
              <span className="text-xs font-bold text-white tracking-tight flex items-center">
                <Sparkles className="w-4 h-4 mr-1.5 text-indigo-400" /> AI Personalization Copywriter
              </span>
              <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                Instruct Gemini to crawl enrichment matrices and compose cold sequencing copies with custom tones.
              </p>
            </div>

            <div className="space-y-4 pt-1">
              {/* Select Target Prospect */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Target Lead Profile</label>
                <select
                  id="writer-lead-select"
                  value={writerLead}
                  onChange={(e) => setWriterLead(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-800 bg-slate-950 text-slate-200 rounded-xl text-xs"
                >
                  <option value="">Choose a CRM Lead...</option>
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.first_name} {l.last_name} (@{l.company})
                    </option>
                  ))}
                </select>
              </div>

              {/* Choose Tone */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Copywriting Resonance Tone</label>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  {["Bold", "Casual", "Formal"].map((tone) => (
                    <button
                      key={tone}
                      id={`select-tone-btn-${tone}`}
                      onClick={() => setWriterTone(tone as any)}
                      className={`py-1.5 rounded-lg border transition duration-200 ${
                        writerTone === tone
                          ? "bg-slate-950 border-indigo-500 text-indigo-400 font-bold"
                          : "bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-450"
                      }`}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>

              <button
                id="generate-outreach-copy-btn"
                disabled={writerLoading || !writerLead}
                onClick={handleAIGenerateCopy}
                className="flex items-center justify-center space-x-1.5 px-4.5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-550 hover:to-purple-550 text-white transition w-full shadow-md hover:scale-[1.01] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {writerLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={3} />
                    <span>Gemini composing scripts...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-zinc-200" />
                    <span>Generate Tailored Sequences</span>
                  </>
                )}
              </button>
            </div>

            {/* Help guidelines */}
            <div className="p-3.5 bg-slate-950/40 border border-slate-850 rounded-2xl flex items-start space-x-2.5 text-[11px] leading-relaxed text-slate-400">
              <span className="text-amber-500 font-bold pt-0.5">TIP:</span>
              <p>
                Dynamic templates replace tags such as <span className="text-indigo-400">{"{{first_name}}"}</span> and <span className="text-indigo-400">{"{{company}}"}</span> with real values on final deployment sends automatically.
              </p>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
