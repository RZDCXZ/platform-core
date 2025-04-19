import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const AccessPolicyDebugPage = () => {
  const { accessPolicy } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(accessPolicy, null, 2)}</pre>
    </Card>
  );
};

export default AccessPolicyDebugPage;
