import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { DeleteStatusSelect } from 'src/features/push/common';
import { ProjectSelect } from 'src/features/push/project/form';
import { validateMongoId } from 'src/lib/validate';

export const pushDeviceSearchItems: SearchFormItem[] = [
  {
    label: '用户设备 ID',
    name: 'id',
    element: <Input placeholder="请输入用户设备 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的用户设备ID' }],
  },
  {
    label: '所属项目',
    name: 'projectId',
    element: <ProjectSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },
  {
    label: '用户 ID',
    name: 'userId',
    element: <Input placeholder="请输入接收用户 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的用户 ID' }],
  },

  {
    label: '提供商 ID',
    name: 'providerId',
    element: <Input placeholder="请输入提供商 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的提供商 ID' }],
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
