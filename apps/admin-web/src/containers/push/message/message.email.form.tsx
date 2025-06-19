import { Form } from 'antd';

import { MarkdownEditor } from 'src/components/markdown-editor/editor';

const EmailForm: React.FC = ({ parentField }: any) => {
  return (
    <Form.List name={[parentField, 'channelConfig']}>
      {() => {
        return (
          <>
            <Form.Item label="邮件内容" name="content" rules={[{ required: true, message: '请输入邮件内容' }]}>
              <MarkdownEditor placeholder="请输入内容" />
            </Form.Item>
          </>
        );
      }}
    </Form.List>
  );
};

export default EmailForm;
