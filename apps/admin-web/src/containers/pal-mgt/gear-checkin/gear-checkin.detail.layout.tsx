import { UserOutlined } from '@ant-design/icons';
import { message, Spin } from 'antd';
import { UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useGearCheckIn } from 'src/features/gear-checkin';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pal } from 'src/services';

type GearCheckInDetailLayoutProps = {
  entities: Entry[];
};

const GearCheckInDetailLayout: React.FC<GearCheckInDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  const [gearCheckInState] = useGearCheckIn(id);

  const { result: gearCheckInRecord, fetched, error } = gearCheckInState;

  const handleDelete = (id: string) => {
    pal.deleteGearCheckInRecord({ gearCheckInRecordId: id }).then(() => {
      message.success('删除成功');
      navigate('/pal/membership/gear-checkin');
    });
  };

  const operators: OperatorProps[] = [
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} />,
    },
  ];

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="用户打卡记录" />;
  }

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          label: '打卡记录ID',
          content: gearCheckInRecord?.id,
        }}
        icon={<UserOutlined />}
        time={{
          createAt: gearCheckInRecord?.createAt && ymdhms(gearCheckInRecord?.createAt),
          updateAt: gearCheckInRecord?.updateAt && ymdhms(gearCheckInRecord?.updateAt),
        }}
        context={{ gearCheckInRecord }}
        operators={operators}
      />
    </>
  );
};

export default GearCheckInDetailLayout;
