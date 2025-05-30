import { message, Spin } from 'antd';
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useUserFigurineToken } from 'src/features/user-figurine-token';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pal } from 'src/services';

type UserFigurineTokenDetailLayoutProps = {
  entities: Entry[];
};

const UserFigurineTokenDetailLayout: React.FC<UserFigurineTokenDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const [{ result: userFigurineToken, fetched, error }] = useUserFigurineToken(id);
  const navigate = useNavigate();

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

  const handleDelete = (id: string) => {
    pal.deleteUserFigurineToken({ userFigurineTokenId: id }).then(() => {
      message.success('删除成功');
      navigate('/pal/toys/user-figurine-tokens');
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/toys/user-figurine-tokens/edit/${id}`,
      label: '编辑',
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} />,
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
