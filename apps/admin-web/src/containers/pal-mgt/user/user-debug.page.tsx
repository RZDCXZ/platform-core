import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const UserDebugPage = () => {
  const { user } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(user, null, 2)}</pre>
    </Card>
  );
};

export default UserDebugPage;
