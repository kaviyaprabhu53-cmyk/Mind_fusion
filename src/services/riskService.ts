import { GoogleGenAI, Type } from "@google/genai";
import { DetailedRiskAnalysis, EmotionResult, LifestyleData, StabilityResult, VoiceEmotionResult } from "../types";

export async function generateDetailedRiskAnalysis(
  emotions: EmotionResult[],
  voiceEmotions: VoiceEmotionResult[],
  stability: StabilityResult[],
  lifestyle: LifestyleData[]
): Promise<DetailedRiskAnalysis> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  
  const latestEmotion = emotions[emotions.length - 1];
  const latestVoice = voiceEmotions[voiceEmotions.length - 1];
  const latestStability = stability[stability.length - 1];
  const latestLifestyle = lifestyle[lifestyle.length - 1];
  
  // Calculate trend
  let trend = "stable";
  if (lifestyle.length >= 2) {
    const last = lifestyle[lifestyle.length - 1];
    const prev = lifestyle[lifestyle.length - 2];
    if (last.mood > prev.mood && last.sleepHours >= prev.sleepHours) trend = "improving";
    else if (last.mood < prev.mood || last.stressLevel > prev.stressLevel) trend = "declining";
  }

  const prompt = `
    You are a mental health risk classifier. You have received multi-modal data for a user:

    Facial emotion score: ${latestEmotion?.emotion || "Unknown"} (${latestEmotion?.explanation || "N/A"})
    Voice emotion score: ${latestVoice?.emotion || "Unknown"} (${latestVoice?.explanation || "N/A"})
    Text sentiment: ${latestEmotion?.emotion || "Unknown"} (derived from facial expression)
    Lifestyle score: ${latestLifestyle?.mood || 50}/100
    Sleep deficit: ${latestLifestyle ? (8 - latestLifestyle.sleepHours).toFixed(1) : "Unknown"}h
    Activity level: ${latestLifestyle?.activityLevel || "Unknown"}%
    Stability Score: ${latestStability?.stabilityScore || "Unknown"}/100
    Historical risk trend: ${trend} (improving / stable / declining)

    Based on all inputs:
    1. Classify overall risk: Low / Moderate / High
    2. Explain the 3 key factors driving this classification
    3. List early warning signs present, if any
    4. Recommend immediate actions (if High risk, include crisis resources)
    5. Suggest what to monitor closely over the next 48 hours

    Use clinical sensitivity. For High risk, always include: "Please consider speaking with a mental health professional."
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskLevel: { type: Type.STRING, enum: ["Low", "Moderate", "High"] },
          keyFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
          earlyWarningSigns: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          monitoringSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["riskLevel", "keyFactors", "earlyWarningSigns", "recommendations", "monitoringSuggestions"],
      },
    },
  });

  const result = JSON.parse(response.text);
  return {
    ...result,
    timestamp: new Date().toISOString(),
  };
}
