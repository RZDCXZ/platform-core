import { isMongoId } from "class-validator";
import { z } from "zod";

export const searchAchievementSchema = z.object({
  id: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
  achievementTypeId: z.string().optional(),
  name_like: z.string().optional(),
});

export type SearchAchievementSchemaType = z.infer<
  typeof searchAchievementSchema
>;

export const editAchievementSchema = z.object({
  name: z.string().min(1, "成就名不能为空"),
  achievementTypeId: z.string().min(1, "成就分类不能为空"),
  matchingPrompt: z.string().optional(),
  summary: z.string().optional(),
  detail: z.string().optional(),
  badge: z.string().optional(),
  badgeInactive: z.string().optional(),
  displayOrder: z.coerce
    .number({
      invalid_type_error: "展示顺序不能为空",
    })
    .min(0, "展示顺序必须为自然数"),
});

export type EditAchievementSchemaType = z.infer<typeof editAchievementSchema>;

export const createAchievementSchema = z.object({
  name: z.string().min(1, "成就名不能为空"),
  achievementTypeId: z.string().min(1, "成就分类不能为空"),
});

export type CreateAchievementSchemaType = z.infer<
  typeof createAchievementSchema
>;
