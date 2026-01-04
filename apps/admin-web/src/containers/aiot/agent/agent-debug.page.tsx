import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const AgentDebugPage = () => {
  const { agent } = useOutletContext<OutletContextData>();

  return (
    <Card title="调试信息">
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(agent, null, 2)}</pre>
    </Card>
  );
};

export default AgentDebugPage;
