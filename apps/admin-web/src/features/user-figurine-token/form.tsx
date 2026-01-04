import { Select, SelectProps } from "antd";

import { BooleanUiList } from "./crud";

export function BooleanSelect(props: SelectProps) {
  return (
    <Select placeholder="请选择" optionFilterProp="children" {...props} allowClear>
      {BooleanUiList.map((item) => (
        <Select.Option key={item.text} value={item.value} item={item}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
