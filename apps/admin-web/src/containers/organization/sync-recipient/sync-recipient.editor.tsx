import { SyncRecipient, SyncRecipientStatus } from "@haivivi/auth-sdk-ts";
import { Button, Flex, Form, Input, Modal } from "antd";

import { getPushProject } from "src/features/push/project";

interface SyncRecipientEditorProps {
  onClose?: () => void;
  onFinish?: (syncrecipient: SyncRecipient) => void;
  initialSyncRecipient?: SyncRecipient;
}

const SyncRecipientEditor = (props: SyncRecipientEditorProps) => {
  const [formSyncRecipient] = Form.useForm();

  const { initialSyncRecipient } = props;

  const handleSubmit = async () => {
    try {
      const values = await formSyncRecipient.validateFields();

      // 1. 校验项目是否存在
      const exist = await getPushProject(`key:${values.pushProjectKey}`);
      if (!exist) {
        formSyncRecipient.setFields([
          {
            name: "pushProjectKey",
            errors: ["项目不存在"],
          },
        ]);
        return;
      }
      const newStatus =
        initialSyncRecipient?.status === SyncRecipientStatus.CLOSED || !initialSyncRecipient
          ? SyncRecipientStatus.OPEN
          : initialSyncRecipient?.status;
      props.onFinish &&
        props.onFinish({
          status: newStatus,
          pushProjectKey: values.pushProjectKey,
        });
    } catch (error) {
      // 判断是否为项目不存在的业务错误
      if (error?.code === "PROJECT_NOT_FOUND") {
        formSyncRecipient.setFields([
          {
            name: "pushProjectKey",
            errors: ["项目不存在"],
          },
        ]);
        return;
      }
      console.log(error);
    }
  };

  return (
    <Modal
      open
      width={600}
      onCancel={props.onClose}
      footer={
        <Flex gap={5} justify="flex-end">
          <Button onClick={props.onClose}>取 消</Button>
          <Button type="primary" onClick={handleSubmit}>
            确 定
          </Button>
        </Flex>
      }
      closeIcon={false}
    >
      <Form
        name="syncRecipient-editor"
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 18 }}
        autoComplete="off"
        form={formSyncRecipient}
        style={{
          marginTop: 20,
        }}
        initialValues={initialSyncRecipient}
      >
        <Form.Item
          label="推送服务项目key"
          name="pushProjectKey"
          required
          rules={[{ required: true, message: "请输入推送服务项目key" }]}
        >
          <Input placeholder="请输入推送服务项目key" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default SyncRecipientEditor;
