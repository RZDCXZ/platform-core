import JsonView from '@uiw/react-json-view';
import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { ExpanSubscription } from 'src/features/subscription';

interface OutletContextData {
  subscription: ExpanSubscription;
}

const SubscriptionDebugPage: React.FC = () => {
  const { subscription } = useOutletContext<OutletContextData>();
  const { user, ...rest } = subscription;

  return (
    <PageBox>
      <Card style={{ minHeight: 500 }}>
        <JsonView value={rest} displayDataTypes={false} />
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default SubscriptionDebugPage;
