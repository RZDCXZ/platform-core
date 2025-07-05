import { Flex, Form, Input } from 'antd';
import TextArea from 'antd/lib/input/TextArea';

import { AppPushActionRadio } from 'src/features/push/message';

import { MarkdownEditor } from '../../../components/markdown-editor/editor';

const InSiteForm: React.FC<{ parentField: number }> = ({ parentField }) => {
  // 三个内容字段至少填写一个
  const validateAtLeastOneContent = ({ getFieldValue }) => ({
    validator: (_, value) => {
      const content = getFieldValue(['channelConfig', parentField, 'content']);
      const html = getFieldValue(['channelConfig', parentField, 'html']);
      const markdown = getFieldValue(['channelConfig', parentField, 'markdown']);
      if (!content && !html && !markdown) {
        return Promise.reject(new Error('内容、HTML内容、markdown格式至少填写一项'));
      }
      return Promise.resolve();
    },
  });

  return (
    <>
      <Form.Item label="标题" name={[parentField, 'title']} rules={[{ required: true, message: '请输入标题' }]}>
        <Input placeholder="请输入标题" allowClear />
      </Form.Item>
      <Form.Item label="内容" name={[parentField, 'content']} rules={[validateAtLeastOneContent]}>
        <TextArea placeholder="请输入" allowClear rows={3} />
      </Form.Item>
      <Form.Item label="HTML内容" name={[parentField, 'html']} rules={[validateAtLeastOneContent]}>
        <Input.TextArea placeholder="请输入" allowClear rows={4} />
      </Form.Item>
      <Form.Item label="markdown格式" name={[parentField, 'markdown']} rules={[validateAtLeastOneContent]}>
        <MarkdownEditor placeholder="请输入内容" />
      </Form.Item>
      <Flex justify="center">
        <span style={{ color: 'rgba(0, 0, 0, 0.35)', marginBottom: '14px' }}>
          提示：内容、HTML内容、markdown格式，以上三个中起码填写一个
        </span>
      </Flex>
      <Form.Item label="动作" name={[parentField, 'action']}>
        <AppPushActionRadio />
      </Form.Item>
      <Form.Item label="动作内容" name={[parentField, 'actionContent']}>
        <Input placeholder="请输入" allowClear />
      </Form.Item>
    </>
  );
};

export default InSiteForm;
