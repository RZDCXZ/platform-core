import { Select, SelectProps } from 'antd';

import { publishMessageResourceTypeUiList, publishMessageTypeUiList } from './crud';

export const PublishMessageTypeSelector = (props: SelectProps) => (
  <Select placeholder="请选择类型" allowClear {...props}>
    {publishMessageTypeUiList.map((item) => (
      <Select.Option key={item.value} value={item.value}>
        {item.text}
      </Select.Option>
    ))}
  </Select>
);

export const PublishMessageResourceTypeSelector = (props: SelectProps) => (
  <Select placeholder="请选择资源类型" allowClear {...props}>
    {publishMessageResourceTypeUiList.map((item) => (
      <Select.Option key={item.value} value={item.value}>
        {item.text}
      </Select.Option>
    ))}
  </Select>
);
