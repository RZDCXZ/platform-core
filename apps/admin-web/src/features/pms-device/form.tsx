import { Select, SelectProps } from "antd";

import { deviceStatusUiList, deviceStockStatusUiList } from "./crud";

/**
 * 销售状态选择
 * @param props SelectProps
 * @returns
 */
export function DeviceStatusSelect(props: SelectProps) {
  return (
    <Select placeholder="销售状态" {...props}>
      {deviceStatusUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 库存状态选择
 * @param props SelectProps
 * @returns
 */
export function DeviceStockStatusSelect(props: SelectProps) {
  return (
    <Select placeholder="库存状态" {...props}>
      {deviceStockStatusUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
