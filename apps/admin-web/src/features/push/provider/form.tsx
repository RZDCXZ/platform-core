import { Radio, Select } from 'antd';

import {
  booleanUiList,
  channelTypeUiList,
  encryptionMethodUiList,
  providerStatusUiList,
  providerTypeUiList,
  resetUiList,
} from './dto';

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
export function BooleanSelect({ ...props }) {
  return (
    <Select placeholder="请选择" optionFilterProp="children" {...props}>
      {booleanUiList.map((item) => (
        <Select.Option key={item.text} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
// 重置周期
export function ResetSelect({ ...props }) {
  return (
    <Select placeholder="请选择" optionFilterProp="children" {...props}>
      {resetUiList.map((item) => (
        <Select.Option key={item.text} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
// 加密方式
export function EncryptionMethodSelect({ ...props }) {
  return (
    <Select placeholder="请选择" optionFilterProp="children" {...props}>
      {encryptionMethodUiList.map((item) => (
        <Select.Option key={item.text} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

export function EmailActionRadio(props) {
  return (
    <Radio.Group {...props}>
      {booleanUiList.map((item) => (
        <Radio key={item.text} value={item.value}>
          {item.text}
        </Radio>
      ))}
    </Radio.Group>
  );
}

export function ChannelTypeSelect({ ...props }) {
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props}>
      {channelTypeUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
