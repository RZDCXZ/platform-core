import { message, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { Outlet, UIMatch, useMatches, useParams } from 'react-router-dom';

import DetailLayout, { OperatorProps } from 'src/components/detail-layout';
import { getDeliveryRecord, PushDeliveryRecord, recallDeliveryRecord } from 'src/features/push/delivery-record';
import { getErrorMessage } from 'src/features/push/message/form';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type PushDeliveryRecordDetailLayoutProps = {
  entities: Entry[];
};

const DeliveryRecordDetailLayout: React.FC<PushDeliveryRecordDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const [loading, setLoading] = useState<boolean>(true);

  const [data, setData] = useState<PushDeliveryRecord>();
  const getDeliveryRecordsDetail = async () => {
    const res = await getDeliveryRecord(id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getDeliveryRecordsDetail();
  }, []);
  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  const isStatusValidForRecall = ['SENDING', 'PENDING', 'DELIVERED'].includes(data?.status ?? '');
  //撤回消息
  const handleRecall = async (id: string) => {
    try {
      // 执行异步操作
      await recallDeliveryRecord(id);
      // 撤回成功后显示成功提示
      message.success('撤回成功');
      getDeliveryRecordsDetail();
    } catch (error) {
      // 捕获错误并显示错误提示
      const translatedErrors = getErrorMessage(error.code || '');
      message.error(translatedErrors || '发送失败，请重试');
    }
  };
  const operators: OperatorProps[] = [
    {
      customOp: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a rel="noopener noreferrer" onClick={(event) => handleRecall(data.id)}>
          撤回
        </a>
      ),
      disabled: !isStatusValidForRecall,
    },
  ];
  // 请求未结束
  if (loading) return <Spin />;

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          content: '投递记录 ' + data.id.toString(),
        }}
        time={{
          createAt: data.createdAt && ymdhms(data.createdAt),
          updateAt: data.updatedAt && ymdhms(data.updatedAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ deliveryRecord: data }} />
    </>
  );
};
export default DeliveryRecordDetailLayout;
