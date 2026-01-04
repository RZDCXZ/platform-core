import { Card, Descriptions } from "antd";
import { useOutletContext } from "react-router-dom";
import styled from "styled-components";

import { toFeedbackTypeText } from "src/features/feedback";

import { OutletContextData } from "./type";

const FeedbackInfoPage: React.FC = () => {
  const { feedback } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="用户 ID">{feedback.uid}</Descriptions.Item>
          <Descriptions.Item label="类型">{toFeedbackTypeText(feedback.type)}</Descriptions.Item>
          <Descriptions.Item label="内容">{feedback.content}</Descriptions.Item>
        </Descriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default FeedbackInfoPage;
