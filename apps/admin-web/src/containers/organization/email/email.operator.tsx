import { DownOutlined } from '@ant-design/icons';
import { Email, EmailStatus } from '@haivivi/auth-sdk-ts';
import { Button, Dropdown, Typography } from 'antd';
import React, { useEffect, useState } from 'react';
import styled from 'styled-components';

import EmailEditor from './email.editor';
import EmailViewer from './email.viewer';

interface EmailOperatorProps {
  status?: EmailStatus;
  value?: Email;
  onChange?: (sms: Email) => void;
  style?: React.CSSProperties;
}
const Box = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
`;

const LabelLink = styled.div`
  cursor: pointer;
`;

const EmailOperator: React.FC<EmailOperatorProps> = ({ value, onChange, style }) => {
  const [email, setEmail] = useState<Email | undefined>(value);
  const [editOpen, setEditOpen] = useState<boolean>(false);
  const [viewOpen, setViewOpen] = useState<boolean>(false);

  const status = email?.status;

  useEffect(() => {
    onChange && onChange(email);
  }, [email]);

  const changeStatus = (status: EmailStatus) => {
    setEmail((email) => {
      const newEmail = {
        ...email,
        status,
      };
      return newEmail;
    });
  };

  const menuItems = React.useMemo(() => {
    switch (status) {
      case EmailStatus.OPEN:
        return [
          {
            key: 'VIEW',
            label: <LabelLink onClick={() => setViewOpen(true)}>查看</LabelLink>,
          },
          {
            key: 'EDIT',
            label: <LabelLink onClick={() => setEditOpen(true)}>编辑</LabelLink>,
          },
          {
            key: 'PAUSE',
            label: <LabelLink onClick={() => changeStatus(EmailStatus.PAUSE)}>暂停</LabelLink>,
          },
          {
            key: 'CLOSED',
            label: <LabelLink onClick={() => changeStatus(EmailStatus.CLOSED)}>关闭</LabelLink>,
          },
        ];

      case EmailStatus.PAUSE:
        return [
          {
            key: 'VIEW',
            label: <LabelLink onClick={() => setViewOpen(true)}>查看</LabelLink>,
          },
          {
            key: 'EDIT',
            label: <LabelLink onClick={() => setEditOpen(true)}>编辑</LabelLink>,
          },
          {
            key: 'OPEN',
            label: <LabelLink onClick={() => changeStatus(EmailStatus.OPEN)}>启用</LabelLink>,
          },
          {
            key: 'CLOSED',
            label: <LabelLink onClick={() => changeStatus(EmailStatus.CLOSED)}>关闭</LabelLink>,
          },
        ];
      default:
        return [
          {
            key: 'OPEN',
            label: <LabelLink onClick={() => setEditOpen(true)}>开启</LabelLink>,
          },
        ];
    }
  }, [status]);

  const statusText = React.useMemo(() => {
    switch (status) {
      case EmailStatus.OPEN:
        return '开启中';
      case EmailStatus.PAUSE:
        return '暂停中';
      default:
        return '未配置';
    }
  }, [status]);

  return (
    <Box style={style}>
      <Typography.Text style={{ marginRight: 8 }}>
        邮件配置
        <Typography.Text type="secondary" style={{ marginLeft: 8 }}>
          ({statusText}):
        </Typography.Text>
      </Typography.Text>

      <Dropdown menu={{ items: menuItems }} placement="bottom">
        <Button>
          操作
          <DownOutlined />
        </Button>
      </Dropdown>

      {editOpen && (
        <EmailEditor
          initialEmail={email}
          onClose={() => {
            setEditOpen(false);
          }}
          onFinish={(email) => {
            setEmail(email);
            setEditOpen(false);
          }}
        />
      )}

      {viewOpen && (
        <EmailViewer
          email={email}
          onClose={() => {
            setViewOpen(false);
          }}
        />
      )}
    </Box>
  );
};

export default EmailOperator;
