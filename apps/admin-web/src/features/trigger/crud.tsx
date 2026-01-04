import { ListTriggersRequest, TriggerType, TriggerWebsiteType } from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pal } from "src/services";

/**
 * 获取触发器规则列表
 * @param req 触发器规则列表请求参数
 * @returns [state, listTriggers]
 */
export const useTriggerList = (req: ListTriggersRequest) => {
  const [state, listTriggers] = useQuery(pal.listTriggers, req);
  return [state, listTriggers] as const;
};
/**
 * 获取触发器规则详情
 * @param triggerId 触发器规则id
 * @returns [state, getTrigger]
 */
export const useTrigger = (triggerId: string) => {
  const [state, getTrigger] = useQuery(pal.getTrigger, { searchCriteria: triggerId });
  return [state, getTrigger] as const;
};

/**
 * 类型
 */
export const triggerUiList = [
  { value: TriggerType.CHARACTER_SKIN, text: "角色皮肤" },
  { value: TriggerType.CHARACTER_AD, text: "角色织唛" },
  { value: TriggerType.CHARACTER, text: "角色切换" },
  // { value: TriggerType.ALBUM, text: '专辑' },
  { value: TriggerType.CHAT_TOPIC, text: "聊天主题" },
];
export const toTriggerText = (source) => triggerUiList.find((item) => item.value === source)?.text;

export const triggerWebsiteTypeUiList = [
  { value: TriggerWebsiteType.H201, text: "h200 专属页面" },
  { value: TriggerWebsiteType.REDIRECT, text: "自定义跳转页面" },
];
export const toTriggerWebsiteTypeText = (type) => triggerWebsiteTypeUiList.find((item) => item.value === type)?.text;

/**
 * Api Error
 */
export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
  VALIDATE_FAILED: {
    target: "目标 ID 不能为空",
  },
  CHARACTER_NOT_FOUND: {
    target: "目标角色不存在",
  },
  CHAT_TOPIC_NOT_FOUND: {
    target: "目标聊天主题不存在",
  },
  DUPLICATE: {
    key: "唯一 KEY 已存在",
  },
};
