import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import {
  ListDeliveryRecordQuery,
  PushDeliveryRecord,
  toDeliverfyRecordsStatusText,
} from 'src/features/push/delivery-record';
import { ymdhms } from 'src/lib/lang/time';

export type ListRequest = ListDeliveryRecordQuery;

export type SearchValues = {
  createdAt?: any;
  updatedAt?: any;
} & ListRequest;

type DeliveryRecordColumnsProps = {
  search: SearchValues;
};
export const getDeliveryRecordsColumns = (props: DeliveryRecordColumnsProps): AdColumnsType<PushDeliveryRecord> => {
  const { search } = props;
  return [
    {
      title: '投递记录 ID',
      dataIndex: 'id',
      render: (id, record) => <Link to={`/push/delivery-records/${record.id}/info`}>{id.slice(-6)}</Link>,
    },
    // {
    //   title: '所属项目',
    //   dataIndex: 'projectId',
    //   render: (id, record) => <Link to={`/push/projects/${record?.project?.id}/info`}>{record?.project?.name}</Link>,
    // },
    {
      title: '接收用户 ID',
      dataIndex: 'userId',
      render: (id, record) => <Link to={`/pal/users/${record.userId}/info`}>{id?.slice(-6)}</Link>,
    },
    {
      title: '收件人 ID',
      dataIndex: 'recipientId',
      render: (id, record) => <Link to={`/push/recipients/${record.recipientId}/info`}>{id?.slice(-6)}</Link>,
    },
    {
      title: '消息 ID',
      dataIndex: 'messageId',
      render: (id, record) => <Link to={`/push/messages/${record.messageId}/info`}>{id?.slice(-6)}</Link>,
    },
    {
      title: '渠道 ID',
      dataIndex: 'channelId',
      render: (id, record) => <Link to={`/push/channels/${record.channelId}/info`}>{id?.slice(-6)}</Link>,
    },
    {
      title: '提供商 ID',
      dataIndex: 'providerId',
      render: (id, record) => <Link to={`/push/providers/${record.providerId}/info`}>{id?.slice(-6)}</Link>,
    },
    {
      title: '投递状态',
      dataIndex: 'status',
      compute: (value) => toDeliverfyRecordsStatusText(value),
    },
    {
      title: '设备 ID',
      dataIndex: 'deviceId',
      render: (val) => val || '--',
    },
    {
      title: '平台',
      dataIndex: 'platform',
      render: (val) => val || '--',
    },
    {
      title: '提供商消息 ID',
      dataIndex: 'providerMsgId',
      render: (val) => val || '--',
    },
    {
      title: '错误代码',
      dataIndex: 'errorCode',
      render: (val) => val || '--',
    },
    {
      title: '发送时间',
      dataIndex: 'sendAt',
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes('sendAt') ? (search.sort === 'sendAt' ? 'ascend' : 'descend') : null,
    },
    {
      title: '送达时间',
      dataIndex: 'deliveredAt',
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes('deliveredAt')
        ? search.sort === 'deliveredAt'
          ? 'ascend'
          : 'descend'
        : null,
    },
    {
      title: '阅读时间',
      dataIndex: 'readAt',
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes('readAt') ? (search.sort === 'readAt' ? 'ascend' : 'descend') : null,
    },
    {
      title: '重试次数',
      dataIndex: 'retryCount',
      render: (val) => val || '--',
    },
    {
      title: '下次重试时间',
      dataIndex: 'retryAt',
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes('retryAt') ? (search.sort === 'retryAt' ? 'ascend' : 'descend') : null,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes('createdAt')
        ? search.sort === 'createdAt'
          ? 'ascend'
          : 'descend'
        : null,
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes('updatedAt')
        ? search.sort === 'updatedAt'
          ? 'ascend'
          : 'descend'
        : null,
    },
  ];
};
