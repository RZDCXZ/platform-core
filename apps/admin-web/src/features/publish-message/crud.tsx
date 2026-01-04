import { ListPublishMessagesRequest, MessageResourceType, MessageType } from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pal } from "src/services";

export const usePublishMessagesList = (req: ListPublishMessagesRequest = {}, options?) => {
  const [state, listPublishMessages] = useQuery(pal.listPublishMessages, req, options);
  return [state, listPublishMessages] as const;
};

export const usePublishMessage = (id: string, options?) => {
  const [state, getPublishMessage] = useQuery(pal.getPublishMessage, { publishMessageId: id }, options);
  return [state, getPublishMessage] as const;
};

export const publishMessageApiErrorMap: { [key: string]: { [key: string]: string } } = {};

export const publishMessageTypeUiList = [
  { value: MessageType.VD_REPORT_CREATED, text: "报告生成" },
  { value: MessageType.VD_ACHIEVEMENT_CREATED, text: "成就获得" },
  { value: MessageType.SYSTEM_MESSAGE, text: "系统消息" },
  { value: MessageType.NEW_CHARACTER, text: "新角色" },
  { value: MessageType.NEW_VOICE, text: "新声音" },
  { value: MessageType.NEW_APP_VERSION, text: "新版本APP" },
  { value: MessageType.NEW_DEVICE_VERSION, text: "新版本设备" },
];
export const toPublishMessageTypeText = (messageType: MessageType) =>
  publishMessageTypeUiList.find((item) => item.value === messageType)?.text;

export const publishMessageResourceTypeUiList = [
  { value: MessageResourceType.REPORT, text: "报告" },
  { value: MessageResourceType.ACHIEVEMENT, text: "成就" },
  { value: MessageResourceType.CHARACTER, text: "角色" },
  { value: MessageResourceType.VOICE, text: "声音" },
  { value: MessageResourceType.DEVICE, text: "设备" },
];
export const toPublishMessageResourceTypeText = (resourceType: MessageResourceType) =>
  publishMessageResourceTypeUiList.find((item) => item.value === resourceType)?.text;
