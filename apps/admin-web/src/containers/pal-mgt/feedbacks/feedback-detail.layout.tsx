import { ClockCircleOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import { UIMatch, useMatches, useParams } from "react-router-dom";

import DetailLayout from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { useFeedback } from "src/features/feedback";
import { ymdhms } from "src/lib/lang/time";
import { Entry, getMenuItems, RouteHandle } from "src/lib/react-sitemap";

type FeedbackDetailLayoutProps = {
  entities: Entry[];
};

const FeedbackDetailLayout: React.FC<FeedbackDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + "/");

  const [feedbackState] = useFeedback(id);

  const { result: feedback, fetched, error } = feedbackState;

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="反馈" />;
  }

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          label: `反馈 ID: ${feedback.id}`,
        }}
        icon={<ClockCircleOutlined />}
        time={{
          createAt: feedback?.createAt && ymdhms(feedback?.createAt),
          updateAt: feedback?.updateAt && ymdhms(feedback?.updateAt),
        }}
        context={{ feedback }}
      />
    </>
  );
};

export default FeedbackDetailLayout;
