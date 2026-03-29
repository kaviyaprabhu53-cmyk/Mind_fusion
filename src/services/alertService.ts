import { GoogleGenAI, Type } from "@google/genai";
import { Alert, AlertUrgency, RiskLevel } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function generateAlert(
  userName: string,
  alertType: string,
  triggerData: string,
  riskLevel: RiskLevel,
  timeOfDay: string
): Promise<Alert> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      You are an alert generation engine for a mental health monitoring platform. Based on the following triggered condition, generate a user-facing alert message.

      Alert type: ${alertType}
      Triggering data: ${triggerData}
      User's name: ${userName}
      Risk level: ${riskLevel}
      Time of day: ${timeOfDay}

      Generate:
      1. A short alert title (max 8 words)
      2. A 1–2 sentence explanation in plain, non-alarming language
      3. One immediate recommended action
      4. Urgency level: Info / Warning / Critical

      For Critical alerts only: append — "Consider reaching out to your care team or a trusted person today."

      Tone: calm, clear, never panicked.
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          explanation: { type: Type.STRING },
          recommendedAction: { type: Type.STRING },
          urgency: { 
            type: Type.STRING,
            enum: ["Info", "Warning", "Critical"]
          }
        },
        required: ["title", "explanation", "recommendedAction", "urgency"]
      }
    }
  });

  const result = JSON.parse(response.text);
  
  return {
    id: Math.random().toString(36).substring(7),
    title: result.title,
    explanation: result.explanation,
    recommendedAction: result.recommendedAction,
    urgency: result.urgency as AlertUrgency,
    timestamp: new Date().toISOString()
  };
}
