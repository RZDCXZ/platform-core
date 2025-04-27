import { ProductOutlined } from '@ant-design/icons';
import { message, Spin } from 'antd';
import { isEmpty } from 'lodash';
import { UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useCampaign } from 'src/features/campaigns';
import { useDeviceGiftCardsList } from 'src/features/device-gift-card';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pal } from 'src/services';

type CampaignLayoutProps = {
  entities: Entry[];
};

const CampaignDetailLayout: React.FC<CampaignLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();

  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');
  const navigate = useNavigate();

  const [{ result: campaign, fetched: campaignFetched, error: campaignError }] = useCampaign(id);

  const [{ result: dgcs = [], fetched: dgcsFetched, error: dgcsError }] = useDeviceGiftCardsList({
    campaignId: id,
    _limit: 1,
  });

  if (!campaignFetched || !dgcsFetched) {
    return <Spin />;
  }

  if (campaignError || dgcsError) {
    return <ErrorBoundary error={campaignError || dgcsError} resourceName="促销" />;
  }

  const title = {
    label: `促销 ID: ${id}`,
  };

  const handleDelete = (id: string) => {
    pal.deleteCampaign({ campaignId: id }).then(() => {
      message.success('删除成功');
      navigate('/pal/gtm/campaigns');
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/gtm/campaigns/edit/${id}`,
      label: '编辑',
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} disabled={!isEmpty(dgcs)} />,
      disabled: !isEmpty(dgcs),
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={title}
        icon={<ProductOutlined />}
        time={{
          createAt: campaign?.createAt && ymdhms(campaign?.createAt),
          updateAt: campaign?.updateAt && ymdhms(campaign?.updateAt),
        }}
        context={{ campaign }}
        operators={operators}
      />
    </>
  );
};

export default CampaignDetailLayout;
