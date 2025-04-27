import { Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { validateMongoId } from 'src/lib/validate';

export const productSearchItems: SearchFormItem[] = [
  {
    label: '商品 ID',
    name: 'id',
    element: <Input placeholder="请输入商品 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的商品 ID' }],
  },
  {
    label: '商品名',
    name: 'name_like',
    element: <Input placeholder="请输入商品名" allowClear />,
  },
  {
    label: 'SKU',
    name: 'sku',
    element: <Input placeholder="请输入SKU" allowClear />,
  },
  {
    label: 'SPU',
    name: 'spu',
    element: <Input placeholder="请输入SPU" allowClear />,
  },
  {
    label: '物料号',
    name: 'code',
    element: <Input placeholder="请输入物料号" allowClear />,
  },
  {
    label: '型号',
    name: 'model',
    element: <Input placeholder="请输入型号" allowClear />,
  },
  {
    label: '条形编码',
    name: 'barcode',
    element: <Input placeholder="请输入条形编码" allowClear />,
  },
];
