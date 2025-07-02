import { Button, Form, Modal, Select } from 'antd';
import React, { useEffect } from 'react';

import { LanguageSelector } from 'src/features/push/common';
import { messageChannelUiList } from 'src/features/push/message/dto';
import { ChannelType } from 'src/features/push/provider';

export interface AddContentModalData {
  channelType: ChannelType;
  language: string;
}

interface AddContentModalProps {
  open: boolean;
  onCancel: () => void;
  onFinish: (data: AddContentModalData) => void;
  existingConfigs?: AddContentModalData[];
}

export function AddContentModal({ open, onCancel, onFinish, existingConfigs = [] }: AddContentModalProps) {
  const [form] = Form.useForm();

  // 检查配置是否已存在
  const isConfigExists = (channelType: ChannelType, language: string) => {
    return existingConfigs.some((config) => config.channelType === channelType && config.language === language);
  };

  const handleFinish = (values: AddContentModalData) => {
    if (isConfigExists(values.channelType, values.language)) {
      form.setFields([
        {
          name: 'language',
          errors: ['该渠道类型的此语言配置已存在'],
        },
      ]);
      return;
    }
    onFinish(values);
    form.resetFields();
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open, form]);

  return (
    <Modal title="添加消息内容" open={open} onCancel={handleCancel} footer={null} width={500}>
      <Form
        form={form}
        onFinish={handleFinish}
        layout="vertical"
        initialValues={{
          channelType: undefined,
          language: undefined,
        }}
      >
        <Form.Item label="渠道类型" name="channelType" rules={[{ required: true, message: '请选择渠道类型' }]}>
          <Select placeholder="请选择渠道类型" showSearch optionFilterProp="children">
            {messageChannelUiList.map((item) => (
              <Select.Option key={item.key} value={item.key}>
                {item.label}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item label="语言" name="language" rules={[{ required: true, message: '请选择语言' }]}>
          <LanguageSelector placeholder="请选择语言" />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Button onClick={handleCancel} style={{ marginRight: 8 }}>
            取消
          </Button>
          <Button type="primary" htmlType="submit">
            添加
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
}
