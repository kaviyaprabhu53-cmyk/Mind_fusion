import React, { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Smile, 
  Activity, 
  MessageSquare, 
  Settings, 
  Bell, 
  User,
  LogOut,
  Menu,
  X,
  HeartPulse,
  BrainCircuit
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Dashboard from "./components/Dashboard";
import EmotionAnalyzer from "./components/EmotionAnalyzer";
import LifestyleTracker from "./components/LifestyleTracker";
import PostSurgeryMonitor from "./components/PostSurgeryMonitor";
import Chatbot from "./components/Chatbot";
import VoiceAnalyzer from "./components/VoiceAnalyzer";
import IntelligenceCenter from "./components/IntelligenceCenter";
import { EmotionResult, StabilityResult, LifestyleData, VoiceEmotionResult } from "./types";
import { cn } from "./lib/utils";
import { calculateMentalHealthRisk } from "./services/riskCalculator";

type Tab = "dashboard" | "intelligence" | "emotion" | "voice" | "lifestyle" | "stability" | "chat";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 1024);
  
  // State for data
  const [emotions, setEmotions] = useState<EmotionResult[]>([]);
  const [voiceEmotions, setVoiceEmotions] = useState<VoiceEmotionResult[]>([]);
  const [stability, setStability] = useState<StabilityResult[]>([]);
  const [lifestyle, setLifestyle] = useState<LifestyleData[]>([]);

  // Handle resize for sidebar
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Load initial data if any (mocking some initial data for better visualization)
  useEffect(() => {
    const mockLifestyle: LifestyleData[] = [
      { 
        sleepHours: 6.5, 
        screenTime: 5, 
        dietQuality: 65, 
        activityLevel: 40, 
        waterIntake: 1.5,
        mood: 60,
        socialInteraction: 40,
        stressLevel: 50,
        timestamp: new Date(Date.now() - 86400000 * 3).toISOString() 
      },
      { 
        sleepHours: 7, 
        screenTime: 4.5, 
        dietQuality: 70, 
        activityLevel: 55, 
        waterIntake: 2.0,
        mood: 70,
        socialInteraction: 50,
        stressLevel: 40,
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString() 
      },
      { 
        sleepHours: 7.5, 
        screenTime: 4, 
        dietQuality: 75, 
        activityLevel: 60, 
        waterIntake: 2.5,
        mood: 80,
        socialInteraction: 70,
        stressLevel: 20,
        timestamp: new Date(Date.now() - 86400000).toISOString() 
      },
    ];
    setLifestyle(mockLifestyle);

    const mockEmotions: EmotionResult[] = [
      { emotion: "Happiness", explanation: "User felt joyful", timestamp: new Date(Date.now() - 86400000 * 2).toISOString() },
      { emotion: "Neutrality", explanation: "User felt calm", timestamp: new Date(Date.now() - 86400000).toISOString() },
      { emotion: "Happiness", explanation: "User felt great", timestamp: new Date().toISOString() },
    ];
    setEmotions(mockEmotions);

    const mockStability: StabilityResult[] = [
      { riskLevel: "Low", observations: "Steady gait, good posture.", stabilityScore: 85, timestamp: new Date().toISOString() }
    ];
    setStability(mockStability);
  }, []);

  const handleEmotionResult = (result: EmotionResult) => {
    setEmotions(prev => [...prev, result]);
  };

  const handleVoiceEmotionResult = (result: VoiceEmotionResult) => {
    setVoiceEmotions(prev => [...prev, result]);
  };

  const handleStabilityResult = (result: StabilityResult) => {
    setStability(prev => [...prev, result]);
  };

  const handleLifestyleSave = (data: LifestyleData) => {
    setLifestyle(prev => [...prev, data]);
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "intelligence", label: "Mind Intelligence", icon: BrainCircuit },
    { id: "emotion", label: "Emotion Detection", icon: Smile },
    { id: "voice", label: "Voice Analysis", icon: MessageSquare },
    { id: "lifestyle", label: "Lifestyle Tracker", icon: Activity },
    { id: "stability", label: "Post-Surgery Monitor", icon: HeartPulse },
    { id: "chat", label: "AI Assistant", icon: MessageSquare },
  ];

  const latestLifestyle = lifestyle[lifestyle.length - 1];
  const latestEmotion = emotions[emotions.length - 1];
  const latestVoice = voiceEmotions[voiceEmotions.length - 1];
  const latestStability = stability[stability.length - 1];

  const risk = calculateMentalHealthRisk(latestLifestyle, latestEmotion, latestVoice);

  const userContext = `
    - Dominant emotion today: ${latestEmotion?.emotion || "Unknown"} (Facial), ${latestVoice?.emotion || "Unknown"} (Voice)
    - Wellness score: ${100 - risk.score}/100
    - Risk level: ${risk.level}
    - Sleep last night: ${latestLifestyle?.sleepHours || "Unknown"}h
    - Notable pattern: ${risk.factors.length > 0 ? risk.factors.join(", ") : "Stable metrics"}
    - Physical Stability: ${latestStability?.riskLevel || "Unknown"} Risk
  `;

  return (
    <div className="min-h-screen bg-sage-50 flex font-sans text-gray-900">
      {/* Sidebar - Desktop */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 bg-white border-r border-sage-100 transition-all duration-300 ease-in-out hidden lg:block",
        isSidebarOpen ? "w-72" : "w-20"
      )}>
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center gap-4 mb-12">
            <div className="w-10 h-10 bg-sage-600 rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-sage-100">
              <HeartPulse size={24} />
            </div>
            {isSidebarOpen && (
              <motion.h1 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="text-xl font-bold tracking-tight text-gray-900"
              >
                Mind Fusion
              </motion.h1>
            )}
          </div>

          <nav className="flex-1 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as Tab)}
                className={cn(
                  "w-full flex items-center gap-4 p-4 rounded-2xl transition-all group relative",
                  activeTab === item.id 
                    ? "bg-sage-600 text-white shadow-lg shadow-sage-100" 
                    : "text-gray-500 hover:bg-sage-50"
                )}
              >
                <item.icon size={22} className={cn(
                  "shrink-0",
                  activeTab === item.id ? "text-white" : "group-hover:text-sage-600"
                )} />
                {isSidebarOpen && (
                  <span className="font-bold text-sm tracking-wide">{item.label}</span>
                )}
                {activeTab === item.id && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute inset-0 bg-sage-600 rounded-2xl -z-10"
                  />
                )}
              </button>
            ))}
          </nav>

          <div className="pt-6 border-t border-sage-100 space-y-2">
            <button className="w-full flex items-center gap-4 p-4 rounded-2xl text-gray-500 hover:bg-sage-50 transition-all">
              <Settings size={22} />
              {isSidebarOpen && <span className="font-bold text-sm">Settings</span>}
            </button>
            <button className="w-full flex items-center gap-4 p-4 rounded-2xl text-terracotta-600 hover:bg-terracotta-50 transition-all">
              <LogOut size={22} />
              {isSidebarOpen && <span className="font-bold text-sm">Sign Out</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Sidebar - Mobile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar - Mobile Drawer */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 bg-white border-r border-sage-100 transition-transform duration-300 ease-in-out lg:hidden w-72",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-sage-600 rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-sage-100">
                <HeartPulse size={24} />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-gray-900">Mind Fusion</h1>
            </div>
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="p-2 hover:bg-sage-50 rounded-xl transition-colors text-gray-500"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as Tab);
                  setIsSidebarOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-4 p-4 rounded-2xl transition-all group relative",
                  activeTab === item.id 
                    ? "bg-sage-600 text-white shadow-lg shadow-sage-100" 
                    : "text-gray-500 hover:bg-sage-50"
                )}
              >
                <item.icon size={22} className={cn(
                  "shrink-0",
                  activeTab === item.id ? "text-white" : "group-hover:text-sage-600"
                )} />
                <span className="font-bold text-sm tracking-wide">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="pt-6 border-t border-sage-100 space-y-2">
            <button className="w-full flex items-center gap-4 p-4 rounded-2xl text-gray-500 hover:bg-sage-50 transition-all">
              <Settings size={22} />
              <span className="font-bold text-sm">Settings</span>
            </button>
            <button className="w-full flex items-center gap-4 p-4 rounded-2xl text-terracotta-600 hover:bg-terracotta-50 transition-all">
              <LogOut size={22} />
              <span className="font-bold text-sm">Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "flex-1 transition-all duration-300 min-w-0",
        "lg:ml-20",
        isSidebarOpen ? "lg:ml-72" : "lg:ml-20"
      )}>
        {/* Header */}
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-sage-100 px-4 sm:px-8 py-4 flex items-center justify-between">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-sage-50 rounded-xl transition-colors text-gray-500"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="flex items-center gap-3 sm:gap-6">
            <div className="hidden xs:flex items-center gap-2 px-3 sm:px-4 py-2 bg-sage-50 rounded-xl border border-sage-100">
              <div className="w-2 h-2 bg-sage-500 rounded-full animate-pulse" />
              <span className="text-[10px] sm:text-xs font-bold text-sage-600 uppercase tracking-widest">System Active</span>
            </div>
            <button className="relative p-2 text-gray-400 hover:text-sage-600 transition-colors">
              <Bell size={22} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-terracotta-500 rounded-full border-2 border-white" />
            </button>
            <div className="flex items-center gap-3 pl-3 sm:pl-6 border-l border-sage-100">
              <div className="text-right hidden md:block">
                <p className="text-sm font-bold text-gray-900">Kaviya Prabhu</p>
                <p className="text-[10px] font-bold text-sage-400 uppercase tracking-widest">Patient ID: #8291</p>
              </div>
              <div className="w-10 h-10 bg-sage-100 text-sage-600 rounded-xl flex items-center justify-center font-bold shadow-sm shrink-0">
                KP
              </div>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "dashboard" && (
                <Dashboard 
                  userName="Kaviya Prabhu"
                  emotions={emotions} 
                  voiceEmotions={voiceEmotions}
                  stability={stability} 
                  lifestyle={lifestyle} 
                  onOpenAssistant={() => setActiveTab("chat")}
                />
              )}
              {activeTab === "intelligence" && (
                <IntelligenceCenter 
                  lifestyle={lifestyle}
                  emotions={emotions}
                  risk={risk}
                />
              )}
              {activeTab === "emotion" && (
                <EmotionAnalyzer onResult={handleEmotionResult} />
              )}
              {activeTab === "voice" && (
                <VoiceAnalyzer onResult={handleVoiceEmotionResult} />
              )}
              {activeTab === "lifestyle" && (
                <LifestyleTracker onSave={handleLifestyleSave} />
              )}
              {activeTab === "stability" && (
                <PostSurgeryMonitor onResult={handleStabilityResult} />
              )}
              {activeTab === "chat" && (
                <Chatbot userContext={userContext} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
