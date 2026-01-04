import { GetPaymentRequest, ListPaymentsRequest, Membership, PalUser, Payment, Plan } from "@haivivi/pal-sdk-ts";
import { AxiosRequestConfig } from "axios";

import { pal } from "src/services";

export type ExpanPayment = Payment & {
  user?: PalUser;
  plan?: Plan;
  membership?: Membership;
};

export const listExpanPayment = async (req: ListPaymentsRequest, config?: AxiosRequestConfig) => {
  let res = await pal.listPayments(req, config);
  const newList: ExpanPayment[] = res.data.map((item) => ({ ...item }) as ExpanPayment);
  const requests = [];
  newList.forEach((item) => {
    requests.push(pal.getUser({ userId: item.uid }).then((res) => (item.user = res.data)));
    requests.push(pal.getMembershipByUser({ body: { uid: item.uid } }).then((res) => (item.membership = res.data)));
    if (item.order) {
      item.plan = item.order.plan;
    } else if (item.subscription) {
      item.plan = item.subscription.plan;
    }
  });
  await Promise.all(requests);
  res.data = newList;
  return res;
};

export const getExpanPayment = async (req: GetPaymentRequest, config?: AxiosRequestConfig) => {
  let res = await pal.getPayment(req, config);
  const newItem: ExpanPayment = { ...res.data } as ExpanPayment;
  const requests = [];
  requests.push(pal.getUser({ userId: newItem.uid }).then((res) => (newItem.user = res.data)));
  requests.push(pal.getMembershipByUser({ body: { uid: newItem.uid } }).then((res) => (newItem.membership = res.data)));
  if (newItem.order) {
    newItem.plan = newItem.order.plan;
  } else if (newItem.subscription) {
    newItem.plan = newItem.subscription.plan;
  }
  await Promise.all(requests);
  res.data = newItem;
  return res;
};
