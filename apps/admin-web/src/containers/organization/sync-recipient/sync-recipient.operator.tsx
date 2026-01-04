import { DownOutlined } from "@ant-design/icons";
import { SyncRecipient, SyncRecipientStatus } from "@haivivi/auth-sdk-ts";
import { Button, Dropdown, Typography } from "antd";
import React, { useEffect, useState } from "react";
import styled from "styled-components";

import SyncRecipientEditor from "./sync-recipient.editor";
import SyncRecipientViewer from "./sync-recipient.viewer";

interface SyncRecipientOperatorProps {
  status?: SyncRecipientStatus;
  value?: SyncRecipient;
  onChange?: (syncrecipient: SyncRecipient) => void;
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

const SyncRecipientOperator: React.FC<SyncRecipientOperatorProps> = ({ value, onChange, style }) => {
  const [syncRecipient, setSyncRecipient] = useState<SyncRecipient | undefined>(value);
  const [editOpen, setEditOpen] = useState<boolean>(false);
  const [viewOpen, setViewOpen] = useState<boolean>(false);

  const status = syncRecipient?.status;

  useEffect(() => {
    onChange && onChange(syncRecipient);
  }, [syncRecipient]);

  const changeStatus = (status: SyncRecipientStatus) => {
    setSyncRecipient((syncRecipient) => {
      const newSyncRecipient = {
        ...syncRecipient,
        status,
        pushProjectKey: status === SyncRecipientStatus.CLOSED ? "" : syncRecipient?.pushProjectKey,
      };
      return newSyncRecipient;
    });
  };

  const menuItems = React.useMemo(() => {
    switch (status) {
      case SyncRecipientStatus.OPEN:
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
            label: <LabelLink onClick={() => changeStatus(SyncRecipientStatus.PAUSE)}>暂停</LabelLink>,
          },
          {
            key: "CLOSED",
            label: <LabelLink onClick={() => changeStatus(SyncRecipientStatus.CLOSED)}>关闭</LabelLink>,
          },
        ];

      case SyncRecipientStatus.PAUSE:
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
            label: <LabelLink onClick={() => changeStatus(SyncRecipientStatus.OPEN)}>启用</LabelLink>,
          },
          {
            key: "CLOSED",
            label: <LabelLink onClick={() => changeStatus(SyncRecipientStatus.CLOSED)}>关闭</LabelLink>,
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
      case SyncRecipientStatus.OPEN:
        return "开启中";
      case SyncRecipientStatus.PAUSE:
        return "暂停中";
      default:
        return "未配置";
    }
  }, [status]);

  return (
    <Box style={style}>
      <Typography.Text style={{ marginRight: 8 }}>
        同步收件人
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
        <SyncRecipientEditor
          initialSyncRecipient={syncRecipient}
          onClose={() => {
            setEditOpen(false);
          }}
          onFinish={(syncRecipient) => {
            setSyncRecipient(syncRecipient);
            setEditOpen(false);
          }}
        />
      )}

      {viewOpen && (
        <SyncRecipientViewer
          syncRecipient={syncRecipient}
          onClose={() => {
            setViewOpen(false);
          }}
        />
      )}
    </Box>
  );
};

export default SyncRecipientOperator;
