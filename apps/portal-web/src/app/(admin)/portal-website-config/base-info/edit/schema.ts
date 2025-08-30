import { z } from "zod";

export const formSchema = z.object({
  logo: z.string(),
  contactNum: z.string().min(1, "联系电话不能为空"),
  welcomeMessage: z.string().min(1, "欢迎语不能为空").max(15, "请勿超过15字。"),
});
export type FormSchemaType = z.infer<typeof formSchema>;
