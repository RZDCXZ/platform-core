import { ListSubscriptionsRequest, SubscriptionStatus } from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';

import { getExpanSubscription, listExpanSubscriptions } from './services';

export const useSubscriptionList = (req: ListSubscriptionsRequest = {}, options?) => {
  const [state, listSubscriptions] = useQuery(listExpanSubscriptions, req, options);
  return [state, listSubscriptions] as const;
};

export const useSubscription = (id: string, options?) => {
  const [state, getSubscription] = useQuery(getExpanSubscription, { subscriptionId: id }, options);
  return [state, getSubscription] as const;
};

export const subscriptionStatusUiList = [
  { value: SubscriptionStatus.CANCELLED, color: '#353565', text: '已取消' },
  { value: SubscriptionStatus.VALID, color: '#25D2A0', text: '有效' },
  { value: SubscriptionStatus.CREATED, color: '#B9BEBC', text: '已创建' },
];
export const toSubscriptionStatusText = (status: SubscriptionStatus) =>
  subscriptionStatusUiList.find((item) => item.value === status)?.text;
export const toSubscriptionStatusColor = (status: SubscriptionStatus) =>
  subscriptionStatusUiList.find((item) => item.value === status)?.color;
