import { PhoneQuickAuth, PhoneQuickAuthStatus, PhoneQuickAuthTransporter } from '@haivivi/auth-sdk-ts';
import { Button, Col, Flex, Form, Input, Modal, Radio, Row } from 'antd';

import { toPhoneAuthTransporterText } from 'src/features/namespace/crud';

interface PhoneQuickAuthEditorProps {
  onClose?: () => void;
  onFinish?: (phonequickAuth: PhoneQuickAuth) => void;
  initialPhoneQuickAuth?: PhoneQuickAuth;
}

const PhoneQuickEditor = (props: PhoneQuickAuthEditorProps) => {
  const [formJiguang] = Form.useForm();

  const { initialPhoneQuickAuth } = props;

  const transporter = PhoneQuickAuthTransporter.JIGUANG;

  const handleSubmit = async () => {
    try {
      if (transporter === PhoneQuickAuthTransporter.JIGUANG) {
        const values = await formJiguang.validateFields();
        const newStatus =
          initialPhoneQuickAuth?.status === PhoneQuickAuthStatus.CLOSED || !initialPhoneQuickAuth
            ? PhoneQuickAuthStatus.OPEN
            : initialPhoneQuickAuth?.status;
        props.onFinish &&
          props.onFinish({
            transporter: PhoneQuickAuthTransporter.JIGUANG,
            status: newStatus,
            jiGuang: values,
          });
      }
    } catch (error) {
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
      <Row style={{ marginTop: 20 }}>
        <Col span={6} style={{ textAlign: 'right', paddingRight: 8 }}>
          认证方式:
        </Col>
        <Col span={18}>
          <Radio.Group value={transporter}>
            <Radio value={PhoneQuickAuthTransporter.JIGUANG}>
              {toPhoneAuthTransporterText(PhoneQuickAuthTransporter.JIGUANG)}
            </Radio>
          </Radio.Group>
        </Col>
      </Row>
      {transporter === PhoneQuickAuthTransporter.JIGUANG && (
        <Form
          name="jiguang-editor"
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          autoComplete="off"
          form={formJiguang}
          style={{
            marginTop: 20,
          }}
          initialValues={initialPhoneQuickAuth?.jiGuang}
        >
          <Form.Item label="appKey" name="appKey" required rules={[{ required: true, message: '请输入appKey' }]}>
            <Input placeholder="请输入appKey" />
          </Form.Item>

          <Form.Item
            label="masterSecret"
            name="masterSecret"
            required
            rules={[{ required: true, message: '请输入masterSecret' }]}
          >
            <Input placeholder="请输入masterSecret" />
          </Form.Item>

          <Form.Item label="公钥" name="publicKey" required rules={[{ required: true, message: '请输入公钥' }]}>
            <Input placeholder="请输入公钥" />
          </Form.Item>

          <Form.Item label="私钥" name="privateKey" required rules={[{ required: true, message: '请输入私钥' }]}>
            <Input placeholder="私钥" />
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
};

export default PhoneQuickEditor;
