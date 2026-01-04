import { ProductOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import { Outlet, UIMatch, useMatches, useParams } from "react-router-dom";

import DetailLayout, { OperatorProps } from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { useGear } from "src/features/aiot-gear";
import { useProject } from "src/features/aiot-project";
import { ymdhms } from "src/lib/lang/time";
import { Entry, getMenuItems, RouteHandle } from "src/lib/react-sitemap";

type GearLayoutProps = {
  entities: Entry[];
};

const GearDetailLayout: React.FC<GearLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { key: projectKey, gearId } = useParams();

  const findMatch = matches.find((match) => match.pathname.includes(gearId));
  const menuItems = getMenuItems(entities, findMatch.pathname + "/");

  const [{ result: project, fetched: projectFetched, error: projectError }] = useProject(projectKey);
  const [{ result: gear, fetched: gearFetched, error: gearError }] = useGear({ projectKey, gearId });

  const operators: OperatorProps[] = [
    {
      url: `/aiot/projects/${projectKey}/gears/edit/${gearId}`,
      label: "编辑",
    },
  ];

  if (!projectFetched || !gearFetched) {
    return <Spin />;
  }

  if (projectError || gearError) {
    return <ErrorBoundary error={projectError || gearError} resourceName="设备" />;
  }

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          label: "设备 ID",
          content: gear?.id,
        }}
        icon={<ProductOutlined />}
        time={{
          createAt: gear?.createAt && ymdhms(gear?.createAt),
          updateAt: gear?.updateAt && ymdhms(gear?.updateAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ project, gear }} />
    </>
  );
};

export default GearDetailLayout;
