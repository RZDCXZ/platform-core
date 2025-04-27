import { PalUser, Report, ReportStatus } from '@haivivi/pal-sdk-ts';
import { Button, Flex, Popconfirm, Spin } from 'antd';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { DeviceSnProvider } from 'src/features/pms-device';
import { reportStatusTextList, toReportStatusText, toReportStatusValue } from 'src/features/report';
import { ymd } from 'src/lib/lang/time';
import { ExpanReport } from 'src/services';

export const getReportsColumns = ({ onView, search, onRelease }): AdColumnsType<ExpanReport> => {
  return [
    {
      title: '报告 ID',
      dataIndex: 'id',
    },
    {
      title: '报告标题',
      dataIndex: 'title',
    },
    {
      title: '报告副标题',
      dataIndex: 'subtitle',
    },
    {
      title: '时间段',
      dataIndex: 'startAt',
      render: (_value, record: Report) => `${ymd(record.startAt)} 至 ${ymd(record.endAt)}`,
      sorter: true,
      defaultSortOrder: search._sort?.includes('startAt')
        ? (search._sort as String) === 'startAt'
          ? 'ascend'
          : 'descend'
        : 'descend',
    },
    {
      title: '设备',
      dataIndex: 'virtualDevice',
      render: (value) =>
        value && value.deviceSn ? (
          <DeviceSnProvider sn={value.deviceSn}>
            {({ result, loading }) => (
              <Spin spinning={loading}>
                {result ? (
                  <Link to={`/product-mgt/devices/devices-list/${result.id}/info`}>{result.name}</Link>
                ) : (
                  <>--</>
                )}
              </Spin>
            )}
          </DeviceSnProvider>
        ) : (
          <>--</>
        ),
    },
    {
      title: '用户',
      dataIndex: 'user',
      render: (user: PalUser) =>
        user?.nickname ? <Link to={`/pal/users/${user.id}/info`}>{user?.nickname}</Link> : <>--</>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      compute: toReportStatusText,
      rules: [{ required: true, type: 'enum', enum: reportStatusTextList, message: '请填写正确的设备状态' }],
      import: toReportStatusValue,
    },
    {
      title: '操作',
      render: (_: any, record: ExpanReport) => {
        return (
          <Flex gap="small" align="center" wrap="nowrap">
            <Button type="link" onClick={() => onView(record)}>
              查看报告
            </Button>
            <Popconfirm title="是否确认发布？" onConfirm={() => onRelease(record)} okText="确定" cancelText="取消">
              <Button type="link" disabled={record.status !== ReportStatus.GENERATED}>
                发布
              </Button>
            </Popconfirm>
          </Flex>
        );
      },
    },
  ];
};
