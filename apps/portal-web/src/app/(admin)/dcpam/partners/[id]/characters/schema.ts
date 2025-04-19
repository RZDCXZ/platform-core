import { isMongoId } from "class-validator";
import { z } from "zod";

export const searchCharacterSchema = z.object({
  id: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
  name_like: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
  tunedLLMId: z.string().optional(),
  status: z.string().optional(),
});

export type SearchCharacterSchemaType = z.infer<typeof searchCharacterSchema>;
