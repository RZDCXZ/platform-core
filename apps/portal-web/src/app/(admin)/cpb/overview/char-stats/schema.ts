import { z } from "zod";

export const charStatsSearchSchema = z.object({
  staticAt: z.object({
    start: z.date().optional().nullable(),
    end: z.date().optional().nullable(),
  }),
  userScopes: z.array(z.string()).optional(),
  chatTopicId: z.string().optional(),
  series: z.array(z.string()).optional(),
});

export type CharStatsSearchSchemaType = z.infer<typeof charStatsSearchSchema>;
