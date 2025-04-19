import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { AsyncUserSelect } from 'src/features/pal-user';
import { PlanChannelSelect, PlanSelect } from 'src/features/plan';
import { SubscriptionStatusSelect } from 'src/features/subscription';
import { validateMongoId } from 'src/lib/validate';

export const subscriptionSearchItems: SearchFormItem[] = [
  {
    label: '订阅编号',
    name: 'id',
    element: <Input placeholder="请输入订阅编号" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的订阅编号' }],
  },
  {
    label: '用户',
    name: 'uid',
    element: <AsyncUserSelect placeholder="请输入用户 ID /手机号(不含区号)/邮箱" allowClear />,
  },
  {
    label: '支付渠道',
    name: 'channel',
    element: <PlanChannelSelect placeholder="请选择支付渠道" allowClear />,
  },
  {
    label: '套餐',
    name: 'planId',
    element: <PlanSelect placeholder="请选择套餐" allowClear />,
  },
  {
    label: '状态',
    name: 'status',
    element: <SubscriptionStatusSelect placeholder="请选择状态" allowClear />,
  },
  {
    label: '外部 ID',
    name: 'externalId',
    element: <Input placeholder="请输入外部 ID" allowClear />,
  },
  {
    label: '下次续订时间',
    name: 'nextRenewAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: '创建时间',
    name: 'createAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
