import { CloseOutlined } from '@ant-design/icons';
import { Button, Divider, Flex, Form, Input, message } from 'antd';
import TextArea from 'antd/lib/input/TextArea';
import { isArray } from 'lodash';

import { MultiSourceUploader } from 'src/components/uploader';
import { EmailAttachment } from 'src/features/push/message';

import { SubFormProps } from './message.channels.form';

const EmailForm: React.FC = ({ parentField }: SubFormProps) => {
  return (
    <Form.List name={[parentField, 'languageItems']}>
      {(fields, { add, remove }) => {
        return (
          <>
            {fields.map((field) => {
              return (
                <Flex key={field.key} vertical>
                  <Divider style={{ margin: 0 }} />
                  <Flex justify="end">
                    <Button
                      type="text"
                      shape="circle"
                      onClick={() => {
                        remove(field.name);
                      }}
                    >
                      <CloseOutlined />
                    </Button>
                  </Flex>
                  <Form.Item
                    label="语言"
                    name={[field.name, 'languageCode']}
                    rules={[{ required: true, message: '请输入语言' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="邮件主题"
                    name={[field.name, 'subject']}
                    rules={[{ required: true, message: '请输入邮件主题' }]}
                  >
                    <TextArea placeholder="请输入" allowClear rows={1} />
                  </Form.Item>
                  <Form.Item
                    label="纯文本内容"
                    name={[field.name, 'textBody']}
                    rules={[{ required: true, message: '请输入纯文本内容' }]}
                  >
                    <TextArea placeholder="请输入" allowClear rows={3} />
                  </Form.Item>
                  <Form.Item
                    label="HTML内容"
                    name={[field.name, 'htmlBody']}
                    rules={[{ required: true, message: '请输入HTML内容' }]}
                  >
                    <TextArea placeholder="请输入" allowClear rows={3} />
                  </Form.Item>
                  <Form.Item
                    label="附件"
                    name={[field.name, 'attachments']}
                    getValueProps={(value) => {
                      const formatted = !value || !isArray(value) ? [] : value.map((v) => v.content);
                      return { value: formatted };
                    }}
                    normalize={(value, preValue) => {
                      if (!value || !isArray(value)) return preValue ?? [];
                      const formatted = value.map(
                        (v) =>
                          ({
                            name: v.name ?? '',
                            contentType: v.type || 'file',
                            content: v.url ?? '',
                          }) as EmailAttachment
                      );
                      return formatted;
                    }}
                  >
                    <MultiSourceUploader
                      onlyUrl={false}
                      fileType="file"
                      onError={(error) => {
                        message.warning(error);
                      }}
                      dir="push/message"
                    />
                  </Form.Item>
                  <Form.Item
                    label="发件人邮箱"
                    name={[field.name, 'from', 'email']}
                    rules={[{ required: true, type: 'email', message: '请输入正确的邮箱地址' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item label="发件人名" name={[field.name, 'from', 'name']}>
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="回复地址"
                    name={[field.name, 'replyTo']}
                    rules={[{ type: 'email', message: '请输入正确的邮箱地址' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                </Flex>
              );
            })}
            <Form.Item label=" " colon={false}>
              <Button
                type="link"
                onClick={() => {
                  add();
                }}
              >
                +新增语言
              </Button>
            </Form.Item>
          </>
        );
      }}
    </Form.List>
  );
};

export default EmailForm;
