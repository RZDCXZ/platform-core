import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ListSMSTemplatesQuery, SMSTemplate, toSMSTemplateTypeText } from 'src/features/push/sms-template';
import { ymdhms } from 'src/lib/lang/time';

export type ListRequest = ListSMSTemplatesQuery;

export type SearchValues = {
  createAt?: any;
  isDeleted?: boolean;
} & ListRequest;

type SMSTemplateColumnsProps = {
  search: SearchValues;
};

export const getSMSTemplateColumns = (props: SMSTemplateColumnsProps): AdColumnsType<SMSTemplate> => {
  const { search } = props;
  return [
    {
      title: '模版 ID',
      dataIndex: 'id',
      render: (id, record) => <Link to={`/push/sms-templates/${record.id}/info`}>{id.slice(-6)}</Link>,
    },
    {
      title: '所属项目',
      dataIndex: '[project,id]',
      render: (_, record) => <Link to={`/push/projects/${record?.project?.id}/info`}>{record?.project?.name}</Link>,
    },
    {
      title: '提供商 ID',
      dataIndex: '[provider,id]',
      render: (_, record) => <Link to={`/push/providers/${record?.provider?.id}/info`}>{record?.provider?.id}</Link>,
    },
    {
      title: '提供商模版 ID',
      dataIndex: 'providerTemplateId',
      render: (val) => val || '--',
    },
    {
      title: '模版名称',
      dataIndex: 'name',
      render: (val) => val || '--',
    },
    {
      title: '模版类型',
      dataIndex: 'type',
      compute: (value) => toSMSTemplateTypeText(value),
    },
    {
      title: '短信签名 ID',
      dataIndex: '[smsSignature,id]',
      render: (_, record) => (
        <Link to={`/push/sms-signatures/${record?.smsSignature?.id}/info`}>{record?.smsSignature?.id.slice(-6)}</Link>
      ),
    },
    {
      title: '是否删除',
      dataIndex: 'deleteAt',
      render: (val) => (val ? '是' : '否'),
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
