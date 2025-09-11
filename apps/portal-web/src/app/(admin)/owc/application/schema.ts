import { z } from "zod";

export const applicationPageSchema = z.object({
  download: z.string().optional(),
  downloadUrl: z.string().optional(),
  androidUrl: z.string().optional(),
  iosUrl: z.string().optional(),
});

export type ApplicationPageSchemaType = z.infer<typeof applicationPageSchema>;
