import {
  ListStockTxnRequest,
  StockTxnExceptionCode,
  StockTxnMethod,
  StockTxnStatus,
  StockTxnType,
} from "@haivivi/pms-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { listExpanStockTxns } from "src/services";

/**
 * 获取出入库记录列表
 * @param req 出入库记录列表请求参数
 * @returns [state, listStockTxns]
 */
export const useStockTxnList = (req: ListStockTxnRequest = {}) => {
  const [state, listStockTxns] = useQuery(listExpanStockTxns, req);
  return [state, listStockTxns] as const;
};

/**
 * 出入库操作方法
 */
export const stockTxnMethodUiList = [
  { value: StockTxnMethod.BATCH, text: "批量操作" },
  { value: StockTxnMethod.DIRECT, text: "直接操作" },
];
export const toStockTxnMethodText = (method: StockTxnMethod) =>
  stockTxnMethodUiList.find((item) => item.value === method)?.text;

/**
 * 出入库类型
 */
export const stockTxnTypeUiList = [
  { value: StockTxnType.INBOUND, text: "入库" },
  { value: StockTxnType.OUTBOUND, text: "出库" },
];
export const toStockTxnTypeText = (type: StockTxnType) => stockTxnTypeUiList.find((item) => item.value === type)?.text;

/**
 * 状态
 */
export const stockTxnStatusUiList = [
  { value: StockTxnStatus.CREATED, text: "待执行" },
  { value: StockTxnStatus.WORKING_INPROGRESS, text: "执行中" },
  { value: StockTxnStatus.COMPLETED, text: "已完成" },
];
export const toStockTxnStatusText = (status: StockTxnStatus) =>
  stockTxnStatusUiList.find((item) => item.value === status)?.text;

/**
 * 异常码
 */
export const stockTxnExceptionUiList = [
  { value: StockTxnExceptionCode.DEVICE_SN_MISS, text: "SN码缺失" },
  { value: StockTxnExceptionCode.DEVICE_SN_NOT_FOUND, text: "SN码不存在" },
  { value: StockTxnExceptionCode.FILE_PARSE_ERROR, text: "文件解析失败" },
  { value: StockTxnExceptionCode.OUTBOUND_TYPE_MISS, text: "出库类型缺失" },
  { value: StockTxnExceptionCode.OUTBOUND_TYPE_NOT_MATCH, text: "出库类型不存在" },
  { value: StockTxnExceptionCode.RESELLER_NOT_FOUND, text: "经销商不存在" },
  { value: StockTxnExceptionCode.UNKNOWN_ERROR, text: "未知错误" },
];
export const toStockTxnExceptionText = (code: StockTxnExceptionCode) =>
  stockTxnExceptionUiList.find((item) => item.value === code)?.text;
