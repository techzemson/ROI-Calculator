
import { GoogleGenAI, Type } from "@google/genai";
import { ROIData, ROIResult } from "../types";

export const getAIAnalysis = async (data: ROIData, result: ROIResult) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Analyze this ROI calculation for a ${data.industry} project.
  Context: ${data.context}
  Initial Investment: ${data.currency} ${data.investment}
  Expected Revenue: ${data.currency} ${data.revenue}
  Scenario: ${data.scenario}
  Calculated ROI: ${result.roi.toFixed(2)}%
  Net Profit: ${data.currency} ${result.netProfit.toFixed(2)}
  Break-even Period: ${result.breakEvenMonths.toFixed(1)} months
  
  Provide a detailed business analysis.`;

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

  return JSON.parse(response.text);
};
