
import { GoogleGenAI, Type } from "@google/genai";
import { ROIData, ROIResult } from "../types";

export const getAIAnalysis = async (data: ROIData, result: ROIResult) => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing");

  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `Analyze this ROI calculation for a ${data.industry} project.
  Context: ${data.context}
  Initial Investment: ${data.currency} ${data.investment}
  Expected Revenue: ${data.currency} ${data.revenue}
  Scenario: ${data.scenario}
  Calculated ROI: ${result.roi.toFixed(2)}%
  Net Profit: ${data.currency} ${result.netProfit.toFixed(2)}
  Break-even Period: ${result.breakEvenMonths.toFixed(1)} months
  
  Provide a detailed business analysis in JSON format following the requested schema.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          status: { type: Type.STRING, description: "One of: excellent, good, average, poor" },
          summary: { type: Type.STRING },
          keyInsights: { type: Type.ARRAY, items: { type: Type.STRING } },
          improvementStrategies: { type: Type.ARRAY, items: { type: Type.STRING } },
          benchmarking: { type: Type.STRING, description: "How this compares to industry standards" }
        },
        required: ["status", "summary", "keyInsights", "improvementStrategies", "benchmarking"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Empty response from AI service");
  
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse AI response:", text);
    throw new Error("Invalid AI response format");
  }
};
