import { PayCircleOutlined } from '@ant-design/icons';
import { Spin } from 'antd';
import { UIMatch, useMatches, useParams } from 'react-router-dom';

import DetailLayout from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { usePayment } from 'src/features/payment';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type PaymentLayoutProps = {
  entities: Entry[];
};

const PaymentDetailLayout: React.FC<PaymentLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();

  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  const [paymentState] = usePayment(id);
  const { result: payment, fetched, error } = paymentState;

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="支付记录" />;
  }

  const title = {
    label: '支付流水号',
    content: payment?.txn,
  };
  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={title}
        icon={<PayCircleOutlined />}
        time={{
          createAt: payment?.createAt && ymdhms(payment?.createAt),
          updateAt: payment?.updateAt && ymdhms(payment?.updateAt),
        }}
        context={{ payment }}
      />
    </>
  );
};

export default PaymentDetailLayout;
