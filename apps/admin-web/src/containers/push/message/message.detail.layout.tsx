import { message, Spin } from 'antd';
import React, { useEffect, useState } from 'react';
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import {
  deleteMessage,
  getErrorMessage,
  getMessage,
  Message,
  recallMessage,
  restoreMessage,
} from 'src/features/push/message';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type MessageDetailLayoutProps = {
  entities: Entry[];
};

const MessageDetailLayout: React.FC<MessageDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);

  const [data, setData] = useState<Message>();
  const getMessagesDetail = async () => {
    const res = await getMessage(id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getMessagesDetail();
  }, []);
  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  // 请求未结束
  if (loading) return <Spin />;
  const handleAction = async (id: string) => {
    if (data.deleteAt) {
      await restoreMessage(id);
      message.success('恢复删除成功');
    } else {
      await deleteMessage(id);
      message.success('删除成功');
    }

    navigate('/push/messages');
  };
  //撤回消息
  const handleRecall = async (id: string) => {
    try {
      // 执行异步操作
      await recallMessage(id);
      // 撤回成功后显示成功提示
      message.success('撤回成功');
      getMessagesDetail();
    } catch (error) {
      // 捕获错误并显示错误提示
      const translatedErrors = getErrorMessage(error.code || '');
      message.error(translatedErrors || '发送失败，请重试');
    }
  };

  const isStatusValidForDelete = ['DRAFT', 'EXPIRED', 'PENDING'].includes(data?.messageStatus ?? '');
  const isStatusValidForRecall = ['SENDING', 'PENDING'].includes(data?.messageStatus ?? '');

  const operators: OperatorProps[] = [
    {
      url: `/push/messages/edit/${id}`,
      label: '编辑',
      disabled: data.messageStatus !== 'DRAFT' || !!data.deleteAt,
    },
    {
      customOp: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a rel="noopener noreferrer" onClick={(event) => handleRecall(data.id)}>
          撤回
        </a>
      ),
      disabled: !isStatusValidForRecall || !!data.deleteAt,
    },
    {
      customOp: (
        <DeleteOperator
          func={() => handleAction(id)}
          disabled={!isStatusValidForDelete}
          isDeleted={data.deleteAt ? true : false}
        />
      ),
      disabled: !isStatusValidForDelete,
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          label: '消息',
          content: data.title,
        }}
        time={{
          createAt: data.createAt && ymdhms(data.createAt),
          updateAt: data.updateAt && ymdhms(data.updateAt),
          deleteAt: data.deleteAt && ymdhms(data.deleteAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ message: data }} />
    </>
  );
};
export default MessageDetailLayout;
