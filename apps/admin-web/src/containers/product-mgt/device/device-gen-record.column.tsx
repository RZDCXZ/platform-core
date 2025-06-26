import { DeviceGenRecord, DeviceGenRecordStatus } from '@haivivi/pms-sdk-ts';
import { Button } from 'antd';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { toDeviceStatusText } from 'src/features/pms-device';
import { ymdhms } from 'src/lib/lang/time';

export const downloadColoumns = [
  { title: '设备ID', dataIndex: 'id' },
  { title: '设备EID', dataIndex: 'eid' },
  { title: '设备SN', dataIndex: 'sn' },
  { title: 'SKU', dataIndex: 'sku' },
  { title: '制造商', dataIndex: ['mfr', 'mfrName'] },
  { title: '销售渠道', dataIndex: ['seller', 'sellerName'] },
  { title: '系列', dataIndex: ['series', 'seriesName'] },
  { title: '生产批次', dataIndex: 'mfrWeek' },
  { title: '状态', dataIndex: 'status', compute: (status) => toDeviceStatusText(status) },
  { title: '状态变更说明', dataIndex: 'statUpdDesc' },
];

export const getDeviceGenRecordsColumns = (props): AdColumnsType<DeviceGenRecord> => {
  return [
    {
      title: '批量生成记录 ID',
      dataIndex: 'id',
    },
    {
      title: '制造商',
      dataIndex: 'mfr',
      compute: (mfr) => mfr.mfrName,
    },
    {
      title: '销售渠道',
      dataIndex: 'seller',
      compute: (seller) => seller.sellerName,
    },
    {
      title: '系列',
      dataIndex: 'series',
      compute: (series) => series?.seriesName,
    },
    {
      title: '生产批次',
      dataIndex: 'mfrWeek',
    },
    {
      title: 'SKU',
      dataIndex: 'sku',
    },
    {
      title: '生产数量',
      dataIndex: 'quantity',
    },
    {
      title: '保修天数',
      dataIndex: 'guaranteeDays',
    },
    {
      title: '创建日期',
      dataIndex: 'createAt',
      compute: (value) => ymdhms(value),
      sorter: true,
      defaultSortOrder: props.search?._sort ? (props.search._sort === 'createAt' ? 'ascend' : 'descend') : null,
    },
    {
      title: '操作',
      key: 'action',
      render: (text, record) => {
        const { status } = record;

        switch (status) {
          case DeviceGenRecordStatus.DOING:
            return '生成中';
          case DeviceGenRecordStatus.DONE:
            return (
              <Button
                type="link"
                style={{
                  padding: 0,
                }}
                onClick={() => {
                  props.download?.(record.id, record.createAt, record.quantity);
                }}
              >
                下载表格
              </Button>
            );
          case DeviceGenRecordStatus.ERROR:
            return '生成失败';
          default:
            return '--';
        }
      },
    },
  ];
};
