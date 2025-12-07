import { z } from 'zod';

export const productFilterSchema = z.object({
    search: z.string().optional(),
    minIncome: z.string().optional().transform(v => v ? Number(v) : undefined),
    minCreditScore: z.string().optional().transform(v => v ? Number(v) : undefined),
    maxApr: z.string().optional().transform(v => v ? Number(v) : undefined),
});

export const askAiSchema = z.object({
    productId: z.string().uuid(),
    message: z.string().min(1),
    history: z.array(z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string(),
    })).optional().default([]),
});
