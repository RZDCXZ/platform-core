import { Badge } from "antd";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import {
  ListProviderQuery,
  Provider,
  toChannelTypeText,
  toProviderStatusText,
  toProviderTypeText,
} from "src/features/push/provider";
import { ymdhms } from "src/lib/lang/time";

export type ListRequest = ListProviderQuery;

export type SearchValues = {
  createAt?: any;
  isDeleted?: boolean;
} & ListRequest;

type ProviderColumnsProps = {
  search: SearchValues;
};

export const getProviderColumns = (props: ProviderColumnsProps): AdColumnsType<Provider> => {
  const { search } = props;
  return [
    {
      title: "提供商 ID",
      dataIndex: "id",
      render: (id, record) => <Link to={`/push/providers/${record.id}/info`}>{id.slice(-6)}</Link>,
    },
    {
      title: "所属项目",
      dataIndex: "projectId",
      render: (id, record) => <Link to={`/push/projects/${record?.project?.id}/info`}>{record?.project?.name}</Link>,
    },
    {
      title: "提供商名称",
      dataIndex: "name",
      render: (val) => val || "--",
    },
    {
      title: "提供商类型",
      dataIndex: "type",
      compute: (value) => toProviderTypeText(value),
    },
    {
      title: "渠道类型",
      dataIndex: "channelConfig",
      compute: (value) => {
        const keys = Object.keys(value || {});
        const transformedKeys = keys.map((key) => {
          if (key === "sms") return "SMS";
          if (key === "marketSms") return "MKTSMS";
          if (key === "email") return "EMAIL";
          if (key === "marketEmail") return "MKTEMAIL";
          if (key === "appPush") return "APPPUSH";
          return key;
        });
        return toChannelTypeText(transformedKeys);
      },
    },
    {
      title: "状态",
      dataIndex: "status",
      render: (value) => (
        <div style={{ display: "flex", gap: "8px" }}>
          <Badge status={value === "ENABLED" ? "success" : value === "ERROR" ? "error" : "default"} />
          <div>{toProviderStatusText(value)}</div>
        </div>
      ),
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
