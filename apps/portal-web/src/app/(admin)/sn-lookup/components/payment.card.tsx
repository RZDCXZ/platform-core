"use client";

import { formatTime } from "@repo/ts-utils/helpers";
import { PackageOpen } from "lucide-react";

import type { ColumnDef } from "@/components/data-table";
import { DataTable } from "@/components/data-table";
import {
  Description,
  DescriptionContent,
  DescriptionTitle,
} from "@/components/description";
import type { Payment } from "@/features/payments";

import { ContentCard } from "./content.card";

function PaymentCard({ payments }: { payments: Payment[] | undefined }) {
  const columns: ColumnDef<Payment>[] = [
    {
      header: "订单创建时间",
      accessorKey: "createAt",
      cell: ({ row }) =>
        row.original.createAt
          ? formatTime(row.original.createAt, "YYYY-MM-DD HH:mm:ss")
          : "--",
    },
    {
      header: "套餐",
      accessorFn: (row) =>
        row.order?.plan.name || row.subscription?.plan.name || "--",
      cell: ({ getValue }) => getValue(),
    },
    {
      header: "更新后会员日期",
      accessorKey: "data",
      cell: ({ row }) => {
        try {
          const data = row.original.data ?? "{}";
          const expireAt = (
            JSON.parse(data) as {
              expireAtAfterPurchase: string;
            }
          ).expireAtAfterPurchase;
          return expireAt ? formatTime(expireAt, "YYYY-MM-DD HH:mm:ss") : "--";
        } catch {
          return "--";
        }
      },
    },
  ];

  return (
    <ContentCard wide>
      <Description>
        <DescriptionTitle
          className="bg-card text-foreground/60 border-border mb-0 border-b px-5 py-4"
          title="会员变化记录"
        />
        {payments ? (
          <DescriptionContent className="flex flex-col gap-6">
            <DataTable
              columns={columns}
              data={payments}
              showPagination={payments.length > 10}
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

export { PaymentCard };
