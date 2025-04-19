import { DeviceMfr } from '@haivivi/pms-sdk-ts';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';

export const getDeviceMfrColumns: AdColumnsType<DeviceMfr> = [
  {
    title: '制造商 ID',
    dataIndex: 'id',
    rules: [{ required: true, type: 'string', message: '制造商ID不能为空' }],
    render: (id) => <Link to={`info/${id}`}>{id.slice(-6)}</Link>,
    width: 100,
  },
  {
    title: '制造商名称',
    dataIndex: 'mfrName',
    ellipsis: true,
  },
  {
    title: '制造商编号',
    dataIndex: 'mfrNo',
    ellipsis: true,
  },
];
