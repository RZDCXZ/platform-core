import { CloseOutlined } from '@ant-design/icons';
import { Button, Divider, Flex, Form, Input, InputNumber } from 'antd';
import TextArea from 'antd/lib/input/TextArea';

import { CommonUploader } from 'src/components/uploader';
import { AppPushActionRadio } from 'src/features/push/message';

import { SubFormProps } from './message.channels.form';

const AppPushForm: React.FC = ({ parentField }: SubFormProps) => {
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
                    label="推送标题"
                    name={[field.name, 'title']}
                    rules={[{ required: true, message: '请输入推送标题' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="推送内容"
                    name={[field.name, 'body']}
                    rules={[{ required: true, message: '请输入推送内容' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item label="图标" name={[field.name, 'icon']}>
                    <CommonUploader dir="push/message" maxFiles={1} />
                  </Form.Item>
                  <Form.Item label="大图" name={[field.name, 'imageUrl']}>
                    <CommonUploader dir="push/message" maxFiles={1} />
                  </Form.Item>
                  <Form.Item label="提示音" name={[field.name, 'sound']}>
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item label="角标数" name={[field.name, 'badge']}>
                    <InputNumber placeholder="请输入" />
                  </Form.Item>
                  <Form.Item
                    label="动作"
                    name={[field.name, 'action', 'type']}
                    rules={[{ required: true, message: '请选择动作类型' }]}
                  >
                    <AppPushActionRadio />
                  </Form.Item>
                  <Form.Item
                    label="动作值"
                    name={[field.name, 'action', 'value']}
                    rules={[{ required: true, message: '请输入动作值' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item label="显示类型" name={[field.name, 'displayType']}>
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item label="显示样式" name={[field.name, 'displayStyle']}>
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="额外数据"
                    name={[field.name, 'extras']}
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
                    <TextArea placeholder="请输入" allowClear rows={1} />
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

export default AppPushForm;
