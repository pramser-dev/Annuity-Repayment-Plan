import { z } from 'zod';
import { calculateSchema, calculations } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  calculations: {
    calculate: {
      method: 'POST' as const,
      path: '/api/calculations/calculate',
      input: calculateSchema,
      responses: {
        200: z.custom<{
          schedule: {
            month: number;
            date: string;
            payment: number;
            interest: number;
            principal: number;
            remainingDebt: number;
            oneTimePayment?: number;
          }[];
          totalInterest: number;
          totalPayment: number;
          months: number;
        }>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/calculations',
      responses: {
        200: z.array(z.custom<typeof calculations.$inferSelect>()),
      },
    },
  },
};

// ============================================
// REQUIRED: buildUrl helper
// ============================================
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
