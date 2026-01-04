import { Select } from "antd";
import { SelectProps } from "antd/lib";

import { deviceLogStatusUiList } from "./crud";

/**
 * 日志备份状态选择
 * @param props SelectProps
 * @returns
 */
export function DeviceLogBackupStatusSelect(props: SelectProps) {
  return (
    <Select placeholder="状态" {...props}>
      {deviceLogStatusUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
