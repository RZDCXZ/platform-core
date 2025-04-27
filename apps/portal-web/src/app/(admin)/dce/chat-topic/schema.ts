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

export const editChatTopicTriggerInfoSchema = z.object({
  title: z.string().min(1, "名称不能为空"),
  triggerCount: z.number().optional(),
});

export const editTriggerInfoSchema = z.object({
  description: z.string().optional(),
  key: z.string().min(1, "KEY 不能为空"),
  // 只能是CHAT_TOPIC
  type: z.enum(["CHAT_TOPIC"]).default("CHAT_TOPIC"),
});

export const triggerMediaAssetsSchema = z.object({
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
  signature: z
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

export const triggerWebsiteSettingsSchema = z.object({
  h201: z
    .object({
      audioUrl: z.string().optional(),
      buyLink: z.string().optional(),
    })
    .optional(),
  redirectTo: z.string().optional(),
});

export type SearchDceChatTopicSchemaType = z.infer<
  typeof searchDceChatTopicSchema
>;
export type CreateChatTopicSchemaType = z.infer<typeof createChatTopicSchema>;

export type EditTriggerInfoSchemaType = z.infer<typeof editTriggerInfoSchema>;

export type TriggerMediaAssetsSchemaType = z.infer<
  typeof triggerMediaAssetsSchema
>;

export type TriggerWebsiteSettingsSchemaType = z.infer<
  typeof triggerWebsiteSettingsSchema
>;
