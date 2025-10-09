import { z } from "zod";

export const charRankSearchSchema = z.object({
  series: z.array(z.string()).optional(),
});

export type CharRankSearchSchemaType = z.infer<typeof charRankSearchSchema>;
