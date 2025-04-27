import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const DeviceLogBackupDebugPage = () => {
  const { deviceLogBackup } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(deviceLogBackup, null, 2)}</pre>
    </Card>
  );
};

export default DeviceLogBackupDebugPage;
