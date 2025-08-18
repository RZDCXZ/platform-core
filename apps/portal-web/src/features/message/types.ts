export type {
  Message,
  MessageStatus,
  ChannelType,
} from "@haivivi/push-sdk-ts-fetch";

export type ListMessagesQuery = {
  limit?: number;
  offset?: number;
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
