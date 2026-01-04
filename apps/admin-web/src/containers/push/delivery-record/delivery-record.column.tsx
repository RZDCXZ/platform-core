import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import {
  ListDeliveryRecordQuery,
  PushDeliveryRecord,
  toDeliverfyRecordsStatusText,
} from "src/features/push/delivery-record";
import { toMessageChannelLable } from "src/features/push/message";
import { ymdhms } from "src/lib/lang/time";

export type ListRequest = ListDeliveryRecordQuery;

export type SearchValues = {
  createdAt?: any;
} & ListRequest;

type DeliveryRecordColumnsProps = {
  search: SearchValues;
};
export const getDeliveryRecordsColumns = (props: DeliveryRecordColumnsProps): AdColumnsType<PushDeliveryRecord> => {
  const { search } = props;
  return [
    {
      title: "投递记录 ID",
      dataIndex: "id",
      render: (id, record) => <Link to={`/push/delivery-records/${record.id}/info`}>{id.slice(-6)}</Link>,
    },
    {
      title: "所属项目",
      dataIndex: "project",
      render: (_, record) => <Link to={`/push/projects/${record?.project?.id}/info`}>{record?.project?.name}</Link>,
    },
    {
      title: "接收用户 ID",
      dataIndex: "userId",
    },
    {
      title: "收件人 ID",
      dataIndex: "recipient",
      render: (_, record) => (
        <Link to={`/push/recipients/${record.recipient?.id}/info`}>{record.recipient?.id?.slice(-6)}</Link>
      ),
    },
    {
      title: "消息 ID",
      dataIndex: "message",
      render: (_, record) => (
        <Link to={`/push/messages/${record.message?.id}/info`}>{record.message?.id?.slice(-6)}</Link>
      ),
    },
    {
      title: "渠道类型",
      dataIndex: "channelType",
      compute: (value) => {
        console.log("channelType-------", value);
        if (!value) {
          return "--";
        }
        return toMessageChannelLable(value);
      },
    },
    {
      title: "语言",
      dataIndex: "message",
      render: (_, record) => {
        if (record.message?.channelConfig && record.message.channelConfig.length > 0) {
          const languages = record.message.channelConfig
            .map((config) => config.language)
            .filter((lang) => lang)
            .join(", ");
          return languages || "--";
        }
        return "--";
      },
    },
    {
      title: "提供商 ID",
      dataIndex: "provider",
      render: (_, record) => (
        <Link to={`/push/providers/${record.provider?.id}/info`}>{record.provider?.id?.slice(-6)}</Link>
      ),
    },
    {
      title: "投递状态",
      dataIndex: "status",
      compute: (value) => toDeliverfyRecordsStatusText(value),
    },
    {
      title: "提供商消息 ID",
      dataIndex: "providerMsgId",
      render: (val) => val || "--",
    },
    {
      title: "错误代码",
      dataIndex: "errorCode",
      render: (val) => val || "--",
    },
    {
      title: "发送时间",
      dataIndex: "sendAt",
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes("sendAt") ? (search.sort === "sendAt" ? "ascend" : "descend") : null,
    },
    {
      title: "送达时间",
      dataIndex: "deliveredAt",
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes("deliveredAt")
        ? search.sort === "deliveredAt"
          ? "ascend"
          : "descend"
        : null,
    },
    {
      title: "阅读时间",
      dataIndex: "readAt",
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes("readAt") ? (search.sort === "readAt" ? "ascend" : "descend") : null,
    },
    {
      title: "重试次数",
      dataIndex: "retryCount",
      render: (val) => val || "--",
    },
    {
      title: "下次重试时间",
      dataIndex: "retryAt",
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes("retryAt") ? (search.sort === "retryAt" ? "ascend" : "descend") : null,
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
      dataIndex: "updatedAt",
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?.sort?.includes("updatedAt")
        ? search.sort === "updateAt"
          ? "ascend"
          : "descend"
        : null,
    },
  ];
};
