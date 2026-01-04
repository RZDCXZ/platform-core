import { InboxMessageStatus, ListInboxMessagesRequest } from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pal } from "src/services";

/**
 * 获取站内信列表
 * @param req 站内信列表请求参数
 * @param options
 * @returns
 */
export const useInboxMessagesList = (req: ListInboxMessagesRequest = {}, options?) => {
  const [state, listInboxMessages] = useQuery(pal.listInboxMessages, req, options);
  return [state, listInboxMessages] as const;
};

/**
 * 获取站内信详情
 * @param id
 * @param options
 * @returns
 */
export const useInboxMessage = (id: string, options?) => {
  const [state, getInboxMessage] = useQuery(pal.getInboxMessage, { inboxMessageId: id }, options);
  return [state, getInboxMessage] as const;
};

/**
 * 站内信状态
 */
export const inboxMessageStatusUiList = [
  { value: InboxMessageStatus.READ, text: "已读" },
  { value: InboxMessageStatus.UNREAD, text: "未读" },
];

export const toInboxMessageStatusText = (status: InboxMessageStatus) =>
  inboxMessageStatusUiList.find((item) => item.value === status)?.text;
