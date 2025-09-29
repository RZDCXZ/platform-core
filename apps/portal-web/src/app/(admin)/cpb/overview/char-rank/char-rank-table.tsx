"use client";

import { useMemo } from "react";

import { DataTable, createColumnHelper } from "@/components/data-table";
import TextTruncate from "@/components/text-truncate/text-truncate";
import { Avatar } from "@/components/ui/avatar";
import { CharRankResult } from "@/features/daily-dashboard";

interface CharRankTableProps {
  data: CharRankResult[];
  loading?: boolean;
}

const columnHelper = createColumnHelper<CharRankResult>();

const customColors = [
  "#1E90FF",
  "#FF69B4",
  "#FFFF00",
  "#ADFF2F",
  "#40E0D0",
  "#9370DB",
  "#FFA07A",
  "#20B2AA",
  "#FF6347",
  "#32CD32",
  "#48D1CC",
  "#87CEFA",
  "#DA70D6",
  "#4682B4",
  "#4542B4",
];

export function CharRankTable({
  data,
  loading = false,
}: CharRankTableProps) {
  const columns = useMemo(
    () => [
      columnHelper.accessor("rank", {
        id: "rank",
        header: "排名序号",
        size: 100,
        cell: ({ getValue }) => (
          <span className="font-medium">{getValue()}</span>
        ),
      }),
      columnHelper.accessor("characterName", {
        id: "characterName",
        header: "角色名称",
        size: 330,
        cell: ({ getValue, row }) => {
          const rankIndex = row.original.rank - 1;
          const color = customColors[
            Math.min(rankIndex, customColors.length - 1)
          ];
          return (
            <div className="flex items-center gap-2 min-w-0">
              <Avatar
                className="w-3 h-3"
                style={{ backgroundColor: color }}
              />
              <TextTruncate
                text={getValue()}
                lines={1}
              />
            </div>
          );
        },
      }),
      columnHelper.accessor("deviceNum", {
        id: "deviceNum",
        header: "数量",
        size: 100,
        cell: ({ getValue }) => <span>{getValue()}</span>,
      }),
      columnHelper.accessor("deviceRatio", {
        id: "deviceRatio",
        header: "占比",
        size: 100,
        cell: ({ getValue }) => <span>{Number(getValue()).toFixed(2)}%</span>,
      }),
    ],
    [],
  );

  return (
    <DataTable
      columns={columns}
      data={data}
      loading={loading}
      showPagination={true}
      pageSize={5}
    />
  );
}
