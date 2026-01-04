import { ProductOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import { Outlet, UIMatch, useMatches, useParams } from "react-router-dom";

import DetailLayout, { OperatorProps } from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { useAgent } from "src/features/aiot-agent";
import { useProject } from "src/features/aiot-project";
import { ymdhms } from "src/lib/lang/time";
import { Entry, getMenuItems, RouteHandle } from "src/lib/react-sitemap";

type AgentLayoutProps = {
  entities: Entry[];
};

const AgentDetailLayout: React.FC<AgentLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { key: projectKey, agentId } = useParams();

  const findMatch = matches.find((match) => match.pathname.includes(agentId));
  const menuItems = getMenuItems(entities, findMatch.pathname + "/");

  const [{ result: project, fetched: projectFetched, error: projectError }] = useProject(projectKey);
  const [{ result: agent, fetched: agentFetched, error: agentError }] = useAgent({ projectKey, agentId });

  const operators: OperatorProps[] = [
    {
      url: `/aiot/projects/${projectKey}/agents/edit/${agentId}`,
      label: "编辑",
    },
  ];

  if (!projectFetched || !agentFetched) {
    return <Spin />;
  }

  if (projectError || agentError) {
    return <ErrorBoundary error={projectError || agentError} resourceName="agent" />;
  }

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          label: "agent ID",
          content: agent?.id,
        }}
        icon={<ProductOutlined />}
        time={{
          createAt: agent?.createAt && ymdhms(agent?.createAt),
          updateAt: agent?.updateAt && ymdhms(agent?.updateAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ project, agent }} />
    </>
  );
};

export default AgentDetailLayout;
