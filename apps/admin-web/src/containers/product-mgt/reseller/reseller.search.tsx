import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { validateMongoId } from 'src/lib/validate';

export const resellerSearchFormItem: SearchFormItem[] = [
  {
    label: '经销商id',
    name: 'id',
    element: <Input placeholder="请输入经销商ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的经销商ID' }],
  },
  {
    label: '经销商名',
    name: 'name_like',
    element: <Input placeholder="请输入经销商名" allowClear />,
  },
  {
    label: '最近出库时间',
    name: 'lastOutboundAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
