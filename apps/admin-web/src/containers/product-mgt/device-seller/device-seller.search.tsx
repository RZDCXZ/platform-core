import { Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { validateMongoId } from 'src/lib/validate';

export const deviceSellerSearchItems: SearchFormItem[] = [
  {
    label: '销售渠道 ID',
    name: 'id',
    element: <Input placeholder="请输入销售渠道 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的销售渠道 ID' }],
  },
  {
    label: '销售渠道',
    name: 'sellerName_like',
    element: <Input placeholder="请输入销售渠道名称" allowClear />,
  },
  {
    label: '编号',
    name: 'sellerNo',
    element: <Input placeholder="请输入销售渠道编号" allowClear />,
  },
];
