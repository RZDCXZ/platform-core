import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { ListSMSSignaturesQuery, SMSSignature } from "src/features/push/sms-signature";
import { ymdhms } from "src/lib/lang/time";

export type ListRequest = ListSMSSignaturesQuery;

export type SearchValues = {
  createAt?: any;
  isDeleted?: boolean;
} & ListRequest;

type SMSSignatureColumnsProps = {
  search: SearchValues;
};

export const getSMSSignatureColumns = (props: SMSSignatureColumnsProps): AdColumnsType<SMSSignature> => {
  const { search } = props;
  return [
    {
      title: "短信签名 ID",
      dataIndex: "id",
      render: (id, record) => <Link to={`/push/sms-signatures/${record.id}/info`}>{id.slice(-6)}</Link>,
    },
    {
      title: "所属项目",
      dataIndex: "[project,id]",
      render: (_, record) => <Link to={`/push/projects/${record?.project?.id}/info`}>{record?.project?.name}</Link>,
    },
    {
      title: "提供商 ID",
      dataIndex: "[provider,id]",
      render: (_, record) => (
        <Link to={`/push/providers/${record?.provider?.id}/info`}>{record?.provider?.id.slice(-6)}</Link>
      ),
    },
    {
      title: "提供商签名 ID",
      dataIndex: "signatureId",
      render: (val) => val || "--",
    },
    {
      title: "签名名称",
      dataIndex: "name",
      render: (val) => val || "--",
    },
    {
      title: "签名描述",
      dataIndex: "description",
      render: (val) => val || "--",
    },
    {
      title: "是否删除",
      dataIndex: "deleteAt",
      render: (val) => (val ? "是" : "否"),
    },
    {
      title: "创建时间",
      dataIndex: "createAt",
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes("createAt") ? (search.sort === "createAt" ? "ascend" : "descend") : null,
    },
    {
      title: "更新时间",
      dataIndex: "updateAt",
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes("updateAt") ? (search.sort === "updateAt" ? "ascend" : "descend") : null,
    },
  ];
};
