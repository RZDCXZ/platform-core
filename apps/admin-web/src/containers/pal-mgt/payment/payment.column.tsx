import { ListPaymentsRequest } from '@haivivi/pal-sdk-ts';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ExpanPayment } from 'src/features/payment';
import { toPlanChannelText, toPlanTypeText } from 'src/features/plan';
import { ymdhms } from 'src/lib/lang/time';

export const paymentColumns = ({
  search,
}: {
  search: {
    purchaseAt?: any;
    orderCreateAt?: any;
    subscriptionCreateAt?: any;
  } & ListPaymentsRequest;
}): AdColumnsType<ExpanPayment> => [
  {
    title: '支付流水号',
    dataIndex: 'txn',
    render: (value, record) => <Link to={`/pal/membership/payments/${record?.id}/info`}>{value?.slice(-6)}</Link>,
  },
  {
    title: '订单编号',
    dataIndex: ['order', 'id'],
    render: (value) => value && <Link to={`/pal/membership/orders/${value}/info`}>{value?.slice(-6)}</Link>,
  },
  {
    title: '订阅编号',
    dataIndex: ['subscription', 'id'],
    render: (value) => value && <Link to={`/pal/membership/subscriptions/${value}/info`}>{value?.slice(-6)}</Link>,
  },
  {
    title: '用户昵称',
    dataIndex: 'user',
    compute: (value) => value.nickname,
    render: (value) => <Link to={`/pal/users/${value.id}/info`}>{value.nickname}</Link>,
  },
  {
    title: '支付渠道',
    dataIndex: 'channel',
    compute: (value) => toPlanChannelText(value),
  },
  {
    title: '套餐',
    dataIndex: 'plan',
    compute: (value, record) => value.name + ` (${toPlanTypeText(record.plan.type)})`,
  },
  {
    title: '金额',
    dataIndex: 'amount',
    render: (value) => <>{value} 元</>,
  },
  {
    title: '外部 ID',
    dataIndex: 'externalId',
  },
  {
    title: '订单创建时间',
    dataIndex: 'orderCreateAt',
    compute: ymdhms,
    sorter: true,
    defaultSortOrder: search._sort?.includes('orderCreateAt')
      ? (search._sort as String) === 'orderCreateAt'
        ? 'ascend'
        : 'descend'
      : null,
  },
  {
    title: '订阅创建时间',
    dataIndex: 'subscriptionCreateAt',
    compute: ymdhms,
    sorter: true,
    defaultSortOrder: search._sort?.includes('subscriptionCreateAt')
      ? (search._sort as String) === 'subscriptionCreateAt'
        ? 'ascend'
        : 'descend'
      : null,
  },
  {
    title: '支付时间',
    dataIndex: 'purchaseAt',
    compute: ymdhms,
    sorter: true,
    defaultSortOrder: search._sort?.includes('purchaseAt')
      ? (search._sort as String) === 'purchaseAt'
        ? 'ascend'
        : 'descend'
      : null,
  },
];
