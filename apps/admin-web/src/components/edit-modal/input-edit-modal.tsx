import { Button, Form, Input, Modal, Typography } from "antd";
import { Rule } from "antd/es/form";
import React, { useState } from "react";

export type EditModalInput = {
  text?: string;
  title?: string;
};

interface EditModalProps {
  input?: EditModalInput;
  rules?: Rule[];
  isLoading?: boolean;
  onClose?: () => void;
  onOk?: (text: string) => void;
}

const InputEditModal: React.FC<EditModalProps> = (props: EditModalProps) => {
  const { onClose, onOk, input, isLoading = false, rules = [] } = props;
  const { text, title } = input;

  const [modalForm] = Form.useForm();

  const handleOk = () => {
    modalForm.submit();
  };

  const handleFinish = (values: any) => {
    const { text } = values;
    onOk && onOk(text);
  };

  return (
    <Modal
      title={`编辑${title}`}
      width={600}
      open
      onCancel={onClose}
      okText="确定"
      cancelText="取消"
      onOk={handleOk}
      destroyOnClose
      confirmLoading={isLoading}
    >
      <Form initialValues={{ text }} onFinish={handleFinish} form={modalForm} style={{ width: "100%", marginTop: 20 }}>
        <Form.Item name="text" rules={rules}>
          <Input />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export const EditFormItem = ({ field, label, onClick, required = true }) => (
  <Form.Item noStyle shouldUpdate>
    {({ getFieldValue }) => {
      const value = getFieldValue(field);
      return (
        <Form.Item label={label} name={field} rules={required ? [{ required: true }] : []}>
          <div style={{ padding: value ? 6 : 0 }}>
            {value && (
              <div style={{ marginBottom: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {value}
              </div>
            )}
            <Button style={{ marginLeft: -15 }} type="link" onClick={() => onClick(value)}>
              编辑
            </Button>
          </div>
        </Form.Item>
      );
    }}
  </Form.Item>
);

export interface ModalEditFieldProps<T> {
  value: string;
  record: T;
  onSave: (update: Partial<T>, record: T) => Promise<void>;
  fieldName: keyof T;
  rows?: number;
  title?: string;
  maxTooltipRows?: number;
  rules?: Rule[];
}

export function InputModalEditField<T>({
  value,
  record,
  onSave,
  fieldName,
  rows = 1,
  title = "",
}: ModalEditFieldProps<T>) {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isLoading, setisLoading] = useState(false);

  const handleEdit = () => {
    setIsModalVisible(true);
  };

  const handleModalClose = () => {
    setIsModalVisible(false);
  };

  const handleModalOk = async (text: string) => {
    setisLoading(true);
    await onSave({ [fieldName]: text } as Partial<T>, record);
    setisLoading(false);
    setIsModalVisible(false);
  };

  return (
    <>
      <Typography.Paragraph
        className="hover-link"
        style={{
          maxWidth: "400px",
          marginBottom: 0,
          cursor: "pointer",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
        ellipsis={{
          rows,
          expandable: false,
          tooltip: {
            mouseEnterDelay: 0.5,
          },
        }}
        onClick={handleEdit}
      >
        {value || "--"}
      </Typography.Paragraph>
      {isModalVisible && (
        <InputEditModal
          isLoading={isLoading}
          input={{
            text: value,
            title: title,
          }}
          onClose={handleModalClose}
          onOk={handleModalOk}
        />
      )}
    </>
  );
}

export default InputEditModal;
