import { Select } from 'antd';
import { SelectProps } from 'antd/lib';

import { figurineCardGenRecordStatusnUiList } from './crud';

export function FigurineCardGenRecordSelect(props: SelectProps) {
  return (
    <Select placeholder="状态" {...props}>
      {figurineCardGenRecordStatusnUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
