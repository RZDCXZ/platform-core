import type { AccessPolicy } from "@/features/access-policy";
import { type ListCharactersQuery } from "@/features/character";
import { ShelfStatus } from "@/features/common/shelf";
import { Label } from "@/features/label";

export interface TunedLLM {
  secrets: string;
  name: string;
  key: string;
  llm: string;
  driver: string;
  parameter: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface Asset {
  mimeType?: string;
  url?: string;
  settings?: string;
}

export interface MediaAssets {
  image?: Asset;
  mp4?: Asset;
  riv?: Asset;
  gif?: Asset;
}

export interface ChatTopicMediaAssets {
  avatar?: MediaAssets;
  advertiseAvatar?: MediaAssets;
  cover?: MediaAssets;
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
  labels?: Label[];
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  tunedLLMIdBackup?: TunedLLM;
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
  tunedLLMIdBackupId?: string;
  tunedLLMName_like?: string;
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
  tunedLLMIdBackupId?: string | null;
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
  tunedLLMIdBackupId?: string | null;
}
export interface ListChatTopicWithAccessPolicyQuery extends ListChatTopicQuery {
  scope?: string[];
  status?: ShelfStatus; // 上下架状态
}
export interface ChatTopicWithAccessPolicy extends ChatTopic {
  accessPolicy?: AccessPolicy;
}
export interface ListCharacterWithAccessPolicyQuery
  extends ListCharactersQuery {
  scope?: string[];
  chatTopicIds?: string[]; // 已配置聊天主题
  voiceIds?: string[]; // 已配置声音
}
