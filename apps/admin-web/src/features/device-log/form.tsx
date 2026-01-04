import { Select } from "antd";
import { SelectProps } from "antd/lib";

import { deviceLogModerationUiList, deviceLogSourceUiList, deviceLogTypeUiList } from "./crud";

/**
 * 日志类别选择
 * @param props SelectProps
 * @returns
 */
export function DeviceLogTypeSelect(props: SelectProps) {
  return (
    <Select placeholder="日志类别" {...props}>
      {deviceLogTypeUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 日志来源选择
 * @param props SelectProps
 * @returns
 */
export function DeviceLogSourceSelect(props: SelectProps) {
  return (
    <Select placeholder="日志来源" {...props}>
      {deviceLogSourceUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

export function DeviceLogModerationSelect(props: SelectProps) {
  return (
    <Select placeholder="是否敏感" {...props}>
      {deviceLogModerationUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
