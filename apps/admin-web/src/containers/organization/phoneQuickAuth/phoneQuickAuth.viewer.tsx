import { PhoneQuickAuth, PhoneQuickAuthTransporter } from '@haivivi/auth-sdk-ts';
import { Descriptions, Modal } from 'antd';
import { DescriptionsProps } from 'antd/lib';
import { useMemo } from 'react';

import { toPhoneAuthTransporterText } from 'src/features/namespace/crud';

interface PhoneQuickAuthViewerProps {
  phoneQuickAuth: PhoneQuickAuth;
  onClose?: () => void;
}

const PhoneQuickAuthViewer = ({ phoneQuickAuth, onClose }: PhoneQuickAuthViewerProps) => {
  const items = useMemo(() => {
    const ret: DescriptionsProps['items'] = [
      {
        key: 'transporter',
        label: '认证方式',
        children: toPhoneAuthTransporterText(PhoneQuickAuthTransporter.JIGUANG),
      },
      {
        key: 'appKey',
        label: 'appKey',
        children: phoneQuickAuth.jiGuang.appKey,
      },
      {
        key: 'masterSecret',
        label: 'masterSecret',
        children: phoneQuickAuth.jiGuang.masterSecret,
      },
      {
        key: 'publicKey',
        label: '公钥',
        children: phoneQuickAuth.jiGuang.publicKey,
      },
      {
        key: 'privateKey',
        label: '私钥',
        children: phoneQuickAuth.jiGuang.privateKey,
      },
    ];

    return ret;
  }, [phoneQuickAuth]);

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
export default PhoneQuickAuthViewer;
