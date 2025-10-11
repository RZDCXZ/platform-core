import { ShelfStatus } from "@/features/common/shelf";
import { Label } from "@/features/label";

import type {
  Gender,
  Person,
  ScopeLevel,
  ResourceType,
  CharacterType,
} from "@haivivi/pal-sdk-ts-fetch";
import type { AccessPolicy } from "src/features/access-policy";
import type { ResourcePolicy } from "src/features/resource-policy";
import type { Voice } from "src/features/voice";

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

export interface CharacterPrompts {
  hello?: string;
  redeem?: string;
  wakeUp?: string;
  lowBattery?: string;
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
  characterPrompts?: CharacterPrompts;
  story?: string;
  tags?: Tag[];
  tunedLLM?: TunedLLM;
  tunedLLMIdBackup?: TunedLLM;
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
  labels?: Label[];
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
  labelIds?: string[];
  tunedLLMName_like?: string;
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
  characterPrompts?: CharacterPrompts;
  story?: string;
  displayOrder?: number;
  labelIds?: string[];
  tunedLLMIdBackupId?: string | null;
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
