import { ClockCircleOutlined } from '@ant-design/icons';
import { message, Spin } from 'antd';
import { UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useChatTopic } from 'src/features/chat-topic';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pal } from 'src/services';

type ChatTopicDetailLayoutProps = {
  entities: Entry[];
};

const ChatTopicDetailLayout: React.FC<ChatTopicDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  const [chatTopicState, getChatTopic] = useChatTopic(id);

  const { result: chatTopic, fetched, error } = chatTopicState;

  const refreshChatTopic = () => {
    getChatTopic(chatTopicState.request);
  };

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="聊天主题" />;
  }

  const title = {
    label: '聊天主题标题',
    content: chatTopic?.title,
  };

  const handleDelete = (id: string) => {
    pal.deleteChatTopic({ chatTopicId: id }).then(() => {
      message.success('删除成功');
      navigate('/pal/setting/characters/chat-topics');
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/setting/characters/chat-topics/edit/${id}`,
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
        title={title}
        icon={<ClockCircleOutlined />}
        time={{
          createAt: chatTopic?.createAt && ymdhms(chatTopic?.createAt),
          updateAt: chatTopic?.updateAt && ymdhms(chatTopic?.updateAt),
        }}
        operators={operators}
        context={{ chatTopic, refreshChatTopic }}
      />
    </>
  );
};

export default ChatTopicDetailLayout;
