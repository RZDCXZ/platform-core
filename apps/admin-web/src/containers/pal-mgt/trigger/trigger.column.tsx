import { TriggerType } from "@haivivi/pal-sdk-ts";
import { Link } from "react-router-dom";

import { toTriggerText } from "src/features/trigger";
import { ymdhms } from "src/lib/lang/time";

export const getTriggerColumns = ({ search }): any => [
  {
    title: "触发器规则 ID",
    dataIndex: "id",
    render: (id) => <Link to={id}>{id.slice(-6)}</Link>,
  },
  {
    title: "触发器规则名称",
    dataIndex: "name",
    compute: (name) => name || "--",
  },
  {
    title: "创建时间",
    dataIndex: "createAt",
    compute: ymdhms,
    sorter: true,
    defaultSortOrder: search?._sort ? (search._sort === "createAt" ? "ascend" : "descend") : null,
  },
  {
    title: "更新时间",
    dataIndex: "updateAt",
    compute: ymdhms,
    sorter: true,
    defaultSortOrder: search?._sort ? (search._sort === "updateAt" ? "ascend" : "descend") : null,
  },
  {
    title: "唯一 KEY",
    dataIndex: "key",
    render: (val) => val || "--",
  },
  {
    title: "类型",
    dataIndex: "type",
    compute: toTriggerText,
  },
  {
    title: "目标 ID",
    dataIndex: "target",
    render: (target, row) => (
      <Link
        to={
          row.type === TriggerType.CHAT_TOPIC
            ? `/pal/setting/characters/chat-topics/${target}/info`
            : `/pal/setting/characters/characters/${target}/info`
        }
      >
        {target}
      </Link>
    ),
  },
];
