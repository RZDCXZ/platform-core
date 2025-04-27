import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ListPartnerQuery, Partner } from 'src/features/partner';
import { ymdhms } from 'src/lib/lang/time';

export type ListRequest = ListPartnerQuery;

export type SearchValues = {
  createAt?: any;
} & ListRequest;

type PartnerColumnsProps = {
  search: SearchValues;
};

export const getPartnerColumns = (props: PartnerColumnsProps): AdColumnsType<Partner> => {
  const { search } = props;
  return [
    {
      title: '名称',
      dataIndex: 'name',
      render: (name, record) => <Link to={`/portal/partners/${record.id}/info`}>{name}</Link>,
    },
    {
      title: 'Login Ns Key',
      dataIndex: 'loginNsKey',
      render: (val) => val || '--',
    },
    {
      title: 'Login Email Domain',
      dataIndex: 'loginEmailDomain',
      render: (val) => val || '--',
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
