import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const DeviceLogDebugPage = () => {
  const { deviceLog } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(deviceLog, null, 2)}</pre>
    </Card>
  );
};

export default DeviceLogDebugPage;
