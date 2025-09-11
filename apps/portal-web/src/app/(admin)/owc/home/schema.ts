import { z } from "zod";

export const homePageSchema = z.object({
  //banner素材

  hero: z.array(
    z.object({
      bgVideoWebUrl: z.string().optional(),
      bgImgMobileUrl: z.string().optional(),
      videoUrl: z.string().optional(),
    }),
  ),
  //使用场景素材
  feature: z.object({
    imageWebUrls: z.array(z.string()).optional(),
    imageMobileUrls: z.array(z.string()).optional(),
  }),
});

export type HomePageSchemaType = z.infer<typeof homePageSchema>;
