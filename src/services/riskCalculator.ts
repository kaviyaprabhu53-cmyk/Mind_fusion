import { EmotionResult, VoiceEmotionResult, LifestyleData, MentalHealthRisk, RiskLevel } from "../types";

export function calculateMentalHealthRisk(
  latestLifestyle: LifestyleData | undefined,
  latestEmotion: EmotionResult | undefined,
  latestVoice: VoiceEmotionResult | undefined
): MentalHealthRisk {
  let score = 50; // Base score
  const factors: string[] = [];

  if (latestLifestyle) {
    if (latestLifestyle.sleepHours < 6) {
      score += 15;
      factors.push("Insufficient sleep (< 6h)");
    } else if (latestLifestyle.sleepHours > 9) {
      score += 5;
      factors.push("Excessive sleep (> 9h)");
    }

    if (latestLifestyle.screenTime > 8) {
      score += 10;
      factors.push("High screen time (> 8h)");
    }

    if (latestLifestyle.dietQuality < 40) {
      score += 10;
      factors.push("Poor diet quality");
    }

    if (latestLifestyle.activityLevel < 30) {
      score += 10;
      factors.push("Sedentary lifestyle");
    }

    if (latestLifestyle.waterIntake < 1.5) {
      score += 10;
      factors.push("Low hydration (< 1.5L)");
    }

    if (latestLifestyle.mood < 40) {
      score += 15;
      factors.push("Low mood reported");
    }

    if (latestLifestyle.stressLevel > 70) {
      score += 20;
      factors.push("High stress levels");
    }

    if (latestLifestyle.socialInteraction < 30) {
      score += 10;
      factors.push("Social isolation risk");
    }
  }

  if (latestEmotion) {
    const negativeEmotions = ["sadness", "anger", "fear"];
    if (negativeEmotions.includes(latestEmotion.emotion.toLowerCase())) {
      score += 10;
      factors.push(`Recent negative facial emotion: ${latestEmotion.emotion}`);
    }
  }

  if (latestVoice) {
    const negativeEmotions = ["sadness", "anger", "fear", "anxiety", "stress"];
    if (negativeEmotions.includes(latestVoice.emotion.toLowerCase())) {
      score += 10;
      factors.push(`Recent negative voice emotion: ${latestVoice.emotion}`);
    }
  }

  let level: RiskLevel = "Low";
  if (score > 80) level = "High";
  else if (score > 50) level = "Moderate";

  return { level, score: Math.min(score, 100), factors };
}
