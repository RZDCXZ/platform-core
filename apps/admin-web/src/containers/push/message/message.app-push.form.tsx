import { Form, Input, InputNumber } from 'antd';
import TextArea from 'antd/lib/input/TextArea';

import { AppPushActionRadio } from 'src/features/push/message';

const AppPushForm: React.FC<{ parentField: number }> = ({ parentField }) => {
  return (
    <>
      <Form.Item label="推送标题" name={[parentField, 'title']} rules={[{ required: true, message: '请输入推送标题' }]}>
        <Input placeholder="请输入推送标题" allowClear />
      </Form.Item>
      <Form.Item
        label="推送内容"
        name={[parentField, 'content']}
        rules={[{ required: true, message: '请输入推送内容' }]}
      >
        <TextArea placeholder="请输入" allowClear rows={3} />
      </Form.Item>
      <Form.Item label="角标数" name={[parentField, 'badge']}>
        <InputNumber placeholder="请输入" min={0} style={{ width: '100%' }} />
      </Form.Item>
      <Form.Item label="动作" name={[parentField, 'action']}>
        <AppPushActionRadio />
      </Form.Item>
      <Form.Item label="动作内容" name={[parentField, 'actionContent']}>
        <Input placeholder="请输入" allowClear />
      </Form.Item>
    </>
  );
};

export default AppPushForm;
