import React, { useState } from "react";
import { Lead } from "../types";
import { PlusCircle, Trash2, Calendar, CheckSquare, Plus, CheckCircle2, ListFilter, ClipboardList, Clock, ArrowRight, UserCheck, Search, Tag, Upload } from "lucide-react";
import { motion } from "motion/react";

interface CRMProps {
  leads: Lead[];
  onUpdateLeadStatus: (id: string, stage: Lead["status"]) => void;
  onUpdateLeadNotes: (id: string, notes: string[]) => void;
  onUpdateLeadTasks: (id: string, tasks: string[]) => void;
  onDeleteLead: (id: string) => void;
  onCSVImport: (leads: Lead[]) => void;
}

export function LeadForgeCRM({ leads, onUpdateLeadStatus, onUpdateLeadNotes, onUpdateLeadTasks, onDeleteLead, onCSVImport }: CRMProps) {
  // Active Lead inside detail panel
  const [activeLead, setActiveLead] = useState<Lead | null>(leads[0] || null);
  const [newNote, setNewNote] = useState("");
  const [newTask, setNewTask] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // CSV parsing state
  const [csvRaw, setCsvRaw] = useState("");
  const [showImportModal, setShowImportModal] = useState(false);

  const pipelineStages: Lead["status"][] = ["New", "Contacted", "In Discovery", "Meeting Booked", "Closed Won"];

  const getLeadsByStage = (stage: Lead["status"]) => {
    return leads.filter((l) => {
      const matchSearch = searchQuery
        ? l.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          l.last_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          l.company.toLowerCase().includes(searchQuery.toLowerCase())
        : true;
      return l.status === stage && matchSearch;
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, stage: Lead["status"]) => {
    const leadId = e.dataTransfer.getData("text/plain");
    if (leadId) {
      onUpdateLeadStatus(leadId, stage);
      // update active lead if matches
      if (activeLead && activeLead.id === leadId) {
        setActiveLead((prev) => prev ? { ...prev, status: stage } : null);
      }
    }
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData("text/plain", id);
  };

  const handleAddNote = () => {
    if (!activeLead || !newNote.trim()) return;
    const notesCopy = [...(activeLead.notes || [])];
    notesCopy.unshift(newNote);
    onUpdateLeadNotes(activeLead.id, notesCopy);
    setActiveLead((prev) => prev ? { ...prev, notes: notesCopy } : null);
    setNewNote("");
  };

  const handleAddTask = () => {
    if (!activeLead || !newTask.trim()) return;
    const tasksCopy = [...(activeLead.tasks || [])];
    tasksCopy.push(newTask);
    onUpdateLeadTasks(activeLead.id, tasksCopy);
    setActiveLead((prev) => prev ? { ...prev, tasks: tasksCopy } : null);
    setNewTask("");
  };

  const handleToggleTask = (taskIndex: number) => {
    if (!activeLead) return;
    const tasksCopy = [...(activeLead.tasks || [])];
    // Simply delete task upon click or toggle format
    tasksCopy.splice(taskIndex, 1);
    onUpdateLeadTasks(activeLead.id, tasksCopy);
    setActiveLead((prev) => prev ? { ...prev, tasks: tasksCopy } : null);
  };

  // CSV Parsing simulation
  const handleCSVSubmit = () => {
    if (!csvRaw.trim()) return;
    const rows = csvRaw.split("\n");
    const newLeads: Lead[] = [];
    
    // Very simple CSV parsing
    // Header format expected: first_name,last_name,email,company,title,industry,location
    rows.forEach((row, idx) => {
      if (idx === 0 || !row.trim()) return; // skip header
      const cols = row.split(",").map((c) => c.trim());
      if (cols.length < 4) return;
      newLeads.push({
        id: `csv_imp_${Date.now()}_${idx}`,
        first_name: cols[0] || "Prospect",
        last_name: cols[1] || `Lead #${idx}`,
        email: cols[2] || "info@domain.com",
        phone: cols[6] || "+1 (555) 010-0909",
        company: cols[3] || "Import Co",
        title: cols[4] || "Manager",
        industry: cols[5] || "Technology",
        location: cols[7] || "United States",
        score: 75,
        enrichment_data: {
          funding: "Self-Funded",
          techStack: "Google Workspace, Tailwind CSS",
          headcount: "10-50 employees",
          revenue: "$1M ARR"
        },
        tags: ["CSV Import"],
        status: "New",
        notes: [],
        tasks: [],
        created_at: new Date().toISOString()
      });
    });

    if (newLeads.length) {
      onCSVImport(newLeads);
      alert(`Successfully imported ${newLeads.length} leads!`);
      setActiveLead(newLeads[0]);
    }
    setCsvRaw("");
    setShowImportModal(false);
  };

  return (
    <div className="space-y-6 pb-20 text-slate-100">
      
      {/* Top action row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-850 pb-5">
        <div className="space-y-0.5">
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center">
            <ClipboardList className="w-5 h-5 text-indigo-400 mr-2" /> Pipeline Database & CRM
          </h1>
          <p className="text-xs text-slate-400">Manage pipeline stages via drag-and-drop Kanban arrays, add task checkpoints, and record historical prospect logs.</p>
        </div>

        <div className="flex items-center space-x-2.5">
          {/* Sourcing bar search */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-600" />
            <input
              id="crm-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by name/company..."
              className="pl-9 pr-3 py-2 border border-slate-800 bg-slate-900 text-slate-200 placeholder-slate-650 rounded-xl focus:outline-none focus:ring-1.5 focus:ring-indigo-500/50 text-xs w-48 sm:w-56"
            />
          </div>

          <button
            id="open-csv-import-modal-btn"
            onClick={() => setShowImportModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 transition cursor-pointer hover:text-white"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import CSV</span>
          </button>
        </div>
      </div>

      {/* Kanban Board Container */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
        {pipelineStages.map((stage) => {
          const stageLeads = getLeadsByStage(stage);
          return (
            <div
              key={stage}
              id={`kanban-column-${stage.replace(" ", "-")}`}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, stage)}
              className="bg-slate-950/25 backdrop-blur-md p-4 rounded-2xl border border-slate-900 flex flex-col h-[480px] min-w-[200px] shadow-sm"
            >
              {/* Column header */}
              <div className="flex items-center justify-between border-b border-slate-900 pb-2.5 mb-3 select-none">
                <span className="text-xs font-bold text-slate-350 uppercase tracking-wider font-display">{stage}</span>
                <span className="font-mono text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 rounded leading-none">
                  {stageLeads.length}
                </span>
              </div>

              {/* Cards loop scrolling */}
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 py-1">
                {stageLeads.map((lead) => (
                  <motion.div
                    key={lead.id}
                    id={`kanban-lead-card-${lead.id}`}
                    draggable
                    onDragStart={(e) => handleDragStart(e, lead.id)}
                    onClick={() => setActiveLead(lead)}
                    className={`p-3 rounded-xl border transition-all duration-150 cursor-grab active:cursor-grabbing text-left ${
                      activeLead?.id === lead.id
                        ? "bg-indigo-950/20 border-indigo-500 shadow-glow"
                        : "bg-slate-950/60 border-slate-900 hover:border-slate-800"
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="text-xs font-bold text-white tracking-tight leading-snug line-clamp-1">{lead.first_name} {lead.last_name}</span>
                        <span className="font-mono text-[9px] font-semibold text-indigo-400">{lead.score}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block truncate font-medium">@{lead.company}</span>
                      <span className="text-[10px] text-slate-550 block truncate">{lead.title}</span>
                      
                      {/* Note count & tasks indicators */}
                      <div className="flex items-center space-x-2 pt-1.5 text-[9px] text-slate-650">
                        {lead.notes && lead.notes.length > 0 && (
                          <span>{lead.notes.length} Notes</span>
                        )}
                        {lead.tasks && lead.tasks.length > 0 && (
                          <span>{lead.tasks.length} Checkpoints</span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
                {stageLeads.length === 0 && (
                  <div className="h-full border border-dashed border-slate-850 rounded-xl flex items-center justify-center py-10 opacity-40 select-none">
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest text-center">Empty Stage</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* CRM Deep-Dive Workspace (Checkpoints + Notes tracker) */}
      {activeLead && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mt-8 pt-8 border-t border-slate-850/80">
          
          {/* Task lists & checkpoints */}
          <div className="lg:col-span-6 bg-slate-900 border border-slate-800/80 p-5 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center">
              <CheckSquare className="w-4 h-4 text-indigo-400 mr-2" /> Checkpoints & Action Tasks
            </h3>
            
            <div className="flex space-x-2">
              <input
                id="new-task-input"
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Insert targeted research item or booking call tasks..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1.5 focus:ring-indigo-500/50 text-xs font-sans"
              />
              <button
                id="add-task-btn"
                onClick={handleAddTask}
                disabled={!newTask.trim()}
                className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-550 text-white transition disabled:opacity-50 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {activeLead.tasks && activeLead.tasks.length > 0 ? (
                activeLead.tasks.map((task, idx) => (
                  <div
                    key={idx}
                    id={`checkpoint-row-${idx}`}
                    onClick={() => handleToggleTask(idx)}
                    className="p-2.5 rounded-lg bg-slate-950 border border-slate-900 hover:bg-slate-850/30 hover:border-slate-850 cursor-pointer flex items-center justify-between text-xs transition select-none"
                  >
                    <div className="flex items-center space-x-2.5 text-slate-350 font-sans">
                      <div className="w-4 h-4 rounded border border-slate-800 flex items-center justify-center bg-slate-900">
                        <div className="w-1.5 h-1.5 rounded-sm bg-indigo-500 opacity-60" />
                      </div>
                      <span>{task}</span>
                    </div>
                    <span className="text-[9px] font-bold text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded leading-none uppercase tracking-wide">Done</span>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-xs text-slate-550 select-none">No active research checkpoint lists configured for {activeLead.first_name}.</div>
              )}
            </div>
          </div>

          {/* Historical timeline logs & notes */}
          <div className="lg:col-span-6 bg-slate-900 border border-slate-800/80 p-5 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center">
              <Clock className="w-4 h-4 text-indigo-400 mr-2" /> Lead Timeline & Activity Notes
            </h3>

            <div className="flex space-x-2">
              <input
                id="new-note-input"
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Log cold outreach response details or pipeline notes..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-850 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1.5 focus:ring-indigo-500/50 text-xs font-sans"
              />
              <button
                id="add-note-btn"
                onClick={handleAddNote}
                disabled={!newNote.trim()}
                className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-550 text-white transition disabled:opacity-50 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto">
              {activeLead.notes && activeLead.notes.length > 0 ? (
                activeLead.notes.map((note, idx) => (
                  <div key={idx} className="flex items-start space-x-3.5 text-xs">
                    <div className="p-1.5 rounded bg-slate-950 border border-slate-850 mt-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <p className="text-slate-300 leading-relaxed font-sans font-medium">{note}</p>
                      <span className="text-[9px] text-slate-550 font-mono">Recorded • June 2026</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-xs text-slate-550 select-none">No notes logs recorded.</div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* Import CSV Modal */}
      {showImportModal && (
        <div className="relative z-50" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity" />
          <div className="fixed inset-0 z-10 overflow-y-auto">
            <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
              <div className="relative transform overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-md">
                <div className="p-6 space-y-4 text-slate-200">
                  <div className="flex items-center space-x-2.5">
                    <Upload className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-base font-bold text-white tracking-tight">Bulk Import Prospects via CSV</h3>
                  </div>
                  
                  <div className="space-y-1 text-xs text-slate-400 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-850 font-mono text-[10px]">
                    <span className="text-[9px] font-bold text-[slate-500] uppercase block mb-1">CSV Template Format Required</span>
                    <div>first_name,last_name,email,company,title,industry,location</div>
                    <div className="pt-1.5 border-t border-slate-850/80 mt-1.5 text-[8.5px] italic text-indigo-300">
                      e.g. Liam,Smith,liam@growth.ai,Growth,VP,SaaS,TX
                    </div>
                  </div>

                  <textarea
                    id="csv-raw-textarea"
                    value={csvRaw}
                    onChange={(e) => setCsvRaw(e.target.value)}
                    placeholder="Paste CSV rows here..."
                    className="w-full h-34 px-3.5 py-2.5 rounded-xl border border-slate-800 bg-slate-150 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1.5 focus:ring-indigo-500 text-xs font-mono"
                  />

                  <div className="flex items-center justify-end space-x-2.5 pt-4">
                    <button
                      id="cancel-csv-import-btn"
                      onClick={() => setShowImportModal(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 border border-slate-800 bg-slate-950 hover:bg-slate-850 transition"
                    >
                      Cancel
                    </button>
                    <button
                      id="submit-csv-import-btn"
                      onClick={handleCSVSubmit}
                      disabled={!csvRaw.trim()}
                      className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-550 transition disabled:opacity-50"
                    >
                      Import Rows
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
