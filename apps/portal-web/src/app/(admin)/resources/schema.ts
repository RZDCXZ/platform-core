import { isMongoId } from "class-validator";
import { z } from "zod";

const baseResourceSchemaObject = {
  name: z.string().trim().min(1, { message: "资源名不能为空" }),
  url: z.string().min(1, { message: "内容不能为空" }),
  labelIds: z.array(z.string()).optional(),
  contentType: z.string().optional(),
  key: z.string().optional(),
  partnerId: z.string().trim().min(1, { message: "partner不能为空" }),
};

export const createResourceSchema = z.object({
  ...baseResourceSchemaObject,
});

export const editResourceSchema = z.object({
  ...baseResourceSchemaObject,
});

export const searchResourceSchema = z.object({
  name: z.string().optional(),
  id: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
  labelIds: z.array(z.string()).optional(),
  contentTypeStart: z.string().optional(),
  partnerId: z.string().optional(),
});

export type EditResourceSchemaType = z.infer<typeof editResourceSchema>;
export type CreateResourceSchemaType = z.infer<typeof createResourceSchema>;
export type SearchResourceSchemaType = z.infer<typeof searchResourceSchema>;
