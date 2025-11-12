import { z } from "zod";

export const fileInfoEditSchema = z.object({
  name: z.string().optional(),
  mimeType: z.string().optional(),
  settings: z.string().optional(),
});

export type FileInfoEditSchemaType = z.infer<typeof fileInfoEditSchema>;
