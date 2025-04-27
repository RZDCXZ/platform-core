import { DeviceSeries } from '@haivivi/pms-sdk-ts';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';

export const getDeviceSeriesColumns: AdColumnsType<DeviceSeries> = [
  {
    title: '系列/模型 ID',
    dataIndex: 'id',
    rules: [{ required: true, type: 'string', message: '系列/模型ID不能为空' }],
    render: (id) => <Link to={`info/${id}`}>{id.slice(-6)}</Link>,
    width: 160,
  },
  {
    title: '系列/模型名称',
    dataIndex: 'seriesName',
    ellipsis: true,
  },
  {
    title: '系列/模型编号',
    dataIndex: 'seriesNo',
    ellipsis: true,
  },
  {
    title: '商业单位',
    dataIndex: 'bu',
    ellipsis: true,
  },
];
