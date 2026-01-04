import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const ProviderDebugPage = () => {
  const { provider } = useOutletContext<OutletContextData>();
  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(provider, null, 2)}</pre>
    </Card>
  );
};

export default ProviderDebugPage;
