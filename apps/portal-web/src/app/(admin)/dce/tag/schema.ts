import { z } from "zod";

// 编辑标签 schema
export const editTagSchema = z.object({
  name: z.string().trim().min(1, { message: "标签名不能为空" }),
  color: z.string().optional(),
});

export type EditTagSchemaType = z.infer<typeof editTagSchema>;

// 搜索标签 schema
export const searchTagSchema = z.object({
  name_like: z.string().optional(),
});

export type SearchTagSchemaType = z.infer<typeof searchTagSchema>;

// 创建标签 schema
export const createTagSchema = z.object({
  name: z.string().trim().min(1, { message: "标签名不能为空" }),
  color: z.string().min(1, { message: "标签颜色不能为空" }),
});

export type CreateTagSchemaType = z.infer<typeof createTagSchema>;
