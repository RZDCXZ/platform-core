import { Modal } from 'antd';
import React from 'react';

interface MessageSendModalProps {
  isModalVisible: boolean; // 控制弹窗显示
  messageTitle: string;
  sendTime: string;
  onOk: () => void; // 确认按钮回调
  onCancel: () => void; // 取消按钮回调
}

const MessageSendModal: React.FC<MessageSendModalProps> = ({
  isModalVisible,
  messageTitle,
  sendTime,
  onOk,
  onCancel,
}) => {
  return (
    <Modal
      title="发布确认"
      open={isModalVisible}
      onOk={onOk}
      onCancel={onCancel}
      styles={{ body: { padding: '20px 0' } }}
    >
      {' '}
      <p>
        您的消息"{messageTitle}", 将在{sendTime}发送，是否确认？
      </p>
    </Modal>
  );
};

export default MessageSendModal;
