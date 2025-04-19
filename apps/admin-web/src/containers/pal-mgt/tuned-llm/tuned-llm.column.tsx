import { TunedLLM } from '@haivivi/pal-sdk-ts';
import { Flex } from 'antd';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ymdhms } from 'src/lib/lang/time';

export const getTunedLLMColumns = (): AdColumnsType<TunedLLM> => [
  {
    title: '预训练大模型 ID',
    dataIndex: 'id',
    width: 150,
    render: (id) => <Link to={`info/${id}`}>{id.slice(-6)}</Link>,
  },
  {
    title: '预训练大模型名',
    dataIndex: 'name',
    render: (name, record) => (
      <Flex gap="small" align="center" wrap="nowrap">
        {name}
      </Flex>
    ),
  },
  {
    title: '预训练大模型 key',
    dataIndex: 'key',
  },
  {
    title: '大模型',
    dataIndex: 'llm',
  },
  {
    title: '更新时间',
    dataIndex: 'updateAt',
    compute: ymdhms,
  },
];
