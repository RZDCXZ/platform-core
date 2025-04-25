import type { Trigger as BaseTrigger } from "@haivivi/pal-sdk-ts-fetch";
import { Trigger, TriggerType, TriggerTypeUiItem } from "./types";

export const toTrigger = (trigger: BaseTrigger): Trigger => {
  return {
    id: trigger.id,
    type: trigger.type,
    key: trigger.key,
    target: trigger.target,
    description: trigger.description,
    websiteSettings: trigger.websiteSettings,
    createAt: trigger.createAt,
    updateAt: trigger.updateAt,
    createBy: trigger.createBy,
    updateBy: trigger.updateBy,
  };
};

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

export const toTriggerTypeText = (type: TriggerType) =>
  triggerTypeUiList.find((item) => item.value === type)?.text;
