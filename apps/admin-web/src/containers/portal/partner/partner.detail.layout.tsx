import { message, Spin } from "antd";
import { useEffect, useState } from "react";
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from "react-router-dom";

import DetailLayout, { DeleteOperator, OperatorProps } from "src/components/detail-layout";
import { PermissionControl } from "src/components/permission-control";
import { deletePartner, getPartner, Partner } from "src/features/partner";
import { hasPermission, routePermissions } from "src/features/role";
import { useSession } from "src/features/session";
import { ymdhms } from "src/lib/lang/time";
import { Entry, getMenuItems, RouteHandle } from "src/lib/react-sitemap";

type CharacterDetailLayoutProps = {
  entities: Entry[];
};

const PartnerDetailLayout: React.FC<CharacterDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);
  const session = useSession();

  const [data, setData] = useState<Partner>();
  const getPartnersDetail = async () => {
    const res = await getPartner(id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getPartnersDetail();
  }, []);
  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + "/");

  // 请求未结束
  if (loading) return <Spin />;
  const handleDelete = async (id: string) => {
    await deletePartner(id);
    message.success("删除成功");
    navigate("/portal/partners");
  };

  const operators: OperatorProps[] = [
    {
      url: `/portal/partners/edit/${id}`,
      label: "编辑",
      disabled: !hasPermission("/portal/partners/edit/:id", session.user.roles || []),
    },
    {
      customOp: (
        <PermissionControl requiredRoles={routePermissions["/portal/partners/create"]}>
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
          content: data.name,
        }}
        time={{
          createAt: data.createAt && ymdhms(data.createAt),
          updateAt: data.updateAt && ymdhms(data.updateAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ partner: data }} />
    </>
  );
};

export default PartnerDetailLayout;
