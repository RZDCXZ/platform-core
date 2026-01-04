import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const DeliveryRecordDebugPage = () => {
  const { deliveryRecord } = useOutletContext<OutletContextData>();
  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(deliveryRecord, null, 2)}</pre>
    </Card>
  );
};

export default DeliveryRecordDebugPage;
