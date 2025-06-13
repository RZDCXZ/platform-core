import { ListAccessPolicyRequest, ResourceType, ScopeLevel } from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pal } from 'src/services';

export const accessPolicyScopeLevelUiList = [
  { value: ScopeLevel.USER, text: '用户' },
  { value: ScopeLevel.USER_SCOPE, text: 'User Scope' },
  { value: ScopeLevel.DEVICE_SERIES_CODE, text: '设备系列' },
  { value: ScopeLevel.VIRTUAL_DEVICE, text: '虚拟设备' },
  { value: ScopeLevel.DEVICE, text: '设备' },
  { value: ScopeLevel.CHARACTER, text: '角色' },
];

export const toAccessPolicyScopeLevelText = (scopeLevel: ScopeLevel) =>
  accessPolicyScopeLevelUiList.find((item) => item.value === scopeLevel)?.text;

export const accessPolicyResourceTypeUiList = [
  { value: ResourceType.VOICE, text: '声音' },
  { value: ResourceType.CHARACTER, text: '角色' },
  { value: ResourceType.CHAT_TOPIC, text: '聊天主题' },
  { value: ResourceType.CHARACTER_FIGURINE, text: '小塑像角色' },
];

export const toAccessPolicyResourceTypeText = (resourceType: ResourceType) =>
  accessPolicyResourceTypeUiList.find((item) => item.value === resourceType)?.text;

export const useAccessPolicy = (id: string) => {
  const [state, getAccessPolicy] = useQuery(pal.getAccessPolicy, { accessPolicyId: id });
  return [state, getAccessPolicy] as const;
};

export const useAccessPolicyList = (req: ListAccessPolicyRequest = {}) => {
  const [state, listAccessPolicies] = useQuery(pal.listAccessPolicy, req);
  return [state, listAccessPolicies] as const;
};

export const toAccessPolicyScopeUrl = (scopeLevel: ScopeLevel, id: string) => {
  if (scopeLevel === ScopeLevel.USER) {
    return `/pal/users/${id}/info`;
  }

  if (scopeLevel === ScopeLevel.VIRTUAL_DEVICE) {
    return `/pal/virtual-devices/${id}/info`;
  }

  return null;
};

export const toAccessPolicyResourceUrl = (resourceType: ResourceType, id: string) => {
  if (resourceType === ResourceType.VOICE) {
    return `/pal/setting/characters/voices/info/${id}`;
  }

  if (resourceType === ResourceType.CHARACTER || resourceType === ResourceType.CHARACTER_FIGURINE) {
    return `/pal/setting/characters/characters/${id}/info`;
  }

  if (resourceType === ResourceType.CHAT_TOPIC) {
    return `/pal/setting/characters/chat-topics/${id}/info`;
  }

  return null;
};

/**
 * Api Error
 */
export const accessPolicyApiErrorMap: { [key: string]: { [key: string]: string } } = {
  VOICE_NOT_FOUND: { resource: '声音资源不存在' },
  CHARACTER_NOT_FOUND: { resource: '角色资源不存在', scope: '角色不存在' },
  CHAT_TOPIC_NOT_FOUND: { resource: '聊天主题资源不存在' },
  NAMESPACE_NOT_FOUND: { scope: '输入的域名不存在' },
  VALIDATE_FAILED: { scope: '输入的域名无效' },
  USER_NOT_FOUND: { scope: '输入的用户不存在' },
  DEVICE_SERIES_NOT_FOUND: { scope: '输入的设备系列不存在' },
  VIRTUAL_DEVICE_NOT_FOUND: { scope: '输入的虚拟设备不存在' },
  DEVICE_NOT_FOUND: { scope: '输入的设备不存在' },
  DUPLICATE: {
    scopeLevel: '已存在相同的范围',
    scope: '已存在相同的范围',
    resource: '已存在相同的资源',
    resourceType: '已存在相同的资源',
  },
};
