import { isMongoId } from "class-validator";
import { z } from "zod";

export const searchChatTopicSchema = z.object({
  id: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
  title_like: z.string().optional(),
  status: z.string().optional(),
});

export type SearchChatTopicSchemaType = z.infer<typeof searchChatTopicSchema>;
