import { message, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import {
  deleteSMSSignature,
  getSMSSignature,
  restoreSMSSignature,
  SMSSignature,
} from 'src/features/push/sms-signature';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type SMSSignatureDetailLayoutProps = {
  entities: Entry[];
};

const SMSSignatureDetailLayout: React.FC<SMSSignatureDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);

  const [data, setData] = useState<SMSSignature>();
  const getSMSSignaturesDetail = async () => {
    const res = await getSMSSignature(id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getSMSSignaturesDetail();
  }, []);
  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  // 请求未结束
  if (loading) return <Spin />;
  const handleAction = async (id: string) => {
    if (data.deleteAt) {
      await restoreSMSSignature(id);
      message.success('恢复删除成功');
    } else {
      await deleteSMSSignature(id);
      message.success('删除成功');
    }
    navigate('/push/sms-signatures');
  };
  const operators: OperatorProps[] = [
    {
      url: `/push/sms-signatures/edit/${id}`,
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
      <Outlet context={{ smsSignature: data }} />
    </>
  );
};

export default SMSSignatureDetailLayout;
