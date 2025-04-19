import { ListChatTopicsRequest } from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pal } from 'src/services';

/**
 * 获取聊天主题列表
 * @param req 聊天主题列表请求参数
 * @returns [state, listChatTopics]
 */
export const useChatTopicList = (req: ListChatTopicsRequest = {}) => {
  const [state, listChatTopics] = useQuery(pal.listChatTopics, req);
  return [state, listChatTopics] as const;
};

export const useChatTopic = (chatTopicId: string) => {
  const [state, getChatTopic] = useQuery(pal.getChatTopic, { chatTopicId });
  return [state, getChatTopic] as const;
};

/**
 * Api Error
 */
export const chatTopicApiErrorMap: { [key: string]: { [key: string]: string } } = {};
