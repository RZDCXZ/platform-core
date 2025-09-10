import { z } from "zod";

export const aboutUsPageSchema = z.object({
  webUrl: z.string().optional(),
  mobileUrl: z.string().optional(),
});

export type AboutUsPageSchemaType = z.infer<typeof aboutUsPageSchema>;
