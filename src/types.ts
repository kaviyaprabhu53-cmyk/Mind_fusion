export type RiskLevel = "Low" | "Moderate" | "High";

export interface EmotionResult {
  emotion: string;
  explanation: string;
  timestamp: string;
}

export interface TextEmotionResult {
  emotion: string;
  sentiment: string;
  score: number;
  timestamp: string;
}

export interface VoiceEmotionResult {
  emotion: string;
  explanation: string;
  vocalCues: string;
  timestamp: string;
}

export interface StabilityResult {
  riskLevel: RiskLevel;
  observations: string;
  stabilityScore: number;
  timestamp: string;
}

export interface LifestyleData {
  sleepHours: number;
  screenTime: number;
  dietQuality: number; // 0 to 100
  activityLevel: number; // 0 to 100
  waterIntake: number; // liters
  mood: number; // 0 to 100
  socialInteraction: number; // 0 to 100
  stressLevel: number; // 0 to 100
  timestamp: string;
}

export interface DetailedRiskAnalysis {
  riskLevel: RiskLevel;
  keyFactors: string[];
  earlyWarningSigns: string[];
  recommendations: string[];
  monitoringSuggestions: string[];
  timestamp: string;
}

export interface MentalHealthRisk {
  level: RiskLevel;
  score: number; // 0 to 100
  factors: string[];
}

export type AlertUrgency = "Info" | "Warning" | "Critical";

export interface Alert {
  id: string;
  title: string;
  explanation: string;
  recommendedAction: string;
  urgency: AlertUrgency;
  timestamp: string;
}
