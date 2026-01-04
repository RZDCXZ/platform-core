import { message, Spin } from "antd";
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from "react-router-dom";

import DetailLayout, { DeleteOperator, OperatorProps } from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { useTrigger } from "src/features/trigger";
import { ymdhms } from "src/lib/lang/time";
import { Entry, getMenuItems, RouteHandle } from "src/lib/react-sitemap";
import { pal } from "src/services";

type TriggerDetailLayoutProps = {
  entities: Entry[];
};

const TriggerDetailLayout: React.FC<TriggerDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();

  const [{ result: trigger, fetched, error }] = useTrigger(id);

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + "/");

  // 请求未结束
  if (!fetched) return <Spin />;
  // 请求结束但没有数据
  if (error) {
    return <ErrorBoundary error={error} resourceName="触发器规则" />;
  }

  const handleDelete = (id: string) => {
    pal.deleteTrigger({ searchCriteria: id }).then(() => {
      message.success("删除成功");
      navigate("/pal/trigger");
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/trigger/edit/${id}`,
      label: "编辑",
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} />,
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          content: trigger.id,
        }}
        time={{
          createAt: trigger.createAt && ymdhms(trigger.createAt),
          updateAt: trigger.updateAt && ymdhms(trigger.updateAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ trigger }} />
    </>
  );
};

export default TriggerDetailLayout;
