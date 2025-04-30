import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ListRecipientQuery } from 'src/features/push/recipient';
import { Recipient } from 'src/features/push/recipient/types';
import { ymdhms } from 'src/lib/lang/time';

export type ListRequest = ListRecipientQuery;

export type SearchValues = {
  createdAt?: any;
  updatedAt?: any;
  isDeleted?: boolean;
} & ListRequest;

type RecipientColumnsProps = {
  search: SearchValues;
};
export const getRecipientsColumns = (props: RecipientColumnsProps): AdColumnsType<Recipient> => {
  const { search } = props;
  return [
    {
      title: '收件人 ID',
      dataIndex: 'id',
      render: (id, record) => <Link to={`/push/recipients/${record.id}/info`}>{id.slice(-6)}</Link>,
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
      title: '电子邮箱',
      dataIndex: 'email',
      render: (val) => val || '--',
    },
    {
      title: '手机号码',
      dataIndex: 'phone',
      render: (val) => val || '--',
    },
    {
      title: '主要语言',
      dataIndex: 'language',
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
