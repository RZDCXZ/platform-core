import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const DeviceDebugPage = () => {
  const { device } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(device, null, 2)}</pre>
    </Card>
  );
};

export default DeviceDebugPage;
