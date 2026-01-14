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
  app.post(api.coupons.parse.path, upload.single('image'), async (req, res) => {
    try {
      const input = api.coupons.parse.input.parse(req.body);
      
      const openai = new OpenAI({
        apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
        baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
      });

      let messages: any[] = [
        {
          role: "system",
          content: `You are a coupon parsing assistant. Extract the following fields from the input: title, code, description, discountAmount, store, expiryDate (ISO format YYYY-MM-DD), category. Return ONLY valid JSON.`
        }
      ];

      if (req.file) {
        const base64Image = req.file.buffer.toString('base64');
        messages.push({
          role: "user",
          content: [
            { type: "text", text: "Extract coupon details from this image." },
            {
              type: "image_url",
              image_url: {
                url: `data:${req.file.mimetype};base64,${base64Image}`,
              },
            },
          ],
        });
      } else if (input.text) {
        messages.push({
          role: "user",
          content: `Extract coupon details from this text: "${input.text}"`
        });
      } else if (input.imageUrl) {
        messages.push({
          role: "user",
          content: [
            { type: "text", text: "Extract coupon details from this image URL." },
            {
              type: "image_url",
              image_url: {
                url: input.imageUrl,
              },
            },
          ],
        });
      } else {
        return res.status(400).json({ message: "Text, Image File, or Image URL required" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // Using multimodal model for image support
        messages: messages,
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
      // Pre-process date if it's a string from the client
      const body = { ...req.body };
      if (typeof body.expiryDate === 'string' && body.expiryDate) {
        body.expiryDate = new Date(body.expiryDate);
      } else if (body.expiryDate === '') {
        body.expiryDate = null;
      }

      const input = api.coupons.create.input.parse(body);
      
      const coupon = await storage.createCoupon(input);
      res.status(201).json(coupon);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error("Coupon Creation Error:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put(api.coupons.update.path, async (req, res) => {
    try {
      // Pre-process date if it's a string from the client
      const body = { ...req.body };
      if (typeof body.expiryDate === 'string' && body.expiryDate) {
        body.expiryDate = new Date(body.expiryDate);
      } else if (body.expiryDate === '') {
        body.expiryDate = null;
      }

      const input = api.coupons.update.input.parse(body);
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
      console.error("Coupon Update Error:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.coupons.delete.path, async (req, res) => {
    await storage.deleteCoupon(Number(req.params.id));
    res.status(204).send();
  });

  return httpServer;
}
