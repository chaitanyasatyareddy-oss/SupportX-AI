import { z } from 'zod';

export const orderLookupInputSchema = z.object({
  orderId: z.string().min(1, 'Order ID is required'),
  customerId: z.any().optional()
});

export const productSearchInputSchema = z.object({
  keyword: z.string().nullish(),
  category: z.string().nullish(),
  minPrice: z.number().nullish(),
  maxPrice: z.number().nullish(),
  inStockOnly: z.boolean().default(false)
});

export const ticketCreationInputSchema = z.object({
  customerId: z.any().transform(v => String(v || 'anonymous')),
  subject: z.string().min(1, 'Subject is required'),
  issueCategory: z.enum([
    'order_issue',
    'return_refund',
    'shipping_delay',
    'damaged_item',
    'payment_failure',
    'product_inquiry',
    'technical',
    'other'
  ]),
  issueDescription: z.string().min(5, 'Issue description must be at least 5 characters'),
  priority: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  orderNumber: z.string().nullish(),
  conversationId: z.string().nullish()
});

export const faqSearchInputSchema = z.object({
  query: z.string().min(1, 'Search query is required'),
  category: z.string().nullish()
});

export const humanEscalationInputSchema = z.object({
  conversationId: z.string().min(1, 'Conversation ID is required'),
  customerId: z.any().transform(v => String(v || 'anonymous')),
  issueSummary: z.string().min(3, 'Issue summary is required'),
  escalationReason: z.string().min(1, 'Escalation reason is required'),
  priority: z.enum(['low', 'medium', 'high', 'critical']).default('high'),
  orderNumber: z.string().nullish()
});
