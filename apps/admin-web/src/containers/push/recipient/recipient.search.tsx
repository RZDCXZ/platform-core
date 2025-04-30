import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { DeleteStatusSelect } from 'src/features/push/common';
import { ProjectSelect } from 'src/features/push/project/form';
import { validateMongoId, validatePhone } from 'src/lib/validate';

export const pushRecipientSearchItems: SearchFormItem[] = [
  {
    label: '收件人 ID',
    name: 'id',
    element: <Input placeholder="请输入" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的收件人ID' }],
  },
  {
    label: '所属项目',
    name: 'projectId',
    element: <ProjectSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },
  {
    label: '用户 ID',
    name: 'userId',
    element: <Input placeholder="请输入" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的用户 ID' }],
  },

  {
    label: '电子邮箱',
    name: 'email',
    element: <Input placeholder="请输入" allowClear />,
    rules: [{ type: 'email', message: '请输入有效的电子邮箱' }],
  },
  {
    label: '手机号码',
    name: 'phone',
    element: <Input placeholder="请输入" allowClear />,
    rules: [{ validator: validatePhone, message: '请输入有效的手机号码' }],
  },
  {
    label: '是否删除',
    name: 'isDeleted',
    element: <DeleteStatusSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },
  {
    label: '创建时间',
    name: 'createdAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
