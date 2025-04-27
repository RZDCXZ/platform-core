import { z } from "zod";

export const editVoiceBaseInfoSchema = z.object({
  name: z.string().min(1, "请输入声音名称"),
  voicer: z.string().min(1, "请输入声音作者"),
  avatar: z.string().optional(),
  showcase: z.string().min(1, "请输入演示文本"),
  showcaseAudio: z.string().optional(),
  originalVoice: z.string().optional(),
});

export const editVoiceTechInfoSchema = z.object({
  name: z.string().min(1, "请输入声音名称"),
  ttsModelId: z.string().min(1, "请选择声音模型"),
  parameter: z.string().min(1, "请输入配置参数"),
});

export const createVoiceSchema = z.object({
  name: z.string().min(1, "声音名称不能为空"),
  voicer: z.string().min(1, "声音作者不能为空"),
  parameter: z.string().min(1, "配置参数不能为空"),
  showcase: z.string().min(1, "演示文本不能为空"),
  ttsModelId: z.string().min(1, "请选择声音模型"),
});

export type VoiceCreateSchemaType = z.infer<typeof createVoiceSchema>;
