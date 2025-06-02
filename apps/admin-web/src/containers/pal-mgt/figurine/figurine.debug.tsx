import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const FigurineDebugPage = () => {
  const { figurine } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(figurine, null, 2)}</pre>
    </Card>
  );
};

export default FigurineDebugPage;
