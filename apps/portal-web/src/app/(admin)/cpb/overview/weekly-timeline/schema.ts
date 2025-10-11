import { z } from "zod";

export const weeklyTimelineSearchSchema = z.object({
  staticAt: z.object({
    start: z.date().optional().nullable(),
    end: z.date().optional().nullable(),
  }),
  characterId: z.string().optional(),
  userScopes: z.array(z.string()).optional(),
  chatTopicId: z.string().optional(),
  series: z.array(z.string()).optional(),
});

export type WeeklyTimelineSearchSchemaType = z.infer<
  typeof weeklyTimelineSearchSchema
>;
