import { GoogleGenAI, Type } from "@google/genai";
import { DashboardStats, AIAnalysisResult } from '../types';

// Initialize Gemini Client
// Note: process.env.API_KEY is handled by the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateDashboardInsights = async (stats: DashboardStats): Promise<AIAnalysisResult> => {
  try {
    // Prepare the data context for the AI
    // We simplify the data to avoid token limits and focus on key metrics
    const contextData = {
      periodTotalSheets: stats.totalSheetsUsed,
      periodTotalJobs: stats.totalRequests,
      environmentalImpact: stats.environmentalStats,
      topDepartments: stats.departmentData.slice(0, 5), // Top 5 depts
      ecoPrintingRatio: stats.pagesPerSheetData,
      usageTrend: stats.trendData
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-preview',
      contents: `Analyze this paper usage data for an organization. 
      Context: ${JSON.stringify(contextData)}
      
      Act as a Sustainability Data Analyst. Provide:
      1. A brief executive summary of the current situation.
      2. 3-4 Key trends or anomalies observed (e.g., specific departments using too much, spikes in trends, good/bad eco-efficiency).
      3. 3-4 Actionable recommendations to reduce paper waste and costs.
      
      Keep the tone professional yet encouraging for eco-friendly behavior.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: { type: Type.STRING },
            keyTrends: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            sustainabilityRecommendations: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            }
          },
          required: ["executiveSummary", "keyTrends", "sustainabilityRecommendations"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AIAnalysisResult;
    } else {
      throw new Error("No analysis generated");
    }

  } catch (error) {
    console.error("AI Analysis failed:", error);
    // Fallback in case of API error/limit
    return {
      executiveSummary: "Unable to generate insights at this moment. Please check the network connection or API limits.",
      keyTrends: [],
      sustainabilityRecommendations: []
    };
  }
};