import { Card, Descriptions } from "antd";
import { useOutletContext } from "react-router-dom";
import styled from "styled-components";

import { InfoDescriptions } from "src/components/info-descriptions";
import { safeJSONParse } from "src/lib/lang/string";
import { ymdhms } from "src/lib/lang/time";

import { OutletContextData } from "./type";

const AgentInfoPage: React.FC = () => {
  const { project, agent } = useOutletContext<OutletContextData>();

  const data = JSON.stringify(safeJSONParse(agent.data) || agent.data, null, 2);

  return (
    <PageBox>
      <Card title="基本信息">
        <InfoDescriptions>
          <Descriptions.Item label="ID">{agent.id}</Descriptions.Item>
          <Descriptions.Item label="创建时间">{agent.createAt ? ymdhms(agent.createAt) : "--"}</Descriptions.Item>
          <Descriptions.Item label="更新时间">{agent.updateAt ? ymdhms(agent.updateAt) : "--"}</Descriptions.Item>
          <Descriptions.Item label="对应设备 ID">{agent.gearId}</Descriptions.Item>
          <Descriptions.Item label="创建者">{agent.createBy}</Descriptions.Item>
          <Descriptions.Item label="所属项目">{project?.name || "--"}</Descriptions.Item>
          <Descriptions.Item label="data">
            {data ? <pre style={{ whiteSpace: "pre-wrap" }}>{data}</pre> : "--"}
          </Descriptions.Item>
        </InfoDescriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default AgentInfoPage;
