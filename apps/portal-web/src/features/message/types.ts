import { MessageStatus } from "@haivivi/push-sdk-ts-fetch";

export type {
  ChannelType,
  CreateMessageDto,
  UpdateMessageDto,
  Message,
  MessageStatus,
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
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  messageStatus?: MessageStatus[];
  tags?: string[];
  title?: string;
  title_like?: string;
};
