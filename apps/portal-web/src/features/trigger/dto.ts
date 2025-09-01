import {
  type Trigger,
  type TriggerType,
  type TriggerTypeUiItem,
} from "./types";

import type { Trigger as BaseTrigger } from "@haivivi/pal-sdk-ts-fetch";

export const toTrigger = (trigger: BaseTrigger): Trigger => ({
  id: trigger.id,
  name: trigger.name,
  type: trigger.type,
  key: trigger.key,
  target: trigger.target,
  description: trigger.description,
  websiteSettings: mapWebsiteSettings(trigger.websiteSettings),
  triggerPrompts: trigger.triggerPrompts,
  createAt: trigger.createAt,
  updateAt: trigger.updateAt,
  createBy: trigger.createBy,
  updateBy: trigger.updateBy,
});
// 把后端返回的h201转成h200
function mapWebsiteSettings(
  settings: BaseTrigger["websiteSettings"],
): Trigger["websiteSettings"] {
  if (!settings) return undefined;
  const { type, redirectTo } = settings;
  if (type === "H201") {
    const { h201 } = settings;
    return {
      type: "H200",
      h200: h201 || undefined,
      redirectTo,
    } as Trigger["websiteSettings"];
  }
  if (type === "REDIRECT") {
    return { type: "REDIRECT", redirectTo } as Trigger["websiteSettings"];
  }
  return undefined;
}

export const triggerTypeUiList: TriggerTypeUiItem[] = [
  {
    value: "ALBUM",
    text: "相册",
  },
  {
    value: "CHARACTER",
    text: "角色",
  },
  {
    value: "CHARACTER_AD",
    text: "角色广告",
  },
  {
    value: "CHARACTER_SKIN",
    text: "角色织唛",
  },
  {
    value: "CHAT_TOPIC",
    text: "聊天主题",
  },
];

export const triggerWebsiteTypeUiList = [
  { value: "H200", label: "h200专属页面" },
  { value: "REDIRECT", label: "自定义跳转页面" },
];

export const toTriggerTypeText = (type: TriggerType) =>
  triggerTypeUiList.find((item) => item.value === type)?.text;

export const toTriggerWebsiteTypeLabel = (value: string) =>
  triggerWebsiteTypeUiList.find((item) => item.value === value)?.label;
