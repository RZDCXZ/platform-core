import { ProductOutlined } from '@ant-design/icons';
import { Spin } from 'antd';
import { UIMatch, useMatches, useParams } from 'react-router-dom';

import DetailLayout from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { usePublishMessage } from 'src/features/publish-message';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type PublishMessageLayoutProps = {
  entities: Entry[];
};

const PublishMessageDetailLayout: React.FC<PublishMessageLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();

  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  const [publishMessageState] = usePublishMessage(id);
  const { result: publishMessage, fetched, error } = publishMessageState;

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="通知" />;
  }

  const title = {
    label: publishMessage?.title,
  };
  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={title}
        icon={<ProductOutlined />}
        time={{
          createAt: publishMessage?.createAt && ymdhms(publishMessage?.createAt),
          updateAt: publishMessage?.updateAt && ymdhms(publishMessage?.updateAt),
        }}
        context={{ publishMessage }}
      />
    </>
  );
};

export default PublishMessageDetailLayout;
