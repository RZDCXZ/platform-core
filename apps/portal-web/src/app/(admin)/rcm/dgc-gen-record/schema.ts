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

export const createDgcGenRecordSchema = z.object({
  campaignId: z.string().min(1, "请选择促销"),
  quantity: z.number().min(1, "数量必须大于 0"),
  tags: z.array(z.string()).optional(),
});

export type CreateDgcGenRecordSchemaType = z.infer<
  typeof createDgcGenRecordSchema
>;
