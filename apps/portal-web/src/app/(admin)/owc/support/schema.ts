import { z } from "zod";

export const supportFormSchema = z.object({
  title: z.string().trim().min(1, { message: "分类名称不能为空" }),
});

export type SupportFormSchemaType = z.infer<typeof supportFormSchema>;
