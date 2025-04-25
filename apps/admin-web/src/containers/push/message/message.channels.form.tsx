import { CloseOutlined } from '@ant-design/icons';
import { Card, Form, FormListFieldData } from 'antd';
import { FormInstance } from 'antd/lib';
import React from 'react';

import { ChannelSelect, MessageChannel } from 'src/features/push/channel';
import { MessageChannelTypeSelect, messageChannelUiList } from 'src/features/push/message';

import AppPushForm from './message.app-push.form';
import EmailForm from './message.email.form';
import InboxForm from './message.inbox.form';
import SMSForm from './message.sms.form';

const MessageChannelsForm: React.FC<{ form: FormInstance }> = ({ form }: { form: FormInstance }) => {
  const existChannels = Form.useWatch(['contents'], form)
    ?.filter(Boolean)
    .map((c) => c.channelType);
  const items = messageChannelUiList.filter((item) => !existChannels?.includes(item.key));
  return (
    <Form.List name="contents">
      {(fields, { add, remove }) => {
        return (
          <>
            {fields.filter(Boolean).map((field) => {
              const channelType = form.getFieldValue(['contents', field.name, 'channelType']);
              return (
                <FormContent key={field.key} field={field} form={form} channelType={channelType} remove={remove} />
              );
            })}
            {fields.length < messageChannelUiList.length && (
              <Form.Item label="渠道">
                <MessageChannelTypeSelect
                  items={items}
                  onClick={({ key }) => {
                    add({ channelType: key });
                  }}
                />
              </Form.Item>
            )}
          </>
        );
      }}
    </Form.List>
  );
};

export default MessageChannelsForm;

export interface SubFormProps {
  parentField: number;
}

const subForm: Partial<Record<MessageChannel, React.FC<SubFormProps>>> = {
  SMS: SMSForm,
  APP_PUSH: AppPushForm,
  EMAIL: EmailForm,
  INBOX: InboxForm,
};

interface FormContentProps {
  field: FormListFieldData;
  form: FormInstance;
  channelType: MessageChannel;
  remove: (index: number | number[]) => void;
}

const FormContent = ({ field, form, channelType, remove }: FormContentProps) => {
  const Comp = subForm[channelType] ?? null;

  return (
    <Card
      size="small"
      title="渠道"
      style={{ marginBottom: 24 }}
      extra={
        <CloseOutlined
          onClick={() => {
            remove(field.name);
          }}
        />
      }
    >
      <Form.Item label="渠道" name={[field.name, 'channelId']} rules={[{ required: true, message: '请选择渠道' }]}>
        <ChannelSelect type={channelType} />
      </Form.Item>

      {Comp && <Comp parentField={field.name} />}
    </Card>
  );
};
