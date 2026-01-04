import { AdColumnsType } from "src/components/antd/ad-table";
import { toCharacterTypeText } from "src/features/character";
import { CharDailyRank } from "src/services";

export const charDailyRankColumns: AdColumnsType<CharDailyRank> = [
  {
    title: "排名序号",
    dataIndex: "rank",
  },
  {
    title: "角色",
    dataIndex: ["character", "name"],
  },
  {
    title: "类型",
    dataIndex: ["character", "type"],
    compute: toCharacterTypeText,
  },
  {
    title: "每天对话条数",
    dataIndex: "dailyConversationCountAgg",
    sorter: true,
    defaultSortOrder: "descend",
  },
  {
    title: "每天在线设备数",
    dataIndex: "dailyOnlineDevicesAgg",
    sorter: true,
  },
  {
    title: "每天每设备对话轮次",
    dataIndex: "dailySessionsPerDeviceAgg",
    sorter: true,
  },
  {
    title: "每天人类说话字数",
    dataIndex: "dailyHumanWordsAgg",
    sorter: true,
  },
  {
    title: "每天AI说话字数",
    dataIndex: "dailyAIWordsAgg",
    sorter: true,
  },
];
