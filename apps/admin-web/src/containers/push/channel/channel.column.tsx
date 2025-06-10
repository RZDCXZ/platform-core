import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { Channel, ListChannelQuery, toChannelStatusText, toChannelTypeText } from 'src/features/push/channel';
import { ymdhms } from 'src/lib/lang/time';

export type ListRequest = ListChannelQuery;

export type SearchValues = {
  createAt?: any;
  isDeleted?: boolean;
} & ListRequest;

type ChannelColumnsProps = {
  search: SearchValues;
};

export const getChannelColumns = (props: ChannelColumnsProps): AdColumnsType<Channel> => {
  const { search } = props;
  return [
    {
      title: '渠道 ID',
      dataIndex: 'id',
      render: (id, record) => <Link to={`/push/channels/${record.id}/info`}>{id.slice(-6)}</Link>,
    },
    // {
    //   title: '所属项目',
    //   dataIndex: 'projectId',
    //   render: (id, record) => <Link to={`/push/projects/${record?.project?.id}/info`}>{record?.project?.name}</Link>,
    // },
    {
      title: '渠道类型',
      dataIndex: 'type',
      compute: (value) => toChannelTypeText(value),
    },
    {
      title: '渠道名称',
      dataIndex: 'name',
      render: (val) => val || '--',
    },
    {
      title: '提供商',
      dataIndex: 'providers',
      render: (val) => (val ? val.map((provider) => provider.name).join(', ') : '--'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      compute: (value) => toChannelStatusText(value),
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
