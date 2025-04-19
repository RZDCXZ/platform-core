import { Form, Input, Modal } from 'antd';
import { FC } from 'react';

interface QuickFilterViewEditorProps {
  onOk: (name: string) => void;
  onCancel: () => void;
}
export const QuickFilterViewEditor: FC<QuickFilterViewEditorProps> = ({ onOk, onCancel }) => {
  const [form] = Form.useForm();

  const handleOk = async () => {
    form
      .validateFields()
      .then((values) => {
        onOk(values.name);
      })
      .catch(() => {});
  };

  return (
    <Modal title="新视图命名" open onOk={handleOk} onCancel={onCancel} destroyOnClose>
      <Form form={form} style={{ padding: '20px 20px' }}>
        <Form.Item label="视图命名" name="name" rules={[{ required: true, message: '请输入视图名称' }]}>
          <Input placeholder="请输入" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
