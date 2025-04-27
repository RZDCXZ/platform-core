import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const GearDebugPage = () => {
  const { gear } = useOutletContext<OutletContextData>();

  return (
    <Card title="调试信息">
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(gear, null, 2)}</pre>
    </Card>
  );
};

export default GearDebugPage;
