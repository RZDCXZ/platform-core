import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const SMSTemplateDebugPage = () => {
  const { smsTemplate } = useOutletContext<OutletContextData>();
  return (
    <Card>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(smsTemplate, null, 2)}</pre>
    </Card>
  );
};

export default SMSTemplateDebugPage;
