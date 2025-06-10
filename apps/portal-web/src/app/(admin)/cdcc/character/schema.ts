import { isMongoId } from "class-validator";
import { z } from "zod";

export const searchCharacterSchema = z.object({
  name_like: z.string().optional(),
  id: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
  series: z.string().optional(),
  gender: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
  designerName: z.string().optional(),
  animatorName: z.string().optional(),
  albumIds: z.array(z.string()).optional(),
  chatThemeIds: z.array(z.string()).optional(),
  chatTopicIds: z.array(z.string()).optional(),
  voiceIds: z.array(z.string()).optional(),
});

export type SearchCharacterSchemaType = z.infer<typeof searchCharacterSchema>;
