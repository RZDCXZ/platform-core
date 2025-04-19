import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const PartnerDebugPage = () => {
  const { partner } = useOutletContext<OutletContextData>();
  return (
    <Card>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(partner, null, 2)}</pre>
    </Card>
  );
};

export default PartnerDebugPage;
