import { Select } from "antd";

import { smsTemplateTypeUiList } from "./dto";

export function SMSTemplateTypeSelect({ ...props }) {
  return (
    <Select placeholder="请选择" optionFilterProp="children" {...props}>
      {smsTemplateTypeUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
