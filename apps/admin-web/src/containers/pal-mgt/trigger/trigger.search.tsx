import { Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { TriggerSelect } from 'src/features/trigger';
import { validateMongoId } from 'src/lib/validate';

export const TriggerSearchItems: SearchFormItem[] = [
  {
    label: '触发器规则 ID',
    name: 'id',
    element: <Input placeholder="请输入触发器规则 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的 触发器规则 ID' }],
  },
  {
    label: '唯一 KEY',
    name: 'key',
    element: <Input placeholder="请输入唯一 KEY" allowClear />,
  },
  {
    label: '类型',
    name: 'type',
    element: <TriggerSelect placeholder="请选择类型" allowClear />,
  },
  {
    label: '目标',
    name: 'target',
    element: <Input placeholder="请输入目标 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的目标 ID' }],
  },
];
