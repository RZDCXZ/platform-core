"use client";

import { formatTime } from "@repo/ts-utils/helpers";
import { PackageOpen } from "lucide-react";

import { type ColumnDef, DataTable } from "@/components/data-table";
import {
  Description,
  DescriptionContent,
  DescriptionTitle,
} from "@/components/description";
import type { FigurineCard } from "@/features/figurine-card";

import { ContentCard } from "./content.card";

function FigurineCard({
  figurineCardInfo,
}: {
  figurineCardInfo: FigurineCard[] | undefined;
}) {
  const columns: ColumnDef<FigurineCard>[] = [
    {
      header: "兑换卡卡号",
      accessorKey: "code",
    },
    {
      header: "小塑像角色名称",
      accessorKey: "figurine.character.name",
    },
    {
      header: "UFT ID",
      accessorKey: "uftId",
    },
    {
      header: "兑换时间",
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
          title="小塑像兑换卡信息"
        />
        {figurineCardInfo?.length ? (
          <DescriptionContent className="flex flex-col gap-6">
            <DataTable
              columns={columns}
              data={figurineCardInfo}
              showPagination={figurineCardInfo.length > 10}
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

export { FigurineCard };
