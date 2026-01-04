import { Sms, SmsTransporter } from "@haivivi/auth-sdk-ts";
import { Descriptions, Modal } from "antd";
import { DescriptionsProps } from "antd/lib";
import { useMemo } from "react";

import { toSmsTransporterText } from "src/features/namespace";

interface SmsViewerProps {
  sms: Sms;
  onClose?: () => void;
}

const SmsViewer = ({ sms, onClose }: SmsViewerProps) => {
  const items = useMemo(() => {
    const ret: DescriptionsProps["items"] = [
      {
        key: "transporter",
        label: "短信发送渠道",
        children: toSmsTransporterText(sms.transporter),
      },
    ];

    if (sms.transporter === SmsTransporter.ALIYUN) {
      ret.push(
        {
          key: "accessKeyId",
          label: "AccessKeyId",
          children: sms.aliyun.accessKeyId,
        },
        {
          key: "secretAccessKey",
          label: "SecretAccessKey",
          children: sms.aliyun.secretAccessKey,
        },
        {
          key: "sign",
          label: "国内签名",
          children: sms.aliyun.sign,
        },
        {
          key: "intlSign",
          label: "国际签名",
          children: sms.aliyun.intlSign,
        },
        {
          key: "template",
          label: "国内模板",
          children: sms.aliyun.template,
        },
        {
          key: "intlTemplate",
          label: "国际模板",
          children: sms.aliyun.intlTemplate,
        }
      );
    } else if (sms.transporter === SmsTransporter.VOLC) {
      ret.push(
        {
          key: "smsAccount",
          label: "smsAccount",
          children: sms.volc.smsAccount,
        },
        {
          key: "accessKeyId",
          label: "accessKeyId",
          children: sms.volc.accessKeyId,
        },
        {
          key: "secretKey",
          label: "secretKey",
          children: sms.volc.secretKey,
        },
        {
          key: "sign",
          label: "国内签名",
          children: sms.volc.sign,
        },
        {
          key: "intlSign",
          label: "国际签名",
          children: sms.volc.intlSign,
        },
        {
          key: "template",
          label: "国内模板",
          children: sms.volc.template,
        },
        {
          key: "intlTemplate",
          label: "国际模板",
          children: sms.volc.intlTemplate,
        },
        {
          key: "encryptName",
          label: "加密算法名称",
          children: sms.volc.encryptName,
        },
        {
          key: "encryptSecret",
          label: "加密算法密钥",
          children: sms.volc.encryptSecret,
        },
        {
          key: "encryptSalt",
          label: "加密算法盐",
          children: sms.volc.encryptSalt,
        }
      );
    }

    return ret;
  }, [sms]);

  return (
    <Modal open width={600} onCancel={onClose} footer={null}>
      <Descriptions
        items={items}
        column={1}
        style={{ marginTop: 24 }}
        labelStyle={{
          marginLeft: 48,
          marginRight: 12,
          width: 120,
          display: "inline-flex",
          justifyContent: "flex-end",
        }}
      />
    </Modal>
  );
};

export default SmsViewer;
