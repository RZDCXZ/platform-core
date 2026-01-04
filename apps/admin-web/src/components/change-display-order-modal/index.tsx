import { Form, InputNumber, Modal } from "antd";
import React from "react";

interface ChangeDisplayOrderModalProps {
  onClose?: () => void;
  onOk?: (order: number) => void;
}

const ChangeDisplayOrderModal: React.FC<ChangeDisplayOrderModalProps> = (props: ChangeDisplayOrderModalProps) => {
  const { onClose, onOk } = props;

  const [form] = Form.useForm();

  const handleOk = () => {
    form.submit();
  };

  const handleFinish = (values: any) => {
    const { displayOrder } = values;
    onOk && onOk(displayOrder);
  };

  return (
    <Modal title="编辑排序值" open onCancel={onClose} okText="确定" cancelText="取消" onOk={handleOk}>
      <Form
        wrapperCol={{ span: 20 }}
        labelCol={{ span: 4 }}
        onFinish={handleFinish}
        form={form}
        style={{ width: "100%", marginTop: 20 }}
      >
        <Form.Item label="排序" name="displayOrder">
          <InputNumber min={0} style={{ width: "80%" }} placeholder="请输入排序值" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ChangeDisplayOrderModal;
