import { ClockCircleOutlined } from '@ant-design/icons';
import { message, Popconfirm, Spin } from 'antd';
import { UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useAccessPolicy } from 'src/features/access-policy/crud';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pal } from 'src/services';

type AccessPolicyDetailLayoutProps = {
  entities: Entry[];
};

const AccessPolicyDetailLayout: React.FC<AccessPolicyDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  const [accessPolicyState, getAccessPolicy] = useAccessPolicy(id);

  const { result: accessPolicy, fetched, error } = accessPolicyState;

  const handleDelete = (id: string) => {
    pal.deleteAccessPolicy({ accessPolicyId: id }).then(() => {
      message.success('删除成功');
      navigate('/pal/access-policy');
    });
  };

  const handleSync = (id: string) => {
    pal.syncAccessPolicy({ accessPolicyId: id }).then(() => {
      message.success('同步成功');
      handleRefresh();
    });
  };

  const handleRefresh = () => {
    getAccessPolicy({ accessPolicyId: id });
  };

  const operators: OperatorProps[] = [
    {
      customOp: (
        <Popconfirm title="是否确认同步？" onConfirm={() => handleSync(id)} okText="确定" cancelText="取消">
          {/*eslint-disable-next-line jsx-a11y/anchor-is-valid*/}
          <a rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
            同步
          </a>
        </Popconfirm>
      ),
    },
    {
      url: `/pal/access-policy/edit/${id}`,
      label: '编辑',
      disabled: !Boolean(id),
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} />,
    },
  ];

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="访问策略" />;
  }

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          label: accessPolicy.displayName,
        }}
        icon={<ClockCircleOutlined />}
        time={{
          createAt: accessPolicy?.createAt && ymdhms(accessPolicy?.createAt),
          updateAt: accessPolicy?.updateAt && ymdhms(accessPolicy?.updateAt),
        }}
        context={{ accessPolicy }}
        operators={operators}
      />
    </>
  );
};

export default AccessPolicyDetailLayout;
