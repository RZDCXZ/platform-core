import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const FeedbackDebugPage = () => {
  const { feedback } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(feedback, null, 2)}</pre>
    </Card>
  );
};

export default FeedbackDebugPage;
