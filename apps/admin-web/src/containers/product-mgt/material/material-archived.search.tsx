import { Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { MaterialTypeSelect } from 'src/features/material';
import { validateMongoId } from 'src/lib/validate';

export const materialsArchivedSearchItems: SearchFormItem[] = [
  {
    label: '物料 ID',
    name: 'id',
    element: <Input placeholder="请输入物料 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的物料 ID' }],
  },
  {
    label: '物料分类',
    name: 'type',
    element: <MaterialTypeSelect placeholder="请选择物料分类" allowClear />,
  },
  {
    label: '物料名',
    name: 'name_like',
    element: <Input placeholder="请输入物料名" allowClear />,
  },
  {
    label: '物料号',
    name: 'code',
    element: <Input placeholder="请输入物料号" allowClear />,
  },
];
