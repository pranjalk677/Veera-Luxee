import "dotenv/config";
import express, { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const PORT = 3000;
const ASSETS_DIR = path.resolve(process.cwd(), "public/assets/aistudio");

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw Object.assign(
      new Error(
        "GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets."
      ),
      { status: 500, code: "MISSING_API_KEY" }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function extractUpstreamError(err: unknown): {
  status: number;
  message: string;
  code?: string;
} {
  if (!err || typeof err !== "object") {
    return { status: 500, message: "An unexpected server error occurred." };
  }
  const e = err as {
    status?: number;
    statusCode?: number;
    code?: string;
    message?: string;
  };
  const msg = e.message ?? "Upstream Gemini API request failed.";
  const status =
    typeof e.status === "number"
      ? e.status
      : typeof e.statusCode === "number"
        ? e.statusCode
        : msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")
          ? 429
          : msg.includes("403") || msg.includes("PERMISSION_DENIED")
            ? 403
            : msg.includes("400") || msg.includes("API_KEY_INVALID")
              ? 400
              : 500;

  if (status === 429 || msg.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      code: "PAID_TIER_REQUIRED",
      message:
        "Quota exceeded or this model requires a billing-enabled Gemini API key. You can select a paid-tier key in Settings > Secrets.",
    };
  }
  if (
    status === 403 ||
    msg.includes("PERMISSION_DENIED") ||
    msg.includes("API_KEY_INVALID")
  ) {
    return {
      status,
      code: "API_KEY_PERMISSION",
      message:
        "The configured Gemini API key does not have access to this model. Please verify your key in Settings > Secrets.",
    };
  }
  return { status, code: e.code, message: msg };
}

function resolveImageInput(imageBase64?: string, imageUrl?: string, mimeType?: string): {
  data: string;
  mimeType: string;
} | null {
  if (imageBase64 && typeof imageBase64 === "string") {
    const cleaned = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, "");
    return {
      data: cleaned,
      mimeType: mimeType || "image/jpeg",
    };
  }
  if (imageUrl && typeof imageUrl === "string" && imageUrl.startsWith("/assets/aistudio/")) {
    const filename = path.basename(imageUrl);
    const fullPath = path.resolve(ASSETS_DIR, filename);
    if (fullPath.startsWith(ASSETS_DIR) && fs.existsSync(fullPath)) {
      const buf = fs.readFileSync(fullPath);
      return {
        data: buf.toString("base64"),
        mimeType: "image/jpeg",
      };
    }
  }
  return null;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "25mb" }));

  // Consultation inquiry endpoint
  app.post("/api/consultation", (req: Request, res: Response) => {
    const {
      name,
      email,
      phone,
      location,
      propertyType,
      requirements,
      budgetRange,
    } = req.body ?? {};

    if (!name || !email || !phone || !location || !propertyType || !requirements || !budgetRange) {
      res.status(400).json({
        error: "All consultation fields are required.",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(email))) {
      res.status(400).json({
        error: "Please provide a valid email address.",
      });
      return;
    }

    const referenceId = `VLS-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    res.json({
      success: true,
      referenceId,
      receivedAt: new Date().toISOString(),
      summary: {
        name: String(name).trim(),
        email: String(email).trim(),
        location: String(location).trim(),
        propertyType: String(propertyType).trim(),
        budgetRange: String(budgetRange).trim(),
      },
    });
  });

  // Gemini Intelligence: Architectural Design Brief Analyzer
  app.post("/api/ai/design-brief", async (req: Request, res: Response) => {
    try {
      const {
        prompt,
        propertyType,
        depth = "standard",
        imageBase64,
        imageUrl,
        mimeType,
      } = req.body ?? {};

      if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
        res.status(400).json({ error: "Please describe your architectural space or vision." });
        return;
      }

      const modelMap: Record<string, string> = {
        fast: "gemini-3.1-flash-lite",
        standard: "gemini-4-hydrogen",
        interactive: "gemini-4-neon",
        deep: "gemini-4-carbon",
      };
      const selectedModel = modelMap[String(depth)] ?? "gemini-4-hydrogen";

      const ai = getGeminiClient();
      const resolvedImage = resolveImageInput(imageBase64, imageUrl, mimeType);
      const parts: Array<{ text: string } | { inlineData: { data: string; mimeType: string } }> = [];

      if (resolvedImage) {
        parts.push({
          inlineData: {
            data: resolvedImage.data,
            mimeType: resolvedImage.mimeType,
          },
        });
      }

      parts.push({
        text: `Property Type: ${propertyType || "Luxury Residence"}\nClient Vision & Requirements: ${prompt.trim()}`,
      });

      const response = await ai.models.generateContent({
        model: selectedModel,
        contents: { parts },
        config: {
          systemInstruction:
            "You are the Principal Design Director at VÉRA LUXE STUDIO, an international luxury architectural interior design practice. Deliver an authoritative, refined, concrete architectural concept brief tailored to the client's space. Avoid generic clichés.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              conceptTitle: {
                type: Type.STRING,
                description: "Poetic yet architectural 3-5 word concept title.",
              },
              spatialThesis: {
                type: Type.STRING,
                description: "Two crisp sentences articulating the spatial philosophy and experience.",
              },
              materialPalette: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    finish: { type: Type.STRING },
                    application: { type: Type.STRING },
                  },
                },
                description: "4 primary architectural materials with surface finish and placement.",
              },
              lightingStrategy: {
                type: Type.STRING,
                description: "Architectural lighting approach balancing natural glazing, cove warmth, and focal luminaires.",
              },
              planningRecommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 concise, actionable space-planning recommendations.",
              },
            },
          },
        },
      });

      const raw = (response.text ?? "{}").trim();
      const parsed = JSON.parse(raw);
      res.json({ modelUsed: selectedModel, brief: parsed });
    } catch (err) {
      const formatted = extractUpstreamError(err);
      res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
    }
  });

  // High-quality Architectural Concept Image Generation (gemini-3-pro-image-preview)
  app.post("/api/ai/generate-concept", async (req: Request, res: Response) => {
    try {
      const { prompt, imageSize = "1K", aspectRatio = "16:9" } = req.body ?? {};
      if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
        res.status(400).json({ error: "Please provide an architectural concept prompt." });
        return;
      }

      const validSizes = new Set(["1K", "2K", "4K"]);
      const validRatios = new Set(["16:9", "4:3", "1:1", "3:4"]);
      const safeSize = validSizes.has(imageSize) ? imageSize : "1K";
      const safeRatio = validRatios.has(aspectRatio) ? aspectRatio : "16:9";

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3-pro-image-preview",
        contents: {
          parts: [
            {
              text: `Architectural interior photography for VÉRA LUXE STUDIO: ${prompt.trim()}. Editorial wide-angle composition, natural architectural lighting, tactile stone, warm timber, brushed metal detailing, ultra-realistic architectural digest grade.`,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: safeRatio,
            imageSize: safeSize,
          },
        },
      });

      let imageUrl: string | null = null;
      let notes = "";
      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType ?? "image/png";
          imageUrl = `data:${mime};base64,${part.inlineData.data}`;
        } else if (part.text) {
          notes += part.text;
        }
      }

      if (!imageUrl) {
        res.status(502).json({
          error: "The model did not return an image asset. Try refining the architectural description.",
        });
        return;
      }

      res.json({
        imageUrl,
        imageSize: safeSize,
        aspectRatio: safeRatio,
        notes: notes.trim(),
      });
    } catch (err) {
      const formatted = extractUpstreamError(err);
      res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
    }
  });

  // Animate Interior Image into Walkthrough Video (gemini-omni-1.2-flash via Interactions API)
  app.post("/api/ai/animate-space", async (req: Request, res: Response) => {
    try {
      const {
        imageBase64,
        imageUrl,
        mimeType,
        motionPrompt,
        aspectRatio = "16:9",
      } = req.body ?? {};

      const resolvedImage = resolveImageInput(imageBase64, imageUrl, mimeType);
      if (!resolvedImage) {
        res.status(400).json({ error: "Please upload an interior photograph or select a reference space." });
        return;
      }

      const safeRatio = aspectRatio === "9:16" ? "9:16" : "16:9";
      const promptText =
        (typeof motionPrompt === "string" && motionPrompt.trim()) ||
        "Slow, steady architectural dolly glide across the interior space as warm afternoon sunlight shifts across natural stone, walnut timber, and sculptural pendant luminaires.";

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create(
        {
          model: "gemini-omni-1.2-flash",
          input: [
            {
              type: "image",
              mime_type: resolvedImage.mimeType,
              data: resolvedImage.data,
            },
            {
              type: "text",
              text: promptText,
            },
          ],
          background: false,
          store: false,
          stream: false,
          response_format: {
            type: "video",
            aspect_ratio: safeRatio,
          },
        },
        { timeout: 300000 }
      );

      const videoPart = interaction.output_video;
      if (!videoPart || (!videoPart.data && !videoPart.uri)) {
        res.status(502).json({
          error: "Video generation completed without a playable video output.",
        });
        return;
      }

      const videoMime = videoPart.mime_type || "video/mp4";
      const videoUrl = videoPart.data
        ? `data:${videoMime};base64,${videoPart.data}`
        : videoPart.uri;

      res.json({
        videoUrl,
        aspectRatio: safeRatio,
      });
    } catch (err) {
      const formatted = extractUpstreamError(err);
      res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
    }
  });

  // Generate Ambient Architectural Soundscape (lyria-3-clip-preview / lyria-3-pro-preview)
  app.post("/api/ai/generate-soundscape", async (req: Request, res: Response) => {
    try {
      const {
        prompt,
        mode = "clip",
        imageBase64,
        imageUrl,
        mimeType,
      } = req.body ?? {};

      const selectedModel =
        mode === "pro" ? "lyria-3-pro-preview" : "lyria-3-clip-preview";
      const textPrompt =
        (typeof prompt === "string" && prompt.trim()) ||
        "Compose an understated, warm minimalist architectural ambient soundscape with resonant felt piano, soft acoustic strings, and warm spatial textures suitable for a luxury penthouse gallery.";

      const ai = getGeminiClient();
      const resolvedImage = resolveImageInput(imageBase64, imageUrl, mimeType);

      const contents = resolvedImage
        ? {
            parts: [
              { text: textPrompt },
              {
                inlineData: {
                  data: resolvedImage.data,
                  mimeType: resolvedImage.mimeType,
                },
              },
            ],
          }
        : textPrompt;

      const stream = await ai.models.generateContentStream({
        model: selectedModel,
        contents,
      });

      const audioChunks: Buffer[] = [];
      let notes = "";
      let audioMime = "audio/mpeg";

      for await (const chunk of stream) {
        const parts = chunk.candidates?.[0]?.content?.parts;
        if (!parts) continue;
        for (const part of parts) {
          if (part.inlineData?.data) {
            if (audioChunks.length === 0 && part.inlineData.mimeType) {
              audioMime = part.inlineData.mimeType;
            }
            audioChunks.push(Buffer.from(part.inlineData.data, "base64"));
          }
          if (part.text) {
            notes += part.text;
          }
        }
      }

      if (audioChunks.length === 0) {
        res.status(502).json({
          error: "The audio stream did not return sound data.",
        });
        return;
      }

      const audioBase64 = Buffer.concat(audioChunks).toString("base64");
      res.json({
        audioDataUrl: `data:${audioMime};base64,${audioBase64}`,
        notes: notes.trim(),
        modelUsed: selectedModel,
      });
    } catch (err) {
      const formatted = extractUpstreamError(err);
      res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VÉRA LUXE STUDIO server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
