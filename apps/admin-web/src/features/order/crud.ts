import { ListOrdersRequest, OrderStatus } from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";

import { getExpanOrder, listExpanOrders } from "./services";

export const useOrdersList = (req: ListOrdersRequest = {}, options?) => {
  const [state, listOrders] = useQuery(listExpanOrders, req, options);
  return [state, listOrders] as const;
};

export const useOrder = (id: string, options?) => {
  const [state, getOrder] = useQuery(getExpanOrder, { orderId: id }, options);
  return [state, getOrder] as const;
};

export const orderStatusUiList = [
  { value: OrderStatus.CANCELLED, text: "已取消" },
  { value: OrderStatus.COMPLETED, text: "已完成" },
  { value: OrderStatus.UNPAID, text: "未支付" },
  { value: OrderStatus.CREATED, text: "已创建" },
];
export const toOrderStatusText = (status: OrderStatus) => orderStatusUiList.find((item) => item.value === status)?.text;
