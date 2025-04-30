import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ListDeviceQuery, PushDevice } from 'src/features/push/device';
import { ymdhms } from 'src/lib/lang/time';

export type ListRequest = ListDeviceQuery;

export type SearchValues = {
  createdAt?: any;
  updatedAt?: any;
  isDeleted?: boolean;
} & ListRequest;

type DeviceColumnsProps = {
  search: SearchValues;
};
export const getDevicesColumns = (props: DeviceColumnsProps): AdColumnsType<PushDevice> => {
  const { search } = props;
  return [
    {
      title: '用户设备 ID',
      dataIndex: 'id',
      render: (id, record) => <Link to={`/push/devices/${record.id}/info`}>{id.slice(-6)}</Link>,
    },
    {
      title: '所属项目',
      dataIndex: 'projectId',
      render: (id, record) => <Link to={`/push/projects/${record.project?.id}/info`}>{record.project?.name}</Link>,
    },
    {
      title: '用户 ID',
      dataIndex: 'userId',
      render: (id, record) => <Link to={`/pal/users/${record.userId}/info`}>{id?.slice(-6)}</Link>,
    },
    {
      title: '提供商 ID',
      dataIndex: 'providerId',
      render: (id, record) => <Link to={`/push/providers/${record.providerId}/info`}>{id?.slice(-6)}</Link>,
    },
    {
      title: '推送令牌',
      dataIndex: 'deviceToken',
      render: (val) => val || '--',
    },
    {
      title: '设备平台',
      dataIndex: 'platform',
      render: (val) => val || '--',
    },
    {
      title: '设备型号类型',
      dataIndex: 'deviceModel',
      render: (val) => val || '--',
    },
    {
      title: '是否删除',
      dataIndex: 'deleteAt',
      render: (val) => (val ? '是' : '否'),
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes('createAt') ? (search.sort === 'createAt' ? 'ascend' : 'descend') : null,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes('updateAt') ? (search.sort === 'updateAt' ? 'ascend' : 'descend') : null,
    },
  ];
};
