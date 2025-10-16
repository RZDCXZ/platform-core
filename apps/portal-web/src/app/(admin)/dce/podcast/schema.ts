import { z } from "zod";

export const timeRangeSchema = z.object({
  start: z.string(),
  end: z.string(),
});

export const createPodcastSchema = z.object({
  title: z.string().min(1, "播客标题不能为空"),
});

export const editPodcastSchema = z.object({
  title: z.string().min(1, "播客标题不能为空"),
  description: z.string().optional(),
  tunedLLMId: z.string().optional(),
  tunedLLMBackupId: z.string().optional(),
  prompt: z.string().optional(),
  settings: z
    .object({
      openTime: timeRangeSchema.optional(),
    })
    .optional(),
  labelIds: z.array(z.string()).optional(),
  shelfToScopes: z.array(z.string()).optional(),
  shelfToDeviceSeries: z.array(z.string()).optional(),
  shelfToCharacters: z.array(z.string()).optional(),
});

export const searchPodcastSchema = z.object({
  title_like: z.string().optional(),
  description_like: z.string().optional(),
  tunedLLMId: z.string().optional(),
  labelIds: z.array(z.string()).optional(),
  openTime: z
    .object({
      start: z.string().optional(),
      end: z.string().optional(),
    })
    .optional(),
  status: z.string().optional(),
  searchShelfToScopes: z.array(z.string()).optional(),
  searchShelfToDeviceSeries: z.array(z.string()).optional(),
  searchShelfToCharacters: z.array(z.string()).optional(),
});

export type CreatePodcastSchemaType = z.infer<typeof createPodcastSchema>;
export type SearchPodcastSchemaType = z.infer<typeof searchPodcastSchema>;
