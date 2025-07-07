import { CloseOutlined } from '@ant-design/icons';
import { Button, Card, Form, FormListFieldData } from 'antd';
import { FormInstance } from 'antd/lib';
import React, { useState } from 'react';

import { toMessageChannelLable } from 'src/features/push/message';
import { ChannelType } from 'src/features/push/provider';

import { AddContentModal, AddContentModalData } from './message.add-content-modal';
import AppPushForm from './message.app-push.form';
import EmailForm from './message.email.form';
import InSiteForm from './message.insite.form';
import SMSForm from './message.sms.form';

const MessageChannelsForm: React.FC<{ form: FormInstance }> = ({ form }: { form: FormInstance }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const existingConfigs =
    Form.useWatch(['channelConfig'], form)
      ?.filter(Boolean)
      .map((c) => ({
        channelType: c.channelType,
        language: c.language,
      })) || [];

  const handleAddContent = (data: AddContentModalData) => {
    // 添加新的渠道配置
    const currentChannelConfig = form.getFieldValue('channelConfig') || [];
    const newConfig = {
      channelType: data.channelType,
      language: data.language,
      smsTemplateId: '',
      signatureId: '',
    };

    form.setFieldValue('channelConfig', [...currentChannelConfig, newConfig]);
    setIsModalOpen(false);
  };

  return (
    <>
      <Form.List name="channelConfig">
        {(fields, { add, remove }) => {
          return (
            <>
              {/* 添加消息内容按钮 */}
              <Form.Item>
                <Button type="link" onClick={() => setIsModalOpen(true)}>
                  + 添加消息内容
                </Button>
              </Form.Item>

              {/* 渲染所有配置的卡片 */}
              {fields.filter(Boolean).map((field) => {
                const channelType = form.getFieldValue(['channelConfig', field.name, 'channelType']);
                const language = form.getFieldValue(['channelConfig', field.name, 'language']);

                return (
                  <FormContent
                    key={field.key}
                    field={field}
                    form={form}
                    channelType={channelType}
                    language={language}
                    remove={remove}
                  />
                );
              })}
            </>
          );
        }}
      </Form.List>

      <AddContentModal
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onFinish={handleAddContent}
        existingConfigs={existingConfigs}
      />
    </>
  );
};

export default MessageChannelsForm;

export interface SubFormProps {
  parentField: number;
  form: FormInstance;
}

const subForm: Partial<Record<ChannelType, React.FC<SubFormProps>>> = {
  SMS: SMSForm,
  MKTSMS: SMSForm,
  EMAIL: EmailForm,
  MKTEMAIL: EmailForm,
  APPPUSH: AppPushForm,
  INSITE: InSiteForm,
};

interface FormContentProps {
  field: FormListFieldData;
  form: FormInstance;
  channelType: ChannelType;
  language: string;
  remove: (index: number | number[]) => void;
}

const FormContent = ({ field, form, channelType, language, remove }: FormContentProps) => {
  const Comp = subForm[channelType] ?? null;

  const renderCardTitle = () => {
    const channelLabel = toMessageChannelLable(channelType);

    return (
      <span>
        {channelLabel}
        {language && <span>（语言：{language}）</span>}
      </span>
    );
  };

  return (
    <Card
      size="small"
      title={renderCardTitle()}
      style={{ marginBottom: 24 }}
      extra={
        <CloseOutlined
          onClick={() => {
            remove(field.name);
          }}
        />
      }
    >
      {Comp && <Comp parentField={field.name} form={form} />}
    </Card>
  );
};
