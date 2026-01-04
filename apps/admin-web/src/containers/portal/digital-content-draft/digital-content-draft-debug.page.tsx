import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const DigitalContentDraftDebugPage = () => {
  const { digitalContentDraft } = useOutletContext<OutletContextData>();
  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(digitalContentDraft, null, 2)}</pre>
    </Card>
  );
};

export default DigitalContentDraftDebugPage;
