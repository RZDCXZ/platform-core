import { SortOrder } from 'antd/es/table/interface';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ResourcePolicy } from 'src/features/resource-policy';
import { ymdhms } from 'src/lib/lang/time';

import { ListResourcePolicyRequest } from './resource-policy.list.page';

export const getResourcePolicyColumns = ({
  search,
}: {
  search: {} & ListResourcePolicyRequest;
}): AdColumnsType<ResourcePolicy> => {
  const defaultOrder = (field: string): SortOrder => {
    if (!search.sort) return null;
    if (!search.sort.includes(field)) return null;

    return search.sort === field ? 'ascend' : 'descend';
  };

  return [
    {
      title: '显示名称',
      dataIndex: 'displayName',
      width: 400,
    },
    {
      title: '策略 ID',
      width: 100,
      dataIndex: 'id',
      render: (id) => <Link to={id}>{id.slice(-6)}</Link>,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      width: 200,
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: defaultOrder('createAt'),
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      width: 200,
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: defaultOrder('updateAt'),
    },
    {
      title: '显示顺序',
      dataIndex: 'displayOrder',
      width: 100,
      sorter: true,
      defaultSortOrder: defaultOrder('displayOrder'),
    },
  ];
};
