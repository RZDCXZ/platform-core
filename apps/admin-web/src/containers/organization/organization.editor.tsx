import { Button, Drawer, Flex, Form, Input, message, Switch } from 'antd';

import { NamespaceApiErrorMap } from 'src/features/admin-user';
import { RoleSelect } from 'src/features/role';
import { useApi } from 'src/lib/react-api';
import { passPalApiErrors } from 'src/services';
import { auth } from 'src/services/auth';

import EmailOperator from './email/email.operator';
import { EditNamespace } from './organization-list.page';
import PhoneQuickAuthOperator from './phoneQuickAuth/phoneQuickAuth.operator';
import SmsOperator from './sms/sms.operator';

interface NamespaceEditorProps {
  namespace: EditNamespace;
  onClose: () => void;
  onFinish?: () => void;
}
const NamespaceEditor: React.FC<NamespaceEditorProps> = (props) => {
  const { namespace, onClose: handleClose, onFinish: handleFinish } = props;
  const { ns, isEdit } = namespace;
  const [form] = Form.useForm();
  const syncRecipientEnabled = Form.useWatch(['syncRecipient', 'enable'], form);
  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');
    handleClose();
    handleFinish?.();
  };
  const onFailure = (err: any) => {
    console.error('onFailure', err);
    const ne = passPalApiErrors(err, NamespaceApiErrorMap);
    console.log('ne', ne);
    const fieldMap = {
      projectId: ['syncRecipient', 'pushProjectKey'],
    };
    if (ne.keys) {
      console.log('ne.keys', ne.keys);
      ne.keys.forEach((key) => {
        const name = fieldMap[key] || key;
        form.setFields([{ name, errors: [ne.message[key]] }]);
      });
    } else {
      message.error(ne.message as string);
    }
  };

  const [createState, createNamespace] = useApi(auth.createNamespace, { onSuccess, onFailure });
  const [updateState, updateNamespace] = useApi(auth.updateNamespace, { onSuccess, onFailure });

  const handleSubmit = async () => {
    try {
      const newNamespace = await form.validateFields();
      if (isEdit) {
        await updateNamespace({ namespaceId: ns.id, body: { ...newNamespace } });
      } else {
        await createNamespace({
          body: {
            parent: ns.parent,
            key: newNamespace.key,
            name: newNamespace.name,
            sms: newNamespace.sms,
            email: newNamespace.email,
            phoneQuickAuth: newNamespace.phoneQuickAuth,
            syncRecipient: newNamespace.syncRecipient,
          },
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Drawer
      title={namespace.isScope ? '编辑组织' : isEdit ? '编辑分组' : '新建分组'}
      open
      width={600}
      onClose={handleClose}
      closeIcon={false}
      footer={
        <Flex gap={5} justify="flex-end">
          <Button onClick={handleClose}>取 消</Button>
          <Button loading={createState.loading || updateState.loading} type="primary" onClick={handleSubmit}>
            提 交
          </Button>
        </Flex>
      }
    >
      <Form
        name="namespace-editor"
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 18 }}
        autoComplete="off"
        form={form}
        initialValues={{
          ...namespace.ns,
          syncRecipient: {
            enable: namespace.ns.syncRecipient?.enable ?? false,
            pushProjectKey: namespace.ns.syncRecipient?.pushProjectKey,
          },
        }}
      >
        <Form.Item
          label={namespace.isScope ? '组织ID' : '分组ID'}
          name="key"
          initialValue={isEdit ? ns.key : undefined}
          rules={[
            { required: true, message: namespace.isScope ? '请填写组织ID' : '请填写分组ID' },
            () => {
              if (!isEdit)
                return {
                  pattern: /^[a-zA-Z][a-zA-Z0-9._-]{0,29}$/,
                  message: '1至30位, 必须以英文字母开头，可以包含数字和以下符号(.-_)',
                };
            },
          ]}
        >
          <Input
            placeholder={`${namespace.isScope ? '组织ID' : '分组ID'}需以字母开头,可以包含数字和以下符号(.-_)`}
            autoComplete="off"
            allowClear
            disabled={isEdit}
          />
        </Form.Item>
        <Form.Item
          initialValue={isEdit ? ns.name : undefined}
          label={namespace.isScope ? '组织名' : '分组名'}
          name="name"
          rules={[{ required: true, message: '请填写姓名' }]}
        >
          <Input placeholder="请输入分组名" autoComplete="off" allowClear />
        </Form.Item>
        <Form.Item initialValue={isEdit ? ns.passwordRegExp : undefined} label="密码强度" name="passwordRegExp">
          <Input placeholder="请填写密码强度" autoComplete="off" allowClear />
        </Form.Item>
        <Form.Item
          label="默认角色"
          name="registerDefaultRoles"
          initialValue={isEdit ? ns.registerDefaultRoles : undefined}
        >
          <RoleSelect placeholder="请选择" />
        </Form.Item>
        <Form.Item label="描述" name="desc" initialValue={isEdit ? ns.desc : undefined}>
          <Input.TextArea
            placeholder="请输入描述,非必填"
            autoComplete="off"
            autoSize={{ minRows: 4, maxRows: 4 }}
            allowClear
          />
        </Form.Item>
        <Form.Item noStyle name="sms" initialValue={isEdit ? namespace.ns.sms : undefined}>
          <SmsOperator style={{ marginLeft: 12 }} />
        </Form.Item>
        <div style={{ marginTop: 24 }} />
        <Form.Item noStyle name="email" initialValue={isEdit ? namespace.ns.email : undefined}>
          <EmailOperator style={{ marginLeft: 12 }} />
        </Form.Item>
        <div style={{ marginTop: 24 }} />
        <Form.Item noStyle name="phoneQuickAuth" initialValue={isEdit ? namespace.ns.phoneQuickAuth : undefined}>
          <PhoneQuickAuthOperator style={{ marginLeft: 12 }} />
        </Form.Item>
        <div style={{ marginTop: 24 }} />
        <Form.Item
          label={<span style={{ display: 'block', textAlign: 'left', marginRight: 8 }}>是否同步收件人</span>}
          name={['syncRecipient', 'enable']}
          valuePropName="checked"
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18, offset: 16 }}
        >
          <Switch />
        </Form.Item>
        {syncRecipientEnabled && (
          <Form.Item
            label="推送服务项目key "
            name={['syncRecipient', 'pushProjectKey']}
            rules={[{ required: true, message: '请输入 pushProjectKey' }]}
          >
            <Input placeholder="请输入推送服务项目key " allowClear />
          </Form.Item>
        )}
      </Form>
    </Drawer>
  );
};

export default NamespaceEditor;
