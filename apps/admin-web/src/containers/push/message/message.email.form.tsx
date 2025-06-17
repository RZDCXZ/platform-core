import { Form } from 'antd';

import { MarkdownEditor } from 'src/components/markdown-editor/editor';
import { EmailTypeSelect } from 'src/features/push/message';

const EmailForm: React.FC = ({ parentField }: any) => {
  return (
    <Form.List name={[parentField, 'channelConfig']}>
      {() => {
        return (
          <>
            <Form.Item label="邮件类型" name="emailType" rules={[{ required: true, message: '请选择邮件类型' }]}>
              <EmailTypeSelect placeholder="请选择" allowClear defaultfirst={undefined} />
            </Form.Item>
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
