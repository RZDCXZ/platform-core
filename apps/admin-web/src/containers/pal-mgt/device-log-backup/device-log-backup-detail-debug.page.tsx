import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const DeviceLogBackupDetailDebugPage = () => {
  const { backupDeviceLog } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(backupDeviceLog, null, 2)}</pre>
    </Card>
  );
};

export default DeviceLogBackupDetailDebugPage;
