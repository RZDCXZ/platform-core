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
  prompt: z.string().optional(),
  settings: z
    .object({
      openTime: timeRangeSchema.optional(),
    })
    .optional(),
});

export type CreatePodcastSchemaType = z.infer<typeof createPodcastSchema>;
