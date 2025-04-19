import { Select, SelectProps } from 'antd';

import { orderStatusUiList } from './crud';

export function OrderStatusSelect(props: SelectProps) {
  return (
    <Select {...props}>
      {orderStatusUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
