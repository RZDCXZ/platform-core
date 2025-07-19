import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import {
  DigitalContentDraftStatusSearchSelect,
  DigitalContentDraftTypeSelect,
} from 'src/features/digital-content-draft';
import { validateMongoId } from 'src/lib/validate';

export const DigitalContentDraftFilterItems: SearchFormItem[] = [
  {
    label: '类型',
    name: 'type',
    element: <DigitalContentDraftTypeSelect placeholder="请选择类型" allowClear />,
  },
  {
    label: '状态',
    name: 'status',
    element: <DigitalContentDraftStatusSearchSelect placeholder="请选择状态" allowClear />,
  },
  {
    label: '评审人',
    name: 'assignTo',
    element: <Input placeholder="请输入" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的评审人ID' }],
  },

  {
    label: '创建时间',
    name: 'createAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
