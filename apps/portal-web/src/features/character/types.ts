import { ShelfStatus } from "@/features/common/shelf";

import type { Gender, Person } from "@haivivi/pal-sdk-ts-fetch";
import type { AccessPolicy } from "src/features/access-policy";
import type { ResourcePolicy } from "src/features/resource-policy";
import type { Voice } from "src/features/voice";

type CharacterType = "IP" | "PRESET";

type ScopeLevel =
  | "USER_SCOPE"
  | "USER"
  | "VIRTUAL_DEVICE"
  | "DEVICE_SERIES_CODE"
  | "DEVICE"
  | "CHARACTER";

type ResourceType = "CHARACTER" | "VOICE" | "CHAT_TOPIC";

interface Tag {
  name: string;
  color: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

interface TunedLLM {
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

enum CharacterTypeEnum {
  IP = "IP",
  PRESET = "PRESET",
}

enum ScopeLevelEnum {
  USER_SCOPE = "USER_SCOPE",
  USER = "USER",
  VIRTUAL_DEVICE = "VIRTUAL_DEVICE",
  DEVICE_SERIES_CODE = "DEVICE_SERIES_CODE",
  DEVICE = "DEVICE",
  CHARACTER = "CHARACTER",
}

enum ResourceTypeEnum {
  CHARACTER = "CHARACTER",
  VOICE = "VOICE",
  CHAT_TOPIC = "CHAT_TOPIC",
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

export interface CharacterMediaAssets {
  avatar?: MediaAssets;
  advertiseAvatar?: MediaAssets;
  portrait?: MediaAssets;
  background?: MediaAssets;
}

interface Character {
  type: CharacterType;
  gender?: Gender;
  age?: number;
  animator?: Person;
  avatar?: string;
  bgColor?: string;
  designer?: Person;
  deviceNum?: number;
  intro?: string;
  name: string;
  parameter?: string;
  portraitPhotoUrl?: string;
  prompt?: string;
  story?: string;
  tags?: Tag[];
  tunedLLM?: TunedLLM;
  voice?: Voice;
  displayOrder?: number;
  series?: number[];
  keywords?: string;
  mediaAssets?: CharacterMediaAssets;
  layout?: string;
  ageString?: string;
  genderString?: string;
  triggerCount?: number;
  figurineCount?: number;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

interface ListCharactersQuery {
  type?: CharacterType;
  gender?: Gender;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "deviceNum"
    | "-deviceNum"
    | "displayOrder"
    | "-displayOrder";
  id?: string[];
  name_like?: string;
  keywords_like?: string;
  displayOrder_gt?: number;
  displayOrder_lt?: number;
  "designer.name"?: string;
  "animator.name"?: string;
  series_nin?: number[];
  tagIds_nin?: string[];
  tunedLLMId_ne?: string;
  voiceIdId_ne?: string;
  tagIds?: string[];
  tunedLLMId?: string;
  voiceId?: string;
  series?: number[];
  name?: string;
  keywords?: string;
  limit?: number;
  offset?: number;
}

interface CreateCharacterDto
  extends Pick<
    ListCharactersQuery,
    "gender" | "tagIds" | "tunedLLMId" | "voiceId" | "series" | "keywords"
  > {
  type: CharacterType;
  name: string;
  age?: number;
  animator?: Person;
  avatar?: string;
  bgColor?: string;
  designer?: Person;
  intro?: string;
  parameter?: string;
  portraitPhotoUrl?: string;
  prompt?: string;
  story?: string;
  displayOrder?: number;
}

interface UpdateCharacterDto extends Omit<CreateCharacterDto, "type" | "name"> {
  "designer.name"?: string;
  "designer.avatar"?: string;
  "animator.name"?: string;
  "animator.avatar"?: string;
  type?: CharacterType;
  name?: string;
}

interface ListTagsQuery {
  name?: string[];
  name_like?: string;
  color?: string;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
}

interface ListTunedLlmQuery {
  id?: string[];
  name_like?: string;
  llm?: string;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
}
interface ListVoiceQuery {
  limit?: number;
  offset?: number;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "displayOrder"
    | "-displayOrder";
  displayOrder_gt?: number;
  displayOrder_lt?: number;
  id?: string[];
  name?: string;
  name_like?: string;
  parameter_like?: string;
  showcase_like?: string;
  showcaseAudio_exists?: boolean;
  ttsModelId?: string;
  voicer?: string;
}

interface CharacterWithAccessPolicy extends Character {
  accessPolicy?: AccessPolicy;
}

interface CharacterWithResourcePolicy extends Character {
  resourcePolicy?: ResourcePolicy;
}
interface ListCharacterWithAccessPolicyQuery extends ListCharactersQuery {
  scope?: string[];
  status?: string; // 上下架状态
  chatTopicIds?: string[]; // 已配置聊天主题
  voiceIds?: string[]; // 已配置声音
}

interface ListCharacterWithResourcePolicyQuery extends ListCharactersQuery {
  scope?: string[];
  status?: ShelfStatus; // 上下架状态
}

interface ListCharacterByPolicyQuery {
  scope: string[];
  scopeLevel: ScopeLevel;
  id?: string;
  tagIds?: string[];
  name?: string;
  limit?: number;
  offset?: number;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "displayOrder"
    | "-displayOrder";
}

export type {
  Character,
  CharacterType,
  CharacterWithAccessPolicy,
  CharacterWithResourcePolicy,
  CreateCharacterDto,
  Gender,
  ListCharacterByPolicyQuery,
  ListCharactersQuery,
  ListCharacterWithAccessPolicyQuery,
  ListCharacterWithResourcePolicyQuery,
  ListTagsQuery,
  ListTunedLlmQuery,
  ListVoiceQuery,
  Person,
  ResourceType,
  ScopeLevel,
  Tag,
  TunedLLM,
  UpdateCharacterDto,
};

export { CharacterTypeEnum, ResourceTypeEnum, ScopeLevelEnum };
