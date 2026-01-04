import JsonView from "@uiw/react-json-view";
import { Card } from "antd";
import { useOutletContext } from "react-router-dom";
import styled from "styled-components";

import { ExpanPayment } from "src/features/payment";

interface OutletContextData {
  payment: ExpanPayment;
}

const PaymentDebugPage: React.FC = () => {
  const { payment } = useOutletContext<OutletContextData>();
  const { user, plan, membership, ...rest } = payment;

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

export default PaymentDebugPage;
