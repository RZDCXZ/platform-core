import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const DeviceGiftCardDebugPage = () => {
  const { deviceGiftCard } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(deviceGiftCard, null, 2)}</pre>
    </Card>
  );
};

export default DeviceGiftCardDebugPage;
