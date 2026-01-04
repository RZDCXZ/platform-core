import { TtsModel, Voice } from "@haivivi/pal-sdk-ts";
import { Avatar, Button, Flex, Typography } from "antd";
import { Link } from "react-router-dom";

import defaultPicture from "src/assets/no-image.png";
import { AdColumnsType } from "src/components/antd/ad-table";
import { ymdhms } from "src/lib/lang/time";

import { VoicesSearchValues } from "./voice.list.page";

export const getVoiceColumns = ({
  search,
  onClickDisplayOrder,
}: {
  search: VoicesSearchValues;
  onClickDisplayOrder: (id: string) => void;
}): AdColumnsType<Voice> => [
  {
    title: "声音资源 ID",
    dataIndex: "id",
    width: 120,
    render: (id) => <Link to={`info/${id}`}>{id.slice(-6)}</Link>,
  },
  {
    title: "头像",
    dataIndex: "avatar",
    render: (value, record: Voice) => (
      <Flex wrap="nowrap" align="center" gap="small">
        <Avatar src={value || defaultPicture} shape="circle" alt={record.name} />
      </Flex>
    ),
  },
  {
    title: "声音名称",
    dataIndex: "name",
  },
  {
    title: "声音模型",
    dataIndex: "ttsModel",
    compute: (val: TtsModel) => val?.name || "--",
  },
  {
    title: "参数配置",
    dataIndex: "parameter",
    render: (val) => (
      <Typography.Paragraph style={{ maxWidth: "300px", marginBottom: 0 }} ellipsis={{ rows: 1, tooltip: true }}>
        {val}
      </Typography.Paragraph>
    ),
    compute: (val) => val,
  },
  {
    title: "演示文本",
    dataIndex: "showcase",
    render: (val) => (
      <Typography.Paragraph style={{ maxWidth: "300px", marginBottom: 0 }} ellipsis={{ rows: 1, tooltip: true }}>
        {val}
      </Typography.Paragraph>
    ),
    compute: (val) => val,
  },
  {
    title: "更新时间",
    dataIndex: "updateAt",
    compute: ymdhms,
  },
  {
    title: "排序",
    dataIndex: "displayOrder",
    render: (val, record) => (
      <Button type="link" style={{ padding: 0 }} onClick={() => onClickDisplayOrder(record.id)}>
        {val}
      </Button>
    ),
    sorter: true,
    defaultSortOrder: search?._sort?.includes("displayOrder")
      ? search._sort === "-displayOrder"
        ? "descend"
        : "ascend"
      : null,
  },
];
