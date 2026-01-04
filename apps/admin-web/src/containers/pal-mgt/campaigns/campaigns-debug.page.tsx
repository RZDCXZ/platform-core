import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const CampaignDebugPage = () => {
  const { campaign } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(campaign, null, 2)}</pre>
    </Card>
  );
};

export default CampaignDebugPage;
