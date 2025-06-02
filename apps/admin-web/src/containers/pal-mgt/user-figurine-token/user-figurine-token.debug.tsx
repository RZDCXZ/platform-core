import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { OutletContextData } from './type';

const UserFigurineTokenDebugPage = () => {
  const { userFigurineToken } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(userFigurineToken, null, 2)}</pre>
    </Card>
  );
};

export default UserFigurineTokenDebugPage;
