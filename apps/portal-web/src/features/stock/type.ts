export interface StockTimelineQuery {
  endTime?: string;
  startTime?: string;
  timezone?: string;
  mfrNo?: number[];
  lotNo?: string[];
  sellerNo?: number[];
  seriesNo?: number[];
  sku?: string[];
  reseller?: string[];
}

export interface StockTimeline {
  cutoffTime: Date;
  availableStock: number;
  toBeDestroyed: number;
  destroyed: number;
  toBeReceived: number;
  abnormalShipped: number;
  toBeShipped: number;
  refundOnly: number;
  usedAfterDestroyed: number;
  unAvailableStock: number;
}

export type StockTxnOutboundType = "RETAIL" | "WHOLESALE";
export type StockTxnMethod = "DIRECT" | "BATCH";
export type StockTxnType = "INBOUND" | "OUTBOUND";
export type StockTxnStatus = "CREATED" | "WORKING_INPROGRESS" | "COMPLETED";
export type StockTxnExceptionCode =
  | "DEVICE_SN_MISS"
  | "DEVICE_SN_NOT_FOUND"
  | "OUTBOUND_TYPE_MISS"
  | "OUTBOUND_TYPE_NOT_MATCH"
  | "RESELLER_NOT_FOUND"
  | "FILE_PARSE_ERROR"
  | "UNKNOWN_ERROR";

export interface StockTxnApiRequest {
  outboundType?: StockTxnOutboundType;
  deviceSn: string;
  deviceId: string;
  reseller?: string;
}
export interface StockTxnFileRequest {
  url: string;
  mimeType: string;
}
export interface StockTxnException {
  code: StockTxnExceptionCode;
  rowNumber?: number;
  rowData?: string;
  message?: string;
}
export interface StockTxn {
  method: StockTxnMethod;
  type: StockTxnType;
  status: StockTxnStatus;
  fileRequest?: StockTxnFileRequest;
  apiRequest?: StockTxnApiRequest;
  completeAt?: Date;
  uid: string;
  operateIp: string;
  total?: number;
  success?: number;
  exceptions?: StockTxnException[];
  notes?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface StockTxnUiItem {
  value: StockTxnOutboundType;
  text: string;
}
