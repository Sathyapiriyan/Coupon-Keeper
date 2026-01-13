import { z } from 'zod';
import { insertCouponSchema, coupons } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  coupons: {
    list: {
      method: 'GET' as const,
      path: '/api/coupons',
      input: z.object({
        search: z.string().optional(),
        archived: z.boolean().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof coupons.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/coupons/:id',
      responses: {
        200: z.custom<typeof coupons.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/coupons',
      input: insertCouponSchema.extend({
        rawText: z.string().optional(), // Text to parse
      }),
      responses: {
        201: z.custom<typeof coupons.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    parse: { // Dedicated endpoint for parsing text/image
      method: 'POST' as const,
      path: '/api/coupons/parse',
      input: z.object({
        text: z.string().optional(),
        imageUrl: z.string().optional(),
      }),
      responses: {
        200: z.custom<{
          title: string;
          code?: string;
          description?: string;
          discountAmount?: string;
          store?: string;
          expiryDate?: string;
          category?: string;
        }>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/coupons/:id',
      input: insertCouponSchema.partial(),
      responses: {
        200: z.custom<typeof coupons.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/coupons/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
