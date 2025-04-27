import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { PushDeliveryStatusSelect } from 'src/features/push/delivery-record/form';
import { ProjectSelect } from 'src/features/push/project/form';
import { validateMongoId } from 'src/lib/validate';

export const pushDeliveryRecordSearchItems: SearchFormItem[] = [
  {
    label: '投递记录 ID',
    name: 'id',
    element: <Input placeholder="请输入投递记录 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的投递记录' }],
  },
  {
    label: '所属项目',
    name: 'projectId',
    element: <ProjectSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },
  {
    label: '接收用户 ID',
    name: 'userId',
    element: <Input placeholder="请输入接收用户 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的用户 ID' }],
  },
  {
    label: '消息 ID',
    name: 'messageId',
    element: <Input placeholder="请输入消息 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的消息 ID' }],
  },
  // {
  //   label: '渠道 ID',
  //   name: 'channelId',
  //   element: <Input placeholder="请输入渠道 ID" allowClear />,
  //   rules: [{ validator: validateMongoId, message: '请输入有效的渠道 ID' }],
  // },
  {
    label: '提供商 ID',
    name: 'providerId',
    element: <Input placeholder="请输入提供商 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的提供商 ID' }],
  },

  {
    label: '投递状态',
    name: 'status',
    element: <PushDeliveryStatusSelect placeholder="请选择" allowClear defaultfirst={undefined} mode="multiple" />,
  },
  {
    label: '设备 ID',
    name: 'deviceId',
    element: <Input placeholder="请输入设备 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的设备 ID' }],
  },
  {
    label: '提供商消息 ID',
    name: 'providerMsgId',
    element: <Input placeholder="请输入提供商消息 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的提供商消息 ID' }],
  },
  {
    label: '发送时间',
    name: 'sendAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: '送达时间',
    name: 'deliveredAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: '阅读时间',
    name: 'readAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: '创建时间',
    name: 'createdAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: '更新时间',
    name: 'updatedAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
