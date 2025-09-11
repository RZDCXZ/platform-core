import { z } from "zod";

export const cocomatePageSchema = z.object({
  videoUrl: z.string().optional(),
});

export type CocomatePageSchemaType = z.infer<
  typeof cocomatePageSchema
>;
