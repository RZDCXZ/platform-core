import { Plan, Subscription, SubscriptionStatus } from '@haivivi/pal-sdk-ts';
import { Badge } from 'antd';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { toPlanChannelText, toPlanPeriodText } from 'src/features/plan';
import { toSubscriptionStatusColor, toSubscriptionStatusText } from 'src/features/subscription';
import { ymdhms } from 'src/lib/lang/time';

export const getUserSubscriptionColumns = (): AdColumnsType<Subscription> => [
  {
    title: '套餐',
    dataIndex: 'plan',
    compute: (val: Plan) => val.name,
  },
  {
    title: '类型',
    dataIndex: 'plan',
    compute: (val: Plan) => toPlanPeriodText(val.period),
  },
  {
    title: '起订时间',
    dataIndex: 'orderAt',
    compute: ymdhms,
  },
  {
    title: '续订',
    dataIndex: 'status',
    render: (val: SubscriptionStatus) => (
      <Badge color={toSubscriptionStatusColor(val)} text={toSubscriptionStatusText(val)} />
    ),
  },
  {
    title: '下次续订时间',
    dataIndex: 'renewAt',
    compute: ymdhms,
  },
  {
    title: '支付渠道',
    dataIndex: 'channel',
    compute: toPlanChannelText,
  },
];
