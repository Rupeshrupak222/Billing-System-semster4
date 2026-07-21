import { z } from 'zod';

export const createInvoiceSchema = z.object({
  customerId: z.string().uuid('Invalid customer ID'),
  type: z.enum(['TAX_INVOICE', 'RETAIL_INVOICE', 'ESTIMATE', 'QUOTATION', 'PROFORMA', 'CREDIT_NOTE', 'DEBIT_NOTE', 'DELIVERY_CHALLAN']),
  items: z.array(z.object({
    productId: z.string().uuid().optional(),
    description: z.string().min(1, 'Description is required'),
    quantity: z.number().positive('Quantity must be positive'),
    price: z.number().nonnegative('Price must be non-negative'),
    gstPercent: z.number().min(0).max(28),
  })).min(1, 'At least one item is required'),
  discount: z.number().nonnegative().optional(),
  shipping: z.number().nonnegative().optional(),
  notes: z.string().optional(),
  terms: z.string().optional(),
  dueDate: z.string().optional(),
});
