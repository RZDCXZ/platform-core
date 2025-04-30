import { Spin } from 'antd';
import { useEffect, useState } from 'react';
import { Outlet, UIMatch, useMatches, useParams } from 'react-router-dom';

import DetailLayout from 'src/components/detail-layout';
import { getRecipient, Recipient } from 'src/features/push/recipient';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type PushRecipientDetailLayoutProps = {
  entities: Entry[];
};

const RecipientDetailLayout: React.FC<PushRecipientDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const [loading, setLoading] = useState<boolean>(true);

  const [data, setData] = useState<Recipient>();
  const getRecipientsDetail = async () => {
    const res = await getRecipient(id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getRecipientsDetail();
  }, []);
  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  // 请求未结束
  if (loading) return <Spin />;

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          content: '收件人 ' + data.id.toString(),
        }}
        time={{
          createAt: data.createAt && ymdhms(data.createAt),
          updateAt: data.updateAt && ymdhms(data.updateAt),
        }}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ recipient: data }} />
    </>
  );
};
export default RecipientDetailLayout;
