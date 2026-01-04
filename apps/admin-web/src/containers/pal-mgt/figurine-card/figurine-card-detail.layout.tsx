import { message, Spin } from "antd";
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from "react-router-dom";

import DetailLayout, { DeleteOperator, OperatorProps } from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { useFigurineCard } from "src/features/figurine-card";
import { ymdhms } from "src/lib/lang/time";
import { Entry, getMenuItems, RouteHandle } from "src/lib/react-sitemap";
import { pal } from "src/services";

type FigurineCardDetailLayoutProps = {
  entities: Entry[];
};

const FigurineCardDetailLayout: React.FC<FigurineCardDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const [{ result: figurineCard, fetched, error }] = useFigurineCard(id);
  const navigate = useNavigate();

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + "/");

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="F卡" />;
  }

  const title = {
    label: "F 卡 code",
    content: figurineCard?.code,
  };

  const handleDelete = (id: string) => {
    pal.deleteFigurineCard({ searchCriteria: id }).then(() => {
      message.success("删除成功");
      navigate("/pal/gtm/figurine-cards");
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/gtm/figurine-cards/redeem/${id}`,
      label: "兑换",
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
