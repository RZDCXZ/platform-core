import { message, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import { deleteRecipient, getRecipient, Recipient, restoreRecipient } from 'src/features/push/recipient';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type PushRecipientDetailLayoutProps = {
  entities: Entry[];
};

const RecipientDetailLayout: React.FC<PushRecipientDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();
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
  const handleAction = async (id: string) => {
    if (data.deleteAt) {
      await restoreRecipient(id);
      message.success('恢复删除成功');
    } else {
      await deleteRecipient(id);
      message.success('删除成功');
    }
    navigate('/push/recipients');
  };
  const operators: OperatorProps[] = [
    {
      url: `/push/recipients/edit/${id}`,
      label: '编辑',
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
          content: '收件人 ' + data.id.toString(),
        }}
        time={{
          createAt: data.createAt && ymdhms(data.createAt),
          updateAt: data.updateAt && ymdhms(data.updateAt),
          deleteAt: data.deleteAt && ymdhms(data.deleteAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ recipient: data }} />
    </>
  );
};
export default RecipientDetailLayout;
