import { EmotionResult, VoiceEmotionResult, LifestyleData, RiskLevel, MentalHealthRisk } from "../types";
import { calculateMentalHealthRisk } from "./riskCalculator";

export interface DigitalMindProfile {
  type: string;
  description: string;
  traits: string[];
}

export interface BehaviorPattern {
  id: string;
  title: string;
  severity: "Low" | "Moderate" | "High";
  description: string;
  recommendation: string;
}

export interface DailyJournal {
  summary: string;
  dominantMood: string;
  wellnessScore: number;
  highlights: string[];
}

export function generateDigitalMindProfile(
  lifestyle: LifestyleData[],
  emotions: EmotionResult[]
): DigitalMindProfile {
  if (lifestyle.length === 0) return { type: "Unknown", description: "Not enough data", traits: [] };

  const latest = lifestyle[lifestyle.length - 1];
  const avgStress = lifestyle.reduce((acc, curr) => acc + curr.stressLevel, 0) / lifestyle.length;
  const avgActivity = lifestyle.reduce((acc, curr) => acc + curr.activityLevel, 0) / lifestyle.length;
  
  let type = "";
  let description = "";
  const traits: string[] = [];

  if (avgStress > 70 && avgActivity < 40) {
    type = "High Stress - Low Activity Type";
    description = "You tend to carry high mental load while remaining physically sedentary. This combination can lead to burnout.";
    traits.push("Mental Overload", "Physical Stagnation");
  } else if (avgStress < 40 && avgActivity > 60) {
    type = "Balanced - Active Type";
    description = "You maintain a healthy balance between physical movement and mental tranquility.";
    traits.push("High Resilience", "Physical Vitality");
  } else if (latest.screenTime > 8) {
    type = "Digital Intensive Type";
    description = "Your lifestyle is heavily centered around digital interfaces, which may impact your sleep and focus.";
    traits.push("Digital Fatigue", "Information Overload");
  } else {
    type = "Steady Observer Type";
    description = "You maintain a consistent baseline with moderate levels of activity and stress.";
    traits.push("Stability", "Consistency");
  }

  return { type, description, traits };
}

export function detectBehaviorPatterns(lifestyle: LifestyleData[]): BehaviorPattern[] {
  const patterns: BehaviorPattern[] = [];
  
  if (lifestyle.length < 3) return patterns;

  const lateNightScreen = lifestyle.filter(d => d.screenTime > 6 && d.sleepHours < 6).length;
  if (lateNightScreen >= 2) {
    patterns.push({
      id: "p1",
      title: "Digital Insomnia Loop",
      severity: "High",
      description: "High screen time correlates with poor sleep quality over the last few days.",
      recommendation: "Implement a digital sunset 1 hour before bed."
    });
  }

  const lowWaterHighStress = lifestyle.filter(d => d.waterIntake < 1.5 && d.stressLevel > 60).length;
  if (lowWaterHighStress >= 2) {
    patterns.push({
      id: "p2",
      title: "Dehydration-Stress Link",
      severity: "Moderate",
      description: "Low hydration levels are appearing alongside peak stress periods.",
      recommendation: "Increase water intake to 2.5L to support cognitive function."
    });
  }

  return patterns;
}

export function calculateEmotionStabilityScore(emotions: EmotionResult[]): number {
  if (emotions.length < 2) return 100;

  let changes = 0;
  for (let i = 1; i < emotions.length; i++) {
    if (emotions[i].emotion !== emotions[i-1].emotion) {
      changes++;
    }
  }

  // More changes = lower stability score
  const score = 100 - (changes * 15);
  return Math.max(0, score);
}

export function generateDailyJournal(
  lifestyle: LifestyleData[],
  emotions: EmotionResult[],
  risk: MentalHealthRisk
): DailyJournal {
  const latest = lifestyle[lifestyle.length - 1];
  const dominantEmotion = emotions.length > 0 ? emotions[emotions.length - 1].emotion : "Neutral";
  
  let summary = "";
  if (risk.level === "Low") {
    summary = "Today was a day of mental clarity and physical balance. You've managed your stress well.";
  } else if (risk.level === "Moderate") {
    summary = "You've faced some challenges today, particularly with stress and sleep. It's a good time to slow down.";
  } else {
    summary = "Today has been demanding. Your metrics suggest a high mental load. Prioritize recovery immediately.";
  }

  const highlights = [];
  if (latest?.sleepHours > 7) highlights.push("Great sleep recovery");
  if (latest?.activityLevel > 50) highlights.push("Active body movement");
  if (latest?.screenTime < 4) highlights.push("Healthy digital boundaries");

  return {
    summary,
    dominantMood: dominantEmotion,
    wellnessScore: 100 - risk.score,
    highlights
  };
}

export function performWhatIfAnalysis(
  baseLifestyle: LifestyleData,
  improvements: Partial<LifestyleData>
): MentalHealthRisk {
  const simulated = { ...baseLifestyle, ...improvements };
  return calculateMentalHealthRisk(simulated, undefined, undefined);
}
