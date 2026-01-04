import { Sms, SmsStatus, SmsTransporter, SmsVolcEncryptType } from "@haivivi/auth-sdk-ts";
import { Button, Col, Flex, Form, Input, Modal, Radio, Row, Select } from "antd";
import { useState } from "react";

import { toSmsTransporterText } from "src/features/namespace";

interface SmsEditorProps {
  onClose?: () => void;
  onFinish?: (sms: Sms) => void;
  initialSms?: Sms;
}

const SmsEditor = (props: SmsEditorProps) => {
  const [formAliyun] = Form.useForm();
  const [formVolc] = Form.useForm();

  const { initialSms } = props;

  const [transporter, setTransporter] = useState(initialSms?.transporter || SmsTransporter.ALIYUN);

  const handleSubmit = async () => {
    try {
      const newStatus = initialSms?.status === SmsStatus.CLOSED || !initialSms ? SmsStatus.OPEN : initialSms?.status; // 动态设置 status
      if (transporter === SmsTransporter.ALIYUN) {
        const aliyunSms = await formAliyun.validateFields();
        props.onFinish &&
          props.onFinish({
            transporter: SmsTransporter.ALIYUN,
            status: newStatus,
            aliyun: aliyunSms,
          });
      } else if (transporter === SmsTransporter.VOLC) {
        const volcSms = await formVolc.validateFields();

        props.onFinish &&
          props.onFinish({
            transporter: SmsTransporter.VOLC,
            status: newStatus,
            volc: volcSms,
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
          短信发送渠道:
        </Col>
        <Col span={18}>
          <Radio.Group value={transporter} onChange={(e) => setTransporter(e.target.value)}>
            <Radio value={SmsTransporter.ALIYUN}>{toSmsTransporterText(SmsTransporter.ALIYUN)}</Radio>
            <Radio value={SmsTransporter.VOLC}>{toSmsTransporterText(SmsTransporter.VOLC)}</Radio>
          </Radio.Group>
        </Col>
      </Row>

      {transporter === SmsTransporter.ALIYUN && (
        <Form
          name="aliyun-editor"
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          autoComplete="off"
          form={formAliyun}
          style={{
            marginTop: 20,
          }}
          initialValues={initialSms?.aliyun}
        >
          <Form.Item
            label="accessKeyId"
            name="accessKeyId"
            required
            rules={[{ required: true, message: "请输入accessKeyId" }]}
          >
            <Input placeholder="请输入accessKeyId" />
          </Form.Item>

          <Form.Item
            label="secretAccessKey"
            name="secretAccessKey"
            required
            rules={[{ required: true, message: "请输入secretAccessKey" }]}
          >
            <Input placeholder="请输入secretAccessKey" />
          </Form.Item>

          <Form.Item label="国内签名" name="sign" required rules={[{ required: true, message: "请输入短信签名" }]}>
            <Input placeholder="请输入国内签名" />
          </Form.Item>

          <Form.Item label="国际签名" name="intlSign" required rules={[{ required: true, message: "请输入短信签名" }]}>
            <Input placeholder="请输入国际签名" />
          </Form.Item>

          <Form.Item label="国内模板" name="template" required rules={[{ required: true, message: "请输入国内模板" }]}>
            <Input placeholder="请输入国内模板" />
          </Form.Item>

          <Form.Item
            label="国际模板"
            name="intlTemplate"
            required
            rules={[
              {
                required: true,
                message: "请输入国际模板",
              },
            ]}
          >
            <Input placeholder="请输入国际模板" />
          </Form.Item>
        </Form>
      )}

      {transporter === SmsTransporter.VOLC && (
        <Form
          name="volc-editor"
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          autoComplete="off"
          form={formVolc}
          style={{
            marginTop: 20,
          }}
          initialValues={initialSms?.volc}
        >
          <Form.Item
            label="smsAccount"
            name="smsAccount"
            required
            rules={[{ required: true, message: "请输入smsAccount" }]}
          >
            <Input placeholder="请输入smsAccount" />
          </Form.Item>

          <Form.Item
            label="accessKeyId"
            name="accessKeyId"
            required
            rules={[{ required: true, message: "请输入accessKeyId" }]}
          >
            <Input placeholder="请输入accessKeyId" />
          </Form.Item>
          <Form.Item
            label="secretKey"
            name="secretKey"
            required
            rules={[{ required: true, message: "请输入secretKey" }]}
          >
            <Input placeholder="请输入secretKey" />
          </Form.Item>
          <Form.Item label="国内签名" name="sign" required rules={[{ required: true, message: "请输入短信签名" }]}>
            <Input placeholder="请输入国内签名" />
          </Form.Item>

          <Form.Item label="国际签名" name="intlSign" required rules={[{ required: true, message: "请输入短信签名" }]}>
            <Input placeholder="请输入国际签名" />
          </Form.Item>

          <Form.Item label="国内模板" name="template" required rules={[{ required: true, message: "请输入国内模板" }]}>
            <Input placeholder="请输入国内模板" />
          </Form.Item>

          <Form.Item
            label="国际模板"
            name="intlTemplate"
            required
            rules={[
              {
                required: true,
                message: "请输入国际模板",
              },
            ]}
          >
            <Input placeholder="请输入国际模板" />
          </Form.Item>
          <Form.Item
            label="加密配置名称"
            name="encryptName"
            required
            rules={[{ required: true, message: "请输入加密配置名称" }]}
          >
            <Input placeholder="请输入加密配置名称" />
          </Form.Item>
          <Form.Item
            label="加密方式"
            name="encryptType"
            required
            rules={[{ required: true, message: "请选择加密方式" }]}
          >
            <Select placeholder="请选择加密方式">
              {Object.keys(SmsVolcEncryptType).map((key) => (
                <Select.Option key={key} value={key}>
                  {SmsVolcEncryptType[key]}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            label="加密秘钥"
            name="encryptSecret"
            required
            rules={[{ required: true, message: "请输入加密秘钥" }]}
          >
            <Input placeholder="请输入加密秘钥" />
          </Form.Item>
          <Form.Item
            label="加密”盐“"
            name="encryptSalt"
            required
            rules={[{ required: true, message: "请输入加密”盐“" }]}
          >
            <Input placeholder="请输入加密”盐“" />
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
};

export default SmsEditor;
