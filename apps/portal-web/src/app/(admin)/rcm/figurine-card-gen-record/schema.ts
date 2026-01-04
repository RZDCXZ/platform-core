import { z } from "zod";

export const searchFigurineCardGenRecordSchema = z.object({
  characterId: z.string().optional(),
  description_like: z.string().optional(),
  createAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
  updateAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
});

export type SearchFigurineCardGenRecordSchemaType = z.infer<
  typeof searchFigurineCardGenRecordSchema
>;

export const createFcGenRecordSchema = z.object({
  figurineId: z.string().min(1, "请选择小塑像"),
  quantity: z
    .number({
      required_error: "请输入数量",
      invalid_type_error: "数量必须是数字",
    })
    .min(1, "数量必须大于 0"),
  description: z.string().optional(),
});

export type CreateFcGenRecordSchemaType = z.infer<
  typeof createFcGenRecordSchema
>;
