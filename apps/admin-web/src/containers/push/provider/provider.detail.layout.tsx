import { message, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import { deleteProvider, getProvider, Provider, restoreProvider } from 'src/features/push/provider';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type ProviderDetailLayoutProps = {
  entities: Entry[];
};

const ProviderDetailLayout: React.FC<ProviderDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);

  const [data, setData] = useState<Provider>();
  const getProvidersDetail = async () => {
    const res = await getProvider(id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getProvidersDetail();
  }, []);
  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  // 请求未结束
  if (loading) return <Spin />;
  const handleAction = async (id: string) => {
    if (data.deleteAt) {
      await restoreProvider(id);
      message.success('恢复删除成功');
    } else {
      await deleteProvider(id);
      message.success('删除成功');
    }
    navigate('/push/providers');
  };
  const operators: OperatorProps[] = [
    {
      url: `/push/providers/edit/${id}`,
      label: '编辑',
    },
    {
      url: `/push/providers/provider-status/${id}`,
      label: '修改状态',
    },
    {
      customOp: <DeleteOperator func={() => handleAction(id)} isDeleted={data.deleteAt ? true : false} />,
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          label: '提供商',
          content: data.name,
        }}
        time={{
          createAt: data.createAt && ymdhms(data.createAt),
          updateAt: data.updateAt && ymdhms(data.updateAt),
          deleteAt: data.deleteAt && ymdhms(data.deleteAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ provider: data }} />
    </>
  );
};

export default ProviderDetailLayout;
