import { z } from "zod";

export const homeCommentSchema = z.object({
  type: z.string().optional(),
  name: z.string().optional(),
  content: z.string().max(50, "内容必须在50字内").optional(),
  imageUrl: z.string().optional(),
  imageCircle: z.boolean().optional(),
});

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
  // 评论
  comments: z.array(homeCommentSchema),
});

export type HomePageSchemaType = z.infer<typeof homePageSchema>;

export type HomeCommentSchemaType = z.infer<typeof homeCommentSchema>;
