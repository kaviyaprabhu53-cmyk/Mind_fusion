import React, { useState, useMemo } from "react";
import { 
  Brain, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  Activity, 
  Moon, 
  Monitor, 
  Wind, 
  BookOpen, 
  Zap, 
  ArrowRight,
  ShieldCheck,
  Sparkles,
  RefreshCcw
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from "recharts";
import { 
  EmotionResult, 
  LifestyleData, 
  MentalHealthRisk 
} from "../types";
import { 
  generateDigitalMindProfile, 
  detectBehaviorPatterns, 
  calculateEmotionStabilityScore, 
  generateDailyJournal,
  performWhatIfAnalysis
} from "../services/intelligenceService";
import { cn } from "../lib/utils";

interface IntelligenceCenterProps {
  lifestyle: LifestyleData[];
  emotions: EmotionResult[];
  risk: MentalHealthRisk;
}

export default function IntelligenceCenter({ lifestyle, emotions, risk }: IntelligenceCenterProps) {
  const [simulationSleep, setSimulationSleep] = useState(8);
  const [simulationScreen, setSimulationScreen] = useState(3);
  
  const profile = useMemo(() => generateDigitalMindProfile(lifestyle, emotions), [lifestyle, emotions]);
  const patterns = useMemo(() => detectBehaviorPatterns(lifestyle), [lifestyle]);
  const stabilityScore = useMemo(() => calculateEmotionStabilityScore(emotions), [emotions]);
  const journal = useMemo(() => generateDailyJournal(lifestyle, emotions, risk), [lifestyle, emotions, risk]);
  
  const latestLifestyle = lifestyle[lifestyle.length - 1] || { sleepHours: 6, screenTime: 8, stressLevel: 50 };
  const simulatedRisk = useMemo(() => 
    performWhatIfAnalysis(latestLifestyle as LifestyleData, { sleepHours: simulationSleep, screenTime: simulationScreen }), 
    [latestLifestyle, simulationSleep, simulationScreen]
  );

  const isRecoveryMode = risk.level === "High";

  const moodData = useMemo(() => {
    return lifestyle.map(d => ({
      time: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mood: d.mood,
      stress: d.stressLevel
    }));
  }, [lifestyle]);

  return (
    <div className={cn(
      "space-y-8 transition-colors duration-1000 p-6 rounded-3xl",
      isRecoveryMode ? "bg-blue-50/50 border-2 border-blue-100" : "bg-transparent"
    )}>
      {/* Mind Recovery Mode Banner */}
      <AnimatePresence>
        {isRecoveryMode && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-blue-600 text-white p-6 rounded-2xl shadow-lg shadow-blue-100 flex items-center justify-between overflow-hidden"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center animate-pulse">
                <Wind size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold">Mind Recovery Mode Active</h3>
                <p className="text-blue-100 text-sm">High mental load detected. Let's focus on tranquility.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button className="px-4 py-2 bg-white text-blue-600 rounded-xl font-bold text-sm hover:bg-blue-50 transition-colors">
                Start Breathing Exercise
              </button>
              <button className="px-4 py-2 bg-blue-500 text-white rounded-xl font-bold text-sm hover:bg-blue-400 transition-colors border border-blue-400">
                Play Ambient Sound
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Profile & Journal */}
        <div className="space-y-8">
          {/* Digital Mind Profile */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center gap-3 text-sage-600">
              <Brain size={24} />
              <h3 className="text-lg font-bold text-gray-900">Digital Mind Profile</h3>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-sage-50 rounded-2xl border border-sage-100">
                <p className="text-xs font-bold text-sage-500 uppercase tracking-widest mb-1">Archetype</p>
                <p className="text-xl font-bold text-gray-900">{profile.type}</p>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{profile.description}</p>
              <div className="flex flex-wrap gap-2">
                {profile.traits.map(trait => (
                  <span key={trait} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold">
                    {trait}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* AI Daily Journal */}
          <div className="bg-gray-900 text-white p-8 rounded-3xl shadow-xl space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <BookOpen size={120} />
            </div>
            <div className="flex items-center gap-3">
              <Sparkles size={24} className="text-sage-400" />
              <h3 className="text-lg font-bold">AI Daily Journal</h3>
            </div>
            <div className="space-y-4 relative z-10">
              <p className="text-sage-100 italic font-serif text-lg leading-relaxed">
                "{journal.summary}"
              </p>
              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400 uppercase tracking-widest">Dominant Mood</span>
                  <span className="text-sm font-bold text-sage-400">{journal.dominantMood}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400 uppercase tracking-widest">Wellness Score</span>
                  <span className="text-sm font-bold text-sage-400">{journal.wellnessScore}/100</span>
                </div>
              </div>
              <div className="space-y-2">
                {journal.highlights.map(h => (
                  <div key={h} className="flex items-center gap-2 text-xs text-sage-200">
                    <CheckCircle size={12} className="text-sage-400" />
                    {h}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Middle Column: Mood Analysis & Patterns */}
        <div className="lg:col-span-2 space-y-8">
          {/* Time-Based Mood Analysis */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-sage-600">
                <TrendingUp size={24} />
                <h3 className="text-lg font-bold text-gray-900">Circadian Mood Analysis</h3>
              </div>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-sage-500 rounded-full" />
                  <span className="text-xs text-gray-500">Mood</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-terracotta-500 rounded-full" />
                  <span className="text-xs text-gray-500">Stress</span>
                </div>
              </div>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={moodData}>
                  <defs>
                    <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5A5A40" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#5A5A40" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#9ca3af'}} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="mood" stroke="#5A5A40" strokeWidth={3} fillOpacity={1} fill="url(#colorMood)" />
                  <Line type="monotone" dataKey="stress" stroke="#FF6321" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Behavior Pattern Detection */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center gap-3 text-terracotta-600">
                <Activity size={24} />
                <h3 className="text-lg font-bold text-gray-900">Behavior Patterns</h3>
              </div>
              <div className="space-y-4">
                {patterns.length > 0 ? patterns.map(p => (
                  <div key={p.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-gray-900">{p.title}</h4>
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase",
                        p.severity === "High" ? "bg-red-100 text-red-600" : "bg-orange-100 text-orange-600"
                      )}>{p.severity}</span>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">{p.description}</p>
                    <div className="pt-2 flex items-center gap-2 text-xs font-bold text-sage-600">
                      <ShieldCheck size={14} />
                      {p.recommendation}
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8">
                    <CheckCircle size={32} className="mx-auto text-sage-400 mb-2" />
                    <p className="text-sm text-gray-500">No unhealthy patterns detected</p>
                  </div>
                )}
              </div>
            </div>

            {/* Emotion Stability Score */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center gap-3 text-sage-600">
                <Wind size={24} />
                <h3 className="text-lg font-bold text-gray-900">Emotion Stability</h3>
              </div>
              <div className="flex flex-col items-center justify-center py-4 space-y-4">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="64" cy="64" r="58" fill="none" stroke="#f3f4f6" strokeWidth="8" />
                    <circle 
                      cx="64" cy="64" r="58" fill="none" stroke="#5A5A40" strokeWidth="8" 
                      strokeDasharray={364.4} strokeDashoffset={364.4 * (1 - stabilityScore / 100)}
                      strokeLinecap="round" className="transition-all duration-1000"
                    />
                  </svg>
                  <span className="absolute text-3xl font-bold text-gray-900">{stabilityScore}</span>
                </div>
                <p className="text-xs text-gray-500 text-center px-4">
                  Measures the consistency of your emotional state over time.
                </p>
              </div>
            </div>
          </div>

          {/* What-If Analysis */}
          <div className="bg-sage-600 text-white p-8 rounded-3xl shadow-xl space-y-8">
            <div className="flex items-center gap-3">
              <Zap size={24} className="text-sage-200" />
              <h3 className="text-lg font-bold">What-If Simulation</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <label className="text-xs font-bold uppercase tracking-widest text-sage-200 flex items-center gap-2">
                      <Moon size={14} /> Sleep Hours
                    </label>
                    <span className="text-sm font-bold">{simulationSleep}h</span>
                  </div>
                  <input 
                    type="range" min="4" max="12" step="0.5" value={simulationSleep}
                    onChange={(e) => setSimulationSleep(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-sage-500 rounded-lg appearance-none cursor-pointer accent-white"
                  />
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <label className="text-xs font-bold uppercase tracking-widest text-sage-200 flex items-center gap-2">
                      <Monitor size={14} /> Screen Time
                    </label>
                    <span className="text-sm font-bold">{simulationScreen}h</span>
                  </div>
                  <input 
                    type="range" min="0" max="14" step="0.5" value={simulationScreen}
                    onChange={(e) => setSimulationScreen(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-sage-500 rounded-lg appearance-none cursor-pointer accent-white"
                  />
                </div>
              </div>
              <div className="bg-white/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-sage-200">Predicted Risk Impact</p>
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-[10px] text-sage-300 uppercase">Current</p>
                    <p className="text-xl font-bold">{risk.level}</p>
                  </div>
                  <ArrowRight size={20} className="text-sage-400" />
                  <div className="text-center">
                    <p className="text-[10px] text-sage-300 uppercase">Simulated</p>
                    <p className={cn(
                      "text-xl font-bold",
                      simulatedRisk.level === "Low" ? "text-green-300" : "text-orange-300"
                    )}>{simulatedRisk.level}</p>
                  </div>
                </div>
                <p className="text-[10px] text-sage-200 italic">
                  Improving sleep to {simulationSleep}h could reduce your risk score by {Math.max(0, risk.score - simulatedRisk.score)} points.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
