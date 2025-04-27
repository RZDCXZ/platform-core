import { Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { validateMongoId } from 'src/lib/validate';

export const PresetPromptSearchItem: SearchFormItem[] = [
  {
    label: '提示词 ID',
    name: 'id',
    element: <Input placeholder="请输入提示词 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的提示词 ID' }],
  },
  {
    label: '提示词标题',
    name: 'title_like',
    element: <Input placeholder="请输入提示词" allowClear />,
  },
];
