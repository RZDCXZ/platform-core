import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const TriggerDebugPage = () => {
  const { trigger } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(trigger, null, 2)}</pre>
    </Card>
  );
};

export default TriggerDebugPage;
