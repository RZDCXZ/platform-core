import { Device } from '@haivivi/pms-sdk-ts';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import {
  deviceStatusTextList,
  toDeviceStatusText,
  toDeviceStatusValue,
  toDeviceStockStatusText,
} from 'src/features/pms-device';
import { ymdhms } from 'src/lib/lang/time';

export const getDevicesColumns = (): AdColumnsType<Device> => {
  return [
    {
      title: '设备 ID',
      dataIndex: 'id',
      rules: [{ required: true, type: 'string', message: '设备ID不能为空' }],
      render: (id) => <Link to={id}>{id.slice(-6)}</Link>,
      width: 100,
    },
    {
      title: '设备EID',
      dataIndex: 'eid',
      defaultHidden: true,
      import: false,
    },
    {
      title: '设备SN',
      dataIndex: 'sn',
      rules: [{ required: true, type: 'string', message: '设备SN不能为空' }],
    },
    {
      title: 'SKU',
      dataIndex: 'sku',
      rules: [{ required: true, type: 'string', message: '设备SKU不能为空' }],
    },
    {
      title: '制造商',
      dataIndex: ['mfr', 'mfrName'],
    },
    {
      title: '销售渠道',
      dataIndex: ['seller', 'sellerName'],
    },
    {
      title: '系列',
      dataIndex: ['series', 'seriesName'],
    },
    {
      title: '生产批次',
      dataIndex: 'mfrWeek',
    },
    {
      title: '保修天数',
      dataIndex: 'guaranteeDays',
    },
    {
      title: '销售状态',
      dataIndex: 'status',
      compute: toDeviceStatusText,
      rules: [{ required: true, type: 'enum', enum: deviceStatusTextList, message: '请填写正确的销售状态' }],
      import: toDeviceStatusValue,
    },
    {
      title: '设备订单号',
      dataIndex: 'salesOrderNo',
    },
    {
      title: '库存状态',
      dataIndex: ['stockState', 'status'],
      compute: toDeviceStockStatusText,
    },
    {
      title: '激活IP',
      dataIndex: 'activateIp',
      compute(val: string) {
        return val || '--';
      },
    },
    {
      title: '激活时间',
      dataIndex: 'activateAt',
      compute: ymdhms,
    },
    {
      title: '上次连接时间',
      dataIndex: 'lastSeeAt',
      compute: ymdhms,
    },
    {
      title: 'IMEI',
      dataIndex: 'imei',
      ellipsis: true,
      render: (imei) => (imei && imei.length > 0 ? imei.join(', ') : '--'),
    },
  ];
};
