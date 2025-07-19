import { SyncRecipient } from '@haivivi/auth-sdk-ts';
import { Descriptions, Modal } from 'antd';
import { DescriptionsProps } from 'antd/lib';
import { useMemo } from 'react';

interface SyncRecipientViewerProps {
  syncRecipient: SyncRecipient;
  onClose?: () => void;
}

const SyncRecipientViewer = ({ syncRecipient, onClose }: SyncRecipientViewerProps) => {
  const items = useMemo(() => {
    const ret: DescriptionsProps['items'] = [
      {
        key: 'pushProjectKey',
        label: '推送服务项目key',
        children: syncRecipient.pushProjectKey,
      },
    ];

    return ret;
  }, [syncRecipient]);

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
          display: 'inline-flex',
          justifyContent: 'flex-end',
        }}
      />
    </Modal>
  );
};
export default SyncRecipientViewer;
