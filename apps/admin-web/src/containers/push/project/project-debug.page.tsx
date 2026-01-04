import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const PushProjectDebugPage = () => {
  const { project } = useOutletContext<OutletContextData>();
  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(project, null, 2)}</pre>
    </Card>
  );
};

export default PushProjectDebugPage;
