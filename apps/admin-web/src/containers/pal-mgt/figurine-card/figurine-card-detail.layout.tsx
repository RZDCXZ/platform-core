import { Spin } from 'antd';
import { Outlet, UIMatch, useMatches, useParams } from 'react-router-dom';

import DetailLayout, { OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useFigurineCard } from 'src/features/figurine-card';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type FigurineDetailLayoutProps = {
  entities: Entry[];
};

const FigurineCardDetailLayout: React.FC<FigurineDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const [{ result: figurineCard, fetched, error }] = useFigurineCard(id);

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
    label: 'F卡code',
    content: figurineCard?.code,
  };

  const operators: OperatorProps[] = [
    {
      label: '兑换',
    },
  ];
  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={title}
        time={{
          createAt: figurineCard?.createAt && ymdhms(figurineCard?.createAt),
          updateAt: figurineCard?.updateAt && ymdhms(figurineCard?.updateAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ figurineCard }} />
    </>
  );
};

export default FigurineCardDetailLayout;
