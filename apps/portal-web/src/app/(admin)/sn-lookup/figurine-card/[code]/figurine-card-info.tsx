"use client";

import { maskPhoneNumber } from "@repo/ts-utils/phone";
import { formatTime } from "@repo/ts-utils/time";

import { useSnLookup } from "@/app/(admin)/sn-lookup/use-sn-lookup";
import { NakedCard } from "@/components/card-container";
import { type ColumnDef, DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";

interface FigurineCardInfo {
  name: string | undefined;
  uftId: string | undefined;
  useAt: Date | undefined;
  phone: string | undefined;
}

interface FigurineCardInfoProps {
  data: FigurineCardInfo[];
}

export function FigurineCardInfo({ data }: FigurineCardInfoProps) {
  const { handleHistoricalSearchAccount, hasViewAccountPermission } =
    useSnLookup();

  const columns: ColumnDef<FigurineCardInfo>[] = [
    {
      header: "小塑像角色名称",
      accessorKey: "name",
      cell: ({ row }) => (row.original.name ? row.original.name : "--"),
    },
    {
      header: "UFT ID",
      accessorKey: "uftId",
      cell: ({ row }) => (row.original.uftId ? row.original.uftId : "--"),
    },
    {
      header: "兑换时间",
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
        <div className="bg-card text-foreground/60 border-border/40 mb-0 border-b px-5 py-4 text-sm font-medium">
          小塑像兑换卡信息
        </div>
        <div className="flex flex-col gap-6 px-5 pt-5">
          <DataTable columns={columns} data={data} showPagination={false} />
        </div>
      </div>
    </NakedCard>
  );
}
