import JsonView from "@uiw/react-json-view";
import { Card } from "antd";
import { useOutletContext } from "react-router-dom";
import styled from "styled-components";

import { ExpanVirtualDevice } from "src/services";

interface OutletContextData {
  virtualDevice: ExpanVirtualDevice;
}

const VirtualDeviceDebugPage: React.FC = () => {
  const { virtualDevice } = useOutletContext<OutletContextData>();
  const { user, character, ...rest } = virtualDevice;

  return (
    <PageBox>
      <Card style={{ minHeight: 500 }}>
        <JsonView value={rest} displayDataTypes={false} />
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default VirtualDeviceDebugPage;
