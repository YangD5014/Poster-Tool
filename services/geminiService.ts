import { GoogleGenAI, Type } from "@google/genai";
import { AIResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCopywriting = async (appName: string, description: string): Promise<AIResponse> => {
  const prompt = `
    You are an expert marketing copywriter for mobile and web applications.
    The user has an app named "${appName}".
    Description: "${description}".
    
    Please generate a catchy, short, and punchy Headline (max 8 words) and a persuasive Subheadline (max 15 words) for a promotional poster.
    The tone should be professional yet exciting.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            subheadline: { type: Type.STRING },
          },
          required: ["headline", "subheadline"],
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
        throw new Error("Empty response from AI");
    }
    return JSON.parse(jsonText) as AIResponse;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
