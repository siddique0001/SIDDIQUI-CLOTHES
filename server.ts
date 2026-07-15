import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("Warning: GEMINI_API_KEY environment variable is not set. AI Recommendations will be simulated.");
}

// AI Recommendation Route
app.post("/api/recommend", async (req, res) => {
  try {
    const { styleInput, gender, occasion, inventory = [] } = req.body;

    if (!ai) {
      // Fallback response if Gemini is not initialized
      return res.json({
        success: true,
        recommendations: [
          {
            title: "Classic Casual Outfit",
            description: "A clean casual ensemble featuring available items that fit your style.",
            matchingColors: ["Blue", "White", "Navy"],
            stylingTips: "Roll up the sleeves for a more relaxed look. Pair with clean white sneakers.",
            suggestedItemIds: inventory.slice(0, 2).map((item: any) => item.id || "")
          }
        ]
      });
    }

    // Format inventory for the prompt
    const inventoryText = inventory.length > 0 
      ? inventory.map((item: any) => `ID: ${item.id}, Name: ${item.name}, Category: ${item.category}, Colors: ${item.colors?.join(", ") || "N/A"}, Style: ${item.style || "Casual"}`).join("\n")
      : "No inventory items provided.";

    const prompt = `
      You are the official AI fashion stylist for "SIDDIQUE CLOTHES".
      Your goal is to recommend custom outfit combinations based on the user's preferences:
      - Personal style preference: "${styleInput || "Casual, trendy"}"
      - Gender: "${gender || "Any"}"
      - Occasion: "${occasion || "Everyday Wear"}"

      Here is our current store inventory:
      ${inventoryText}

      Recommend 1 to 3 outfits/combinations that can be made from this inventory (or suggest styles we carry if exact inventory isn't matching perfectly).
      Provide a title, descriptive text, recommended color pairings, styling advice, and specifically identify which item IDs from our inventory are suggested for this look.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an elite, highly professional retail stylist for SIDDIQUE CLOTHES, an upscale minimalist fashion store. Recommend styled outfits based on user style and the current available inventory.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Catchy title for this outfit look." },
                  description: { type: Type.STRING, description: "Detailed description of why this look fits their style." },
                  matchingColors: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "Colors that go extremely well with this outfit."
                  },
                  stylingTips: { type: Type.STRING, description: "Styling and coordination tips (e.g., footwear, tucking, rolling)." },
                  suggestedItemIds: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "The IDs of the items from our inventory that should be featured in this recommendation."
                  }
                },
                required: ["title", "description", "matchingColors", "stylingTips", "suggestedItemIds"]
              }
            }
          },
          required: ["recommendations"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from AI model.");
    }

    const data = JSON.parse(resultText);
    res.json({ success: true, ...data });

  } catch (error: any) {
    console.error("AI Stylist Recommendation Error:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to generate recommendations" });
  }
});

// Setup Vite Dev Server / Static files for production
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

setupServer();
