import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';

const leadsSearchItems: SearchFormItem[] = [
  {
    label: '订阅邮箱',
    name: 'email_like',
    element: <Input placeholder="请输入订阅邮箱" allowClear />,
  },
  {
    label: '订阅时间',
    name: 'activeAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
];

export default leadsSearchItems;
