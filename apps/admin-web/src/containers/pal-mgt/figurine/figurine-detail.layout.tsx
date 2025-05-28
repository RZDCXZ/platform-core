import { message, Spin } from 'antd';
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useFigurine } from 'src/features/figurine';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pal } from 'src/services';

type FigurineDetailLayoutProps = {
  entities: Entry[];
};

const FigurineDetailLayout: React.FC<FigurineDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const [{ result: figurine, fetched, error }] = useFigurine(id);
  const navigate = useNavigate();

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="小塑像" />;
  }

  const title = {
    label: '小塑像',
    content: figurine?.id,
  };

  const handleDelete = (id: string) => {
    pal.deleteFigurine({ figurineId: id }).then(() => {
      message.success('删除成功');
      navigate('/pal/setting/characters/figurines');
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/setting/characters/figurines/edit/${id}`,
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
          createAt: figurine?.createAt && ymdhms(figurine?.createAt),
          updateAt: figurine?.updateAt && ymdhms(figurine?.updateAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ figurine }} />
    </>
  );
};

export default FigurineDetailLayout;
