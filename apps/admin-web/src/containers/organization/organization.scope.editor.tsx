import { Form, Input, message, Modal } from "antd";
import { useForm } from "antd/es/form/Form";

import { NamespaceApiErrorMap } from "src/features/admin-user";
import { RoleSelect } from "src/features/role";
import { useApi } from "src/lib/react-api";
import { auth, passPalApiErrors } from "src/services";

import EmailOperator from "./email/email.operator";
import PhoneQuickAuthOperator from "./phone-quick-auth/phone-quick-auth.operator";
import SmsOperator from "./sms/sms.operator";
import SyncRecipientOperator from "./sync-recipient/sync-recipient.operator";

const OrganizationScopeEditor: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [form] = useForm();

  const onSuccess = () => {
    message.success("创建成功");
    onClose();
  };
  const onFailure = (err: any) => {
    const ne = passPalApiErrors(err, NamespaceApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };
  const [{ loading }, createNamespace] = useApi(auth.createNamespace, { onSuccess, onFailure });

  const onSubmit = () => {
    form
      .validateFields()
      .then(() => {
        console.log(form.getFieldsValue());
        createNamespace({ body: form.getFieldsValue() });
      })
      .catch((err) => {
        console.error(err);
      });
  };

  return (
    <Modal
      title="创建新组织"
      open
      onCancel={onClose}
      style={{ width: 480 }}
      onOk={onSubmit}
      okButtonProps={{ loading: loading }}
    >
      <Form autoComplete="off" labelCol={{ span: 4 }} form={form} style={{ marginTop: 24 }}>
        <Form.Item
          label="组织ID"
          name="key"
          rules={[
            { required: true, message: "请填写ID" },
            () => ({
              pattern: /^[a-zA-Z][a-zA-Z0-9._-]{0,29}$/,
              message: "1至30位, 必须以英文字母开头，可以包含数字和以下符号(.-_)",
            }),
          ]}
        >
          <Input placeholder="需以字母开头,可以包含数字和以下符号(.-_)" autoComplete="off" />
        </Form.Item>
        <Form.Item label="组织名" name="name" rules={[{ required: true, message: "请填写组织名" }]}>
          <Input placeholder="请填写组织名" autoComplete="off" allowClear />
        </Form.Item>
        <Form.Item label="密码强度" name="passwordRegExp">
          <Input placeholder="请填写密码强度" autoComplete="off" allowClear />
        </Form.Item>
        <Form.Item label="默认角色" name="registerDefaultRoles">
          <RoleSelect placeholder="请选择" />
        </Form.Item>
        <Form.Item label="描述" name="desc">
          <Input.TextArea
            placeholder="请输入描述,非必填"
            autoComplete="off"
            autoSize={{ minRows: 4, maxRows: 4 }}
            allowClear
          />
        </Form.Item>
        <Form.Item noStyle name="sms">
          <SmsOperator />
        </Form.Item>

        <div style={{ marginTop: 24 }} />

        <Form.Item noStyle name="email">
          <EmailOperator />
        </Form.Item>
        <div style={{ marginTop: 24 }} />
        <Form.Item noStyle name="phoneQuickAuth">
          <PhoneQuickAuthOperator />
        </Form.Item>
        <div style={{ marginTop: 24 }} />
        <Form.Item noStyle name="syncRecipient">
          <SyncRecipientOperator />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default OrganizationScopeEditor;
