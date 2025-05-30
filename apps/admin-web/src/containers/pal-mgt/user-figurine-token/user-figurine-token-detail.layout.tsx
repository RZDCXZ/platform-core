import { Spin } from 'antd';
import { Outlet, UIMatch, useMatches, useParams } from 'react-router-dom';

import DetailLayout, { OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useUserFigurineToken } from 'src/features/user-figurine-token';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type UserFigurineTokenDetailLayoutProps = {
  entities: Entry[];
};

const UserFigurineTokenDetailLayout: React.FC<UserFigurineTokenDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const [{ result: userFigurineToken, fetched, error }] = useUserFigurineToken(id);

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="F卡" />;
  }

  const title = {
    label: 'UFT ID',
    content: userFigurineToken?.id,
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/toys/user-figurine-tokens/edit/${id}`,
      label: '编辑',
    },
  ];
  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={title}
        time={{
          createAt: userFigurineToken?.createAt && ymdhms(userFigurineToken?.createAt),
          updateAt: userFigurineToken?.updateAt && ymdhms(userFigurineToken?.updateAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ userFigurineToken }} />
    </>
  );
};

export default UserFigurineTokenDetailLayout;
