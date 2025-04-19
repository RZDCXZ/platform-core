import { PlanChannel } from '@haivivi/pal-sdk-ts';
import { Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { GtmLabelsSelect } from 'src/features/campaigns';
import { PlanSelect } from 'src/features/plan';
import { validateMongoId } from 'src/lib/validate';

export const campaignsSearchItems: SearchFormItem[] = [
  {
    label: '促销 ID',
    name: 'id',
    element: <Input placeholder="请输入促销 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的促销 ID' }],
  },
  {
    label: '促销名',
    name: 'name_like',
    element: <Input placeholder="请输入标题" allowClear />,
  },
  {
    label: '套餐',
    name: 'planId',
    element: <PlanSelect channels={[PlanChannel.DEVICE_GIFT_CARD]} allowClear placeholder="请选择套餐" />,
  },
  {
    label: 'gtm 标记',
    name: 'gtmLabels',
    element: <GtmLabelsSelect placeholder="请选择gtm 标记" allowClear />,
  },
];
