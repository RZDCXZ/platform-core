export class StockTotals {
  availableStock: number; // 可销售数量的总量
  toBeDestroyed: number; // 待销毁数量的总量
  destroyed: number; // 已经销毁数量的总量
  toBeReceived: number; // 待收货数量的总量
  abnormalShipped: number; // 异常出货数量的总量
  toBeShipped: number; // 待发货数量的总量
  refundOnly: number; // 仅退款数量的总量
  usedAfterDestroyed: number; // 销毁后仍在使用数量的总量
}

export class StockTrend {
  timePoint: string; // 时间戳，支持小时、天等时间粒度
  availableStock: number; // 可销售数量
  toBeDestroyed: number; // 待销毁数量
  destroyed: number; // 已经销毁数量
  toBeReceived: number; // 待收货数量
  abnormalShipped: number; // 异常出货数量
  toBeShipped: number; // 待发货数量
  refundOnly: number; // 仅退款数量
  usedAfterDestroyed: number; // 销毁后仍在使用数量
}

export class StockStatsResult {
  total: StockTotals; // 修改为 StockTotals
  trend: StockTrend[];
}
