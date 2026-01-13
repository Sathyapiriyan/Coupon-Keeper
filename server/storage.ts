import {
  type Coupon,
  type InsertCoupon,
  type UpdateCouponRequest,
  coupons,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, like, or } from "drizzle-orm";

export interface IStorage {
  getCoupons(search?: string, archived?: boolean): Promise<Coupon[]>;
  getCoupon(id: number): Promise<Coupon | undefined>;
  createCoupon(coupon: InsertCoupon): Promise<Coupon>;
  updateCoupon(id: number, coupon: UpdateCouponRequest): Promise<Coupon>;
  deleteCoupon(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getCoupons(search?: string, archived?: boolean): Promise<Coupon[]> {
    const query = db.select().from(coupons);

    if (search) {
      query.where(
        or(
          like(coupons.title, `%${search}%`),
          like(coupons.store, `%${search}%`),
          like(coupons.description, `%${search}%`)
        )
      );
    }
    
    if (archived !== undefined) {
      query.where(eq(coupons.isArchived, archived));
    }

    return await query.orderBy(desc(coupons.createdAt));
  }

  async getCoupon(id: number): Promise<Coupon | undefined> {
    const [coupon] = await db
      .select()
      .from(coupons)
      .where(eq(coupons.id, id));
    return coupon;
  }

  async createCoupon(insertCoupon: InsertCoupon): Promise<Coupon> {
    const [coupon] = await db
      .insert(coupons)
      .values(insertCoupon)
      .returning();
    return coupon;
  }

  async updateCoupon(id: number, updateCoupon: UpdateCouponRequest): Promise<Coupon> {
    const [updated] = await db
      .update(coupons)
      .set(updateCoupon)
      .where(eq(coupons.id, id))
      .returning();
    
    if (!updated) {
      throw new Error("Coupon not found");
    }
    
    return updated;
  }

  async deleteCoupon(id: number): Promise<void> {
    await db.delete(coupons).where(eq(coupons.id, id));
  }
}

export const storage = new DatabaseStorage();
