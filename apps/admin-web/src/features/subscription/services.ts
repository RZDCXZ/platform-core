import { GetSubscriptionRequest, ListSubscriptionsRequest, PalUser, Subscription } from '@haivivi/pal-sdk-ts';
import { AxiosRequestConfig } from 'axios';

import { pal } from 'src/services';

export interface ExpanSubscription extends Subscription {
  user?: PalUser;
}

export const listExpanSubscriptions = async (req: ListSubscriptionsRequest, config?: AxiosRequestConfig) => {
  let res = await pal.listSubscriptions(req, config);
  const newList: ExpanSubscription[] = res.data.map((item) => ({ ...item }) as ExpanSubscription);
  const requests = [];
  newList.forEach((item) => {
    requests.push(
      pal.getUser({ userId: item.uid }).then((res) => {
        item.user = res.data;
      })
    );
  });
  await Promise.all(requests);
  res.data = newList;
  return res;
};

export const getExpanSubscription = async (req: GetSubscriptionRequest, config?: AxiosRequestConfig) => {
  let res = await pal.getSubscription(req, config);
  const newItem: ExpanSubscription = { ...res.data } as ExpanSubscription;
  const requests = [];
  requests.push(pal.getUser({ userId: newItem.uid }).then((res) => (newItem.user = res.data)));
  await Promise.all(requests);
  res.data = newItem;
  return res;
};
