import { GoogleGenAI, Type } from '@google/genai';
import crypto from 'crypto';

const analysisCache = new Map();

export const analyzeText = async (text: string) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY environment variable is missing');
  }

  const textHash = crypto.createHash('sha256').update(text).digest('hex');
  if (analysisCache.has(textHash)) {
    return analysisCache.get(textHash);
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const prompt = `
    You are an expert psychologist and text analyst.
    Analyze the following journal entry from a user who just completed an immersive nature session.
    
    Extract the following:
    1. A single dominant emotion label (e.g., calm, anxious, sad, happy, focused, relaxed).
    2. 3 to 6 important keywords from the text.
    3. A 1 to 2 sentence summary of what the user experienced.
    
    Journal Entry:
    "${text}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.3,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            emotion: { type: Type.STRING, description: "A single dominant emotion label" },
            keywords: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "3 to 6 important keywords"
            },
            summary: { type: Type.STRING, description: "A 1 to 2 sentence summary" }
          },
          required: ["emotion", "keywords", "summary"]
        }
      }
    });

    const parsedResult = JSON.parse(response.text || '{}');
    
    analysisCache.set(textHash, parsedResult);
    if (analysisCache.size > 1000) {
      const firstKey = analysisCache.keys().next().value;
      analysisCache.delete(firstKey);
    }

    return parsedResult;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw new Error('Failed to analyze text with LLM');
  }
};
