import { Gear } from "../aiot/gear";
import { Album } from "../album";
import { AudioTrack } from "../audio-track";
import { Character } from "../character";
import { ChatTopic } from "../chat-topics";
import { DeviceSeries } from "../device-series";
import { Namespace } from "../namespace";
import { Podcast } from "../podcast";
import { User } from "../user";
import { VirtualDeviceWithChar } from "../virtual-devices";
import { Voice } from "../voice";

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
  | "AUDIO_TRACK"
  | "ALBUM";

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
  album?: Album;
  audioTrack?: AudioTrack;
  scopeAlbum?: Album;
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
interface CreateAccessPolicyDto {
  scopeLevel: ApScopeLevel;
  resourceType: ApResourceType;
  displayName?: string;
  title?: string;
  scope: string;
  resource: string;
  displayOrder: number;
  discription?: string;
  thumbnail?: string;
}
interface UpdateAccessPolicyDto {
  scopeLevel?: ApScopeLevel;
  resourceType?: ApResourceType;
  scope?: string;
  resource?: string;
  displayOrder?: number;
  discription?: string;
  thumbnail?: string;
  displayName?: string;
  title?: string;
}
interface AccessPolicyListResult {
  scopeLevel: ApScopeLevel;
  resourceType: ApResourceType;
  character?: Character;
  voice?: Voice;
  chatTopic?: ChatTopic;
  podcast?: Podcast;
  id?: string;
  createAt?: Date;
  updateAt?: Date;
  displayName: string;
  title: string;
  scope: string;
  resource: string;
  displayOrder: number;
  filters?: Array<string>;
  discription?: string;
  thumbnail?: string;
}
export type {
  AccessPolicy,
  AccessPolicyListResult,
  CreateAccessPolicyDto,
  ListAccessPolicyQuery,
  UpdateAccessPolicyDto,
};

export type { ApResourceType, ApScopeLevel };
