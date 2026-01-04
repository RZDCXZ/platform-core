import { DownOutlined } from "@ant-design/icons";
import { Sms, SmsStatus } from "@haivivi/auth-sdk-ts";
import { Button, Dropdown, Typography } from "antd";
import React, { useEffect, useState } from "react";
import styled from "styled-components";

import SmsEditor from "./sms.editor";
import SmsViewer from "./sms.viewer";

interface SmsOperatorProps {
  status?: SmsStatus;
  value?: Sms;
  onChange?: (sms: Sms) => void;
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

const SmsOperator: React.FC<SmsOperatorProps> = ({ value, onChange, style }) => {
  const [sms, setSms] = useState<Sms | undefined>(value);
  const [editOpen, setEditOpen] = useState<boolean>(false);
  const [viewOpen, setViewOpen] = useState<boolean>(false);

  const status = sms?.status;

  useEffect(() => {
    onChange && onChange(sms);
  }, [sms]);

  const changeStatus = (status: SmsStatus) => {
    setSms((sms) => {
      const newSms = {
        ...sms,
        status,
      };
      return newSms;
    });
  };

  const menuItems = React.useMemo(() => {
    switch (status) {
      case SmsStatus.OPEN:
        return [
          {
            key: "VIEW",
            label: <LabelLink onClick={() => setViewOpen(true)}>查看</LabelLink>,
          },
          {
            key: "EDIT",
            label: <LabelLink onClick={() => setEditOpen(true)}>编辑</LabelLink>,
          },
          {
            key: "PAUSE",
            label: <LabelLink onClick={() => changeStatus(SmsStatus.PAUSE)}>暂停</LabelLink>,
          },
          {
            key: "CLOSED",
            label: <LabelLink onClick={() => changeStatus(SmsStatus.CLOSED)}>关闭</LabelLink>,
          },
        ];

      case SmsStatus.PAUSE:
        return [
          {
            key: "VIEW",
            label: <LabelLink onClick={() => setViewOpen(true)}>查看</LabelLink>,
          },
          {
            key: "EDIT",
            label: <LabelLink onClick={() => setEditOpen(true)}>编辑</LabelLink>,
          },
          {
            key: "OPEN",
            label: <LabelLink onClick={() => changeStatus(SmsStatus.OPEN)}>启用</LabelLink>,
          },
          {
            key: "CLOSED",
            label: <LabelLink onClick={() => changeStatus(SmsStatus.CLOSED)}>关闭</LabelLink>,
          },
        ];
      default:
        return [
          {
            key: "OPEN",
            label: <LabelLink onClick={() => setEditOpen(true)}>开启</LabelLink>,
          },
        ];
    }
  }, [status]);

  const statusText = React.useMemo(() => {
    switch (status) {
      case SmsStatus.OPEN:
        return "开启中";
      case SmsStatus.PAUSE:
        return "暂停中";
      default:
        return "未配置";
    }
  }, [status]);

  return (
    <Box style={style}>
      <Typography.Text style={{ marginRight: 8 }}>
        短信配置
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
        <SmsEditor
          initialSms={sms}
          onClose={() => {
            setEditOpen(false);
          }}
          onFinish={(sms) => {
            setSms(sms);
            setEditOpen(false);
          }}
        />
      )}

      {viewOpen && (
        <SmsViewer
          sms={sms}
          onClose={() => {
            setViewOpen(false);
          }}
        />
      )}
    </Box>
  );
};

export default SmsOperator;
