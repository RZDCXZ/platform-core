import { z } from 'zod';

export const stockItemSearchSchema = z.object({
  sn: z.array(z.string()).optional(),
  mfrWeek: z.array(z.string()).optional(),
  sku: z.array(z.string()).optional(),
  status: z.array(z.string()).optional(),
  stockStatus: z.array(z.string()).optional(),
  stockReseller: z.array(z.string()).optional(),
  abnormalStates: z.array(z.string()).optional(),
  salesOrderNo: z.array(z.string()).optional(),
  seriesId: z.array(z.string()).optional(),
  sellerId: z.array(z.string()).optional(),
  mfrId: z.array(z.string()).optional(),
});

export type StockItemSearchSchemaType = z.infer<typeof stockItemSearchSchema>;
