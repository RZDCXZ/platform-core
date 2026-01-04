import { GetOrderRequest, ListOrdersRequest, Order, PalUser } from "@haivivi/pal-sdk-ts";
import { AxiosRequestConfig } from "axios";

import { pal } from "src/services";

export type ExpanOrder = Order & {
  user?: PalUser;
};

export const listExpanOrders = async (req: ListOrdersRequest, config?: AxiosRequestConfig) => {
  let res = await pal.listOrders(req, config);
  const newList: ExpanOrder[] = res.data.map((item) => ({ ...item }) as ExpanOrder);
  const requests = [];
  newList.forEach((item) => {
    requests.push(pal.getUser({ userId: item.uid }).then((res) => (item.user = res.data)));
  });
  await Promise.all(requests);
  res.data = newList;
  return res;
};

export const getExpanOrder = async (req: GetOrderRequest, config?: AxiosRequestConfig) => {
  let res = await pal.getOrder(req, config);
  const newItem: ExpanOrder = { ...res.data } as ExpanOrder;
  const requests = [];
  requests.push(pal.getUser({ userId: newItem.uid }).then((res) => (newItem.user = res.data)));
  await Promise.all(requests);
  res.data = newItem;
  return res;
};
