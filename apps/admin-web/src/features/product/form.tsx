import { Select, SelectProps } from 'antd';

import { productCapatibilityUiList } from './crud';

export function ProductCapatibilitySelect(props: SelectProps) {
  return (
    <Select placeholder="功能列表" mode="tags" {...props}>
      {productCapatibilityUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
