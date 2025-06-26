import type {
  StockTimeline,
  StockTxnOutboundType,
  StockTxnUiItem,
} from "./type";
import type { StockTrend } from "@haivivi/pms-sdk-ts-fetch";

export const toStockTimeline = (trend: StockTrend): StockTimeline => ({
  cutoffTime: trend.cutoffTime,
  availableStock: trend.availableStock,
  toBeDestroyed: trend.toBeDestroyed,
  destroyed: trend.destroyed,
  toBeReceived: trend.toBeReceived,
  abnormalShipped: trend.abnormalShipped,
  toBeShipped: trend.toBeShipped,
  refundOnly: trend.refundOnly,
  usedAfterDestroyed: trend.usedAfterDestroyed,
  unAvailableStock: trend.unAvailableStock,
});

export const stockTxnOutboundTypeUiList: StockTxnUiItem[] = [
  {
    value: "RETAIL",
    text: "零售",
  },
  {
    value: "WHOLESALE",
    text: "批发",
  },
];

/**
 * 根据出库类型码获取出库类型文本
 */
export const toStockTxnOutboundTypeText = (type: StockTxnOutboundType) =>
  stockTxnOutboundTypeUiList.find((item) => item.value === type)?.text;
