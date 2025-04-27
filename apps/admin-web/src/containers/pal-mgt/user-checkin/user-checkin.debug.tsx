import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const UserCheckInDebugPage = () => {
  const { userCheckInRecord } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(userCheckInRecord, null, 2)}</pre>
    </Card>
  );
};

export default UserCheckInDebugPage;
