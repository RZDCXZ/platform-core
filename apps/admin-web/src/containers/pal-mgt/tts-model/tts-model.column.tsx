import { TtsModel } from '@haivivi/pal-sdk-ts';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ymdhms } from 'src/lib/lang/time';

export const getTTSModelColumns = (): AdColumnsType<TtsModel> => [
  {
    title: '声音模型 ID',
    dataIndex: 'id',
    width: 120,
    render: (id) => <Link to={`info/${id}`}>{id.slice(-6)}</Link>,
  },
  {
    title: '声音模型名',
    dataIndex: 'name',
  },
  {
    title: '供应商',
    dataIndex: 'vendor',
  },
  {
    title: '更新时间',
    dataIndex: 'updateAt',
    compute: ymdhms,
  },
];
