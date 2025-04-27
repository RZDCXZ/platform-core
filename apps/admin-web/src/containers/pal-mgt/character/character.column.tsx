import { Character, TunedLLM, Voice } from '@haivivi/pal-sdk-ts';
import { DeviceSeries } from '@haivivi/pms-sdk-ts';
import { Avatar, Button, Card, Space, Tag, Typography } from 'antd';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { toCharacterTypeText } from 'src/features/character';

import { CharacterListSearchValues } from './character-list.page';

export const getCharacterColumns = ({
  search,
  onClickDisplayOrder,
  seriesArray,
}: {
  search: CharacterListSearchValues;
  seriesArray: DeviceSeries[];
  onClickDisplayOrder: (id: string) => void;
}): AdColumnsType<Character> => [
  {
    title: '角色 ID',
    dataIndex: 'id',
    width: 100,
    render: (id) => <Link to={id}>{id.slice(-6)}</Link>,
  },
  {
    title: '角色',
    width: '27%',
    dataIndex: 'name',
    fixed: 'left',
    render: (value, character) => (
      <Card.Meta
        avatar={
          <Link to={character?.id}>
            <Avatar src={character?.avatar} alt={character?.avatar} />
          </Link>
        }
        title={value}
        description={
          <Typography.Paragraph
            className="multi-line-text"
            style={{ maxWidth: '400px', marginBottom: 0 }}
            ellipsis={{ rows: 2, tooltip: true }}
          >
            {character?.intro}
          </Typography.Paragraph>
        }
      />
    ),
  },
  {
    title: '类型',
    dataIndex: 'type',
    compute: toCharacterTypeText,
  },
  {
    title: '系列',
    dataIndex: 'series',
    render: (series) => series.join('；'),
  },
  {
    title: '标签',
    dataIndex: 'tags',
    render: (tags) => (
      <Space size={[0, 8]} wrap>
        {tags.map((tag, index: number) => (
          <Tag key={index} color={tag.color}>
            {tag.name}
          </Tag>
        ))}
      </Space>
    ),
  },
  {
    title: '搜索关键字',
    dataIndex: 'keywords',
    render: (val) => val || '--',
  },
  {
    title: '预训练大模型',
    dataIndex: 'tunedLLM',
    render: (val: TunedLLM) => val?.name || '--',
  },
  {
    title: '声音资源',
    dataIndex: 'voice',
    render: (val: Voice) => val?.name || '--',
  },
  {
    title: '绑定虚拟设备数',
    dataIndex: 'deviceNum',
    sorter: true,
    defaultSortOrder: search?._sort?.includes('deviceNum')
      ? search._sort === '-deviceNum'
        ? 'descend'
        : 'ascend'
      : null,
  },
  {
    title: '排序',
    dataIndex: 'displayOrder',
    render: (val, record) => (
      <Button type="link" style={{ padding: 0 }} onClick={() => onClickDisplayOrder(record.id)}>
        {val}
      </Button>
    ),
    sorter: true,
    defaultSortOrder: search?._sort?.includes('displayOrder')
      ? search._sort === '-displayOrder'
        ? 'descend'
        : 'ascend'
      : null,
  },
];
