import { Form, Input, Modal } from "antd";
import { useForm } from "antd/es/form/Form";
import { useEffect, useState } from "react";

import { useSuppportContext } from "../support-page";

const SupportTitleEditor = () => {
  const { titleEditorVisible, isEditTitle, editorActions, faqData, selectedKey, supportPageActions, getCounter } =
    useSuppportContext();
  const [loading, setLoading] = useState(false);

  const [form] = useForm();

  useEffect(() => {
    if (isEditTitle) {
      const selectedRow = faqData.find((row) => row.key === selectedKey);
      form.setFieldsValue({ title: selectedRow?.title });
    } else {
      form.resetFields();
    }
  }, [titleEditorVisible]);

  return (
    <Modal
      title="分类命名"
      open={titleEditorVisible}
      onCancel={() => {
        editorActions.closeTitleEditor();
      }}
      onOk={async () => {
        setLoading(true);
        try {
          // 尝试验证表单
          await form.validateFields();

          const title = form.getFieldValue("title");
          if (isEditTitle) {
            supportPageActions.updateFaqData((data) => {
              const selectedRow = data.find((row) => row.key === selectedKey);
              selectedRow.title = title;
              return data;
            });
          } else {
            supportPageActions.updateFaqData((data) => {
              data.push({ title, items: [], key: getCounter() });
              return data;
            });
          }
        } catch (error) {
          // 验证失败，不做任何处理，表单内会自动显示错误提示
          console.error("验证失败：", error);
        } finally {
          setLoading(false);
          editorActions.closeTitleEditor();
        }
      }}
      okButtonProps={{ loading }}
    >
      <Form form={form} labelCol={{ span: 4 }} wrapperCol={{ span: 20 }} autoComplete="on" labelAlign="left">
        <Form.Item label="分类名" name="title" rules={[{ required: true, message: "请输入分类名" }]}>
          <Input placeholder="请输入不超过50个字的分类名" maxLength={50} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default SupportTitleEditor;
