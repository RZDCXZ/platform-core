import { z } from "zod";

export const documentFormSchema = z.object({
  name: z.string().trim().min(1, { message: "文档名称不能为空" }),
});

export type DocumentFormSchemaType = z.infer<typeof documentFormSchema>;
