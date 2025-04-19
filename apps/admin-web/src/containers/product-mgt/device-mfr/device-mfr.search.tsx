import { Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { validateMongoId } from 'src/lib/validate';

export const deviceMfrSearchItems: SearchFormItem[] = [
  {
    label: '制造商 ID',
    name: 'id',
    element: <Input placeholder="请输入制造商 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的制造商 ID' }],
  },
  {
    label: '制造商',
    name: 'mfrName_like',
    element: <Input placeholder="请输入制造商名称" allowClear />,
  },
  {
    label: '编号',
    name: 'mfrNo',
    element: <Input placeholder="请输入制造商编号" allowClear />,
  },
];
