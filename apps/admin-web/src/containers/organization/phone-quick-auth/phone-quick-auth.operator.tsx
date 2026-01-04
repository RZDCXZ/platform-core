import { DownOutlined } from "@ant-design/icons";
import { PhoneQuickAuth, PhoneQuickAuthStatus } from "@haivivi/auth-sdk-ts";
import { Button, Dropdown, Typography } from "antd";
import React, { useEffect, useState } from "react";
import styled from "styled-components";

import PhoneQuickEditor from "./phone-quick-auth.editor";
import PhoneQuickAuthViewer from "./phone-quick-auth.viewer";

interface PhoneQuickAuthOperatorProps {
  status?: PhoneQuickAuthStatus;
  value?: PhoneQuickAuth;
  onChange?: (phonequickauth: PhoneQuickAuth) => void;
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

const PhoneQuickAuthOperator: React.FC<PhoneQuickAuthOperatorProps> = ({ value, onChange, style }) => {
  const [phoneQuickAuth, setPhoneQuickAuth] = useState<PhoneQuickAuth | undefined>(value);
  const [editOpen, setEditOpen] = useState<boolean>(false);
  const [viewOpen, setViewOpen] = useState<boolean>(false);

  const status = phoneQuickAuth?.status;

  useEffect(() => {
    onChange && onChange(phoneQuickAuth);
  }, [phoneQuickAuth]);

  const changeStatus = (status: PhoneQuickAuthStatus) => {
    setPhoneQuickAuth((phoneQuickAuth) => {
      const newPhoneQuickAuth = {
        ...phoneQuickAuth,
        status,
      };
      return newPhoneQuickAuth;
    });
  };

  const menuItems = React.useMemo(() => {
    switch (status) {
      case PhoneQuickAuthStatus.OPEN:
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
            label: <LabelLink onClick={() => changeStatus(PhoneQuickAuthStatus.PAUSE)}>暂停</LabelLink>,
          },
          {
            key: "CLOSED",
            label: <LabelLink onClick={() => changeStatus(PhoneQuickAuthStatus.CLOSED)}>关闭</LabelLink>,
          },
        ];

      case PhoneQuickAuthStatus.PAUSE:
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
            label: <LabelLink onClick={() => changeStatus(PhoneQuickAuthStatus.OPEN)}>启用</LabelLink>,
          },
          {
            key: "CLOSED",
            label: <LabelLink onClick={() => changeStatus(PhoneQuickAuthStatus.CLOSED)}>关闭</LabelLink>,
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
      case PhoneQuickAuthStatus.OPEN:
        return "开启中";
      case PhoneQuickAuthStatus.PAUSE:
        return "暂停中";
      default:
        return "未配置";
    }
  }, [status]);

  return (
    <Box style={style}>
      <Typography.Text style={{ marginRight: 8 }}>
        一键登录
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
        <PhoneQuickEditor
          initialPhoneQuickAuth={phoneQuickAuth}
          onClose={() => {
            setEditOpen(false);
          }}
          onFinish={(phoneQuickAuth) => {
            setPhoneQuickAuth(phoneQuickAuth);
            setEditOpen(false);
          }}
        />
      )}

      {viewOpen && (
        <PhoneQuickAuthViewer
          phoneQuickAuth={phoneQuickAuth}
          onClose={() => {
            setViewOpen(false);
          }}
        />
      )}
    </Box>
  );
};

export default PhoneQuickAuthOperator;
