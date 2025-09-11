import { z } from "zod";

export const applicationPageSchema = z.object({
  download: z.string().optional(),
  downloadUrl: z.string().optional(),
  androidUrl: z.string().optional(),
  iosUrl: z.string().optional(),
  // 图片素材
  appImageWebUrl: z.string().optional(),
  appImageMobileUrl: z.string().optional(),
  progressImageWebUrl: z.string().optional(),
  progressImageMobileUrl: z.string().optional(),
  conversationImageWebUrl: z.string().optional(),
  conversationImageMobileUrl: z.string().optional(),
});

export type ApplicationPageSchemaType = z.infer<typeof applicationPageSchema>;
