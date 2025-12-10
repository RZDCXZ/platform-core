import { z } from "zod";

export const searchDceCharacterSchema = z.object({
  gender: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
  labelIds: z.array(z.string()).optional(),
  tunedLLMId: z.string().optional(),
  voiceId: z.string().optional(),
  name_like: z.string().optional(),
  searchShelfToScopes: z.array(z.string()).optional(),
  searchShelfToDeviceSeries: z.array(z.string()).optional(),
  searchShelfByVoices: z.array(z.string()).optional(),
  searchShelfByChatTopics: z.array(z.string()).optional(),
});

export const createCharacterSchema = z.object({
  name: z.string().min(1, "角色名称不能为空"),
  type: z.enum(["IP", "PRESET"], {
    errorMap: () => ({ message: "请选择角色类型" }),
  }),
});

export const editCharacterSchema = z.object({
  name: z.string().min(1, "名称不能为空"),
  type: z.enum(["IP", "PRESET"]),
  avatar: z.string(),
  portraitPhotoUrl: z.string().optional(),
  series: z.array(z.union([z.number(), z.string()])).optional(),
  age: z.number().optional(),
  genderString: z.string().optional(),
  ageString: z.string().optional(),
  gender: z.enum(["MALE", "FEMALE", "UNKNOWN"]).optional(),
  keywords: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
  labelIds: z.array(z.string()).optional(),
  bgColor: z.string().optional(),
  intro: z.string().optional(),
  story: z.string().optional(),
  voiceId: z.string().optional(),
  voiceBackupId: z.string().optional(),
  tunedLLMId: z.string().optional(),
  tunedLLMBackupId: z.string().optional(),
  prompt: z.string().optional(),
  parameter: z.string().optional(),
  triggerCount: z.number().optional(),
  figurineCount: z.number().optional(),
  shelfToScopes: z.array(z.string()).optional(),
  shelfToDeviceSeries: z.array(z.string()).optional(),
  shelfByVoices: z.array(z.string()).optional(),
  shelfByChatTopics: z.array(z.string()).optional(),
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
  name: z.string().optional(),
  description: z.string().optional(),
  key: z.string().min(1, "KEY 不能为空"),
  type: z.enum(["CHARACTER_SKIN", "CHARACTER_AD", "CHARACTER"], {
    errorMap: () => ({ message: "请选择触发器类型" }),
  }),
});

export const listTriggersQuerySchema = z.object({
  key: z.string().optional(),
});

export const editCharacterPromptsSchema = z.object({
  hello: z.string().optional(),
  redeem: z.string().optional(),
  wakeUp: z.string().optional(),
  lowBattery: z.string().optional(),
});

export type SearchDceCharacterSchemaType = z.infer<
  typeof searchDceCharacterSchema
>;
export type CreateCharacterSchemaType = z.infer<typeof createCharacterSchema>;

export type EditCharacterAuthorInfoSchemaType = z.infer<
  typeof editCharacterAuthorInfoSchema
>;

export type EditTriggerInfoSchemaType = z.infer<typeof editTriggerInfoSchema>;

export type ListTriggersQuerySchemaType = z.infer<
  typeof listTriggersQuerySchema
>;

export const listFigurinesQuerySchema = z.object({
  name_like: z.string().optional(),
});

export type ListFigurineQuerySchemaType = z.infer<
  typeof listFigurinesQuerySchema
>;

export const editFigurineInfoSchema = z.object({
  name: z.string().min(1, "名称不能为空"),
});

export type EditFigurineInfoSchemaType = z.infer<typeof editFigurineInfoSchema>;
export type EditCharacterPromptsSchemaType = z.infer<
  typeof editCharacterPromptsSchema
>;
