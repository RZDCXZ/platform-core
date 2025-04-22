import { z } from "zod";

export const searchDceChatTopicSchema = z.object({
  title_like: z.string().optional(),
  tunedLLMId: z.string().optional(),
});

export const createChatTopicSchema = z.object({
  title: z.string().min(1, "标题不能为空"),
  subtitle: z.string().min(1, "副标题不能为空"),
});

export const editChatTopicBaseInfoSchema = z.object({
  title: z.string().min(1, "标题不能为空"),
  subtitle: z.string().min(1, "副标题不能为空"),
  avatarUrl: z.string(),
  coverImageUrl: z.string().optional(),
  description: z.string().optional(),
});

export const editChatTopicTechInfoSchema = z.object({
  title: z.string().min(1, "标题不能为空"),
  subtitle: z.string().min(1, "副标题不能为空"),
  tunedLLMId: z.string().optional(),
  prompt: z.string().optional(),
});

export const editChatTopicMediaAssetsSchema = z.object({
  avatar: z
    .object({
      image: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      mp4: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      riv: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      gif: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
    })
    .optional(),
  advertiseAvatar: z
    .object({
      image: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      mp4: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      riv: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      gif: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
    })
    .optional(),
  cover: z
    .object({
      image: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      mp4: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      riv: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
      gif: z
        .object({
          url: z.string(),
          mimeType: z.string(),
        })
        .optional(),
    })
    .optional(),
});

export type SearchDceChatTopicSchemaType = z.infer<
  typeof searchDceChatTopicSchema
>;
export type CreateChatTopicSchemaType = z.infer<typeof createChatTopicSchema>;
