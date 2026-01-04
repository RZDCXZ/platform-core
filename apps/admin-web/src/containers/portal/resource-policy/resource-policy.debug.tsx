import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const ResourcePolicyDebugPage = () => {
  const { resourcePolicy } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(resourcePolicy, null, 2)}</pre>
    </Card>
  );
};

export default ResourcePolicyDebugPage;
