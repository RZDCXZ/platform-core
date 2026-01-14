import { isMongoId } from "class-validator";
import { z } from "zod";

export const searchAchievementTypeSchema = z.object({
  id: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
  name_like: z.string().optional(),
});

export type SearchAchievementTypeSchemaType = z.infer<
  typeof searchAchievementTypeSchema
>;

export const editAchievementTypeSchema = z.object({
  name: z.string().min(1, "成就分类名不能为空"),
  displayOrder: z.coerce
    .number({
      invalid_type_error: "展示顺序不能为空",
    })
    .min(0, "展示顺序必须为自然数"),
});

export type EditAchievementTypeSchemaType = z.infer<
  typeof editAchievementTypeSchema
>;

export const createAchievementTypeSchema = z.object({
  name: z.string().min(1, "成就分类名不能为空"),
});

export type CreateAchievementTypeSchemaType = z.infer<
  typeof createAchievementTypeSchema
>;
