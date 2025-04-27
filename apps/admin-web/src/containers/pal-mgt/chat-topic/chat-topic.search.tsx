import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { validateMongoId } from 'src/lib/validate';

export const chatTopicSearchItems: SearchFormItem[] = [
  {
    label: '聊天主题 ID',
    name: 'id',
    element: <Input placeholder="请输入聊天主题 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的聊天主题 ID' }],
  },
  {
    label: '标题',
    name: 'title_like',
    element: <Input placeholder="请输入标题" allowClear />,
  },
  {
    label: '创建时间',
    name: 'createAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
