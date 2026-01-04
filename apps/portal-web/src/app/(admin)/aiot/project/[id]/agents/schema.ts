import { isMongoId } from "class-validator";
import { z } from "zod";

export const searchAgentSchema = z.object({
  id: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的 ID",
    }),
  gearId: z
    .string()
    .optional()
    .refine((val) => !val || isMongoId(val), {
      message: "请输入有效的设备 ID",
    }),
});

export type SearchAgentSchemaType = z.infer<typeof searchAgentSchema>;

export const editAgentSchema = z.object({
  data: z.string().optional(),
});

export type EditAgentSchemaType = z.infer<typeof editAgentSchema>;
