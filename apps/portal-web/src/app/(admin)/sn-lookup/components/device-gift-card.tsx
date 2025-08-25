"use client";

import { getFormattedPhoneNumber } from "@repo/ts-utils/phone";
import { formatTime } from "@repo/ts-utils/time";
import { PackageOpen } from "lucide-react";

import { DeviceGiftCardExtra } from "@/app/(admin)/sn-lookup/action";
import { useSnLookup } from "@/app/(admin)/sn-lookup/use-sn-lookup";
import { type ColumnDef, DataTable } from "@/components/data-table";
import {
  Description,
  DescriptionContent,
  DescriptionTitle,
} from "@/components/description";
import { PermissionGuard } from "@/components/permission-guard";
import { permissions } from "@/lib/route";

import { ContentCard } from "./content.card";

function DeviceGiftCard({
  deviceGiftCardInfo,
}: {
  deviceGiftCardInfo: DeviceGiftCardExtra[] | undefined;
}) {
  const { handleHistoricalSearchAccount } = useSnLookup();
  const columns: ColumnDef<DeviceGiftCardExtra>[] = [
    {
      header: "卡号",
      accessorKey: "code",
    },
    {
      header: "促销名",
      accessorKey: "plan.name",
    },
    {
      header: "兑换截止日期",
      accessorKey: "campaign.expireAt",
      cell: ({ row }) =>
        formatTime(row.original.campaign.expireAt, "YYYY-MM-DD HH:mm:ss"),
    },
    {
      header: "使用账号",
      cell: ({ row }) =>
        row.original.phone && row.original.phone?.phoneNo ? (
          <PermissionGuard requiredPermissions={[permissions.sn.viewAccount]}>
            <span
              className="text-primary cursor-pointer"
              onClick={() => {
                handleHistoricalSearchAccount(row.original.phone!.phoneNo!);
              }}
            >
              {getFormattedPhoneNumber({
                dialingPrefix: row.original.phone.dialingPrefix,
                phone: row.original.phone.phoneNo,
              })}
            </span>
          </PermissionGuard>
        ) : (
          "--"
        ),
    },
    {
      header: "使用时间",
      accessorKey: "useAt",
      cell: ({ row }) =>
        row.original.useAt
          ? formatTime(row.original.useAt, "YYYY-MM-DD HH:mm:ss")
          : "--",
    },
  ];

  return (
    <ContentCard large>
      <Description>
        <DescriptionTitle
          className="bg-card text-foreground/60 border-border mb-0 border-b px-5 py-4"
          title="设备礼品卡信息"
        />
        {deviceGiftCardInfo?.length ? (
          <DescriptionContent className="flex flex-col gap-6">
            <DataTable
              columns={columns}
              data={deviceGiftCardInfo}
              showPagination={deviceGiftCardInfo.length > 10}
            />
          </DescriptionContent>
        ) : (
          <div className="text-foreground/60 gap-4.5 min-h-50 flex flex-col items-center justify-center">
            <PackageOpen size={24} />
            暂无数据
          </div>
        )}
      </Description>
    </ContentCard>
  );
}

export { DeviceGiftCard };
