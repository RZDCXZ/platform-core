import { VirtualDevice } from '@haivivi/pal-sdk-ts';
import { Spin } from 'antd';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { DistrictLabel, toDistrictLabels } from 'src/features/district';
import { GenderTag } from 'src/features/gender';
import { UserProvider } from 'src/features/pal-user';
import { ymd, ymdhms } from 'src/lib/lang/time';

export const getDeviceColumns = (): AdColumnsType<VirtualDevice> => [
  {
    title: '虚拟设备名',
    dataIndex: 'name',
    render: (name, record) => <Link to={`/pal/virtual-devices/${record.id}/info`}>{name}</Link>,
  },
  {
    title: '用户',
    dataIndex: 'uid',
    render: (uid) => (
      <UserProvider id={uid}>
        {({ result, loading }) => (
          <Spin spinning={loading}>
            {result?.phone ? <Link to={`/pal/users/${result.id}/info`}>{result?.nickname}</Link> : <>--</>}
          </Spin>
        )}
      </UserProvider>
    ),
  },
  {
    title: '用户地区',
    dataIndex: 'uid',
    render: (uid) => (
      <UserProvider id={uid}>
        {({ result, loading }) => (
          <Spin spinning={loading}>
            {result?.registerRegion ? <DistrictLabel value={result.registerRegion} /> : <>--</>}
          </Spin>
        )}
      </UserProvider>
    ),
    compute: (val) => toDistrictLabels(val).join(','),
  },
  {
    title: '儿童姓名',
    dataIndex: ['child', 'name'],
  },
  {
    title: '生日',
    dataIndex: ['child', 'birthday'],
    compute: ymd,
  },
  {
    title: '性别',
    dataIndex: ['child', 'gender'],
    render: (gender) => <GenderTag gender={gender} />,
  },
  {
    title: '推断年龄',
    dataIndex: ['child', 'calcAge'],
  },
  {
    title: '推断性别',
    dataIndex: ['child', 'calcGender'],
    render: (calcGender) => <GenderTag gender={calcGender} />,
  },
  {
    title: 'vd上次使用时间',
    dataIndex: 'lastUsedAt',
    compute: ymdhms,
    sorter: true,
    defaultSortOrder: 'descend',
  },
];
