
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { GoogleGenAI, Type } from "@google/genai";
import { EnergyTip, CityStats, NewsItem } from "../types";
import { ENERGY_TIPS_LIST } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const modelId = 'gemini-2.5-flash';

// --- Tip Generation (Local) ---

export const generateEnergyTip = (stats: CityStats): EnergyTip => {
  // Purely local random tip selection
  const randomIndex = Math.floor(Math.random() * ENERGY_TIPS_LIST.length);
  return ENERGY_TIPS_LIST[randomIndex];
};

// --- News Feed Generation ---

const newsSchema = {
  type: Type.OBJECT,
  properties: {
    text: { type: Type.STRING, description: "A one-sentence news headline regarding energy, tech, or housing." },
    type: { type: Type.STRING, enum: ['positive', 'negative', 'neutral'] },
  },
  required: ['text', 'type'],
};

export const generateNewsEvent = async (stats: CityStats): Promise<NewsItem | null> => {
  const context = `Stats - Pop: ${stats.population}, Funds: €${stats.funds}, Power Load: ${stats.electricity}kW.`;
  const prompt = "Generate a short news headline about the district. Topics: Power grid status, Tech earnings, Solar adoption, Housing. Sim-city style.";

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: `${context}\n${prompt}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: newsSchema,
        temperature: 1.1, 
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      return {
        id: Date.now().toString() + Math.random(),
        text: data.text,
        type: data.type,
      };
    }
  } catch (error) {
    console.error("Error generating news:", error);
  }
  return null;
};
