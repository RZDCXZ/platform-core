import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const ChatTopicDebugPage = () => {
  const { chatTopic } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(chatTopic, null, 2)}</pre>
    </Card>
  );
};

export default ChatTopicDebugPage;
