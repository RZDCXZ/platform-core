import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ListMessageQuery, Message, toMessageStatusText } from 'src/features/push/message';
import { ymdhms } from 'src/lib/lang/time';

export type ListRequest = ListMessageQuery;

export type SearchValues = {
  createAt?: any;
  scheduledAt?: any;
  expiresAt?: any;
  isDeleted?: boolean;
} & ListRequest;

type MessageColumnsProps = {
  search: SearchValues;
};

export const getMessageColumns = (props: MessageColumnsProps): AdColumnsType<Message> => {
  const { search } = props;
  return [
    {
      title: '消息 ID',
      dataIndex: 'id',
      render: (id, record) => <Link to={`/push/messages/${record.id}/info`}>{id.slice(-6)}</Link>,
    },
    // {
    //   title: '所属项目',
    //   dataIndex: 'projectId',
    //   render: (id, record) => <Link to={`/push/projects/${record?.project?.id}/info`}>{record?.project?.name}</Link>,
    // },
    {
      title: '消息标签',
      dataIndex: 'tags',
      render: (val) => val.join(', ') || '--',
    },
    {
      title: '消息标题',
      dataIndex: 'title',
      render: (val) => val || '--',
    },
    {
      title: '状态',
      dataIndex: 'status',
      compute: (value) => toMessageStatusText(value),
    },
    {
      title: '是否删除',
      dataIndex: 'deleteAt',
      render: (val) => (val ? '是' : '否'),
    },
    {
      title: '总接收者数',
      dataIndex: ['statusSummary', 'total'],
    },
    {
      title: '发送成功数',
      dataIndex: ['statusSummary', 'sent'],
    },
    {
      title: '送达数',
      dataIndex: ['statusSummary', 'delivered'],
    },
    {
      title: '已读数',
      dataIndex: ['statusSummary', 'read'],
    },
    {
      title: '发送失败数',
      dataIndex: ['statusSummary', 'failed'],
    },
    {
      title: '计划发送时间',
      dataIndex: 'scheduledAt',
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes('scheduledAt')
        ? search.sort === 'scheduledAt'
          ? 'ascend'
          : 'descend'
        : null,
    },
    {
      title: '过期时间',
      dataIndex: 'expiresAt',
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes('expiresAt')
        ? search.sort === 'expiresAt'
          ? 'ascend'
          : 'descend'
        : null,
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
