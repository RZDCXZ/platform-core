import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const SMSSignatureDebugPage = () => {
  const { smsSignature } = useOutletContext<OutletContextData>();
  return (
    <Card>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(smsSignature, null, 2)}</pre>
    </Card>
  );
};

export default SMSSignatureDebugPage;
