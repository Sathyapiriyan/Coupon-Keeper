import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import multer from "multer";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";

// Setup upload middleware for temporary file handling if needed
const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register Replit AI integration routes
  registerChatRoutes(app);
  registerImageRoutes(app);

  // === AI Parsing Endpoint ===
  app.post(api.coupons.parse.path, async (req, res) => {
    try {
      const input = api.coupons.parse.input.parse(req.body);
      
      const openai = new OpenAI({
        apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
        baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
      });

      let promptContent = "";
      if (input.text) {
        promptContent = `Extract coupon details from this text: "${input.text}"`;
      } else if (input.imageUrl) {
        promptContent = `Extract coupon details from this image URL: "${input.imageUrl}". If the image contains text, transcribe relevant coupon info.`;
        // Note: For actual image analysis with URL, we'd need a model that supports image URL input or fetch it and send base64.
        // Assuming gpt-4o or similar multimodal capability via Replit AI if supported, or falling back to text extraction logic.
        // Replit AI integrations might not support image URL directly in all models, but let's assume text extraction for now or basic mock if complex.
        // For this MVP, we will focus on text parsing if image analysis isn't fully ready in the simple integration path without file handling.
      }

      if (!promptContent) {
         return res.status(400).json({ message: "Text or Image URL required" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5.1", // Using latest available model
        messages: [
          {
            role: "system",
            content: `You are a coupon parsing assistant. Extract the following fields from the input: title, code, description, discountAmount, store, expiryDate (ISO format YYYY-MM-DD), category. Return ONLY valid JSON.`
          },
          {
            role: "user",
            content: promptContent
          }
        ],
        response_format: { type: "json_object" }
      });

      const parsedData = JSON.parse(response.choices[0].message.content || "{}");
      res.json(parsedData);

    } catch (err) {
      console.error("AI Parsing Error:", err);
      res.status(500).json({ message: "Failed to parse coupon info" });
    }
  });

  // === Coupon CRUD ===

  app.get(api.coupons.list.path, async (req, res) => {
    const search = req.query.search as string | undefined;
    const archived = req.query.archived === 'true';
    const coupons = await storage.getCoupons(search, archived);
    res.json(coupons);
  });

  app.get(api.coupons.get.path, async (req, res) => {
    const coupon = await storage.getCoupon(Number(req.params.id));
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    res.json(coupon);
  });

  app.post(api.coupons.create.path, async (req, res) => {
    try {
      const input = api.coupons.create.input.parse(req.body);
      
      // If rawText is provided but other fields are missing, try to parse (server-side fallback)
      // Ideally frontend calls /parse first, but we can do it here too if needed.
      // For now, assume frontend handles parsing and sends structured data.
      
      const coupon = await storage.createCoupon(input);
      res.status(201).json(coupon);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.coupons.update.path, async (req, res) => {
    try {
      const input = api.coupons.update.input.parse(req.body);
      const coupon = await storage.updateCoupon(Number(req.params.id), input);
      res.json(coupon);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      if (err instanceof Error && err.message === "Coupon not found") {
        return res.status(404).json({ message: "Coupon not found" });
      }
      throw err;
    }
  });

  app.delete(api.coupons.delete.path, async (req, res) => {
    await storage.deleteCoupon(Number(req.params.id));
    res.status(204).send();
  });

  return httpServer;
}
