import { DownOutlined } from '@ant-design/icons';
import { Button, Dropdown, MenuProps, Radio, RadioGroupProps, Select, Space } from 'antd';

import { appPushActionUiList, messageStatusUiList } from './dto';

export function MessageStatusSelect({ ...props }) {
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props}>
      {messageStatusUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

export function AppPushActionRadio(props: RadioGroupProps) {
  return (
    <Radio.Group {...props}>
      {appPushActionUiList.map((item) => (
        <Radio key={item.value} value={item.value}>
          {item.text}
        </Radio>
      ))}
    </Radio.Group>
  );
}

export function MessageChannelTypeSelect({ items, onClick }: MenuProps) {
  return (
    <Dropdown menu={{ items, onClick }}>
      <Button type="link" onClick={(e) => e.preventDefault()}>
        <Space>
          +添加
          <DownOutlined />
        </Space>
      </Button>
    </Dropdown>
  );
}
