import { z } from "zod";
export const searchDceVoiceSchema = z.object({
  name_like: z.string().optional(),
});
export const editVoiceBaseInfoSchema = z.object({
  name: z.string().min(1, "请输入声音名称"),
  voicer: z.string().optional(),
  avatar: z.string().optional(),
  showcase: z.string().optional(),
  showcaseAudio: z.string().optional(),
  originalVoice: z.string().optional(),
});

export const editVoiceTechInfoSchema = z.object({
  name: z.string().min(1, "请输入声音名称"),
  ttsModelId: z.string().optional(),
  parameter: z.string().optional(),
});

export const createVoiceSchema = z.object({
  name: z.string().min(1, "声音名称不能为空"),
});
export type SearchDceVoiceSchemaType = z.infer<typeof searchDceVoiceSchema>;
export type VoiceCreateSchemaType = z.infer<typeof createVoiceSchema>;
