import { isMongoId } from "class-validator";
import { z } from "zod";

export const editPresetPromptSchema = z.object({
  title: z.string().trim().min(1, { message: "提示词标题不能为空" }),
  data: z.string().optional(),
  icon: z.string().optional(),
  displayOrder: z.coerce
    .number({
      invalid_type_error: "展示顺序不能为空",
    })
    .min(0, "展示顺序必须为自然数"),
});

export type EditPresetPromptSchemaType = z.infer<typeof editPresetPromptSchema>;

export const createPresetPromptSchema = z.object({
  title: z.string().trim().min(1, { message: "提示词标题不能为空" }),
});

export type CreatePresetPromptSchemaType = z.infer<
  typeof createPresetPromptSchema
>;

export const searchPresetPromptSchema = z.object({
  title_like: z.string().optional(),
  id: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
});

export type SearchPresetPromptSchemaType = z.infer<
  typeof searchPresetPromptSchema
>;
