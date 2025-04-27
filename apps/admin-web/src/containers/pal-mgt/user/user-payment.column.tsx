import { Payment } from '@haivivi/pal-sdk-ts';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { toPlanChannelText } from 'src/features/plan';
import { ymdhms } from 'src/lib/lang/time';

export const getUserPaymentColumns = (): AdColumnsType<Payment> => [
  {
    title: '交易流水号',
    dataIndex: 'txn',
  },
  {
    title: '套餐',
    compute: (val, record: Payment) => record.subscription?.plan.name || record.order?.plan.name,
  },
  {
    title: '金额',
    dataIndex: 'amount',
    compute: (val) => (val ? `￥${val}` : '-'),
  },
  {
    title: '购买时间',
    dataIndex: 'purchaseAt',
    compute: ymdhms,
  },
  {
    title: '支付渠道',
    dataIndex: 'channel',
    compute: toPlanChannelText,
  },
];
