import { Select } from 'antd';

import { providerStatusUiList, providerTypeUiList } from './dto';

export function ProviderStatusSelect({ ...props }) {
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props}>
      {providerStatusUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
export function ProviderTypeSelect({ ...props }) {
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props}>
      {providerTypeUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
