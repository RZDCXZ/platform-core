import { z } from "zod";
export const searchDceVoiceSchema = z.object({
  name_like: z.string().optional(),
  labelIds: z.array(z.string()).optional(),
});
export const editVoiceSchema = z.object({
  name: z.string().min(1, "请输入声音名称"),
  voicer: z.string().optional(),
  avatar: z.string().optional(),
  showcase: z.string().optional(),
  showcaseAudio: z.string().optional(),
  originalVoice: z.string().optional(),
  ttsModelId: z.string().optional(),
  ttsModelIdBackupId: z.string().optional(),
  parameter: z.string().optional(),
  labelIds: z.array(z.string()).optional(),
});

export const createVoiceSchema = z.object({
  name: z.string().min(1, "声音名称不能为空"),
});
export const editVoicePromptsInfoSchema = z.object({
  voicePrompts: z
    .object({
      hello: z.string(),
    })
    .optional(),
});
export type SearchDceVoiceSchemaType = z.infer<typeof searchDceVoiceSchema>;
export type VoiceCreateSchemaType = z.infer<typeof createVoiceSchema>;
export type EditVoicePromptsInfoSchemaType = z.infer<
  typeof editVoicePromptsInfoSchema
>;
