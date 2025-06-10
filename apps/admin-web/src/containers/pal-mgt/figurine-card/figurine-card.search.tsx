import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { BooleanSelect } from 'src/features/figurine-card';
import { validateMongoId } from 'src/lib/validate';

export const figurineCardSearchItems: SearchFormItem[] = [
  {
    label: 'F卡 ID',
    name: 'id',
    element: <Input placeholder="请输入F卡 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的F卡 ID' }],
  },
  {
    label: '小塑像 ID',
    name: 'figurineId',
    element: <Input placeholder="请输入小塑像 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的小塑像 ID' }],
  },
  {
    label: '角色 ID',
    name: 'characterId',
    element: <Input placeholder="请输入角色 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的角色 ID' }],
  },
  {
    label: '是否兑换',
    name: 'useBy_exists',
    element: <BooleanSelect placeholder="请选择是否兑换" allowClear />,
  },
  {
    label: '兑换用户 ID',
    name: 'useBy',
    element: <Input placeholder="兑换用户 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的兑换用户 ID' }],
  },
  {
    label: '创建时间',
    name: 'createAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
