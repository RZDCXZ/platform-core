import JsonView from '@uiw/react-json-view';
import { Card } from 'antd';
import { useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { ExpanOrder } from 'src/features/order';

interface OutletContextData {
  order: ExpanOrder;
}

const OrderDebugPage: React.FC = () => {
  const { order } = useOutletContext<OutletContextData>();
  const { user, ...rest } = order;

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

export default OrderDebugPage;
