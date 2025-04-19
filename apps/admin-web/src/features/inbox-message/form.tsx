import { Select, SelectProps } from 'antd';

import { inboxMessageStatusUiList } from './crud';

export const InboxMessageStatusSelector = (props: SelectProps) => (
  <Select placeholder="请选择状态" allowClear {...props}>
    {inboxMessageStatusUiList.map((item) => (
      <Select.Option key={item.value} value={item.value}>
        {item.text}
      </Select.Option>
    ))}
  </Select>
);
