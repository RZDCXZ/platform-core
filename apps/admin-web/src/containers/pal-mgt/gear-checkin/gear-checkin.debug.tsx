import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const GearCheckInDebugPage = () => {
  const { gearCheckInRecord } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(gearCheckInRecord, null, 2)}</pre>
    </Card>
  );
};

export default GearCheckInDebugPage;
