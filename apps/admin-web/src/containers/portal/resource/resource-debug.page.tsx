import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const ResourceDebugPage = () => {
  const { resource } = useOutletContext<OutletContextData>();
  return (
    <Card>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(resource, null, 2)}</pre>
    </Card>
  );
};

export default ResourceDebugPage;
