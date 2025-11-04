import { isMongoId } from "class-validator";
import { z } from "zod";

export const searchFigurineCardSchema = z.object({
  code: z.string().optional(),
  characterId: z.string().optional(),
  useBy: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 用户ID",
    }),
  useAt: z
    .object({
      start: z.date().optional().nullable(),
      end: z.date().optional().nullable(),
    })
    .optional(),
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

export type SearchFigurineCardSchemaType = z.infer<
  typeof searchFigurineCardSchema
>;
