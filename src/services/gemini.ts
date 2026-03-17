import { GoogleGenAI, Type } from "@google/genai";

export interface CaptionRequest {
  mainThought: string;
  date: string;
  theme: string;
  additionalInfo: string;
}

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured. Please add it in the Secrets panel.");
  }
  return new GoogleGenAI({ apiKey });
};

const captionSchema = {
  type: Type.OBJECT,
  properties: {
    facebook: { type: Type.STRING },
    instagram: { type: Type.STRING },
    tiktok: { type: Type.STRING },
    hashtags: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    }
  },
  required: ["facebook", "instagram", "tiktok", "hashtags"]
};

export const generateCaptionFromText = async (request: CaptionRequest) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{
      parts: [{
        text: `
          Generate 3 different social media captions (one for Facebook, one for Instagram, and one for TikTok) based on the following information:
          - Main Thought/Purpose: ${request.mainThought}
          - Date: ${request.date}
          - Theme: ${request.theme}
          - Additional Info: ${request.additionalInfo}

          For each caption, include relevant emojis and a set of suggested hashtags.
        `
      }]
    }],
    config: {
      responseMimeType: "application/json",
      responseSchema: captionSchema,
    },
  });

  return JSON.parse(response.text || "{}");
};

export const generateCaptionFromImage = async (base64Image: string, mimeType: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{
      parts: [
        {
          inlineData: {
            data: base64Image.split(",")[1],
            mimeType: mimeType,
          },
        },
        {
          text: "Analyze this image and generate 3 different social media captions (Facebook, Instagram, TikTok) and suggested hashtags.",
        },
      ]
    }],
    config: {
      responseMimeType: "application/json",
      responseSchema: captionSchema,
    },
  });

  return JSON.parse(response.text || "{}");
};
