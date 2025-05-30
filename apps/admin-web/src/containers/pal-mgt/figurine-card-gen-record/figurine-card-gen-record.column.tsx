import { FigurineCardGenRecord, ListFigurineRequest } from '@haivivi/pal-sdk-ts';
import { Button, Flex } from 'antd';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { MediaAssetsDisplay } from 'src/components/uploader';
import { ymdhms } from 'src/lib/lang/time';

export const getFigurineCardGenRecordColumns = ({
  search,
}: {
  search: {
    createAt?: any;
    id?: string;
  } & ListFigurineRequest;
}): AdColumnsType<FigurineCardGenRecord> => [
  {
    title: '生成记录 ID',
    dataIndex: 'id',
  },
  {
    title: '数量',
    dataIndex: 'quantity',
  },
  {
    title: '备注',
    dataIndex: 'description',
  },
  {
    title: '小塑像 ID',
    dataIndex: ['figurine', 'id'],
    render: (value, record) => (
      <Link to={`/pal/setting/characters/figurines/${record?.figurine?.id}/info`}>{value.slice(-6)}</Link>
    ),
  },
  {
    title: '小塑像形象',
    dataIndex: ['figurine', 'figure'],
    render: (_, record) => <MediaAssetsDisplay assets={record?.figurine?.figure} showFirstOnly={true} />,
  },
  {
    title: '角色名称',
    dataIndex: ['figurine', 'character', 'name'],
    render: (value, record) => (
      <Link to={`/pal/setting/characters/characters/${record?.figurine?.character?.id}/info`}>{value}</Link>
    ),
  },
  {
    title: '角色头像',
    dataIndex: ['figurine', 'character', 'mediaAssets', 'avatar'],
    render: (_, record) => (
      <MediaAssetsDisplay assets={record?.figurine?.character?.mediaAssets?.avatar} showFirstOnly={true} />
    ),
  },
  {
    title: '创建时间',
    dataIndex: 'createAt',
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: search._sort?.includes('createAt')
      ? (search._sort as String) === 'createAt'
        ? 'ascend'
        : 'descend'
      : null,
  },
  {
    title: '更新时间',
    dataIndex: 'updateAt',
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: search._sort?.includes('updateAt') ? (search._sort === 'updateAt' ? 'ascend' : 'descend') : null,
  },
  {
    title: '操作',
    render: (_, record) => {
      return (
        <Flex gap="small" align="center" wrap="nowrap">
          <Button type="link">下载</Button>
        </Flex>
      );
    },
  },
];
