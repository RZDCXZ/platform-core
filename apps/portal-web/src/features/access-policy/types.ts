import { Character } from "../character";
import { ChatTopic } from "../chat-topics";
import { DeviceSeries } from "../device-series";
import { Gear } from "../gear";
import { Namespace } from "../namespace";
import { Podcast } from "../podcast";
import { User } from "../user";
import { VirtualDeviceWithChar } from "../virtual-devices";
import { Voice } from "../voice";

import type {
  AccessPolicyListResult,
  CreateAccessPolicyDto,
  UpdateAccessPolicyDto,
} from "@haivivi/pal-sdk-ts-fetch";

type ListAccessPolicyQuery = Partial<
  Pick<AccessPolicy, "resource" | "resourceType">
> & {
  limit?: number;
  offset?: number;
  title_like?: string;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "displayOrder"
    | "-displayOrder";
  id?: string[];
  scopes?: string[];
  displayOrder_gt?: number;
  displayOrder_gte?: number;
  displayOrder_lt?: number;
  displayOrder_lte?: number;
  populate?: boolean;
  scopePopulate?: boolean;
  filters?: string;
  count?: boolean;
};

type ApResourceType =
  | "CHARACTER"
  | "VOICE"
  | "CHAT_TOPIC"
  | "CHARACTER_FIGURINE"
  | "PODCAST"
  | "AUDIO_TRACK";

type ApScopeLevel =
  | "USER_SCOPE"
  | "USER"
  | "VIRTUAL_DEVICE"
  | "DEVICE_SERIES_CODE"
  | "DEVICE"
  | "CHARACTER"
  | "ALBUM";

// 定义 populate 字段的扩展类型
export interface AccessPolicyPopulateFields {
  user?: User;
  userScope?: Namespace;
  device?: Gear;
  virtualDevice?: VirtualDeviceWithChar;
  deviceSeries?: DeviceSeries;
  scopeCharacter?: Character;
  voice?: Voice;
  chatTopic?: ChatTopic;
  podcast?: Podcast;
  character?: Character;
}
interface AccessPolicy extends AccessPolicyPopulateFields {
  scopeLevel: ApScopeLevel;
  resourceType: ApResourceType;
  displayName: string;
  title: string;
  scope: string;
  resource: string;
  displayOrder: number;
  filters?: string[];
  discription?: string;
  thumbnail?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export type {
  AccessPolicy,
  AccessPolicyListResult,
  CreateAccessPolicyDto,
  ListAccessPolicyQuery,
  UpdateAccessPolicyDto,
};

export type { ApResourceType, ApScopeLevel };
