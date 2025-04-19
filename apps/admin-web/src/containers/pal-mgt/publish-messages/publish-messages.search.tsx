import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { PublishMessageTypeSelector } from 'src/features/publish-message';
import { validateMongoId } from 'src/lib/validate';

export const publishMessagesSearchItems: SearchFormItem[] = [
  {
    label: '通知 ID',
    name: 'id',
    element: <Input placeholder="请输入通知 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的通知 ID' }],
  },
  {
    label: '标题',
    name: 'title_like',
    element: <Input placeholder="请输入标题" allowClear />,
  },
  {
    label: '类型',
    name: 'type',
    element: <PublishMessageTypeSelector placeholder="请选择类型" allowClear />,
  },
  {
    label: '创建时间',
    name: 'createAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
