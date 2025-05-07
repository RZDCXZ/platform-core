import type { ResourceLabel as BaseResourceLabel } from "@haivivi/portal-sdk-ts-fetch";

import type { ResourceLabel } from "./types";

/**
 * 转换标签
 * @param resource - 标签
 * @returns 标签
 */
export function toResourceLabel(resource: BaseResourceLabel): ResourceLabel {
  return {
    id: resource.id,
    name: resource.name,
    key: resource.key,
    description: resource.description,
    color: resource.color,
    resourceCount: resource.resourceCount,
    partner: resource.partner,
    createAt: resource.createAt,
    updateAt: resource.updateAt,
  };
}

export enum PresetLabelKey {
  CHARACTER_AVATAR = "CharacterAvatar",
  CHARACTER_PORTRAIT_PHOTO = "CharacterPortraitPhoto",
  CHARACTER_DESIGNER_AVATAR = "CharacterDesignerAvatar",
  CHARACTER_ANIMATOR_AVATAR = "CharacterAnimatorAvatar",
  VOICE_AVATAR = "VoiceAvatar",
  VOICE_SHOWCASE_AUDIO = "VoiceShowcaseAudio",
  ORIGINAL_VOICE = "OriginalVoice",
  CHAT_TOPIC_AVATAR = "ChatTopicAvatar",
  CHAT_TOPIC_COVER = "ChatTopicCover",
}

export const presetLabels: {
  key: PresetLabelKey;
  name: string;
  description: string;
  color: string;
}[] = [
  {
    name: "角色头像",
    key: PresetLabelKey.CHARACTER_AVATAR,
    description: "角色头像",
    color: "00BCFF",
  },
  {
    name: "角色肖像",
    key: PresetLabelKey.CHARACTER_PORTRAIT_PHOTO,
    description: "角色头像",
    color: "00BCFF",
  },
  {
    name: "角色创作者头像",
    key: PresetLabelKey.CHARACTER_DESIGNER_AVATAR,
    description: "角色创作者头像",
    color: "00BCFF",
  },
  {
    name: "角色动画作者头像",
    key: PresetLabelKey.CHARACTER_ANIMATOR_AVATAR,
    description: "角色动画作者头像",
    color: "00BCFF",
  },
  {
    name: "声音作者头像",
    key: PresetLabelKey.VOICE_AVATAR,
    description: "声音作者头像",
    color: "00BCFF",
  },
  {
    name: "声音演示文件",
    key: PresetLabelKey.VOICE_SHOWCASE_AUDIO,
    description: "声音演示文件",
    color: "00BCFF",
  },
  {
    name: "声音原语音",
    key: PresetLabelKey.ORIGINAL_VOICE,
    description: "声音原语音",
    color: "00BCFF",
  },
  {
    name: "聊天主题头像",
    key: PresetLabelKey.CHAT_TOPIC_AVATAR,
    description: "聊天主题头像",
    color: "00BCFF",
  },
  {
    name: "聊天主题封面图",
    key: PresetLabelKey.CHAT_TOPIC_COVER,
    description: "聊天主题封面图",
    color: "00BCFF",
  },
];

export const toPresetLabels = (keys: string[]) =>
  presetLabels.filter((label) => keys.includes(label.key));
