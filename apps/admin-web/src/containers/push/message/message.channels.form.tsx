import { CloseOutlined } from '@ant-design/icons';
import { Card, Form, FormListFieldData } from 'antd';
import { FormInstance } from 'antd/lib';
import React from 'react';

import { MessageChannelTypeSelect, messageChannelUiList, toMessageChannelLable } from 'src/features/push/message';
import { ChannelType } from 'src/features/push/provider';

import EmailForm from './message.email.form';
import SMSForm from './message.sms.form';

const MessageChannelsForm: React.FC<{ form: FormInstance }> = ({ form }: { form: FormInstance }) => {
  const existChannels = Form.useWatch(['channelConfig'], form)
    ?.filter(Boolean)
    .map((c) => c.channelType);
  const items = messageChannelUiList.filter((item) => !existChannels?.includes(item.key));
  return (
    <Form.List name="channelConfig">
      {(fields, { add, remove }) => {
        return (
          <>
            {fields.length < messageChannelUiList.length && (
              <Form.Item>
                <MessageChannelTypeSelect
                  items={items}
                  onClick={({ key }) => {
                    add({ channelType: key });
                  }}
                />
              </Form.Item>
            )}
            {fields.filter(Boolean).map((field) => {
              const channelType = form.getFieldValue(['channelConfig', field.name, 'channelType']);
              return (
                <FormContent key={field.key} field={field} form={form} channelType={channelType} remove={remove} />
              );
            })}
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

const subForm: Partial<Record<ChannelType, React.FC<SubFormProps>>> = {
  SMS: SMSForm,
  MKTSMS: SMSForm,
  EMAIL: EmailForm,
  MKTEMAIL: EmailForm,
};

interface FormContentProps {
  field: FormListFieldData;
  form: FormInstance;
  channelType: ChannelType;
  remove: (index: number | number[]) => void;
}

const FormContent = ({ field, form, channelType, remove }: FormContentProps) => {
  const Comp = subForm[channelType] ?? null;

  return (
    <>
      <Card
        size="small"
        title={`渠道：${toMessageChannelLable(channelType)}`}
        style={{ marginBottom: 24 }}
        extra={
          <CloseOutlined
            onClick={() => {
              remove(field.name);
            }}
          />
        }
      >
        {Comp && <Comp parentField={field.name} />}
      </Card>
    </>
  );
};
