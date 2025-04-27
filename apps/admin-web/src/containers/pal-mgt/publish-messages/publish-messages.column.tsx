import { PublishMessage } from '@haivivi/pal-sdk-ts';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { toPublishMessageTypeText } from 'src/features/publish-message';
import { ymdhms } from 'src/lib/lang/time';

export const publishMessageColumns = (props): AdColumnsType<PublishMessage> => [
  {
    title: '通知 ID',
    dataIndex: 'id',
    render: (id) => <Link to={`/pal/messages/publish-messages/${id}/info`}>{id.slice(-6)}</Link>,
  },
  {
    title: '标题',
    dataIndex: 'title',
  },
  {
    title: '副标题',
    dataIndex: 'subtitle',
  },
  {
    title: '类型',
    dataIndex: 'type',
    compute: (value) => toPublishMessageTypeText(value),
  },
  {
    title: '创建时间',
    dataIndex: 'createAt',
    compute: (value) => ymdhms(value),
    sorter: true,
    defaultSortOrder: props.search?._sort ? (props.search._sort === 'createAt' ? 'ascend' : 'descend') : null,
  },
];
