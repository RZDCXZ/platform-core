import { ProductOutlined } from '@ant-design/icons';
import { message, Spin } from 'antd';
import { UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useReseller } from 'src/features/reseller';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pms } from 'src/services';

type ResellerLayoutProps = {
  entities: Entry[];
};

const ResellerDetailLayout: React.FC<ResellerLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();

  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  const [resellerState] = useReseller(id);
  const { result: reseller, fetched, error } = resellerState;

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="经销商" />;
  }

  const handleDelete = (id: string) => {
    pms.deleteReseller({ resellerId: id }).then(() => {
      message.success('删除成功');
      navigate('/product-mgt/settings/reseller');
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/product-mgt/settings/reseller/edit/${id}`,
      label: '编辑',
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} disabled={reseller?.lastOutboundQty !== 0} />,
      disabled: reseller?.lastOutboundQty !== 0,
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{ content: reseller?.name }}
        icon={<ProductOutlined style={{ fontSize: 20 }} />}
        time={{
          createAt: reseller?.createAt && ymdhms(reseller?.createAt),
          updateAt: reseller?.updateAt && ymdhms(reseller?.updateAt),
        }}
        operators={operators}
        context={{ reseller }}
      />
    </>
  );
};

export default ResellerDetailLayout;
