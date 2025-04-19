import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { PartnerSelect } from 'src/features/partner';
import { DeleteStatusSelect } from 'src/features/push/common';
import { PushProjectStatusSelect } from 'src/features/push/project';
import { validateMongoId } from 'src/lib/validate';

export const pushProjectSearchItems: SearchFormItem[] = [
  {
    label: '项目 ID',
    name: 'id',
    element: <Input placeholder="请输入项目 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的ID' }],
  },
  {
    label: '项目名',
    name: 'name_like',
    element: <Input placeholder="请输入项目名" allowClear />,
  },
  {
    label: '项目 KEY',
    name: 'projectKey',
    element: <Input placeholder="请输入项目 KEY" allowClear />,
  },
  {
    label: '合作伙伴',
    name: 'partner',
    element: <PartnerSelect valueField="loginNsKey" placeholder="请选择合作伙伴" allowClear />,
  },

  {
    label: '状态',
    name: 'status',
    element: <PushProjectStatusSelect placeholder="请选择" allowClear defaultfirst={undefined} mode="multiple" />,
  },
  {
    label: '是否删除',
    name: 'isDeleted',
    element: <DeleteStatusSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },
  {
    label: '创建时间',
    name: 'createAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
