import { Select, SelectProps } from "antd";

import { reportStatusUiList } from "./crud";

/**
 * 状态选择
 * @param props SelectProps
 * @returns
 */
export function ReportStatusSelect(props: SelectProps) {
  return (
    <Select placeholder="生成状态" {...props}>
      {reportStatusUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
