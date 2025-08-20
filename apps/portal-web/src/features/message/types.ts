export type {
  ChannelType,
  CreateMessageDto,
  Message,
  MessageStatus,
  AppMsgChannelConfig,
  AppActionType,
} from "@haivivi/push-sdk-ts-fetch";

export type ListMessagesQuery = {
  limit?: number;
  offset?: number;
  projectId?: string;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "scheduledAt"
    | "-scheduledAt"
    | "expiresAt"
    | "-expiresAt";
};
