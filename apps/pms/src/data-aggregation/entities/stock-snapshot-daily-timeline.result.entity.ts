export class StockTrend {
  cutoffTime: Date; // 时间戳，支持小时、天等时间粒度
  availableStock: number; // 可销售数量
  toBeDestroyed: number; // 待销毁数量
  destroyed: number; // 已经销毁数量
  toBeReceived: number; // 待收货数量
  abnormalShipped: number; // 异常出货数量
  toBeShipped: number; // 待发货数量
  refundOnly: number; // 仅退款数量
  usedAfterDestroyed: number; // 销毁后仍在使用数量
  unAvailableStock: number; // 未出场数量
}
