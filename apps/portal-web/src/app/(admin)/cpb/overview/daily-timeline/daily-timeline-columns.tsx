import { createColumnHelper } from "@tanstack/react-table";
import dayjs from "dayjs";

import { DailyTimeline } from "@/features/daily-dashboard";

const exportColumnHelper = createColumnHelper<DailyTimeline>();

export const useDailyTimelineExportColumns = () => {
  return [
    exportColumnHelper.accessor(
      (row) => dayjs(row.cutoffDate).format("MM/DD"),
      {
        id: "cutoffDate",
        header: "日期",
      },
    ),
    exportColumnHelper.accessor("onlineDevicesCount", {
      header: "在线设备数总数",
    }),
    exportColumnHelper.accessor("activatedDevicesCount", {
      header: "激活设备",
    }),
    exportColumnHelper.accessor("onlineRate", {
      header: "设备在线率",
    }),
    exportColumnHelper.accessor("totalActivatedDevices", {
      header: "总激活设备",
    }),
    exportColumnHelper.accessor("averageConversationRounds", {
      header: "每设备平均对话轮次",
    }),
    exportColumnHelper.accessor("humanInputWordsTotal", {
      header: "人类输入字数和",
    }),
    exportColumnHelper.accessor("aiOutputWordsTotal", {
      header: "AI输出字数和",
    }),
  ];
};
