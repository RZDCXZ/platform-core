import { Form, Input } from 'antd';

const SMSForm: React.FC = ({ parentField }: any) => {
  return (
    <Form.List name={[parentField, 'channelConfig']}>
      {(fields, { add, remove }) => {
        return (
          <>
            <Form.Item
              label="短信模版ID"
              name="smsTemplateId"
              rules={[{ required: true, message: '请输入短信模版ID' }]}
            >
              <Input placeholder="请输入" allowClear />
            </Form.Item>
            <Form.Item label="短信签名" name="signature" rules={[{ required: true, message: '请输入短信签名' }]}>
              <Input placeholder="请输入" allowClear />
            </Form.Item>
          </>
        );
      }}
    </Form.List>
  );
};

export default SMSForm;
