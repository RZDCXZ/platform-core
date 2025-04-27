import { message, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import { PermissionControl } from 'src/components/permission-control';
import { deleteResourceLabel, getResourceLabel, ResourceLabel } from 'src/features/resource-label';
import { hasPermission, routePermissions } from 'src/features/role';
import { useSession } from 'src/features/session';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type CharacterDetailLayoutProps = {
  entities: Entry[];
};

const ResourceLabelDetailLayout: React.FC<CharacterDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);
  const session = useSession();
  const [data, setData] = useState<ResourceLabel>();
  const getResourceDetail = async () => {
    const res = await getResourceLabel(id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getResourceDetail();
  }, []);

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  // 请求未结束
  if (loading) return <Spin />;

  const handleDelete = async (id: string) => {
    await deleteResourceLabel(id);
    message.success('删除成功');
    navigate('/portal/resource-mgt/labels');
  };

  const operators: OperatorProps[] = [
    {
      url: `/portal/resource-mgt/labels/edit/${id}`,
      label: '编辑',
      disabled: !hasPermission('/portal/resource-mgt/labels/edit/:id', session.user.roles || []),
    },
    {
      url: `/portal/resource-mgt/resources?labelIds=${data.id}`,
      label: '查看资源',
      disabled: data.resourceCount === 0,
    },
    {
      customOp: (
        <PermissionControl requiredRoles={routePermissions['/portal/resource-mgt/labels/create']}>
          <DeleteOperator func={() => handleDelete(id)} disabled={data.resourceCount > 0} />
        </PermissionControl>
      ),
      disabled: data.resourceCount > 0,
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          content: `${data?.partner?.loginNsKey} 的 ${data.name} 标签`,
        }}
        time={{
          createAt: data.createAt && ymdhms(data.createAt),
          updateAt: data.updateAt && ymdhms(data.updateAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ resourceLabel: data }} />
    </>
  );
};

export default ResourceLabelDetailLayout;
