import { ListResellerRequest, StockTxnMethod } from "@haivivi/pms-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pms } from "src/services";

/**
 * 获取套餐列表
 * @param req 套餐列表请求参数
 * @returns [state, listPlans]
 */
export const useResellerList = (req: ListResellerRequest = {}) => {
  const [state, listResellers] = useQuery(pms.listReseller, req);
  return [state, listResellers] as const;
};

export const useReseller = (id: string) => {
  const [state, getReseller] = useQuery(pms.getReseller, { resellerId: id });
  return [state, getReseller] as const;
};

export const stockTxnMethodUiList = [
  { value: StockTxnMethod.DIRECT, text: "直接操作" },
  { value: StockTxnMethod.BATCH, text: "批量操作" },
];
export const toStockTxnMethodText = (method: StockTxnMethod) =>
  stockTxnMethodUiList.find((item) => item.value === method)?.text;

/**
 * Api Error
 */
export const resellerApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    name: "经销商名已存在,请重新输入",
    bu: "经销商名已存在,请重新输入",
  },
};
