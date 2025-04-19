import { z } from 'zod';

export const updateStockStatusSchema = z.object({
  snList: z.array(z.string()).min(1),
  outboundType: z.enum(['RETAIL', 'WHOLESALE']).optional(),
  resellerId: z.string().optional(),
});

export type UpdateStockStatusSchemaType = z.infer<
  typeof updateStockStatusSchema
>;
