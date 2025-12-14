import type {
  AccessPolicyPopulateFields,
  AccessPolicy,
  ApResourceType,
  ApScopeLevel,
} from "./types";
import type { AccessPolicy as BaseAccessPolicy } from "@haivivi/pal-sdk-ts-fetch";

const ScopeLevelText: Record<ApScopeLevel, string> = {
  USER_SCOPE: "域名",
  USER: "用户",
  VIRTUAL_DEVICE: "虚拟设备",
  DEVICE: "设备",
  DEVICE_SERIES_CODE: "设备系列",
  CHARACTER: "角色",
  ALBUM: "专辑",
};

const ResourceTypeText: Record<ApResourceType, string> = {
  CHARACTER: "角色",
  VOICE: "声音",
  CHAT_TOPIC: "聊天主题",
  CHARACTER_FIGURINE: "小塑像角色",
  PODCAST: "播客",
  AUDIO_TRACK: "歌曲",
  ALBUM: "专辑",
};

export const toScopeLevelText = (scopeLevel: ApScopeLevel) =>
  ScopeLevelText[scopeLevel];

export const toResourceTypeText = (resourceType: ApResourceType) =>
  ResourceTypeText[resourceType];

export function toAccessPolicy(
  policy: BaseAccessPolicy & Partial<AccessPolicyPopulateFields>,
): AccessPolicy {
  return {
    scopeLevel: policy.scopeLevel,
    resourceType: policy.resourceType,
    displayName: policy.displayName,
    title: policy.title,
    scope: policy.scope,
    resource: policy.resource,
    displayOrder: policy.displayOrder,
    filters: policy.filters,
    discription: policy.discription,
    thumbnail: policy.thumbnail,
    id: policy.id,
    createAt: policy.createAt,
    updateAt: policy.updateAt,
    createBy: policy.createBy,
    updateBy: policy.updateBy,
    user: policy.user,
    userScope: policy.userScope,
    device: policy.device,
    virtualDevice: policy.virtualDevice,
    deviceSeries: policy.deviceSeries,
    scopeCharacter: policy.scopeCharacter,
    voice: policy.voice,
    chatTopic: policy.chatTopic,
    podcast: policy.podcast,
    character: policy.character,
    album: policy.album,
    audioTrack: policy.audioTrack,
    scopeAlbum: policy.scopeAlbum,
  };
}

/**
 * 计算范围显示名称与 ID
 */
export function getScopeDisplay(policy: AccessPolicy): {
  name: string;
  idText: string;
} {
  // 为每个 scopeLevel 定义一个提取器
  const extractors: Partial<
    Record<ApScopeLevel, (p: AccessPolicy) => { name: string; id?: string }>
  > = {
    USER_SCOPE: (p) => ({
      name: (p.userScope?.name as string) ?? "",
      id: p.userScope?.id,
    }),
    USER: (p) => ({
      name: (p.user?.nickname as string) || "--",
      id: p.user?.id,
    }),
    CHARACTER: (p) => ({
      name: (p.scopeCharacter?.name as string) ?? "",
      id: p.scopeCharacter?.id,
    }),
    DEVICE: (p) => ({
      name: (p.device?.sn as string) ?? "",
      id: p.device?.id,
    }),
    VIRTUAL_DEVICE: (p) => ({
      name: (p.virtualDevice?.name as string) ?? "",
      id: p.virtualDevice?.id,
    }),
    DEVICE_SERIES_CODE: (p) => ({
      name: (p.deviceSeries?.seriesName as string) || "--",
      id: p.deviceSeries?.id,
    }),
    ALBUM: (p) => ({
      name: (p.scopeAlbum?.title as string) ?? "",
      id: p.scopeAlbum?.id,
    }),
  };

  const extractor = extractors[policy.scopeLevel];
  const { name = "", id } = extractor?.(policy) ?? {};
  const idText = id ? `(${id})` : "--";
  return { name, idText };
}

/**
 * 计算资源显示名称与 ID
 */
export function getResourceDisplay(policy: AccessPolicy): {
  name: string;
  idText: string;
} {
  // 为每个 resourceType 定义一个提取器
  const extractors: Partial<
    Record<ApResourceType, (p: AccessPolicy) => { name: string }>
  > = {
    VOICE: (p) => ({ name: (p.voice?.name as string) || "--" }),
    CHAT_TOPIC: (p) => ({ name: (p.chatTopic?.title as string) || "--" }),
    PODCAST: (p) => ({ name: (p.podcast?.title as string) || "--" }),
    CHARACTER: (p) => ({ name: (p.character?.name as string) || "--" }),
    CHARACTER_FIGURINE: (p) => ({
      name: (p.character?.name as string) || "--",
    }),
    ALBUM: (p) => ({ name: (p.album?.title as string) || "--" }),
    AUDIO_TRACK: (p) => ({ name: (p.audioTrack?.title as string) || "--" }),
  };

  const extractor = extractors[policy.resourceType];
  const { name = "" } = extractor?.(policy) ?? {};
  const idText = policy.resource ? `(${policy.resource})` : "--";
  return { name, idText };
}
