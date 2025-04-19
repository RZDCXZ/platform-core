import { UserOutlined } from '@ant-design/icons';
import { message, Spin } from 'antd';
import { UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useUserCheckIn } from 'src/features/user-checkin';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pal } from 'src/services';

type UserCheckInDetailLayoutProps = {
  entities: Entry[];
};

const UserCheckInDetailLayout: React.FC<UserCheckInDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  const [userCheckInState] = useUserCheckIn(id);

  const { result: userCheckInRecord, fetched, error } = userCheckInState;

  const handleDelete = (id: string) => {
    pal.deleteUserCheckInRecord({ userCheckInRecordId: id }).then(() => {
      message.success('删除成功');
      navigate('/pal/membership/user-checkin');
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
          content: userCheckInRecord?.id,
        }}
        icon={<UserOutlined />}
        time={{
          createAt: userCheckInRecord?.createAt && ymdhms(userCheckInRecord?.createAt),
          updateAt: userCheckInRecord?.updateAt && ymdhms(userCheckInRecord?.updateAt),
        }}
        context={{ userCheckInRecord }}
        operators={operators}
      />
    </>
  );
};

export default UserCheckInDetailLayout;
