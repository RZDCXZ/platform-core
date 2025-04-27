import { Email, EmailTransporter } from '@haivivi/auth-sdk-ts';
import { Descriptions, Modal } from 'antd';
import { DescriptionsProps } from 'antd/lib';
import { useMemo } from 'react';

import { toEmailTransporterText } from 'src/features/namespace';

interface EmailViewerProps {
  email: Email;
  onClose?: () => void;
}

const EmailViewer = ({ email, onClose }: EmailViewerProps) => {
  const items = useMemo(() => {
    const ret: DescriptionsProps['items'] = [
      {
        key: 'transporter',
        label: '短信发送渠道',
        children: toEmailTransporterText(email.transporter),
      },
    ];

    if (email.transporter === EmailTransporter.NODEMAILER) {
      ret.push(
        {
          key: 'host',
          label: '服务器地址',
          children: email.nodemailer.host,
        },
        {
          key: 'port',
          label: '端口号',
          children: email.nodemailer.port,
        },
        {
          key: 'secure',
          label: '是否开启加密保护',
          children: email.nodemailer.secure ? '是' : '否',
        },
        {
          key: 'authorize',
          label: '是否开启认证保护',
          children: email.nodemailer.authorize ? '是' : '否',
        },
        {
          key: 'from',
          label: '发件箱',
          children: email.nodemailer.from,
        },
        {
          key: 'username',
          label: '用户名',
          children: email.nodemailer.username,
        },
        {
          key: 'password',
          label: '密码',
          children: email.nodemailer.password,
        },
        {
          key: 'htmlContent',
          label: '内容模板',
          children: email.nodemailer.htmlContent,
        }
      );
    } else if (email.transporter === EmailTransporter.POSTMARK) {
      ret.push(
        {
          key: 'token',
          label: 'API Token',
          children: email.postmark.token,
        },
        {
          key: 'from',
          label: '发件箱',
          children: email.postmark.from,
        },
        {
          key: 'htmlContent',
          label: '内容模板',
          children: email.postmark.htmlContent,
        }
      );
    }

    return ret;
  }, [email]);

  return (
    <Modal open width={600} onCancel={onClose} footer={null}>
      <Descriptions
        items={items}
        column={1}
        style={{ marginTop: 24 }}
        labelStyle={{
          marginLeft: 48,
          marginRight: 12,
          width: 140,
          display: 'inline-flex',
          justifyContent: 'flex-end',
        }}
      />
    </Modal>
  );
};

export default EmailViewer;
