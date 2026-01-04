import { Email, EmailStatus, EmailTransporter } from "@haivivi/auth-sdk-ts";
import { Button, Col, Flex, Form, Input, Modal, Radio, Row } from "antd";
import { useState } from "react";

import { toEmailTransporterText } from "src/features/namespace";

interface EmailEditorProps {
  onClose?: () => void;
  onFinish?: (email: Email) => void;
  initialEmail?: Email;
}

const EmailEditor = (props: EmailEditorProps) => {
  const [formNodemailer] = Form.useForm();
  const [formPostmark] = Form.useForm();

  const { initialEmail } = props;

  const [transporter, setTransporter] = useState(initialEmail?.transporter || EmailTransporter.NODEMAILER);

  const handleSubmit = async () => {
    try {
      const newStatus =
        initialEmail?.status === EmailStatus.CLOSED || !initialEmail ? EmailStatus.OPEN : initialEmail?.status; // 动态设置 status

      if (transporter === EmailTransporter.NODEMAILER) {
        const values = await formNodemailer.validateFields();

        props.onFinish &&
          props.onFinish({
            transporter: EmailTransporter.NODEMAILER,
            status: newStatus,
            nodemailer: values,
          });
      } else if (transporter === EmailTransporter.POSTMARK) {
        const postmarkEmail = await formPostmark.validateFields();

        props.onFinish &&
          props.onFinish({
            transporter: EmailTransporter.POSTMARK,
            status: newStatus,
            postmark: postmarkEmail,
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
        <Col span={6} style={{ textAlign: "right", paddingRight: 8 }}>
          邮件发送渠道:
        </Col>
        <Col span={18}>
          <Radio.Group value={transporter} onChange={(e) => setTransporter(e.target.value)}>
            <Radio value={EmailTransporter.NODEMAILER}>{toEmailTransporterText(EmailTransporter.NODEMAILER)}</Radio>
            <Radio value={EmailTransporter.POSTMARK}>{toEmailTransporterText(EmailTransporter.POSTMARK)}</Radio>
          </Radio.Group>
        </Col>
      </Row>

      {transporter === EmailTransporter.NODEMAILER && (
        <Form
          name="nodemailer-editor"
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          autoComplete="off"
          form={formNodemailer}
          style={{
            marginTop: 20,
          }}
          initialValues={initialEmail?.nodemailer}
        >
          <Form.Item label="服务器地址" name="host" required rules={[{ required: true, message: "请输入服务器地址" }]}>
            <Input placeholder="请输入服务器地址" />
          </Form.Item>

          <Form.Item label="端口号" name="port" required rules={[{ required: true, message: "请输入端口号" }]}>
            <Input placeholder="请输入端口号" />
          </Form.Item>

          <Form.Item
            label="发件箱"
            name="from"
            required
            rules={[
              { required: true, message: "请输入发件箱" },
              {
                type: "email",
                message: "请输入正确的邮箱格式",
              },
            ]}
          >
            <Input placeholder="请输入发件箱" />
          </Form.Item>

          <Form.Item
            label="是否开启加密保护"
            name="secure"
            required
            rules={[{ required: true, message: "请选择是否开启加密保护" }]}
          >
            <Radio.Group>
              <Radio value={true}>是</Radio>
              <Radio value={false}>否</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item
            label="是否开启认证保护"
            name="authorize"
            required
            rules={[{ required: true, message: "请选择是否开启认证保护" }]}
          >
            <Radio.Group>
              <Radio value={true}>是</Radio>
              <Radio value={false}>否</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item label="用户名" name="username" required rules={[{ required: true, message: "请输入用户名" }]}>
            <Input placeholder="请输入用户名" />
          </Form.Item>

          <Form.Item label="密码" name="password" required rules={[{ required: true, message: "请输入密码" }]}>
            <Input placeholder="请输入密码" />
          </Form.Item>

          <Form.Item
            label="内容模板"
            name="htmlContent"
            required
            rules={[{ required: true, message: "请输入内容模板" }]}
          >
            <Input.TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入内容模板" />
          </Form.Item>
        </Form>
      )}

      {transporter === EmailTransporter.POSTMARK && (
        <Form
          name="postmark-editor"
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          autoComplete="off"
          form={formPostmark}
          style={{
            marginTop: 20,
          }}
          initialValues={initialEmail?.postmark}
        >
          <Form.Item label="API Token" name="token" required rules={[{ required: true, message: "请输入API Token" }]}>
            <Input placeholder="请输入API Token" />
          </Form.Item>

          <Form.Item
            label="发件箱"
            name="from"
            required
            rules={[
              { required: true, message: "请输入发件箱" },
              {
                type: "email",
                message: "请输入正确的邮箱格式",
              },
            ]}
          >
            <Input placeholder="请输入发件箱" />
          </Form.Item>

          <Form.Item
            label="内容模板"
            name="htmlContent"
            required
            rules={[{ required: true, message: "请输入内容模板" }]}
          >
            <Input.TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入内容模板" />
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
};

export default EmailEditor;
