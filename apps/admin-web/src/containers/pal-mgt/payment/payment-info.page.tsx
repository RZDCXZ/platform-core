import { Card, Descriptions } from "antd";
import { get } from "lodash";
import { Link, useOutletContext } from "react-router-dom";
import styled from "styled-components";

import { InfoDescriptions } from "src/components/info-descriptions";
import { toOrderStatusText } from "src/features/order";
import { ExpanPayment } from "src/features/payment";
import { toPlanChannelText, toPlanPeriodText, toPlanTypeText } from "src/features/plan";
import { toSubscriptionStatusText } from "src/features/subscription";
import { ymdhms } from "src/lib/lang/time";

interface OutletContextData {
  payment: ExpanPayment;
}

const PaymentInfoPage: React.FC = () => {
  const { payment } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card title="支付信息">
        <InfoDescriptions>
          <Descriptions.Item label="用户">
            <Link to={`/pal/users/${payment.uid}/info`}>{payment.user.nickname}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="金额">{get(payment, "amount", "--")} 元</Descriptions.Item>
          <Descriptions.Item label="支付时间">
            {payment?.purchaseAt ? ymdhms(payment.purchaseAt) : "--"}
          </Descriptions.Item>
          <Descriptions.Item label="会员有效期-支付后">
            {payment?.data ? ymdhms(JSON.parse(payment.data).expireAtAfterPurchase) : "--"}
          </Descriptions.Item>
          <Descriptions.Item label="会员有效期-支付前">
            {payment?.data && JSON.parse(payment.data).expireAtBeforePurchase
              ? ymdhms(JSON.parse(payment.data).expireAtBeforePurchase)
              : "--"}
          </Descriptions.Item>
        </InfoDescriptions>
      </Card>
      <div style={{ marginTop: 12 }} />
      {payment?.order && (
        <>
          <Card title="订单信息">
            <InfoDescriptions>
              <Descriptions.Item label="订单编号">
                <Link to={`/pal/membership/orders/${payment.order.id}/info`}>{payment.order.id}</Link>
              </Descriptions.Item>
              <Descriptions.Item label="支付渠道">{get(payment, "channel", "--")}</Descriptions.Item>
              <Descriptions.Item label="状态">{toOrderStatusText(payment.order.status)}</Descriptions.Item>
              <Descriptions.Item label="订单创建时间">{ymdhms(payment.order.createAt)}</Descriptions.Item>
              <Descriptions.Item label="创建者">{payment.order.uid}</Descriptions.Item>
              <Descriptions.Item label="描述">{get(payment.order, "description", "--")}</Descriptions.Item>
            </InfoDescriptions>
          </Card>
          <div style={{ marginTop: 12 }} />
        </>
      )}
      {payment?.subscription && (
        <>
          <Card title="订阅信息">
            <InfoDescriptions>
              <Descriptions.Item label="订阅编号">
                <Link to={`/pal/membership/subscriptions/${payment.subscription.id}/info`}>
                  {payment.subscription.id}
                </Link>
              </Descriptions.Item>
              <Descriptions.Item label="支付渠道">{get(payment, "channel", "--")}</Descriptions.Item>
              <Descriptions.Item label="状态">
                {toSubscriptionStatusText(payment.subscription.status)}
              </Descriptions.Item>
              <Descriptions.Item label="支付笔数">{get(payment.subscription, "paidTimes", "--")}</Descriptions.Item>
              <Descriptions.Item label="累计支付金额">{get(payment.subscription, "paidTotal", "--")}</Descriptions.Item>
              <Descriptions.Item label="上次支付时间">{get(payment.subscription, "renewAt", "--")}</Descriptions.Item>
              <Descriptions.Item label="订单创建时间">{ymdhms(payment.subscription.createAt)}</Descriptions.Item>
              <Descriptions.Item label="创建者">{payment.subscription.uid}</Descriptions.Item>
            </InfoDescriptions>
          </Card>
          <div style={{ marginTop: 12 }} />
        </>
      )}
      <Card title="套餐信息">
        <InfoDescriptions>
          <Descriptions.Item label="套餐">
            <Link to={`/pal/setting/plans/${payment.plan.id}`}>{payment.plan.name}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="套餐时长">{toPlanPeriodText(payment.plan.period)}</Descriptions.Item>
          <Descriptions.Item label="套餐类型">{toPlanTypeText(payment.plan.type)}</Descriptions.Item>
          <Descriptions.Item label="支付渠道">
            {payment.plan.channels.map((item) => toPlanChannelText(item)).join("、")}
          </Descriptions.Item>
        </InfoDescriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default PaymentInfoPage;
