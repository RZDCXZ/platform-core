import { ListPaymentsRequest } from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";

import { getExpanPayment, listExpanPayment } from "./services";

export const usePaymentsList = (req: ListPaymentsRequest = {}, options?) => {
  const [state, listOrders] = useQuery(listExpanPayment, req, options);
  return [state, listOrders] as const;
};

export const usePayment = (id: string, options?) => {
  const [state, getOrder] = useQuery(getExpanPayment, { paymentId: id }, options);
  return [state, getOrder] as const;
};
