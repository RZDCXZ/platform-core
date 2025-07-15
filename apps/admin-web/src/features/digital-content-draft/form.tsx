import { Select } from 'antd';

import {
  digitalContentDraftStatusSearchUiList,
  digitalContentDraftStatusUiList,
  digitalContentDraftTypeUiList,
} from './dto';

export function DigitalContentDraftStatusSelect({ ...props }) {
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" mode="multiple" {...props}>
      {digitalContentDraftStatusUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

export function DigitalContentDraftStatusSearchSelect({ ...props }) {
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" mode="multiple" {...props}>
      {digitalContentDraftStatusSearchUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

export function DigitalContentDraftTypeSelect({ ...props }) {
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" mode="multiple" {...props}>
      {digitalContentDraftTypeUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
