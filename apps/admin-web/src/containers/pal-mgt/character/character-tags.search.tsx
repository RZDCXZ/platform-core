import { Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';

export const CharacterTagsSearchItem: SearchFormItem[] = [
  {
    label: '标签名',
    name: 'name',
    element: <Input placeholder="请输入标签名" allowClear />,
  },
];
