import React, { useState } from "react";
import { ICPProfile } from "../types";
import { Sparkles, ArrowRight, CheckCircle2, Building, Target, Users, MapPin, ShieldAlert, Loader2 } from "lucide-react";
import { motion } from "motion/react";

interface OnboardingProps {
  onComplete: (icp: ICPProfile) => void;
  onSkip: () => void;
}

export function LeadForgeOnboarding({ onComplete, onSkip }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState({
    q1: "", // ideal industry
    q2: "", // company size / revenue
    q3: "", // job titles
    q4: "", // pain points solved
    q5: ""  // geography
  });

  const questions = [
    {
      id: "q1",
      title: "Target Industries & Customer Profiles",
      subtitle: "Which select sectors or business categories represent your absolute ideal customer accounts?",
      placeholder: "e.g. B2B SaaS, HealthTech, High-Growth E-commerce",
      icon: <Building className="w-5 h-5 text-indigo-400" />
    },
    {
      id: "q2",
      title: "Company Size & Revenue Scaling",
      subtitle: "What is the optimal workforce size and ARR (revenue) brackets you want to target?",
      placeholder: "e.g. 50-250 employees, $1M - $10M ARR",
      icon: <Target className="w-5 h-5 text-violet-400" />
    },
    {
      id: "q3",
      title: "Job Titles & Stakeholders",
      subtitle: "Which decision-makers or functional practitioners hold purchasing power for your service?",
      placeholder: "e.g. VP of Sales, Chief Growth Officer, Head of Talent",
      icon: <Users className="w-5 h-5 text-teal-400" />
    },
    {
      id: "q4",
      title: "Core Problems your Product/Service Solves",
      subtitle: "What are the structural bottlenecks or business pains they face that you resolve?",
      placeholder: "e.g. High customer churn, slow lead enrichment times, saturated cold outbound pipelines",
      icon: <ShieldAlert className="w-5 h-5 text-amber-400" />
    },
    {
      id: "q5",
      title: "Target Geographic Regions",
      subtitle: "Where geographically are your highest-value clients situated?",
      placeholder: "e.g. North America, United Kingdom & Western Europe",
      icon: <MapPin className="w-5 h-5 text-emerald-400" />
    }
  ];

  const handleInputChange = (value: string) => {
    setAnswers((prev) => ({
      ...prev,
      [`q${step}`]: value
    }));
  };

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1);
    } else {
      buildICPWithAI();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const buildICPWithAI = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/build-icp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers })
      });
      if (response.ok) {
        const generatedICP: ICPProfile = await response.json();
        onComplete(generatedICP);
      } else {
        throw new Error("Failed to compile ICP definition");
      }
    } catch (err) {
      console.error(err);
      // Failover to client side structured fallback immediately if server issues
      const fallbackICP: ICPProfile = {
        name: `${answers.q1 || "B2B SaaS"} ICP Profile`,
        summary: `Strategic target definition solving pain of ${answers.q4 || "manual pipeline sourcing"} within ${answers.q1 || "B2B SaaS"} companies.`,
        industries: [answers.q1 || "SaaS & Tech", "High-Growth Companies"],
        company_size: answers.q2 || "50-250 employees",
        revenue_range: "$2M - $25M ARR",
        job_titles: answers.q3 ? answers.q3.split(",").map((t: string) => t.trim()) : ["VP of Revenue", "Sales Ops"],
        geo: answers.q5 || "North America",
        pain_points: answers.q4 ? [answers.q4] : ["Low conversion on raw prospects"]
      };
      onComplete(fallbackICP);
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = questions[step - 1];
  const currentVal = answers[`q${step}` as keyof typeof answers];

  return (
    <div className="flex items-center justify-center min-h-[85vh] p-4 bg-slate-950">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.08),transparent_50%)] pointer-events-none" />
      
      <motion.div 
        id="onboarding-card"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl"
      >
        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-slate-850">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-teal-500 transition-all duration-350"
            style={{ width: `${(step / 6) * 100}%` }}
          />
        </div>

        <div className="p-8 md:p-10">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                <Sparkles className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <span className="text-xs font-semibold tracking-wider text-indigo-400 uppercase">Onboarding Assistant</span>
                <span className="flex items-center space-x-1.5 text-xs text-slate-400 mt-0.5">
                  ICP Builder Wizard — Step {step} of 5
                </span>
              </div>
            </div>

            <button 
              id="skip-onboarding-btn"
              onClick={onSkip} 
              className="text-xs text-slate-400 hover:text-white transition duration-200 underline underline-offset-4"
            >
              Skip & Use Default ICP
            </button>
          </div>

          {/* Form Content */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-4">
              <Loader2 className="w-12 h-12 text-indigo-400 animate-spin" />
              <div className="text-center">
                <h3 className="text-lg font-medium text-white">Forging Your Ideal Customer Profile</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                  Empowering Gemini to map target sectors, decision titles, and compose strategic corporate value propositions...
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  {currentQuestion.icon}
                  <h2 className="text-xl font-semibold text-white tracking-tight">
                    {currentQuestion.title}
                  </h2>
                </div>
                <p className="text-sm text-slate-400 font-medium">
                  {currentQuestion.subtitle}
                </p>
              </div>

              <div className="relative">
                <textarea
                  id={`onboarding-q${step}-textarea`}
                  value={currentVal}
                  onChange={(e) => handleInputChange(e.target.value)}
                  placeholder={currentQuestion.placeholder}
                  className="w-full h-32 px-4 py-3 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-sans text-sm resize-none"
                  autoFocus
                />
              </div>

              {/* Action Guides */}
              <div className="flex items-center justify-between pt-6 border-t border-slate-800/80">
                <button
                  id="onboarding-back-btn"
                  onClick={handleBack}
                  disabled={step === 1}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide border transition duration-200 ${
                    step === 1
                      ? "border-slate-800 text-slate-700 cursor-not-allowed"
                      : "border-slate-850 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  Previous Step
                </button>

                <button
                  id="onboarding-next-btn"
                  onClick={handleNext}
                  disabled={!currentVal.trim()}
                  className={`flex items-center space-x-2 px-6 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition duration-250 shadow-lg ${
                    currentVal.trim()
                      ? "bg-indigo-600 hover:bg-indigo-500 text-white hover:scale-[1.02]"
                      : "bg-slate-800 text-slate-500 cursor-not-allowed"
                  }`}
                >
                  <span>{step === 5 ? "Submit & Generate ICP" : "Continue"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
