import { z } from "zod";

export const resourceInfoEditSchema = z.object({
  settings: z.string().optional(),
  mimeType: z.string().optional(),
});

export type ResourceInfoEditSchemaType = z.infer<typeof resourceInfoEditSchema>;
