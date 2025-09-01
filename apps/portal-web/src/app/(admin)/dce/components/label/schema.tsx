import { z } from "zod";

export const editLabelSchema = z.object({
  name: z.string().min(1, "标签名不能为空"),
  description: z.string().optional(),
  color: z.string().optional(),
});

export type EditLabelSchemaType = z.infer<typeof editLabelSchema>;
