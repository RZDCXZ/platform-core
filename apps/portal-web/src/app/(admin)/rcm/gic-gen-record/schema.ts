import { z } from "zod";

export const searchGicGenRecordSchema = z.object({
  generalCampaignId: z.string().optional(),
  week: z.string().optional(),
  deviceSellerId: z.string().optional(),
  deviceMfrId: z.string().optional(),
  createAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
});

export type SearchGicGenRecordSchemaType = z.infer<
  typeof searchGicGenRecordSchema
>;
