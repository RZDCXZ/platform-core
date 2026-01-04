import { ProductOutlined } from "@ant-design/icons";
import { message, Spin } from "antd";
import { UIMatch, useMatches, useNavigate, useParams } from "react-router-dom";

import DetailLayout, { DeleteOperator, OperatorProps } from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { useProject } from "src/features/aiot-project";
import { ymdhms } from "src/lib/lang/time";
import { Entry, getMenuItems, RouteHandle } from "src/lib/react-sitemap";
import { aiot } from "src/services";

type ProjectLayoutProps = {
  entities: Entry[];
};

const ProjectDetailLayout: React.FC<ProjectLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { key } = useParams();
  const navigate = useNavigate();

  const findMatch = matches.find((match) => match.pathname.includes(key));
  const menuItems = getMenuItems(entities, findMatch.pathname + "/");

  const [projectState] = useProject(key);
  const { result: project, fetched, error } = projectState;

  const handleDelete = (key: string) => {
    aiot.deleteProject({ projectSearchCriteria: `key:${key}` }).then(() => {
      message.success("删除成功");
      navigate("/aiot/projects");
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/aiot/projects/edit/${key}`,
      label: "编辑",
    },
    {
      url: `/aiot/projects/${key}/gears`,
      label: "查看设备",
    },
    {
      url: `/aiot/projects/${key}/agents`,
      label: "查看agents",
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(key)} />,
    },
  ];

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="项目" />;
  }

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          content: project?.name,
        }}
        icon={<ProductOutlined />}
        time={{
          createAt: project?.createAt && ymdhms(project?.createAt),
          updateAt: project?.updateAt && ymdhms(project?.updateAt),
        }}
        operators={operators}
        context={{ project }}
      />
    </>
  );
};

export default ProjectDetailLayout;
