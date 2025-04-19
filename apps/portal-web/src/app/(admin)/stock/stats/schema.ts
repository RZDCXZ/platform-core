import { z } from 'zod';

export const stockStatsSearchSchema = z.object({
  mfrNo: z.array(z.string()).optional(),
  lotNo: z.array(z.string()).optional(),
  sellerNo: z.array(z.string()).optional(),
  seriesNo: z.array(z.string()).optional(),
  sku: z.array(z.string()).optional(),
  reseller: z.array(z.string()).optional(),
});

export type StockStatsSearchSchemaType = z.infer<typeof stockStatsSearchSchema>;
