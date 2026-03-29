import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const analyzeEmotionFromImage = async (base64Image: string): Promise<string> => {
  const model = "gemini-3-flash-preview";
  const prompt = "Analyze the facial expression in this image and classify the primary emotion as one of: happiness, sadness, anger, fear, neutrality. Provide a short explanation.";
  
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { text: prompt },
        { inlineData: { mimeType: "image/jpeg", data: base64Image } }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          emotion: { type: Type.STRING },
          explanation: { type: Type.STRING }
        },
        required: ["emotion", "explanation"]
      }
    }
  });

  return response.text;
};

export const analyzeTextEmotion = async (text: string): Promise<string> => {
  const model = "gemini-3-flash-preview";
  const prompt = `Analyze the emotional tone of the following text: "${text}". Classify the primary emotion and provide a brief sentiment analysis.`;
  
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          emotion: { type: Type.STRING },
          sentiment: { type: Type.STRING },
          score: { type: Type.NUMBER, description: "Sentiment score from -1 to 1" }
        },
        required: ["emotion", "sentiment", "score"]
      }
    }
  });

  return response.text;
};

export const analyzeStability = async (base64Image: string): Promise<string> => {
  const model = "gemini-3-flash-preview";
  const prompt = "Analyze the posture and walking stability of the person in this image. Look for signs of fatigue, instability, or poor posture. Provide a risk assessment (Low, Moderate, High) and specific observations.";
  
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { text: prompt },
        { inlineData: { mimeType: "image/jpeg", data: base64Image } }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskLevel: { type: Type.STRING, enum: ["Low", "Moderate", "High"] },
          observations: { type: Type.STRING },
          stabilityScore: { type: Type.NUMBER, description: "Stability score from 0 to 100" }
        },
        required: ["riskLevel", "observations", "stabilityScore"]
      }
    }
  });

  return response.text;
};

export const analyzeEmotionFromAudio = async (base64Audio: string, mimeType: string): Promise<string> => {
  const model = "gemini-3-flash-preview";
  const prompt = "Analyze the emotional tone of this audio. Classify the primary emotion (happiness, sadness, anger, fear, neutrality) and provide a brief explanation of the vocal cues detected (pitch, pace, tone).";
  
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { text: prompt },
        { inlineData: { mimeType, data: base64Audio } }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          emotion: { type: Type.STRING },
          explanation: { type: Type.STRING },
          vocalCues: { type: Type.STRING }
        },
        required: ["emotion", "explanation", "vocalCues"]
      }
    }
  });

  return response.text;
};

export const getChatResponse = async (message: string, context: string): Promise<string> => {
  const model = "gemini-3-flash-preview";
  const response = await ai.models.generateContent({
    model,
    contents: message,
    config: {
      systemInstruction: `
        You are a compassionate mental wellness companion embedded in a health monitoring app. 
        Your role is to provide emotional support, explain the user's health data in simple terms, and offer personalised guidance.

        User's current data snapshot:
        ${context}

        Guidelines:
        - Acknowledge the user's feelings first before giving advice.
        - Reference their personal data naturally when relevant (don't recite it robotically).
        - Offer 1 practical suggestion if appropriate.
        - If risk level is High, gently encourage professional support.
        - Never diagnose. Never be dismissive. Always validate.
        - Keep responses under 120 words unless the user asks for more detail.

        Respond as a warm, knowledgeable wellness companion.
      `,
    }
  });

  return response.text;
};
