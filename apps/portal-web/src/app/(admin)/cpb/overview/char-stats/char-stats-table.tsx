"use client";

import { createColumnHelper, DataTable } from "@/components/data-table";
import { TextTruncate } from "@/components/text-truncate";
import { toTypeName } from "@/features/character";
import type { CharStatsWithCharacter } from "@/features/daily-dashboard";

import { useCharStats } from "./use-char-stats";

const columnHelper = createColumnHelper<CharStatsWithCharacter>();

export const columns = [
  columnHelper.accessor("rank", {
    header: "排名序号",
    size: 88,
  }),
  columnHelper.accessor("character.name", {
    header: "角色",
    size: 105,
    cell: ({ row }) => (
      <TextTruncate lines={1} text={row.original.character?.name || "--"} />
    ),
  }),
  columnHelper.accessor(
    (row) => {
      const type = row.character?.type;
      return type ? toTypeName(type) : "--";
    },
    {
      id: "character.type",
      header: "类型",
      size: 84,
    },
  ),
  columnHelper.accessor("dailyConversationCountAgg", {
    header: "每天对话条数",
    size: 138,
    enableSorting: true,
    cell: ({ getValue }) => getValue() ?? "--",
  }),
  columnHelper.accessor("dailyOnlineDevicesAgg", {
    header: "每天在线设备数",
    size: 154,
    enableSorting: true,
    cell: ({ getValue }) => getValue() ?? "--",
  }),
  columnHelper.accessor("dailySessionsPerDeviceAgg", {
    header: "每天每设备对话轮次",
    size: 184,
    enableSorting: true,
    cell: ({ getValue }) => getValue() ?? "--",
  }),
  columnHelper.accessor("dailyHumanWordsAgg", {
    header: "每天人类说话字数",
    size: 168,
    enableSorting: true,
    cell: ({ getValue }) => getValue() ?? "--",
  }),
  columnHelper.accessor("dailyAIWordsAgg", {
    header: "每天AI说话字数",
    size: 152,
    enableSorting: true,
    cell: ({ getValue }) => getValue() ?? "--",
  }),
];

export function CharStatsTable() {
  const { data, loading } = useCharStats();
  return (
    <DataTable
      columns={columns}
      data={data}
      loading={loading}
      showPagination={true}
      className="h-full"
    />
  );
}
