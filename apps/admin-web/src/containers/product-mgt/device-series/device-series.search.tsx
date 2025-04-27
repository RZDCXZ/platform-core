import { Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { validateMongoId } from 'src/lib/validate';

export const deviceSeriesSearchItems: SearchFormItem[] = [
  {
    label: '系列/模型 ID',
    name: 'id',
    element: <Input placeholder="请输入系列/模型 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的系列/模型 ID' }],
  },
  {
    label: '系列/模型',
    name: 'seriesName_like',
    element: <Input placeholder="请输入系列/模型名称" allowClear />,
  },
  {
    label: '编号',
    name: 'seriesNo',
    element: <Input placeholder="请输入系列/模型编号" allowClear />,
  },
  {
    label: '商业单位',
    name: 'bu',
    element: <Input placeholder="请输入商业单位" allowClear />,
  },
];
