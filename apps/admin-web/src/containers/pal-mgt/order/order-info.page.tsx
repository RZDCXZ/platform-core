import { Card, Descriptions } from 'antd';
import { get } from 'lodash';
import { Link, useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { InfoDescriptions } from 'src/components/info-descriptions';
import { ExpanOrder, toOrderStatusText } from 'src/features/order';
import { toPlanPeriodText, toPlanTypeText } from 'src/features/plan';
import { ymdhms } from 'src/lib/lang/time';

interface OutletContextData {
  order: ExpanOrder;
}

const OrderInfoPage: React.FC = () => {
  const { order } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card title="订单信息">
        <InfoDescriptions>
          <Descriptions.Item label="用户">
            <Link to={`/pal/users/${order.uid}/info`}>{order.user.nickname}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="支付渠道">{get(order, 'channel', '--')}</Descriptions.Item>
          <Descriptions.Item label="状态">{toOrderStatusText(order.status)}</Descriptions.Item>
          <Descriptions.Item label="订单创建时间">{order.createAt ? ymdhms(order.createAt) : '--'}</Descriptions.Item>
          <Descriptions.Item label="金额">{order.plan.discountPrice || '--'}元</Descriptions.Item>
          <Descriptions.Item label="支付时间">{order.purchaseAt ? ymdhms(order.createAt) : '--'}</Descriptions.Item>
          <Descriptions.Item label="创建者">{order.uid}</Descriptions.Item>
          <Descriptions.Item label="描述">{get(order, 'description', '--')}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
      <div style={{ marginTop: 12 }} />
      <Card title="套餐信息">
        <InfoDescriptions>
          <Descriptions.Item label="套餐">
            <Link to={`/pal/setting/plans/${order.plan.id}`}>{order.plan.name}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="套餐时长">{toPlanPeriodText(order.plan.period)}</Descriptions.Item>
          <Descriptions.Item label="套餐类型">{toPlanTypeText(order.plan.type)}</Descriptions.Item>
          <Descriptions.Item label="支付渠道">{get(order, 'channel', '--')}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
      <div style={{ marginTop: 12 }} />
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default OrderInfoPage;
