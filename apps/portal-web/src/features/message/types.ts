export type {
  ChannelType,
  Message,
  MessageStatus,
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
