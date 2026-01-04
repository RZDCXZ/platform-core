import { ProductOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import { UIMatch, useMatches, useParams } from "react-router-dom";

import DetailLayout from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { useInboxMessage } from "src/features/inbox-message";
import { ymdhms } from "src/lib/lang/time";
import { Entry, getMenuItems, RouteHandle } from "src/lib/react-sitemap";

type InboxMessageLayoutProps = {
  entities: Entry[];
};

const InboxMessageDetailLayout: React.FC<InboxMessageLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();

  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + "/");

  const [inboxMessageState] = useInboxMessage(id);
  const { result: inboxMessage, fetched, error } = inboxMessageState;

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="站内信" />;
  }

  const title = {
    label: inboxMessage?.title,
  };
  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={title}
        icon={<ProductOutlined />}
        time={{
          createAt: inboxMessage?.createAt && ymdhms(inboxMessage?.createAt),
          updateAt: inboxMessage?.updateAt && ymdhms(inboxMessage?.updateAt),
        }}
        context={{ inboxMessage }}
      />
    </>
  );
};

export default InboxMessageDetailLayout;
