import type { AccessPolicy } from "@/features/access-policy";
import { ShelfStatus } from "@/features/common/shelf";
import { Label } from "@/features/label";

import { MediaAssets } from "../common/media-asset";
import { TunedLLM } from "../tuned-llm";

export interface ChatTopicMediaAssets {
  avatar?: MediaAssets;
  advertiseAvatar?: MediaAssets;
  cover?: MediaAssets;
}

export interface ChatTopicPrompts {
  hello?: string;
}

export interface ChatTopic {
  avatarUrl?: string;
  coverImageUrl?: string;
  title: string;
  subtitle?: string;
  description?: string;
  virtualDeviceCount?: number;
  prompt?: string;
  tunedLLM?: TunedLLM;
  mediaAssets?: ChatTopicMediaAssets;
  themeColor?: string;
  triggerCount?: number;
  chatTopicPrompts?: ChatTopicPrompts;
  labels?: Label[];
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  tunedLLMBackup?: TunedLLM;
}
export interface ListChatTopicQuery {
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  description_like?: string;
  id?: string[];
  subtitle_like?: string;
  title_like?: string;
  tunedLLMId?: string;
  count?: boolean;
  labelIds?: string[];
  tunedLLMBackupId?: string;
  search?: string;
}
export interface CreateChatTopicDto {
  tunedLLMId?: string;
  avatarUrl?: string;
  coverImageUrl?: string;
  title: string;
  subtitle?: string;
  description?: string;
  virtualDeviceCount?: number;
  prompt?: string;
  labelIds?: string[];
  tunedLLMBackupId?: string | null;
}
export interface UpdateChatTopicDto {
  avatarUrl?: string;
  coverImageUrl?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  virtualDeviceCount?: number;
  prompt?: string;
  tunedLLMId?: string;
  labelIds?: string[];
  tunedLLMBackupId?: string | null;
  chatTopicPrompts?: ChatTopicPrompts;
}
export interface ListChatTopicWithAccessPolicyQuery extends ListChatTopicQuery {
  scope?: string[];
  status?: ShelfStatus; // 上下架状态
}
export interface ChatTopicWithAccessPolicy extends ChatTopic {
  accessPolicy?: AccessPolicy;
}
