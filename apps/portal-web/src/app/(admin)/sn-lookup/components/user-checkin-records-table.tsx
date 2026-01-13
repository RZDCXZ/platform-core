"use client";

import { formatTime } from "@repo/ts-utils/time";
import { useRouter } from "next/navigation";

import { TableCard } from "@/components/card-container";
import {
  ControlledDataTable,
  type ColumnDef,
} from "@/components/data-table";
import type { UserCheckInRecord } from "@/features/user-checkin";
import { generateQueryString } from "@/helpers/search";

interface UserCheckInRecordsTableProps {
  data: UserCheckInRecord[];
  total: number;
  pageSize?: number;
  pageIndex?: number;
}

export function UserCheckInRecordsTable({
  data,
  total,
  pageSize = 20,
  pageIndex = 0,
}: UserCheckInRecordsTableProps) {
  const router = useRouter();

  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      pageIndex: index,
      pageSize: size,
    });
    router.push(`?${queryString}`);
  };

  const columns: ColumnDef<UserCheckInRecord>[] = [
    {
      header: "类型",
      accessorKey: "type",
      cell: ({ row }) => {
        const type = row.original.type;
        return type === "DAILY_APP_CHECK_IN" ? "每日APP打卡" : type;
      },
    },
    {
      header: "客户端",
      accessorKey: "userAgent",
      cell: ({ row }) => row.original.userAgent || "--",
    },
    {
      header: "打卡时间",
      accessorKey: "checkInAt",
      cell: ({ row }) =>
        row.original.checkInAt
          ? formatTime(row.original.checkInAt, "YYYY-MM-DD HH:mm:ss")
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
