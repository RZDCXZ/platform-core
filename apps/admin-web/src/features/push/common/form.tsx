import { Select } from 'antd';
import iso6391 from 'iso-639-1';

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

export function LanguageSelector({ ...props }) {
  // 获取所有支持的语言代码和名称
  const languages = iso6391.getAllCodes().map((code) => ({
    value: code,
    text: iso6391.getNativeName(code),
  }));

  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props}>
      {languages.map((item) => (
        <Select.Option key={item.text} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
