import { ChatTopic, ListChatTopicsRequest, TunedLLM } from "@haivivi/pal-sdk-ts";
import { Image, Typography } from "antd";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { ymdhms } from "src/lib/lang/time";

export const getChatTopicColumns = ({
  search,
}: {
  search: {
    createAt?: any;
    id?: string;
  } & ListChatTopicsRequest;
}): AdColumnsType<ChatTopic> => [
  {
    title: "聊天主题 ID",
    dataIndex: "id",
    render: (value) => <Link to={`/pal/setting/characters/chat-topics/${value}`}>{value.slice(-6)}</Link>,
  },
  {
    title: "聊天主题头像",
    dataIndex: "avatarUrl",
    render: (value) => (value ? <Image src={value} alt="avatar" width={60} height={60} /> : <div />),
  },
  {
    title: "聊天主题封面图",
    dataIndex: "coverImageUrl",
    render: (value) => (value ? <Image src={value} alt="cover" width={60} height={60} /> : <div />),
  },
  {
    title: "标题",
    dataIndex: "title",
    ellipsis: true,
    render: (value) => (
      <Typography.Paragraph style={{ marginBottom: 0 }} ellipsis={{ rows: 1, tooltip: true }}>
        {value}
      </Typography.Paragraph>
    ),
  },
  {
    title: "副标题",
    dataIndex: "subtitle",
    ellipsis: true,
    render: (value) => (
      <Typography.Paragraph style={{ marginBottom: 0 }} ellipsis={{ rows: 1, tooltip: true }}>
        {value}
      </Typography.Paragraph>
    ),
  },
  {
    title: "虚拟设备数量",
    dataIndex: "virtualDeviceCount",
  },
  {
    title: "提示词",
    dataIndex: "prompt",
    ellipsis: true,
    render: (value) => (
      <Typography.Paragraph style={{ marginBottom: 0 }} ellipsis={{ rows: 1, tooltip: true }}>
        {value}
      </Typography.Paragraph>
    ),
  },
  {
    title: "预训练大模型",
    dataIndex: "tunedLLM",
    ellipsis: true,
    render: (val: TunedLLM) => (
      <Typography.Paragraph style={{ marginBottom: 0 }} ellipsis={{ rows: 1, tooltip: true }}>
        {val?.name || "--"}
      </Typography.Paragraph>
    ),
  },
  {
    title: "创建时间",
    dataIndex: "createAt",
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: search._sort?.includes("createAt")
      ? (search._sort as String) === "createAt"
        ? "ascend"
        : "descend"
      : null,
  },
  {
    title: "更新时间",
    dataIndex: "updateAt",
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: search._sort?.includes("updateAt") ? (search._sort === "updateAt" ? "ascend" : "descend") : null,
  },
];
