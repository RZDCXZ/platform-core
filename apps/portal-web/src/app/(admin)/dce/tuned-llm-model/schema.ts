import { isMongoId } from "class-validator";
import { z } from "zod";

// 编辑预训练大模型 schema
export const editTunedLlmModelSchema = z.object({
  name: z.string().trim().min(1, { message: "预训练大模型名不能为空" }),
  key: z.string().trim().min(1, { message: "预训练大模型KEY不能为空" }),
  llm: z.string().trim().min(1, { message: "大模型不能为空" }),
  driver: z.string().optional(),
  parameter: z.string().optional(),
  secrets: z.string().optional(),
});

export type EditTunedLlmModelSchemaType = z.infer<
  typeof editTunedLlmModelSchema
>;

// 搜索预训练大模型 schema
export const searchTunedLlmModelSchema = z.object({
  name_like: z.string().optional(),
  key: z.string().optional(),
  llm: z.string().optional(),
  id: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
});

export type SearchTunedLlmModelSchemaType = z.infer<
  typeof searchTunedLlmModelSchema
>;

// 创建预训练大模型 schema
export const createTunedLlmModelSchema = z.object({
  name: z.string().trim().min(1, { message: "预训练大模型名不能为空" }),
  key: z.string().trim().min(1, { message: "预训练大模型KEY不能为空" }),
  llm: z.string().trim().min(1, { message: "大模型不能为空" }),
});

export type CreateTunedLlmModelSchemaType = z.infer<
  typeof createTunedLlmModelSchema
>;
