import type { StockTrend } from '@haivivi/pms-sdk-ts-fetch';

import type {
  StockTimeline,
  StockTxnOutboundType,
  StockTxnUiItem,
} from './type';

export const toStockTimeline = (trend: StockTrend): StockTimeline => {
  return {
    cutoffTime: trend.cutoffTime,
    availableStock: trend.availableStock,
    toBeDestroyed: trend.toBeDestroyed,
    destroyed: trend.destroyed,
    toBeReceived: trend.toBeReceived,
    abnormalShipped: trend.abnormalShipped,
    toBeShipped: trend.toBeShipped,
    refundOnly: trend.refundOnly,
    usedAfterDestroyed: trend.usedAfterDestroyed,
  };
};

export const stockTxnOutboundTypeUiList: StockTxnUiItem[] = [
  { value: 'RETAIL', text: '零售' },
  { value: 'WHOLESALE', text: '批发' },
];

/**
 * 根据出库类型码获取出库类型文本
 */
export const toStockTxnOutboundTypeText = (type: StockTxnOutboundType) =>
  stockTxnOutboundTypeUiList.find((item) => item.value === type)?.text;
