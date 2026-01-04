import { CharRankAggResult } from "@haivivi/pal-sdk-ts";
import { Avatar } from "antd";

import { AdColumnsType } from "src/components/antd/ad-table";

import { customColors } from "./char-rank.page";

export const charRankColumns: AdColumnsType<CharRankAggResult> = [
  {
    title: "排名序号",
    dataIndex: "rank",
    key: "rank",
  },
  {
    title: "角色名称",
    dataIndex: "characterName",
    key: "characterName",
    render: (text, record) => {
      const color = customColors[record.rank - 1] || "#4542B4";
      return (
        <div>
          {color && (
            <Avatar size="small" style={{ backgroundColor: color, width: 10, height: 10, marginRight: 10 }}></Avatar>
          )}
          {text}
        </div>
      );
    },
  },
  {
    title: "数量",
    dataIndex: "deviceNum",
    key: "deviceNum",
  },
  {
    title: "占比",
    dataIndex: "deviceRatio",
    key: "deviceRatio",
    render: (text) => {
      return `${text}%`;
    },
  },
];
