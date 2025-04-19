import { AccessPolicyListResult, ListAccessPolicyRequest } from '@haivivi/pal-sdk-ts';
import { SortOrder } from 'antd/es/table/interface';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ymdhms } from 'src/lib/lang/time';

export const getAccessPolicyColumns = ({
  search,
}: {
  search: {} & ListAccessPolicyRequest;
}): AdColumnsType<AccessPolicyListResult> => {
  const defaultOrder = (field: string): SortOrder => {
    if (!search._sort) return null;
    if (!search._sort.includes(field)) return null;

    return search._sort === field ? 'ascend' : 'descend';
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
