import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { AsyncUserSelect } from 'src/features/pal-user';
import { ReportStatusSelect } from 'src/features/report';
import { validateMongoId } from 'src/lib/validate';

export const reportSearchItems: SearchFormItem[] = [
  {
    label: '报告 ID',
    name: 'id',
    element: <Input placeholder="请输入报告 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的报告 ID' }],
  },
  {
    label: '用户',
    name: 'uid',
    element: <AsyncUserSelect placeholder="请输入用户 ID /手机号(不含区号)/邮箱" allowClear />,
  },
  {
    label: '生成时间',
    name: 'timeAt',
    element: (
      <DatePicker.RangePicker allowClear showTime={false} placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD" />
    ),
  },
  {
    label: '生成状态',
    name: 'status',
    element: <ReportStatusSelect placeholder="请选择生成状态" allowClear />,
  },
];
