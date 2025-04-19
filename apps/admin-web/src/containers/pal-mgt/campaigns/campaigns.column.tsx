import { Campaign } from '@haivivi/pal-sdk-ts';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ymdhms } from 'src/lib/lang/time';

export const CampaignsColumns = (props): AdColumnsType<Campaign> => [
  {
    title: '促销 ID',
    dataIndex: 'id',
    render: (id) => <Link to={`/pal/gtm/campaigns/${id}/info`}>{id.slice(-6)}</Link>,
  },
  {
    title: '促销名',
    dataIndex: 'name',
  },
  {
    title: 'gtm 标记',
    dataIndex: 'gtmLabels',
    compute: (value) => value && value.join(';'),
  },
  {
    title: '套餐',
    dataIndex: 'plan',
    compute: (plan) => plan?.name || '--',
  },
  {
    title: '数量',
    dataIndex: 'freePlan',
    compute: (plan) => plan?.quantity || '--',
  },
  {
    title: '兑换截止日期',
    dataIndex: 'expireAt',
    compute: (value) => ymdhms(value),
    sorter: true,
  },
  {
    title: '创建日期',
    dataIndex: 'createAt',
    compute: (value) => ymdhms(value),
    sorter: true,
    defaultSortOrder: props.search?._sort ? (props.search._sort === 'createAt' ? 'ascend' : 'descend') : null,
  },
];
