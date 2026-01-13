"use client";

import { getFormattedPhoneNumber } from "@repo/ts-utils/phone";
import { formatTime } from "@repo/ts-utils/time";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable, type ColumnDef } from "@/components/data-table";
import type { GearCheckInRecord } from "@/features/gear-checkin";
import type { User } from "@/features/user";
import { generateQueryString } from "@/helpers/search";
import { routes } from "@/lib/route";

interface GearCheckInRecordWithUser extends GearCheckInRecord {
  user?: User;
}

interface GearCheckInRecordsTableProps {
  data: GearCheckInRecordWithUser[];
  total: number;
  pageSize?: number;
  pageIndex?: number;
  onPageChange?: (pageIndex: number, pageSize: number) => void;
}

export function GearCheckInRecordsTable({
  data,
  total,
  pageSize = 20,
  pageIndex = 0,
}: GearCheckInRecordsTableProps) {
  const router = useRouter();

  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      pageIndex: index,
      pageSize: size,
    });
    router.push(`?${queryString}`);
  };
  const columns: ColumnDef<GearCheckInRecordWithUser>[] = [
    {
      header: "类型",
      accessorKey: "type",
      cell: ({ row }) => {
        const type = row.original.type;
        return type === "DAILY_FIRST_CHAT"
          ? "每日首次聊天"
          : type === "DAILY_CHAT_30MIN"
            ? "每日聊天30分钟"
            : type;
      },
    },
    {
      header: "用户",
      accessorKey: "user",
      cell: ({ row }) => {
        const user = row.original.user;
        if (!user?.phone) {
          return "--";
        }
        const phoneNumber = getFormattedPhoneNumber({
          dialingPrefix: user.dialingPrefix,
          phone: user.phone,
        });
        return (
          <Link
            href={routes.apps.snLookup.account.baseInfo.path(user.id)}
            className="text-primary hover:text-primary/80 hover:underline"
          >
            {phoneNumber}
          </Link>
        );
      },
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
