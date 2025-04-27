import { FeedbackType, ListFeedbackRequest } from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pal } from 'src/services';

/**
 * 反馈类别
 */
export const feedbackTypeUiList = [
  { value: FeedbackType.APP_WISH_LIST, text: 'APP心愿单' },
  { value: FeedbackType.ABUSE_REPORT, text: '不当行为报告' },
];

export const toFeedbackTypeText = (type: FeedbackType) => {
  const ui = feedbackTypeUiList.find((item) => item.value === type);
  return ui?.text || '';
};

/**
 * 获取反馈列表
 * @param req 反馈列表请求参数
 * @returns [state, listFeebacks]
 */
export const useFeedbackList = (req: ListFeedbackRequest = {}) => {
  const [state, listFeedbacks] = useQuery(pal.listFeedback, req);
  return [state, listFeedbacks] as const;
};

/**
 * 获取反馈详情
 * @param id 反馈 ID
 * @returns [state, getFeedback]
 */
export const useFeedback = (id: string) => {
  const [state, getFeedback] = useQuery(pal.getFeedback, { feedbackId: id });
  return [state, getFeedback] as const;
};
