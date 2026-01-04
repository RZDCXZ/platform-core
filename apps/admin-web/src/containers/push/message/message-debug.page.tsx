import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const MessageDebugPage = () => {
  const { message } = useOutletContext<OutletContextData>();
  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(message, null, 2)}</pre>
    </Card>
  );
};

export default MessageDebugPage;
