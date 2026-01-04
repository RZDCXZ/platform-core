import { Select, SelectProps } from "antd";

import { stockStatusUiList, stockTypeUiList } from "./crud";

/**
 * DeviceStockStatusSelect
 * @param props SelectProps
 * @returns
 */
export function DeviceStockStatusSelect(props: SelectProps) {
  return (
    <Select placeholder="PMS状态" {...props}>
      {stockStatusUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * StockTypeSelect
 * @param props SelectProps
 * @returns
 */
export function StockTypeSelect(props: SelectProps) {
  return (
    <Select placeholder="类型" {...props}>
      {stockTypeUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
