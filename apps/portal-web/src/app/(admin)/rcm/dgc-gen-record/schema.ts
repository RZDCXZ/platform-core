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
  quantity: z
    .number({
      required_error: "请输入数量",
      invalid_type_error: "数量必须是数字",
    })
    .min(1, "数量必须大于 0"),
  tags: z.array(z.string()).optional(),
});

export type CreateDgcGenRecordSchemaType = z.infer<
  typeof createDgcGenRecordSchema
>;
