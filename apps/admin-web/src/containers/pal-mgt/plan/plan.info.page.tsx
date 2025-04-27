import { Card, Descriptions, message, Space, Spin } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { InfoDescriptions } from 'src/components/info-descriptions';
import { toPlanChannelText, toPlanPeriodText, toPlanTypeText, usePlan } from 'src/features/plan';
import { ymdhms } from 'src/lib/lang/time';
import { pal } from 'src/services';

const PlanInfoPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [{ result: plan, fetched, error }] = usePlan(id);

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="套餐" />;
  }

  const handleDelete = (id: string) => {
    pal.deletePlan({ planId: id }).then(() => {
      message.success('删除成功');
      navigate('/pal/setting/plans');
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/pal/setting/plans/edit/${id}`,
      label: '编辑',
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} />,
    },
  ];

  return (
    <PageBox>
      <>
        <DetailLayout
          title={{
            content: plan?.name,
          }}
          time={{
            createAt: plan?.createAt && ymdhms(plan.createAt),
            updateAt: plan?.updateAt && ymdhms(plan.updateAt),
          }}
          operators={operators}
        />

        <div style={{ marginTop: 24 }} />

        <Card title="基本信息">
          <InfoDescriptions column={1}>
            <Descriptions.Item label="套餐 ID">{plan?.id || '--'}</Descriptions.Item>

            <Descriptions.Item label="套餐名">{plan?.name || '--'}</Descriptions.Item>

            <Descriptions.Item label="套餐类型">{toPlanTypeText(plan?.type) || '--'}</Descriptions.Item>

            <Descriptions.Item label="时长">{toPlanPeriodText(plan?.period) || '--'}</Descriptions.Item>

            <Descriptions.Item label="支付渠道">
              <Space direction="vertical">
                {plan?.channelItems.map((channelItem) => (
                  <Space key={channelItem.channel}>
                    <div> {toPlanChannelText(channelItem.channel)} </div>
                    <div>{channelItem.config}</div>
                  </Space>
                ))}
              </Space>
            </Descriptions.Item>

            <Descriptions.Item label="原价">{plan?.originalPrice || '--'}元</Descriptions.Item>

            <Descriptions.Item label="优惠价">{plan?.discountPrice || '--'}元</Descriptions.Item>

            <Descriptions.Item label="是否首购优惠">{plan?.enableFirsttimePrice ? '是' : '否'}</Descriptions.Item>

            <Descriptions.Item label="首购价">{plan?.firsttimePrice || '--'}元</Descriptions.Item>
          </InfoDescriptions>
        </Card>
      </>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default PlanInfoPage;
