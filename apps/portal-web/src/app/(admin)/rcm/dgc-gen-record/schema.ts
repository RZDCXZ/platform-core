import { z } from "zod";

export const searchDgcGenRecordSchema = z.object({
  campaignId: z.string().optional(),
  createAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
});

export type SearchDgcGenRecordSchemaType = z.infer<
  typeof searchDgcGenRecordSchema
>;
