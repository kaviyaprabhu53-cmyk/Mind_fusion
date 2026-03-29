import React, { useMemo, useState } from "react";
import { 
  Activity, 
  Brain, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Calendar,
  Clock,
  Heart,
  Zap,
  ShieldAlert,
  Meh,
  Droplets,
  Smile,
  Users,
  ZapOff,
  Sparkles,
  Loader2,
  ChevronRight,
  Info,
  MessageSquare
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  LineChart,
  Line,
  Legend
} from "recharts";
import { motion, AnimatePresence } from "motion/react";
import { 
  EmotionResult, 
  StabilityResult, 
  LifestyleData, 
  MentalHealthRisk,
  RiskLevel, 
  DetailedRiskAnalysis,
  VoiceEmotionResult,
  Alert
} from "../types";
import { cn } from "../lib/utils";
import { generateDetailedRiskAnalysis } from "../services/riskService";
import { generateAlert } from "../services/alertService";
import { calculateMentalHealthRisk } from "../services/riskCalculator";

interface DashboardProps {
  userName: string;
  emotions: EmotionResult[];
  voiceEmotions: VoiceEmotionResult[];
  stability: StabilityResult[];
  lifestyle: LifestyleData[];
  onOpenAssistant: () => void;
}

export default function Dashboard({ userName, emotions, voiceEmotions, stability, lifestyle, onOpenAssistant }: DashboardProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detailedAnalysis, setDetailedAnalysis] = useState<DetailedRiskAnalysis | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isGeneratingAlert, setIsGeneratingAlert] = useState(false);
  const triggeredAlerts = React.useRef<Set<string>>(new Set());

  const latestLifestyle = lifestyle[lifestyle.length - 1];
  const latestStability = stability[stability.length - 1];
  const latestEmotion = emotions[emotions.length - 1];
  const latestVoice = voiceEmotions[voiceEmotions.length - 1];

  const handleDetailedAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const analysis = await generateDetailedRiskAnalysis(emotions, voiceEmotions, stability, lifestyle);
      setDetailedAnalysis(analysis);
    } catch (error) {
      console.error("Failed to generate analysis:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const mentalHealthRisk = useMemo((): MentalHealthRisk => {
    return calculateMentalHealthRisk(latestLifestyle, latestEmotion, latestVoice);
  }, [latestLifestyle, latestEmotion, latestVoice]);

  // Alert Generation Logic
  React.useEffect(() => {
    const checkAlerts = async () => {
      if (isGeneratingAlert) return;

      const now = new Date();
      const hour = now.getHours();
      const timeOfDay = hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : hour < 21 ? "Evening" : "Night";

      // Trigger 1: High Risk Level
      if (mentalHealthRisk.level === "High" && !triggeredAlerts.current.has("high_risk")) {
        setIsGeneratingAlert(true);
        try {
          const alert = await generateAlert(
            userName,
            "Mental Health Risk Level",
            `Risk score is ${mentalHealthRisk.score}/100. Factors: ${mentalHealthRisk.factors.join(", ")}`,
            "High",
            timeOfDay
          );
          setAlerts(prev => [alert, ...prev]);
          triggeredAlerts.current.add("high_risk");
        } catch (e) { console.error(e); }
        finally { setIsGeneratingAlert(false); }
      }

      // Trigger 2: Severe Sleep Deprivation
      if (latestLifestyle && latestLifestyle.sleepHours < 5 && !triggeredAlerts.current.has("sleep_deprivation")) {
        setIsGeneratingAlert(true);
        try {
          const alert = await generateAlert(
            userName,
            "Sleep Deprivation",
            `User reported only ${latestLifestyle.sleepHours} hours of sleep.`,
            mentalHealthRisk.level,
            timeOfDay
          );
          setAlerts(prev => [alert, ...prev]);
          triggeredAlerts.current.add("sleep_deprivation");
        } catch (e) { console.error(e); }
        finally { setIsGeneratingAlert(false); }
      }

      // Trigger 3: High Stress
      if (latestLifestyle && latestLifestyle.stressLevel > 85 && !triggeredAlerts.current.has("high_stress")) {
        setIsGeneratingAlert(true);
        try {
          const alert = await generateAlert(
            userName,
            "High Stress Levels",
            `Stress level is at ${latestLifestyle.stressLevel}%.`,
            mentalHealthRisk.level,
            timeOfDay
          );
          setAlerts(prev => [alert, ...prev]);
          triggeredAlerts.current.add("high_stress");
        } catch (e) { console.error(e); }
        finally { setIsGeneratingAlert(false); }
      }
    };

    checkAlerts();
  }, [mentalHealthRisk, latestLifestyle, userName]);

  const chartData = useMemo(() => {
    return lifestyle.slice(-7).map(d => ({
      date: new Date(d.timestamp).toLocaleDateString([], { weekday: 'short' }),
      sleep: d.sleepHours,
      activity: d.activityLevel,
      diet: d.dietQuality,
      water: d.waterIntake * 10, // Scale for chart
      mood: d.mood,
      stress: d.stressLevel,
      social: d.socialInteraction
    }));
  }, [lifestyle]);

  const emotionStats = useMemo(() => {
    const counts: Record<string, number> = {};
    emotions.forEach(e => {
      counts[e.emotion] = (counts[e.emotion] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [emotions]);

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Welcome back, {userName}</h2>
          <p className="text-sage-600 font-medium mt-1">Here's your wellness overview for today.</p>
        </div>
        <button 
          onClick={onOpenAssistant}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-sage-600 text-white rounded-2xl hover:bg-sage-700 transition-all shadow-lg shadow-sage-100 active:scale-95"
        >
          <MessageSquare size={20} />
          <span className="font-bold">Talk to Assistant</span>
        </button>
      </div>

      {/* Alerts Section */}
      <AnimatePresence>
        {alerts.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Active Alerts</h3>
              <button 
                onClick={() => setAlerts([])}
                className="text-[10px] font-bold text-sage-600 hover:text-sage-700 uppercase tracking-widest"
              >
                Clear All
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {alerts.map((alert) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={cn(
                    "p-6 rounded-3xl border shadow-sm relative overflow-hidden group",
                    alert.urgency === "Critical" ? "bg-terracotta-50 border-terracotta-100" :
                    alert.urgency === "Warning" ? "bg-orange-50 border-orange-100" : "bg-sage-50 border-sage-100"
                  )}
                >
                  <div className="flex items-start gap-4 relative z-10">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
                      alert.urgency === "Critical" ? "bg-terracotta-100 text-terracotta-600" :
                      alert.urgency === "Warning" ? "bg-orange-100 text-orange-600" : "bg-sage-100 text-sage-600"
                    )}>
                      {alert.urgency === "Critical" ? <ShieldAlert size={24} /> : <AlertTriangle size={24} />}
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className={cn(
                          "font-bold text-lg",
                          alert.urgency === "Critical" ? "text-terracotta-900" :
                          alert.urgency === "Warning" ? "text-orange-900" : "text-sage-900"
                        )}>
                          {alert.title}
                        </h4>
                        <span className="text-[10px] font-bold opacity-40 uppercase tracking-widest">
                          {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className={cn(
                        "text-sm leading-relaxed",
                        alert.urgency === "Critical" ? "text-terracotta-700" :
                        alert.urgency === "Warning" ? "text-orange-700" : "text-sage-700"
                      )}>
                        {alert.explanation}
                      </p>
                      <div className="pt-2">
                        <p className={cn(
                          "text-xs font-bold uppercase tracking-widest mb-1",
                          alert.urgency === "Critical" ? "text-terracotta-400" :
                          alert.urgency === "Warning" ? "text-orange-400" : "text-sage-400"
                        )}>
                          Recommended Action
                        </p>
                        <p className={cn(
                          "text-sm font-bold",
                          alert.urgency === "Critical" ? "text-terracotta-800" :
                          alert.urgency === "Warning" ? "text-orange-800" : "text-sage-800"
                        )}>
                          {alert.recommendedAction}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className={cn(
                    "absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-24 h-24 rounded-full blur-2xl opacity-20",
                    alert.urgency === "Critical" ? "bg-terracotta-600" :
                    alert.urgency === "Warning" ? "bg-orange-600" : "bg-sage-600"
                  )} />
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-3xl border border-sage-100 shadow-sm flex items-center gap-4"
        >
          <div className="w-14 h-14 bg-sage-50 text-sage-600 rounded-2xl flex items-center justify-center shrink-0">
            <Brain size={28} />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Mental Health</p>
            <p className={cn(
              "text-xl font-bold",
              mentalHealthRisk.level === "Low" ? "text-sage-600" :
              mentalHealthRisk.level === "Moderate" ? "text-orange-600" : "text-terracotta-600"
            )}>
              {mentalHealthRisk.level} Risk
            </p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-3xl border border-sage-100 shadow-sm flex items-center gap-4"
        >
          <div className="w-14 h-14 bg-sage-50 text-sage-600 rounded-2xl flex items-center justify-center shrink-0">
            <Activity size={28} />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Stability</p>
            <p className={cn(
              "text-xl font-bold",
              !latestStability ? "text-gray-400" :
              latestStability.riskLevel === "Low" ? "text-sage-600" :
              latestStability.riskLevel === "Moderate" ? "text-orange-600" : "text-terracotta-600"
            )}>
              {latestStability ? `${latestStability.riskLevel} Risk` : "No Data"}
            </p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4"
        >
          <div className="w-14 h-14 bg-yellow-50 text-yellow-600 rounded-2xl flex items-center justify-center shrink-0">
            <Smile size={28} />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Current Mood</p>
            <p className="text-xl font-bold text-gray-900">
              {latestLifestyle ? `${latestLifestyle.mood}%` : "N/A"}
            </p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4"
        >
          <div className="w-14 h-14 bg-cyan-50 text-cyan-600 rounded-2xl flex items-center justify-center shrink-0">
            <Droplets size={28} />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Hydration</p>
            <p className="text-xl font-bold text-gray-900">
              {latestLifestyle ? `${latestLifestyle.waterIntake}L` : "N/A"}
            </p>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Main Trends Chart */}
          <div className="bg-white p-4 sm:p-8 rounded-3xl border border-sage-100 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="text-sage-600" size={24} />
                <h3 className="text-xl font-bold text-gray-900">Lifestyle Trends</h3>
              </div>
              <div className="flex gap-4">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
                  <div className="w-3 h-3 bg-sage-500 rounded-full" />
                  Sleep
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
                  <div className="w-3 h-3 bg-sage-300 rounded-full" />
                  Activity
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
                  <div className="w-3 h-3 bg-terracotta-400 rounded-full" />
                  Water (x10)
                </div>
              </div>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorSleep" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8A9A5B" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#8A9A5B" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600, fill: '#9ca3af' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600, fill: '#9ca3af' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ fontWeight: 700 }}
                  />
                  <Area type="monotone" dataKey="sleep" stroke="#8A9A5B" strokeWidth={4} fillOpacity={1} fill="url(#colorSleep)" />
                  <Area type="monotone" dataKey="activity" stroke="#D3DFD3" strokeWidth={4} fillOpacity={0} />
                  <Area type="monotone" dataKey="water" stroke="#E2725B" strokeWidth={2} fillOpacity={0} strokeDasharray="5 5" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Well-being Metrics Chart */}
          <div className="bg-white p-4 sm:p-8 rounded-3xl border border-sage-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smile className="text-sage-600" size={24} />
                <h3 className="text-xl font-bold text-gray-900">Well-being Metrics</h3>
              </div>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600, fill: '#9ca3af' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600, fill: '#9ca3af' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="top" height={36}/>
                  <Line type="monotone" dataKey="mood" stroke="#8A9A5B" strokeWidth={3} dot={{ r: 4 }} name="Mood" />
                  <Line type="monotone" dataKey="stress" stroke="#E2725B" strokeWidth={3} dot={{ r: 4 }} name="Stress" />
                  <Line type="monotone" dataKey="social" stroke="#9CAF88" strokeWidth={3} dot={{ r: 4 }} name="Social" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-3xl border border-sage-100 shadow-sm space-y-6">
              <h3 className="text-xl font-bold text-gray-900">Emotion Distribution</h3>
              <div className="h-[200px] w-full">
                {emotionStats.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={emotionStats}>
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 600, fill: '#9ca3af' }} />
                      <YAxis hide={true} />
                      <Tooltip cursor={{ fill: '#f9fafb' }} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {emotionStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={['#8A9A5B', '#9CAF88', '#E2725B', '#CF563E', '#D3DFD3'][index % 5]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-400">
                    <Meh size={32} className="mb-2" />
                    <p className="text-xs font-bold uppercase tracking-widest">No data available</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white p-4 sm:p-8 rounded-3xl border border-sage-100 shadow-sm space-y-6">
              <h3 className="text-xl font-bold text-gray-900">Recovery Status</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-sage-50 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <Calendar className="text-sage-600" size={20} />
                    <span className="text-sm font-bold text-gray-700">Days Since Surgery</span>
                  </div>
                  <span className="text-lg font-bold text-sage-600">12</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-sage-50 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <Clock className="text-sage-600" size={20} />
                    <span className="text-sm font-bold text-gray-700">Next Evaluation</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900">Tomorrow, 10:00 AM</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-4 sm:p-8 rounded-3xl border border-sage-100 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <ShieldAlert className="text-terracotta-600" size={24} />
              <h3 className="text-xl font-bold text-gray-900">Risk Assessment</h3>
            </div>
            
            <div className="space-y-6">
              <div className="relative h-4 bg-sage-50 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${mentalHealthRisk.score}%` }}
                  className={cn(
                    "absolute inset-y-0 left-0 transition-all duration-1000",
                    mentalHealthRisk.level === "Low" ? "bg-sage-500" :
                    mentalHealthRisk.level === "Moderate" ? "bg-orange-500" : "bg-terracotta-500"
                  )}
                />
              </div>
              
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Contributing Factors</h4>
                {mentalHealthRisk.factors.length > 0 ? (
                  <div className="space-y-2">
                    {mentalHealthRisk.factors.map((factor, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                        <AlertTriangle size={14} className="text-orange-500 shrink-0" />
                        {factor}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-sage-600 font-medium">
                    <CheckCircle size={14} />
                    All metrics within healthy range
                  </div>
                )}
              </div>

              {mentalHealthRisk.level === "High" && (
                <div className="p-4 bg-terracotta-50 rounded-2xl border border-terracotta-100 space-y-2">
                  <h4 className="text-sm font-bold text-terracotta-700">High Risk Alert</h4>
                  <p className="text-xs text-terracotta-600 leading-relaxed">
                    Based on your recent lifestyle data and emotional patterns, you are at high risk for mental health strain. Please consider speaking with a professional.
                  </p>
                </div>
              )}

              <button
                onClick={handleDetailedAnalysis}
                disabled={isAnalyzing}
                className="w-full flex items-center justify-center gap-2 py-3 bg-sage-50 text-sage-600 rounded-xl font-bold hover:bg-sage-100 transition-all disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Sparkles size={20} />
                )}
                Generate Detailed AI Analysis
              </button>
            </div>
          </div>

          <AnimatePresence>
            {detailedAnalysis && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-white p-8 rounded-3xl border border-sage-100 shadow-sm space-y-6 overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Info className="text-sage-600" size={24} />
                    <h3 className="text-xl font-bold text-gray-900">Clinical Risk Report</h3>
                  </div>
                  <div className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                    detailedAnalysis.riskLevel === "Low" ? "bg-sage-100 text-sage-700" :
                    detailedAnalysis.riskLevel === "Moderate" ? "bg-orange-100 text-orange-700" : "bg-terracotta-100 text-terracotta-700"
                  )}>
                    {detailedAnalysis.riskLevel} Risk
                  </div>
                </div>

                <div className="space-y-6">
                  <section className="space-y-3">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <ChevronRight size={14} /> Key Driving Factors
                    </h4>
                    <ul className="space-y-2">
                      {detailedAnalysis.keyFactors.map((f, i) => (
                        <li key={i} className="text-sm text-gray-700 pl-4 border-l-2 border-sage-100">{f}</li>
                      ))}
                    </ul>
                  </section>

                  <section className="space-y-3">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <ChevronRight size={14} /> Early Warning Signs
                    </h4>
                    <ul className="space-y-2">
                      {detailedAnalysis.earlyWarningSigns.map((s, i) => (
                        <li key={i} className="text-sm text-gray-700 pl-4 border-l-2 border-orange-100">{s}</li>
                      ))}
                    </ul>
                  </section>

                  <section className="space-y-3">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <ChevronRight size={14} /> Recommended Actions
                    </h4>
                    <ul className="space-y-2">
                      {detailedAnalysis.recommendations.map((a, i) => (
                        <li key={i} className="text-sm text-gray-700 pl-4 border-l-2 border-sage-200">{a}</li>
                      ))}
                    </ul>
                  </section>

                  <section className="space-y-3">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <ChevronRight size={14} /> 48-Hour Monitoring
                    </h4>
                    <ul className="space-y-2">
                      {detailedAnalysis.monitoringSuggestions.map((m, i) => (
                        <li key={i} className="text-sm text-gray-700 pl-4 border-l-2 border-sage-300">{m}</li>
                      ))}
                    </ul>
                  </section>

                  {detailedAnalysis.riskLevel === "High" && (
                    <p className="text-sm font-bold text-terracotta-600 pt-4 border-t border-terracotta-50">
                      Please consider speaking with a mental health professional.
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="bg-sage-600 p-8 rounded-3xl text-white space-y-4 relative overflow-hidden group">
            <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
            <h3 className="text-xl font-bold relative z-10">Need Support?</h3>
            <p className="text-sage-100 text-sm leading-relaxed relative z-10">
              Our AI assistant is available 24/7 to provide emotional support and recovery guidance.
            </p>
            <button 
              onClick={onOpenAssistant}
              className="w-full py-3 bg-white text-sage-600 rounded-xl font-bold hover:bg-sage-50 transition-colors relative z-10"
            >
              Open Assistant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
