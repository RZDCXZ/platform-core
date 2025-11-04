"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { Eye, Ticket, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { FileThumbnail } from "@/components/file-viewer";
import { FigurineCard } from "@/features/figurine-card/types";
import { permissions } from "@/lib/route";

import { useFigurineCard } from "./use-figurine-card";

const columnHelper = createColumnHelper<FigurineCard>();

export const useFigurineCardColumns = () => {
  const { showFigurineCardDetail, showFigurineCardRedeem } = useFigurineCard();
  return [
    columnHelper.accessor("code", {
      header: "code",
      cell: ({ cell }) => {
        const code = cell.getValue();
        return (
          <span className="font-mono">{code}</span>
        );
      },
    }),
    columnHelper.accessor("figurineAsset", {
      header: "小塑像形象",
      cell: ({ row }) => {
        if (row.original.figurineAsset?.url) {
          return (
            <FileThumbnail
              fileUrl={row.original.figurineAsset.url}
              type={row.original.figurineAsset.mimeType}
            />
          );
        }
        return "--";
      },
    }),
    columnHelper.accessor("figurine.character.name", {
      header: "角色名称",
      cell: ({ cell }) => {
        return cell.getValue() || "--";
      },
    }),
    columnHelper.accessor("useBy", {
      header: "兑换用户",
      cell: ({ row }) => (
        <span className="font-mono">{row.original.useBy || "--"}</span>
      ),
    }),
    columnHelper.accessor("useAt", {
      header: "兑换时间",
      enableSorting: true,
      cell: ({ row }) =>
        row.original?.useAt ? ymdhms(row.original.useAt) : "--",
    }),
    columnHelper.accessor("createAt", {
      header: "创建时间",
      enableSorting: true,
      cell: ({ row }) =>
        row.original?.createAt ? ymdhms(row.original.createAt) : "--",
    }),
    columnHelper.accessor("updateAt", {
      header: "更新时间",
      enableSorting: true,
      cell: ({ row }) =>
        row.original?.updateAt ? ymdhms(row.original.updateAt) : "--",
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      cell: ({ row }) => {
        const actions: TableAction<FigurineCard>[] = [
          {
            type: "button",
            label: "兑换",
            icon: Ticket,
            permissions: [permissions.rcm.figurineCard.redeem],
            hidden: (data) => !!data.useBy,
            handler: (data) => showFigurineCardRedeem(data),
          },
          {
            type: "button",
            label: "详情",
            icon: Eye,
            permissions: [permissions.rcm.figurineCard.view],
            handler: (data) => showFigurineCardDetail(data),
          },
          {
            type: "button",
            label: "删除",
            className: "text-error/70!",
            icon: Trash2,
            permissions: [permissions.rcm.figurineCard.delete],
            handler: () => { },
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};

