import { DownOutlined } from '@ant-design/icons';
import { Button, Dropdown, MenuProps, Radio, RadioGroupProps, Select, Space } from 'antd';

import { appPushActionUiList, isPinnedUiList, messageStatusUiList } from './dto';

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

const ERROR_MESSAGES = {
  PROJECT_DELETED: '项目已被删除，无法执行操作。',
  MESSAGE_SCHEDULED_BEFORE_NOW: '消息的发送时间不能早于当前时间，请调整时间后重试。',
  MESSAGE_EXPIRES_BEFORE_SCHEDULED: '消息的过期时间不能早于发送时间，请调整时间后重试。',
  DUPLICATE: '数据重复',
  CASTERROR: '数据类型转换错误',
  VALIDATE_FAILED: '数据校验失败',
  PROJECT_NOT_FOUND: '项目未找到',
  SMS_TEMPLATE_NOT_FOUND: '短信模版未找到',
  PROVIDER_NOT_FOUND: '服务提供商未找到',
  CHANNEL_NOT_FOUND: '渠道未找到',
  RECIPIENT_NOT_FOUND: '收件人未找到',
  USER_NOT_FOUND: '用户未找到',
  MESSAGE_NOT_FOUND: '消息未找到',
  DEVICE_NOT_FOUND: '设备未找到',
  DELIVERY_RECORD_CANNOT_RESTORE: '投递记录无法恢复',
  MESSAGE_CANNOT_RESTORE: '投消息记录无法恢复',
  PARTNER_NOT_FOUND: '合作伙伴未找到',
  MESSAGE_STATUS_NOT_DRAFT: '消息状态不是草稿',
  CHANNEL_TYPE_NOT_MATCH: '渠道类型不匹配',
  DELIVERY_RECORD_NOT_FOUND: '投递记录未找到',
  DEFAULT: '操作失败，请重试。',
};

// 根据 key 获取错误消息
export const getErrorMessage = (key: keyof typeof ERROR_MESSAGES | string): string => {
  return ERROR_MESSAGES[key as keyof typeof ERROR_MESSAGES] || ERROR_MESSAGES.DEFAULT;
};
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

export function IsPinnedRadio(props: RadioGroupProps) {
  return (
    <Radio.Group {...props}>
      {isPinnedUiList.map((item) => (
        <Radio key={item.text} value={item.value}>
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
