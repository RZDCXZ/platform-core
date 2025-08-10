import { z } from "zod";

export const editResourceLabelSchema = z.object({
  name: z.string().min(1, "标签名不能为空"),
  key: z.string().optional(),
  description: z.string().optional(),
  color: z.string().optional(),
});
export const createResourceLabelSchema = z.object({
  name: z.string().min(1, "标签名不能为空"),
  key: z.string(),
  description: z.string().optional(),
  color: z.string().optional(),
  partnerId: z.string().trim().min(1, { message: "partner不能为空" }),
});

export type CreateResourceLabelSchemaType = z.infer<
  typeof createResourceLabelSchema
>;
export type EditResourceLabelSchemaType = z.infer<
  typeof editResourceLabelSchema
>;
