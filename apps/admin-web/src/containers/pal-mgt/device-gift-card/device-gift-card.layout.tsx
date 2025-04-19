import { ProductOutlined } from '@ant-design/icons';
import { message, Spin } from 'antd';
import { UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useDeviceGiftCard } from 'src/features/device-gift-card';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pal } from 'src/services';

type DeviceGiftCardLayoutProps = {
  entities: Entry[];
};

const DeviceGiftCardDetailLayout: React.FC<DeviceGiftCardLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();

  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');
  const navigate = useNavigate();

  const [deviceGiftCardstate] = useDeviceGiftCard(id);
  const { result: deviceGiftCard, fetched, error } = deviceGiftCardstate;

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="设备礼品卡" />;
  }

  const title = {
    label: `设备礼品卡 CODE: ${deviceGiftCard?.code}`,
  };

  const handleDelete = (id: string) => {
    pal.deleteDeviceGiftCard({ deviceGiftCardId: id }).then(() => {
      message.success('删除成功');
      navigate('/pal/gtm/device-gift-cards');
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/gtm/device-gift-cards/edit/${id}`,
      label: '编辑',
      disabled: !!deviceGiftCard.useAt,
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} disabled={!!deviceGiftCard.useAt} />,
      disabled: !!deviceGiftCard.useAt,
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={title}
        icon={<ProductOutlined />}
        time={{
          createAt: deviceGiftCard?.createAt && ymdhms(deviceGiftCard?.createAt),
          updateAt: deviceGiftCard?.updateAt && ymdhms(deviceGiftCard?.updateAt),
        }}
        context={{ deviceGiftCard }}
        operators={operators}
      />
    </>
  );
};

export default DeviceGiftCardDetailLayout;
