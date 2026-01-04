import { Card, Descriptions } from "antd";
import { get } from "lodash";
import { Link, useOutletContext } from "react-router-dom";
import styled from "styled-components";

import { InfoDescriptions } from "src/components/info-descriptions";
import { toPlanChannelText, toPlanPeriodText, toPlanTypeText } from "src/features/plan";
import { ExpanSubscription, toSubscriptionStatusText } from "src/features/subscription";
import { ymdhms } from "src/lib/lang/time";

interface OutletContextData {
  subscription: ExpanSubscription;
}

const SubscriptionInfoPage: React.FC = () => {
  const { subscription } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card title="订阅信息">
        <InfoDescriptions>
          <Descriptions.Item label="用户">
            <Link to={`/pal/users/${subscription.uid}/info`}>{subscription.user.nickname}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="支付渠道">{toPlanChannelText(subscription.channel)}</Descriptions.Item>
          <Descriptions.Item label="状态">{toSubscriptionStatusText(subscription.status)}</Descriptions.Item>
          <Descriptions.Item label="支付笔数">{get(subscription, "renewCount", "--")}</Descriptions.Item>
          <Descriptions.Item label="累计支付金额">{get(subscription, "paidTotal", "--")} 元</Descriptions.Item>
          <Descriptions.Item label="下次续订时间">
            {subscription.nextRenewAt ? ymdhms(subscription.nextRenewAt) : "--"}
          </Descriptions.Item>
          <Descriptions.Item label="订阅创建时间">
            {subscription.createAt ? ymdhms(subscription.createAt) : "--"}
          </Descriptions.Item>
          <Descriptions.Item label="创建者">{subscription.uid}</Descriptions.Item>
          <Descriptions.Item label="描述">{get(subscription, "description", "--")}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
      <div style={{ marginTop: 12 }} />
      <Card title="套餐信息">
        <InfoDescriptions
          labelStyle={{ color: "rgba(0,0,0,0.45)", marginRight: 4 }}
          contentStyle={{ color: "rgba(0,0,0,0.88)" }}
        >
          <Descriptions.Item label="套餐">
            <Link to={`/pal/setting/plans/${subscription.plan.id}`}>{subscription.plan.name}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="套餐时长">{toPlanPeriodText(subscription.plan.period)}</Descriptions.Item>
          <Descriptions.Item label="套餐类型">{toPlanTypeText(subscription.plan.type)}</Descriptions.Item>
          <Descriptions.Item label="支付渠道">{toPlanChannelText(subscription.channel)}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
      <div style={{ marginTop: 12 }} />
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default SubscriptionInfoPage;
