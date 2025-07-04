import { ListMiitLicensesRequest, MIITLicense } from '@haivivi/pms-sdk-ts';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ymdhms } from 'src/lib/lang/time';

export const getMIITLicensesColumns = ({
  search,
}: {
  search?: ListMiitLicensesRequest;
} = {}): AdColumnsType<MIITLicense> => {
  return [
    {
      title: '入网许可ID',
      dataIndex: 'id',
      render: (id) => <Link to={id}>{id.slice(-6)}</Link>,
      width: 120,
    },
    {
      title: 'IMEI',
      dataIndex: 'imei',
    },
    {
      title: '入网许可号',
      dataIndex: 'licenseNumber',
    },
    {
      title: '型号',
      dataIndex: 'model',
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      key: 'createAt',
      sorter: true,
      defaultSortOrder: search?._sort?.includes('createAt')
        ? search._sort === 'createAt'
          ? 'ascend'
          : 'descend'
        : null,
      compute: ymdhms,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      key: 'updateAt',
      sorter: true,
      defaultSortOrder: search?._sort?.includes('updateAt')
        ? search._sort === 'updateAt'
          ? 'ascend'
          : 'descend'
        : null,
      compute: ymdhms,
    },
  ];
};
