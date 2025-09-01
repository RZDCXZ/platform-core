import { z } from "zod";

export const editTriggerPromptsSchema = z.object({
  hello: z.string().optional(),
});

export type EditTriggerPromptsSchemaType = z.infer<
  typeof editTriggerPromptsSchema
>;
