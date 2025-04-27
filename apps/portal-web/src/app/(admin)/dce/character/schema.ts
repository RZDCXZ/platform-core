import { z } from "zod";

export const searchDceCharacterSchema = z.object({
  gender: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
  tunedLLMId: z.string().optional(),
  voiceId: z.string().optional(),
  name: z.string().optional(),
});

export const createCharacterSchema = z.object({
  name: z.string().min(1, "角色名称不能为空"),
});

export const editCharacterBaseInfoSchema = z.object({
  name: z.string().min(1, "名称不能为空"),
  avatar: z.string(),
  portraitPhotoUrl: z.string().optional(),
  series: z.array(z.union([z.number(), z.string()])).optional(),
  age: z.number().optional(),
  genderString: z.string().optional(),
  ageString: z.string().optional(),
  gender: z.enum(["MALE", "FEMALE", "UNKNOWN"]).optional(),
  keywords: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
  bgColor: z.string().optional(),
  intro: z.string().optional(),
  story: z.string().optional(),
});

export const editCharacterTechInfoSchema = z.object({
  name: z.string().min(1, "名称不能为空"),
  voiceId: z.string().optional(),
  tunedLLMId: z.string().optional(),
  prompt: z.string().optional(),
});

export const editCharacterTriggerInfoSchema = z.object({
  name: z.string().min(1, "名称不能为空"),
  triggerCount: z.number().optional(),
});

export const editCharacterAuthorInfoSchema = z.object({
  designer: z
    .object({
      name: z.string(),
      avatar: z.string(),
    })
    .optional(),
  animator: z
    .object({
      name: z.string(),
      avatar: z.string(),
    })
    .optional(),
});

export const editTriggerInfoSchema = z.object({
  description: z.string().optional(),
  key: z.string().min(1, "KEY 不能为空"),
  type: z.enum(["CHARACTER_SKIN", "CHARACTER_AD", "CHARACTER"]),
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

export const editCharacterMediaAssetsSchema = z.object({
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
  portrait: z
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
  background: z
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

export type SearchDceCharacterSchemaType = z.infer<
  typeof searchDceCharacterSchema
>;
export type CreateCharacterSchemaType = z.infer<typeof createCharacterSchema>;

export type EditCharacterAuthorInfoSchemaType = z.infer<
  typeof editCharacterAuthorInfoSchema
>;

export type EditCharacterMediaAssetsSchemaType = z.infer<
  typeof editCharacterMediaAssetsSchema
>;

export type EditTriggerInfoSchemaType = z.infer<typeof editTriggerInfoSchema>;

export type TriggerWebsiteSettingsSchemaType = z.infer<
  typeof triggerWebsiteSettingsSchema
>;

export type TriggerMediaAssetsSchemaType = z.infer<
  typeof triggerMediaAssetsSchema
>;
