import { Select } from 'antd';

import { deleteStatusUiList } from './dto';

export function DeleteStatusSelect({ ...props }) {
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props}>
      {deleteStatusUiList.map((item) => (
        <Select.Option key={item.text} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
