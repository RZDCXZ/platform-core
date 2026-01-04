import { DeviceStockStatus, ListDevicesRequest, StockTxnOutboundType } from "@haivivi/pms-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pms } from "src/services";

/**
 * 获取库存列表
 * @param req 库存了列表请求参数
 * @returns [state, listStocks]
 */
export const useStockList = (req: ListDevicesRequest = {}) => {
  const [state, listStocks] = useQuery(pms.listDevices, req);
  return [state, listStocks] as const;
};

/**
 * 状态
 */
export const stockStatusUiList = [
  { value: DeviceStockStatus.IN_STOCK, text: "在库" },
  { value: DeviceStockStatus.STOCK_OUT, text: "未在库" },
];
export const toDeviceStockStatusText = (status: DeviceStockStatus) =>
  stockStatusUiList.find((item) => item.value === status)?.text;
export const toDeviceStockStatusValue = (text: string) =>
  stockStatusUiList.find((item) => item.text === text)?.value || "";
export const stockStatusTextList = stockStatusUiList.map((item) => item.text);

/**
 * 类型
 */
export const stockTypeUiList = [
  { value: StockTxnOutboundType.RETAIL, text: "零售" },
  { value: StockTxnOutboundType.WHOLESALE, text: "批发" },
];
export const toStockTypeText = (status: StockTxnOutboundType) =>
  stockTypeUiList.find((item) => item.value === status)?.text;
export const toStockTypeValue = (text: string) => stockTypeUiList.find((item) => item.text === text)?.value || "";
export const deviceTypeTextList = stockTypeUiList.map((item) => item.text);
