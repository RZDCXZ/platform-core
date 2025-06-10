import { z } from "zod";

export const searchVoiceSchema = z.object({
  name: z.string().optional(),
  ttsModelId: z.string().optional(),
  status: z.string().optional(),
});

export type SearchVoiceSchemaType = z.infer<typeof searchVoiceSchema>;
