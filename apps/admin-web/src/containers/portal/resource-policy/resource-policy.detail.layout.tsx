import { ClockCircleOutlined } from '@ant-design/icons';
import { message, Popconfirm, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import {
  deleteResourcePolicy,
  getResourcePolicy,
  ResourcePolicy,
  syncResourcePolicy,
} from 'src/features/resource-policy';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type ResourcePolicyDetailLayoutProps = {
  entities: Entry[];
};

const ResourcePolicyDetailLayout: React.FC<ResourcePolicyDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<ResourcePolicy>();

  const getResourcePolicyDetail = async () => {
    const res = await getResourcePolicy(id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getResourcePolicyDetail();
  }, []);
  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  // 请求未结束
  if (loading) return <Spin />;

  const handleDelete = async (id: string) => {
    await deleteResourcePolicy(id);
    message.success('删除成功');
    navigate('/portal/resource-policy');
  };

  const handleSync = async (id: string) => {
    await syncResourcePolicy(id);
    message.success('同步成功');
    handleRefresh();
  };

  const handleRefresh = async () => {
    const res = await getResourcePolicy(id);
    setData(res);
  };

  const operators: OperatorProps[] = [
    {
      customOp: ['CHARACTER', 'PRODUCT', 'DEVICE_SERIES', 'RESELLER'].includes(data?.resourceType) && (
        <Popconfirm title="是否确认同步？" onConfirm={() => handleSync(id)} okText="确定" cancelText="取消">
          {/*eslint-disable-next-line jsx-a11y/anchor-is-valid*/}
          <a rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
            同步
          </a>
        </Popconfirm>
      ),
    },
    {
      url: `/portal/resource-policy/edit/${id}`,
      label: '编辑',
      disabled: !Boolean(id),
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} />,
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          label: data.displayName,
        }}
        icon={<ClockCircleOutlined />}
        time={{
          createAt: data?.createAt && ymdhms(data?.createAt),
          updateAt: data?.updateAt && ymdhms(data?.updateAt),
        }}
        context={{ resourcePolicy: data }}
        operators={operators}
      />
    </>
  );
};

export default ResourcePolicyDetailLayout;
