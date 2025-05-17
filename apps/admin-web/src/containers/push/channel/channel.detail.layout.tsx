import { message, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import { Channel, deleteChannel, getChannel, restoreChannel } from 'src/features/push/channel';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type ChannelDetailLayoutProps = {
  entities: Entry[];
};

const ChannelDetailLayout: React.FC<ChannelDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);

  const [data, setData] = useState<Channel>();
  const getChannelsDetail = async () => {
    const res = await getChannel(id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getChannelsDetail();
  }, []);
  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  // 请求未结束
  if (loading) return <Spin />;
  const handleAction = async (id: string) => {
    if (data.deleteAt) {
      await restoreChannel(id);
      message.success('恢复删除成功');
    } else {
      await deleteChannel(id);
      message.success('删除成功');
    }
    navigate('/push/channels');
  };
  const operators: OperatorProps[] = [
    {
      url: `/push/channels/edit/${id}`,
      label: '编辑',
    },
    {
      url: `/push/channels/channel-status/${id}`,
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
          content: '渠道: ' + data.name,
        }}
        time={{
          createAt: data.createAt && ymdhms(data.createAt),
          updateAt: data.updateAt && ymdhms(data.updateAt),
          deleteAt: data.deleteAt && ymdhms(data.deleteAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ channel: data }} />
    </>
  );
};

export default ChannelDetailLayout;
