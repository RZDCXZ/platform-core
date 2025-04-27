import { CloseOutlined } from '@ant-design/icons';
import { Button, Divider, Flex, Form, Input, InputNumber } from 'antd';

import { AppPushActionRadio, IsPinnedRadio } from 'src/features/push/message';

import { SubFormProps } from './message.channels.form';

const InboxForm: React.FC = ({ parentField }: SubFormProps) => {
  // 自定义验证函数：三个内容字段至少填写一个
  const validateAtLeastOneContent = ({ getFieldValue }) => ({
    validator: (rule) => {
      const fieldIndex1 = parseInt(rule.field.split('.')[1]);
      const fieldIndex2 = parseInt(rule.field.split('.')[3]);

      const content = getFieldValue(['contents', fieldIndex1, 'languageItems', fieldIndex2, 'content']);
      const html = getFieldValue(['contents', fieldIndex1, 'languageItems', fieldIndex2, 'html']);
      const markdown = getFieldValue(['contents', fieldIndex1, 'languageItems', fieldIndex2, 'markdown']);

      if (!content && !html && !markdown) {
        return Promise.reject(new Error('内容、HTML内容、markdown格式至少填写一项'));
      }
      return Promise.resolve();
    },
  });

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
                    label="标题"
                    name={[field.name, 'title']}
                    rules={[{ required: true, message: '请输入标题' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item label="内容" name={[field.name, 'content']} rules={[validateAtLeastOneContent]}>
                    <Input.TextArea placeholder="请输入" allowClear rows={4} />
                  </Form.Item>
                  <Form.Item label="HTML内容" name={[field.name, 'html']} rules={[validateAtLeastOneContent]}>
                    <Input.TextArea placeholder="请输入" allowClear rows={4} />
                  </Form.Item>
                  <Form.Item label="markdown格式" name={[field.name, 'markdown']} rules={[validateAtLeastOneContent]}>
                    <Input.TextArea placeholder="请输入" allowClear rows={4} />
                  </Form.Item>
                  <Flex justify="center">
                    <span style={{ color: 'rgba(0, 0, 0, 0.35)', marginBottom: '14px' }}>
                      提示：内容、HTML内容、markdown格式，以上三个中起码填写一个
                    </span>
                  </Flex>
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
                  <Form.Item
                    label="是否置顶"
                    name={[field.name, 'isPinned']}
                    rules={[{ required: true, message: '请选择是否置顶' }]}
                  >
                    <IsPinnedRadio />
                  </Form.Item>
                  <Form.Item label="过期时间" name={[field.name, 'expireAfter']}>
                    <InputNumber placeholder="请填写(秒)" style={{ width: '100%' }} />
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

export default InboxForm;
