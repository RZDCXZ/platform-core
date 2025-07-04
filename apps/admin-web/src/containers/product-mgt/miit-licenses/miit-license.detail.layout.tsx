import { message, Spin } from 'antd';
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { PermissionControl } from 'src/components/permission-control';
import { useMIITLicense } from 'src/features/miit-license';
import { hasPermission, routePermissions } from 'src/features/role';
import { useSession } from 'src/features/session';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pms } from 'src/services';

type MIITLicenseDetailLayoutProps = {
  entities: Entry[];
};

const MIITLicenseDetailLayout: React.FC<MIITLicenseDetailLayoutProps> = ({ entities }) => {
  const navigate = useNavigate();
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const session = useSession();

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  const [miitLicenseState] = useMIITLicense(id!);

  const { result: miitLicense, fetched, loading, error } = miitLicenseState;

  const handleDelete = async () => {
    try {
      await pms.deleteMIITLicense({ searchCriteria: id! });
      message.success('删除成功');
      navigate('/product-mgt/devices/miit-licenses', { replace: true });
    } catch (error) {
      message.error('删除失败');
    }
  };

  const operators: OperatorProps[] = [
    {
      url: `/product-mgt/devices/miit-licenses/edit/${id}`,
      label: '编辑',
      disabled: !hasPermission('/product-mgt/devices/miit-licenses/edit/:id', session.user.roles || []),
    },
    {
      customOp: (
        <PermissionControl requiredRoles={routePermissions['/product-mgt/devices/miit-licenses/create']}>
          <DeleteOperator func={handleDelete} disabled={!Boolean(id)} />
        </PermissionControl>
      ),
    },
  ];

  if (loading || !fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="工信部入网许可" />;
  }

  return (
    <>
      <DetailLayout
        title={{
          content: `入网许可: ${miitLicense?.licenseNumber}`,
        }}
        menuItems={menuItems}
        operators={operators}
        time={{
          createAt: ymdhms(miitLicense?.createAt),
          updateAt: ymdhms(miitLicense?.updateAt),
        }}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ miitLicense }} />
    </>
  );
};

export default MIITLicenseDetailLayout;
