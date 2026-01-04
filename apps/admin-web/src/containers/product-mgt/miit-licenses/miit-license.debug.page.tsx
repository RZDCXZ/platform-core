import { MIITLicense } from "@haivivi/pms-sdk-ts";
import { Card } from "antd";
import { useOutletContext } from "react-router-dom";

type OutletContextData = {
  miitLicense: MIITLicense;
};

const MIITLicenseDebugPage = () => {
  const { miitLicense } = useOutletContext<OutletContextData>();
  return (
    <Card>
      <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(miitLicense, null, 2)}</pre>
    </Card>
  );
};

export default MIITLicenseDebugPage;
