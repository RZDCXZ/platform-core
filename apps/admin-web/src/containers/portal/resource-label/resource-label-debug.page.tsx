import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const ResourceLabelDebugPage = () => {
  const { resourceLabel } = useOutletContext<OutletContextData>();
  return (
    <Card>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(resourceLabel, null, 2)}</pre>
    </Card>
  );
};

export default ResourceLabelDebugPage;
