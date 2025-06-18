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
  const [{ result: userFigurineToken, fetched, error }, getUserFigurineToken] = useUserFigurineToken(id);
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

  const handleWithdraw = (id: string) => {
    pal
      .withdrawUserFigurineToken({ userFigurineTokenId: id })
      .then(() => {
        message.success('取消转移成功');
        getUserFigurineToken({ userFigurineTokenId: id });
      })
      .catch((error) => {
        console.log(error);
        message.error(`取消转移失败: ${error.response?.data?.message || error.message}`);
      });
  };

  const handleAccept = (id: string) => {
    pal
      .acceptUserFigurineToken({ userFigurineTokenId: id })
      .then(() => {
        message.success('接受转移成功');
        getUserFigurineToken({ userFigurineTokenId: id });
      })
      .catch((error) => {
        console.log(error);
        message.error(`接受转移失败: ${error.response?.data?.message || error.message}`);
      });
  };

  const handleReject = (id: string) => {
    pal
      .rejectUserFigurineToken({ userFigurineTokenId: id })
      .then(() => {
        message.success('拒绝转移成功');
        getUserFigurineToken({ userFigurineTokenId: id });
      })
      .catch((error) => {
        console.log(error);
        message.error(`拒绝转移失败: ${error.response?.data?.message || error.message}`);
      });
  };

  const handleOpen = (id: string) => {
    pal
      .openUserFigurineToken({ userFigurineTokenId: id })
      .then(() => {
        message.success('开盒成功');
        getUserFigurineToken({ userFigurineTokenId: id });
      })
      .catch((error) => {
        console.log(error);
        message.error(`开盒失败: ${error.response?.data?.message || error.message}`);
      });
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/toys/user-figurine-tokens/edit/${id}`,
      label: '编辑',
    },
    {
      customOp: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a
          rel="noopener noreferrer"
          onClick={(e) => {
            e.stopPropagation();
            handleOpen(id);
          }}
        >
          开盒
        </a>
      ),
    },
    {
      url: `/pal/toys/user-figurine-tokens/transfer/${id}`,
      label: '转移',
    },
    {
      customOp: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a
          rel="noopener noreferrer"
          onClick={(e) => {
            e.stopPropagation();
            handleWithdraw(id);
          }}
        >
          取消转移
        </a>
      ),
    },
    {
      customOp: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a
          rel="noopener noreferrer"
          onClick={(e) => {
            e.stopPropagation();
            handleAccept(id);
          }}
        >
          接受转移
        </a>
      ),
    },
    {
      customOp: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a
          rel="noopener noreferrer"
          onClick={(e) => {
            e.stopPropagation();
            handleReject(id);
          }}
        >
          拒绝转移
        </a>
      ),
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
