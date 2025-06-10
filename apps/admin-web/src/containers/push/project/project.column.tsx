import { Badge } from 'antd';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ListPushProjectQuery, PushProject, toPushProjectStatusText } from 'src/features/push/project';
import { ymdhms } from 'src/lib/lang/time';

export type ListRequest = ListPushProjectQuery;

export type SearchValues = {
  createAt?: any;
  isDeleted?: boolean;
} & ListRequest;

type ProjectColumnsProps = {
  search: SearchValues;
};

export const getProjectColumns = (props: ProjectColumnsProps): AdColumnsType<PushProject> => {
  const { search } = props;
  return [
    {
      title: '项目 ID',
      dataIndex: 'id',
      render: (id, record) => <Link to={`/push/projects/${record.id}/info`}>{id.slice(-6)}</Link>,
    },
    {
      title: '项目名',
      dataIndex: 'name',
      render: (val) => val || '--',
    },
    {
      title: '图标',
      dataIndex: 'icon',
      render: (value) => (value ? <img src={value} alt="icon" width={20} height={20} /> : <div />),
    },
    {
      title: '项目 KEY',
      dataIndex: 'projectKey',
      render: (val) => val || '--',
    },
    {
      title: '状态',
      dataIndex: 'status',
      render: (value) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <Badge status={value === 'ENABLED' ? 'success' : 'default'} />
          <div>{toPushProjectStatusText(value)}</div>
        </div>
      ),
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
