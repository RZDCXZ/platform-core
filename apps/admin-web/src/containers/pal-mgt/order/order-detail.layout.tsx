import { AccountBookOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import { UIMatch, useMatches, useParams } from "react-router-dom";

import DetailLayout, { LinkProps } from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { useOrder } from "src/features/order";
import { ymdhms } from "src/lib/lang/time";
import { Entry, getMenuItems, RouteHandle } from "src/lib/react-sitemap";

type OrderLayoutProps = {
  entities: Entry[];
};

const OrderDetailLayout: React.FC<OrderLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();

  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + "/");

  const [orderState] = useOrder(id);
  const { result: order, fetched, error } = orderState;

  if (!fetched) {
    return <Spin />;
  }
  if (error) {
    return <ErrorBoundary error={error} resourceName="订单" />;
  }

  const title = {
    label: "订单编号",
    content: order?.id,
  };

  const links: LinkProps[] = [
    {
      url: `/pal/membership/payments?_sort=-purchaseAt&_offset=0&orderId=${order?.id}`,
      label: "查看相关支付记录",
      disabled: !Boolean(order?.id),
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={title}
        icon={<AccountBookOutlined />}
        time={{
          createAt: order?.createAt && ymdhms(order?.createAt),
          updateAt: order?.updateAt && ymdhms(order?.updateAt),
        }}
        links={links}
        context={{ order }}
      />
    </>
  );
};

export default OrderDetailLayout;
