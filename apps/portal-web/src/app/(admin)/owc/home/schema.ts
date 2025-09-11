import { z } from "zod";

export const homePageSchema = z.object({
  //使用场景素材
  feature: z.object({
    imageWebUrls: z.array(z.string()),
    imageMobileUrls: z.array(z.string()),
  }),
});

export type HomePageSchemaType = z.infer<typeof homePageSchema>;
