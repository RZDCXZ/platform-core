import { message, Spin } from "antd";
import { useEffect, useState } from "react";
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from "react-router-dom";

import DetailLayout, { DeleteOperator, OperatorProps } from "src/components/detail-layout";
import { PermissionControl } from "src/components/permission-control";
import { deleteResource, getResource, Resource } from "src/features/resource";
import { hasPermission, routePermissions } from "src/features/role";
import { useSession } from "src/features/session";
import { ymdhms } from "src/lib/lang/time";
import { Entry, getMenuItems, RouteHandle } from "src/lib/react-sitemap";

type CharacterDetailLayoutProps = {
  entities: Entry[];
};

const ResourceDetailLayout: React.FC<CharacterDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);
  const session = useSession();
  const [data, setData] = useState<Resource>();
  const getResourceDetail = async () => {
    const res = await getResource(id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getResourceDetail();
  }, []);
  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + "/");

  // 请求未结束
  if (loading) return <Spin />;

  const handleDelete = async (id: string) => {
    await deleteResource(id);
    message.success("删除成功");
    navigate("/portal/resource-mgt/resources");
  };

  const operators: OperatorProps[] = [
    {
      url: `/portal/resource-mgt/resources/edit/${id}`,
      label: "编辑",
      disabled: !hasPermission("/portal/resource-mgt/resources/edit/:id", session.user.roles || []),
    },
    {
      customOp: (
        <PermissionControl requiredRoles={routePermissions["/portal/resource-mgt/resources/create"]}>
          <DeleteOperator func={() => handleDelete(id)} />
        </PermissionControl>
      ),
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          content: `${data?.partner?.loginNsKey} 的 ${data.name} 资源`,
        }}
        time={{
          createAt: data.createAt && ymdhms(data.createAt),
          updateAt: data.updateAt && ymdhms(data.updateAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ resource: data }} />
    </>
  );
};

export default ResourceDetailLayout;
