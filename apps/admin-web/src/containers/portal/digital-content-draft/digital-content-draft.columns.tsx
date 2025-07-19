import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-editable-table';
import {
  DigitalContentDraft,
  ListDigitalContentDraftQuery,
  toDigitalContentDraftStatusText,
  toDigitalContentDraftTypeText,
} from 'src/features/digital-content-draft';
import { ymdhms } from 'src/lib/lang/time';

export type ListDigitalContentDraft = ListDigitalContentDraftQuery;

export type SearchValues = {
  createAt?: any;
} & ListDigitalContentDraft;

type DigitalContentDraftColumnsProps = {
  search: SearchValues;
};

export const getDigitalContentDraftColumns = (
  props: DigitalContentDraftColumnsProps
): AdColumnsType<DigitalContentDraft> => {
  const { search } = props;
  return [
    {
      title: '评审任务 ID',
      dataIndex: 'id',
      render: (id) => <Link to={id}>{id.slice(-6)}</Link>,
    },
    {
      title: '数字内容名称',
      dataIndex: 'title',
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 160,
      compute: (value) => toDigitalContentDraftTypeText(value),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 160,
      compute: (value) => toDigitalContentDraftStatusText(value),
    },
    {
      title: '评审人',
      dataIndex: 'assignTo',
    },

    {
      title: '创建时间',
      dataIndex: 'createAt',
      compute: ymdhms,
      width: 300,
      sorter: true,
      defaultSortOrder: search?.sort ? (search.sort === 'createAt' ? 'ascend' : 'descend') : null,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      compute: ymdhms,
      width: 300,
      sorter: true,
      defaultSortOrder: search?.sort ? (search.sort === 'updateAt' ? 'ascend' : 'descend') : null,
    },
  ];
};
