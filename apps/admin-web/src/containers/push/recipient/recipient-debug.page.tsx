import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const RecipientDebugPage = () => {
  const { recipient } = useOutletContext<OutletContextData>();
  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(recipient, null, 2)}</pre>
    </Card>
  );
};

export default RecipientDebugPage;
