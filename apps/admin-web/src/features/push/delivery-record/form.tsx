import { Select } from "antd";

import { pushDeliveryRecordStatusUiList } from "./dto";

export function PushDeliveryStatusSelect({ ...props }) {
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props}>
      {pushDeliveryRecordStatusUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
