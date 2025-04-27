import { DatePicker } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { CampaignSelect } from 'src/features/campaigns';

export const genSearchItems: SearchFormItem[] = [
  {
    label: '促销名',
    name: 'campaignId',
    element: <CampaignSelect allowClear />,
  },
  {
    label: '创建日期',
    name: 'createAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
