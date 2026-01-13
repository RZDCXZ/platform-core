"use client";

import { formatTime } from "@repo/ts-utils/time";
import { useRouter } from "next/navigation";

import { TableCard } from "@/components/card-container";
import {
  ControlledDataTable,
  type ColumnDef,
} from "@/components/data-table";
import type { AchievementProgress } from "@/features/achievement-progress";
import { generateQueryString } from "@/helpers/search";

interface AchievementProgressesTableProps {
  data: AchievementProgress[];
  total: number;
  pageSize?: number;
  pageIndex?: number;
}

export function AchievementProgressesTable({
  data,
  total,
  pageSize = 20,
  pageIndex = 0,
}: AchievementProgressesTableProps) {
  const router = useRouter();

  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      pageIndex: index,
      pageSize: size,
    });
    router.push(`?${queryString}`);
  };

  const columns: ColumnDef<AchievementProgress>[] = [
    {
      header: "虚拟设备名",
      accessorKey: "virtualDevice.name",
      cell: ({ row }) => {
        return row.original.virtualDevice?.name || "--";
      },
    },
    {
      header: "成就名",
      accessorKey: "achievement.name",
      cell: ({ row }) => {
        return row.original.achievement?.name || "--";
      },
    },
    {
      header: "成就类别",
      accessorKey: "achievementType.name",
      cell: ({ row }) => {
        return row.original.achievementType?.name || "--";
      },
    },
    {
      header: "成就进度",
      accessorKey: "progress",
      cell: ({ row }) => {
        const progress = row.original.progress;
        return progress !== undefined && progress !== null
          ? `${progress}%`
          : "--";
      },
    },
    {
      header: "更新时间",
      accessorKey: "updateAt",
      cell: ({ row }) =>
        row.original.updateAt
          ? formatTime(row.original.updateAt, "YYYY-MM-DD HH:mm:ss")
          : "--",
    },
  ];

  return (
    <TableCard>
      <ControlledDataTable
        columns={columns}
        data={data}
        total={total}
        pageSize={pageSize}
        pageIndex={pageIndex}
        onPageChange={handlePageChange}
        showPagination={true}
        paginationMode="wide"
      />
    </TableCard>
  );
}
