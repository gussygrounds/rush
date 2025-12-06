import { GoogleGenAI } from "@google/genai";
import { Match, Team, TeamDetails } from "../types";
import { MOCK_MATCHES } from "./mockData";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSmartReply = async (context: string): Promise<string[]> => {
    try {
        const prompt = `
            Context: Soccer fan chat.
            Last message: "${context}"
            Generate 3 short, punchy responses (max 5 words) for a fan to reply with.
            Return as a simple comma-separated list.
        `;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        const text = response.text || "";
        return text.split(',').map(s => s.trim()).slice(0, 3);
    } catch (error) {
        return ["Golazo!", "Unbelievable", "Come on!"];
    }
}

export const fetchRealMatches = async (): Promise<any[]> => {
  try {
    // Simplified prompt to avoid 500 errors from complex search queries
    const prompt = `
      Get match data for Premier League, La Liga, and Bundesliga.
      Include:
      1. RECENT RESULTS from the last 3 days (Status: FINISHED).
      2. LIVE matches happening right now.
      3. UPCOMING fixtures for the next 3 days.

      Return ONLY a JSON array. No markdown.
      Structure:
      [
        {
          "homeTeam": "Name",
          "awayTeam": "Name",
          "league": "Premier League" | "La Liga" | "Bundesliga",
          "status": "UPCOMING" | "LIVE" | "FINISHED",
          "scoreHome": 0,
          "scoreAway": 0,
          "startTime": "ISO Date",
          "venue": "Stadium",
          "minute": 90
        }
      ]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text || "";
    // Clean up potential markdown formatting from the response
    const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    try {
        const parsed = JSON.parse(jsonString);
        if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
        }
        return MOCK_MATCHES; // Fallback if empty array
    } catch (parseError) {
        console.warn("Failed to parse AI JSON, falling back to mock", text);
        return MOCK_MATCHES;
    }
  } catch (error) {
    console.error("Failed to fetch real matches, using fallback", error);
    return MOCK_MATCHES;
  }
}

export const fetchTeamDetails = async (teamName: string, league: string): Promise<TeamDetails | null> => {
    try {
        const prompt = `
            Find latest stats for ${teamName} (${league}).
            Return JSON:
            {
                "rank": number,
                "points": number,
                "form": ["W", "D", "L"],
                "lastMatches": [{ "opponent": "Name", "score": "1-0", "result": "W", "date": "YYYY-MM-DD", "league": "League" }],
                "nextMatches": [{ "opponent": "Name", "date": "YYYY-MM-DD", "time": "HH:MM", "league": "League" }]
            }
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            }
        });

        const text = response.text || "";
        const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonString);
    } catch (error) {
        console.error("Failed to fetch team details", error);
        return null;
    }
}