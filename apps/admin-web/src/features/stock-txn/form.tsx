/**
 * Api Error
 */

import { Select, SelectProps } from "antd";

import { stockTxnMethodUiList, stockTxnStatusUiList, stockTxnTypeUiList } from "./crud";

/**
 * 出入库操作方法选择
 * @param props SelectProps
 * @returns
 */
export function StockTxnMethodSelect(props: SelectProps) {
  return (
    <Select placeholder="出入库操作方法" {...props}>
      {stockTxnMethodUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 出入库类型选择
 * @param props SelectProps
 * @returns
 */
export function StockTxnTypeSelect(props: SelectProps) {
  return (
    <Select placeholder="出入库类型" {...props}>
      {stockTxnTypeUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 出入库状态选择
 * @param props SelectProps
 * @returns
 */
export function StockTxnStatusSelect(props: SelectProps) {
  return (
    <Select placeholder="出入库状态" {...props}>
      {stockTxnStatusUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
