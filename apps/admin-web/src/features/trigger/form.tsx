import { Select, SelectProps } from "antd";

import { triggerUiList, triggerWebsiteTypeUiList } from "./crud";

/**
 * 类型选择
 * @param props SelectProps
 * @returns
 */
export function TriggerSelect(props: SelectProps) {
  return (
    <Select placeholder="类型" {...props}>
      {triggerUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 触发器网站类型选择
 * @param props SelectProps
 * @returns
 */
export function TriggerWebsiteTypeSelect(props: SelectProps) {
  return (
    <Select placeholder="打开网页类型" {...props}>
      {triggerWebsiteTypeUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
