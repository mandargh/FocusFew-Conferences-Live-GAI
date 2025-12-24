
import { GoogleGenAI, Type } from "@google/genai";
import { TechEvent } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export async function fetchLiveEvents(currentDate: string): Promise<TechEvent[]> {
  const prompt = `
    Find an exhaustive list of major tech, software development, and marketing operations conferences occurring in 2026.
    Current Date for reference: ${currentDate}.
    
    CRITICAL: Aim to find at least 20-30 high-impact events across the prioritized regions. Do not limit the response to just 10 items.
    
    COMPANY CONTEXT:
    The user is from FocusFew (https://www.focusfew.com/), a B2B Marketing and Sales Operations agency specializing in Account-Based Marketing (ABM), Lead Generation, and Revenue Operations (RevOps). 
    Prioritize events relevant to RevOps, MarTech, B2B Marketing, and Enterprise Software.

    GEOGRAPHICAL PRIORITY & CATEGORIZATION:
    Deeply explore and categorize events in these specific regions in order of priority:
    1. Pune
    2. Mumbai
    3. Bengaluru
    4. Dubai
    5. Singapore
    6. Rest of Asia
    7. UK
    8. USA
    
    RELEVANCY SCORING (Score out of 5):
    Calculate a "relevancyScore" for each event based on:
    - 40% FocusFew fit (ABM/RevOps/Sales Ops themes)
    - 30% Event Popularity/Scale
    - 30% Geography: Proximity to Pune (Pune events get max points, Mumbai/Bengaluru high points, then global).
    
    CRITICAL CONSTRAINTS: 
    1. Only include events whose "To Date" (end date) is strictly AFTER ${currentDate}.
    2. Ensure the dates, pricing, and status are specific to the 2026 versions of these events.
    3. Include a valid official website URL for each conference.
    4. Provide an "Ops Note" tailored to FocusFew's business model (ABM, RevOps, B2B Growth).
    5. Provide the results as a comprehensive JSON array.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Official name of the event" },
              startDate: { type: Type.STRING, description: "ISO 8601 start date (YYYY-MM-DD)" },
              endDate: { type: Type.STRING, description: "ISO 8601 end date (YYYY-MM-DD)" },
              location: { type: Type.STRING, description: "Full display location (e.g., ExCeL London, UK)" },
              city: { type: Type.STRING, description: "Specific city name for visual label" },
              geoCategory: { type: Type.STRING, description: "One of: Pune, Mumbai, Bengaluru, Dubai, Singapore, Rest of Asia, UK, USA" },
              websiteUrl: { type: Type.STRING, description: "Official website URL of the conference" },
              description: { type: Type.STRING, description: "Brief overview of themes" },
              statusPrice: { type: Type.STRING, description: "Registration status and current pricing" },
              opsNote: { type: Type.STRING, description: "Strategic marketing ops relevance for a B2B ABM agency" },
              relevancyScore: { type: Type.NUMBER, description: "Relevancy score from 1.0 to 5.0" },
            },
            required: ["title", "startDate", "endDate", "location", "city", "geoCategory", "websiteUrl", "description", "statusPrice", "opsNote", "relevancyScore"],
          },
        },
      },
    });

    const eventsJson = JSON.parse(response.text || "[]") as any[];
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || 'Source',
      uri: chunk.web?.uri || '#'
    })) || [];

    return eventsJson.map((ev, idx) => ({
      ...ev,
      id: `${idx}-${Date.now()}`,
      sources: sources,
      isFavorite: false
    }));
  } catch (error) {
    console.error("Error fetching events:", error);
    throw error;
  }
}
