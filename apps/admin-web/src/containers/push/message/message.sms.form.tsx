import { CloseOutlined } from '@ant-design/icons';
import { Button, Divider, Flex, Form, Input } from 'antd';

import { SubFormProps } from './message.channels.form';

const SMSForm: React.FC = ({ parentField }: SubFormProps) => {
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
                    label="短信内容"
                    name={[field.name, 'content']}
                    rules={[{ required: true, message: '请输入短信内容' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="短信签名"
                    name={[field.name, 'signature']}
                    rules={[{ required: true, message: '请输入短信签名' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="短信模版ID"
                    name={[field.name, 'templateId']}
                    rules={[{ required: true, message: '请输入短信模版ID' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="模版变量"
                    name={[field.name, 'variables']}
                    rules={[
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value) return Promise.resolve();
                          try {
                            JSON.parse(value);
                            return Promise.resolve();
                          } catch (e) {
                            return Promise.reject(new Error('请输入有效的JSON字符串'));
                          }
                        },
                      }),
                    ]}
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

export default SMSForm;
