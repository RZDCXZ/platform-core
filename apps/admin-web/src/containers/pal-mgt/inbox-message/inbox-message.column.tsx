import { InboxMessage } from '@haivivi/pal-sdk-ts';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { toInboxMessageStatusText } from 'src/features/inbox-message';
import { toPublishMessageTypeText } from 'src/features/publish-message';
import { ymdhms } from 'src/lib/lang/time';

export const inboxMessageColumns = (props): AdColumnsType<InboxMessage> => {
  return [
    {
      title: '站内信ID',
      dataIndex: 'id',
      render: (value) => <Link to={`/pal/messages/inbox-messages/${value}/info`}>{value.slice(-6)}</Link>,
    },
    {
      title: '标题',
      dataIndex: 'title',
    },
    {
      title: '收件人ID',
      dataIndex: 'uid',
      render: (value) => <Link to={`/pal/users/${value}/info`}>{value.slice(-6)}</Link>,
    },
    {
      title: '类型',
      dataIndex: 'type',
      compute: toPublishMessageTypeText,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: props.search?._sort ? (props.search._sort === 'createAt' ? 'ascend' : 'descend') : null,
    },
    {
      title: '状态',
      dataIndex: 'status',
      compute: toInboxMessageStatusText,
    },
  ];
};
