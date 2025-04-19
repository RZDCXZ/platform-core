import { ListUserCheckInRecordsRequest, UserCheckInRecord } from '@haivivi/pal-sdk-ts';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { toUserCheckInRecordTypeText } from 'src/features/user-checkin';
import { ymdhms } from 'src/lib/lang/time';

export const userCheckInColumns = ({
  search,
}: {
  search: {
    checkInAt?: any;
  } & ListUserCheckInRecordsRequest;
}): AdColumnsType<UserCheckInRecord> => [
  {
    title: '记录ID',
    dataIndex: 'id',
    render: (value) => value && <Link to={`/pal/membership/user-checkin/${value}/info`}>{value?.slice(-6)}</Link>,
  },
  {
    title: '用户',
    dataIndex: 'userId',
    render: (value) => <Link to={`/pal/users/${value}/info`}>{value?.slice(-6)}</Link>,
  },
  {
    title: '类型',
    dataIndex: 'type',
    compute: (value) => toUserCheckInRecordTypeText(value),
  },
  {
    title: '打卡时间',
    dataIndex: 'checkInAt',
    compute: ymdhms,
    sorter: true,
    defaultSortOrder: search._sort?.includes('checkInAt')
      ? (search._sort as String) === 'checkInAt'
        ? 'ascend'
        : 'descend'
      : null,
  },
  {
    title: '用户来源',
    dataIndex: 'userScope',
  },
  {
    title: '客户端',
    dataIndex: 'userAgent',
  },
  {
    title: '打卡IP',
    dataIndex: 'checkInIp',
  },
  {
    title: '创建时间',
    dataIndex: 'createAt',
    compute: ymdhms,
    sorter: true,
    defaultSortOrder: search._sort?.includes('createAt')
      ? (search._sort as String) === 'createAt'
        ? 'ascend'
        : 'descend'
      : null,
  },
  {
    title: '更新时间',
    dataIndex: 'updateAt',
    compute: ymdhms,
    sorter: true,
    defaultSortOrder: search._sort?.includes('updateAt')
      ? (search._sort as String) === 'updateAt'
        ? 'ascend'
        : 'descend'
      : null,
  },
];
