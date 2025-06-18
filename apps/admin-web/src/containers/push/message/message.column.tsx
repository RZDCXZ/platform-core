import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ListMessageQuery, Message, toChannelTypeText, toMessageStatusText } from 'src/features/push/message';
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
    {
      title: '所属项目',
      dataIndex: 'projectId',
      render: (id, record) => <Link to={`/push/projects/${record?.project?.id}/info`}>{record?.project?.name}</Link>,
    },
    {
      title: '消息标题',
      dataIndex: 'title',
      render: (val) => val || '--',
    },
    {
      title: '消息标签',
      dataIndex: 'tags',
      render: (val) => val.join(', ') || '--',
    },
    {
      title: '渠道类型',
      dataIndex: 'channelConfig',
      compute: (value) => {
        if (!value || !Array.isArray(value) || value.length === 0) {
          return '--';
        }
        const transformedKeys = value.map((item) => {
          if (item.channelType === 'sms') return 'SMS';
          if (item.channelType === 'marketSms') return 'MKTSMS';
          return item.channelType;
        });
        return toChannelTypeText(transformedKeys);
      },
    },
    {
      title: '状态',
      dataIndex: 'messageStatus',
      compute: (value, record) => {
        if (record.deleteAt) {
          return '已删除';
        }
        return toMessageStatusText(value);
      },
    },
    {
      title: '是否删除',
      dataIndex: 'deleteAt',
      render: (val) => (val ? '是' : '否'),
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
