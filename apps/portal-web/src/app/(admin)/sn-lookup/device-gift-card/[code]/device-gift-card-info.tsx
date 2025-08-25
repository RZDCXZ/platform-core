"use client";

import { maskPhoneNumber } from "@repo/ts-utils/phone";
import { formatTime } from "@repo/ts-utils/time";

import { useSnLookup } from "@/app/(admin)/sn-lookup/use-sn-lookup";
import { NakedCard } from "@/components/card-container";
import { type ColumnDef, DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";

interface DeviceGiftCardInfo {
  campaignName: string | undefined;
  expireAt: Date;
  useAt: Date | undefined;
  phone: string | undefined;
}

interface DeviceGiftCardInfoProps {
  data: DeviceGiftCardInfo[];
}

export function DeviceGiftCardInfo({ data }: DeviceGiftCardInfoProps) {
  const { handleHistoricalSearchAccount, hasViewAccountPermission } =
    useSnLookup();

  const columns: ColumnDef<DeviceGiftCardInfo>[] = [
    {
      header: "促销名",
      accessorKey: "campaignName",
      cell: ({ row }) =>
        row.original.campaignName ? row.original.campaignName : "--",
    },
    {
      header: "兑换截止日期",
      accessorKey: "expireAt",
      cell: ({ row }) =>
        row.original.expireAt
          ? formatTime(row.original.expireAt, "YYYY-MM-DD HH:mm:ss")
          : "--",
    },
    {
      header: "使用时间",
      accessorKey: "useAt",
      cell: ({ row }) =>
        row.original.useAt
          ? formatTime(row.original.useAt, "YYYY-MM-DD HH:mm:ss")
          : "--",
    },
    {
      header: "使用账号",
      accessorKey: "phone",
      cell: ({ row }) => {
        const phone = row.getValue("phone") as string;

        if (!phone) {
          return <span>--</span>;
        }

        if (hasViewAccountPermission) {
          return (
            <Button
              variant="link"
              className="text-primary hover:text-primary/80 cursor-pointer hover:underline"
              onClick={async () => {
                try {
                  await handleHistoricalSearchAccount(phone);
                } catch (err) {
                  console.error("账号检索失败:", err);
                }
              }}
            >
              {maskPhoneNumber(phone)}
            </Button>
          );
        }

        return <span>{maskPhoneNumber(phone)}</span>;
      },
    },
  ];

  return (
    <NakedCard className="h-91 p-0">
      <div>
        <div className="bg-card text-foreground/60 border-border/40 mb-0 border-b px-5 py-4 font-medium">
          设备礼品卡信息
        </div>
        <div className="flex flex-col gap-6 px-5 pt-5">
          <DataTable columns={columns} data={data} showPagination={false} />
        </div>
      </div>
    </NakedCard>
  );
}
