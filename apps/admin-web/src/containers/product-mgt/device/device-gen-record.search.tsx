import { Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { DeviceMfrSelect } from 'src/features/device-mfr';
import { DeviceSellerSelect } from 'src/features/device-seller';
import { DeviceSeriesSelect } from 'src/features/device-series';

export const genRecordSearchItems: SearchFormItem[] = [
  {
    label: '制造商',
    name: 'mfrId',
    element: <DeviceMfrSelect placeholder="请选择" allowClear />,
  },
  {
    label: '销售渠道',
    name: 'sellerId',
    element: <DeviceSellerSelect placeholder="请选择" allowClear />,
  },
  {
    label: '系列',
    name: 'seriesId',
    element: <DeviceSeriesSelect placeholder="请选择" allowClear />,
  },
  {
    label: 'SKU',
    name: 'sku',
    element: <Input placeholder="请输入SKU" allowClear />,
  },
];
