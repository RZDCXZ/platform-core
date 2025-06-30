import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { BooleanSelect } from 'src/features/user-figurine-token';
import { validateMongoId } from 'src/lib/validate';

export const userFigurineTokenSearchItems: SearchFormItem[] = [
  {
    label: 'UFT ID',
    name: 'id',
    element: <Input placeholder="请输入UFT ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的UFT ID' }],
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
    label: '所属用户 ID',
    name: 'owner',
    element: <Input placeholder="请输入所属用户 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的所属用户 ID' }],
  },
  {
    label: '转移目标用户 ID',
    name: 'transferringTo',
    element: <Input placeholder="请输入转移目标用户 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的转移目标用户 ID' }],
  },
  {
    label: '是否可以交易',
    name: 'isTradable',
    element: <BooleanSelect placeholder="请选择是否可以交易" allowClear />,
  },
  {
    label: '是否在交易',
    name: 'transferringTo_exists',
    element: <BooleanSelect placeholder="请选择是否在交易" allowClear />,
  },
  {
    label: '在交易保护期中',
    name: 'isInProtectionPeriod',
    element: <BooleanSelect placeholder="请选择是否在交易保护期中" allowClear />,
  },
  {
    label: '开始转移时间',
    name: 'startTransferAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: '创建时间',
    name: 'createAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
