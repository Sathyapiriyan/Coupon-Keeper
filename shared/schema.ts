import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  code: text("code"),
  description: text("description"),
  discountAmount: text("discount_amount"),
  store: text("store"),
  expiryDate: timestamp("expiry_date"),
  category: text("category"),
  imageUrl: text("image_url"),
  isArchived: boolean("is_archived").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCouponSchema = createInsertSchema(coupons).omit({
  id: true,
  createdAt: true,
  isArchived: true,
});

export type Coupon = typeof coupons.$inferSelect;
export type InsertCoupon = z.infer<typeof insertCouponSchema>;

// Request types
export type CreateCouponRequest = InsertCoupon & {
  rawText?: string; // For AI parsing
};

export type UpdateCouponRequest = Partial<InsertCoupon>;

export interface ParsedCouponResponse {
  title: string;
  code?: string;
  description?: string;
  discountAmount?: string;
  store?: string;
  expiryDate?: string; // ISO string
  category?: string;
}

export * from "./models/chat";
