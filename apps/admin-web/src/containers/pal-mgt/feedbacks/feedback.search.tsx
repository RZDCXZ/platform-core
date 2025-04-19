import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { FeedbackTypeSelect } from 'src/features/feedback';
import { AsyncUserSelect } from 'src/features/pal-user';
import { validateMongoId } from 'src/lib/validate';

export const feedbackSearchItems: SearchFormItem[] = [
  {
    label: '反馈 ID',
    name: 'id',
    element: <Input placeholder="请输入反馈 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的反馈 ID' }],
  },
  {
    label: '类型',
    name: 'type',
    element: <FeedbackTypeSelect placeholder="请选择类型" allowClear />,
  },
  {
    label: '用户',
    name: 'uid',
    element: <AsyncUserSelect placeholder="请输入用户 ID /手机号(不含区号)/邮箱" allowClear />,
  },
  {
    label: '创建时间',
    name: 'createAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
