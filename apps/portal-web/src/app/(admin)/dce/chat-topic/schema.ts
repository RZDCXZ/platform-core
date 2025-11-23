import { z } from "zod";

export const searchDceChatTopicSchema = z.object({
  title_like: z.string().optional(),
  tunedLLMId: z.string().optional(),
  labelIds: z.array(z.string()).optional(),
  searchShelfToScopes: z.array(z.string()).optional(),
  searchShelfToDeviceSeries: z.array(z.string()).optional(),
  searchShelfToCharacters: z.array(z.string()).optional(),
});

export const createChatTopicSchema = z.object({
  title: z.string().min(1, "标题不能为空"),
});

export const editChatTopicSchema = z.object({
  title: z.string().min(1, "标题不能为空"),
  subtitle: z.string().optional(),
  avatarUrl: z.string().optional(),
  coverImageUrl: z.string().optional(),
  themeColor: z.string().optional(),
  description: z.string().optional(),
  tunedLLMId: z.string().optional(),
  prompt: z.string().optional(),
  triggerCount: z.number().optional(),
  labelIds: z.array(z.string()).optional(),
  tunedLLMBackupId: z.string().optional(),
  // 配置信息相关字段
  shelfToScopes: z.array(z.string()).optional(),
  shelfToDeviceSeries: z.array(z.string()).optional(),
  shelfToCharacters: z.array(z.string()).optional(),
});

export const editTriggerInfoSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  key: z.string().min(1, "KEY 不能为空"),
  // 只能是CHAT_TOPIC
  type: z.enum(["CHAT_TOPIC"]).default("CHAT_TOPIC"),
});

export const listTriggersQuerySchema = z.object({
  key: z.string().optional(),
});

export const editChatTopicPromptsInfoSchema = z.object({
  chatTopicPrompts: z
    .object({
      hello: z.string(),
    })
    .optional(),
});

export type SearchDceChatTopicSchemaType = z.infer<
  typeof searchDceChatTopicSchema
>;
export type CreateChatTopicSchemaType = z.infer<typeof createChatTopicSchema>;

export type EditTriggerInfoSchemaType = z.infer<typeof editTriggerInfoSchema>;

export type ListTriggersQuerySchemaType = z.infer<
  typeof listTriggersQuerySchema
>;

export type EditChatTopicPromptsInfoSchemaType = z.infer<
  typeof editChatTopicPromptsInfoSchema
>;
