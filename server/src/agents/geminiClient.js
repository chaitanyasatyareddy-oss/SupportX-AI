import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config/env.js';

let genAI = null;
if (config.GEMINI_API_KEY) {
  try {
    genAI = new GoogleGenerativeAI(config.GEMINI_API_KEY);
    console.log('[Gemini] Google Generative AI initialized with API Key.');
  } catch (err) {
    console.warn(`[Gemini] Initialization warning: ${err.message}`);
  }
} else {
  console.log('[Gemini] No GEMINI_API_KEY configured. Multi-Agent Engine will utilize built-in high-fidelity domain intelligence and tool calling.');
}

export async function callGeminiOrFallback({ systemPrompt, userPrompt, fallbackFn, modelName = 'gemini-1.5-flash' }) {
  if (genAI && config.GEMINI_API_KEY) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName, systemInstruction: systemPrompt });
      const result = await model.generateContent(userPrompt);
      const text = result.response.text();
      // Try to parse JSON if requested
      try {
        const clean = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(clean);
      } catch (jsonErr) {
        return { text };
      }
    } catch (err) {
      console.warn(`[Gemini API] Call failed (${err.message}). Activating domain intelligence fallback.`);
      return await fallbackFn();
    }
  }

  // Built-in intelligent agent logic
  return await fallbackFn();
}
