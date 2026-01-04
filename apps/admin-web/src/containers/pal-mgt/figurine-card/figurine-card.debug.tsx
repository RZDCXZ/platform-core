import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

const FigurineCardDebugPage = () => {
  const { figurineCard } = useOutletContext<OutletContextData>();

  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(figurineCard, null, 2)}</pre>
    </Card>
  );
};

export default FigurineCardDebugPage;
