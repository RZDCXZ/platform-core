import { isMongoId } from "class-validator";
import { z } from "zod";

// 编辑声音模型 schema
export const editTtsModelSchema = z.object({
  name: z.string().trim().min(1, { message: "声音模型名不能为空" }),
  vendor: z.string().trim().min(1, { message: "供应商不能为空" }),
  driver: z.string().optional(),
  parameter: z.string().optional(),
  secrets: z.string().optional(),
});

export type EditTtsModelSchemaType = z.infer<typeof editTtsModelSchema>;

// 搜索声音模型 schema
export const searchTtsModelSchema = z.object({
  name_like: z.string().optional(),
  vendor: z.string().optional(),
  id: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
});

export type SearchTtsModelSchemaType = z.infer<typeof searchTtsModelSchema>;

// 创建声音模型 schema
export const createTtsModelSchema = z.object({
  name: z.string().trim().min(1, { message: "声音模型名不能为空" }),
  vendor: z.string().trim().min(1, { message: "供应商不能为空" }),
  driver: z.string().optional(),
  parameter: z.string().optional(),
  secrets: z.string().optional(),
});

export type CreateTtsModelSchemaType = z.infer<typeof createTtsModelSchema>;
