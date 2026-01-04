import { LaptopOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import { UIMatch, useMatches, useParams } from "react-router-dom";

import DetailLayout, { LinkProps } from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { useSubscription } from "src/features/subscription";
import { ymdhms } from "src/lib/lang/time";
import { Entry, getMenuItems, RouteHandle } from "src/lib/react-sitemap";

type SubscriptionLayoutProps = {
  entities: Entry[];
};

const SubscriptionDetailLayout: React.FC<SubscriptionLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();

  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + "/");

  const [subscriptionState] = useSubscription(id);
  const { result: subscription, fetched, error } = subscriptionState;

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="订阅记录" />;
  }

  const title = {
    label: "订阅编号",
    content: subscription?.id,
  };

  const links: LinkProps[] = [
    {
      url: `/pal/membership/payments?_sort=-purchaseAt&_offset=0&subscriptionId=${subscription?.id}`,
      label: "查看相关支付记录",
      disabled: !Boolean(subscription?.id),
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={title}
        icon={<LaptopOutlined />}
        time={{
          createAt: subscription?.createAt && ymdhms(subscription?.createAt),
          updateAt: subscription?.updateAt && ymdhms(subscription?.updateAt),
        }}
        links={links}
        context={{ subscription }}
      />
    </>
  );
};

export default SubscriptionDetailLayout;
