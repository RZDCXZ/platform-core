"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { Eye, Ticket, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { FileThumbnail } from "@/components/file-viewer";
import { FigurineCard } from "@/features/figurine-card/types";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { deleteFigurineCardAction } from "./action";
import { useFigurineCard } from "./use-figurine-card";

const columnHelper = createColumnHelper<FigurineCard>();

export const useFigurineCardColumns = () => {
  const { showFigurineCardDetail, showFigurineCardRedeem } = useFigurineCard();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();
  const handleDelete = async (figurineCard: FigurineCard) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除 F 卡 <b>{figurineCard.code}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deleteFigurineCardAction(figurineCard.id);
          if (response.success) {
            toaster.success("F 卡删除成功");
          } else {
            toaster.error(response.message || "F 卡删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };
  return [
    columnHelper.accessor("code", {
      header: "code",
      cell: ({ cell }) => {
        const code = cell.getValue();
        return <span className="font-mono">{code}</span>;
      },
    }),
    columnHelper.accessor((row) => row.figurine?.name || "", {
      id: "figurineAsset",
      header: "小塑像形象",
      meta: {
        exportHeader: "小塑像名称",
      },
      cell: ({ row }) => {
        if (row.original.figurineAsset?.url) {
          return (
            <FileThumbnail
              key={row.original.id}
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
    columnHelper.accessor((row) => (row.useAt ? ymdhms(row.useAt) : ""), {
      id: "useAt",
      header: "兑换时间",
      enableSorting: true,
      cell: ({ row }) =>
        row.original?.useAt ? ymdhms(row.original.useAt) : "--",
    }),
    columnHelper.accessor((row) => (row.createAt ? ymdhms(row.createAt) : ""), {
      id: "createAt",
      header: "创建时间",
      enableSorting: true,
      cell: ({ row }) =>
        row.original?.createAt ? ymdhms(row.original.createAt) : "--",
    }),
    columnHelper.accessor((row) => (row.updateAt ? ymdhms(row.updateAt) : ""), {
      id: "updateAt",
      header: "更新时间",
      enableSorting: true,
      cell: ({ row }) =>
        row.original?.updateAt ? ymdhms(row.original.updateAt) : "--",
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: {
        fixed: "right",
      },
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
            label: "查看",
            icon: Eye,
            permissions: [permissions.rcm.figurineCard.view],
            handler: (data) => showFigurineCardDetail(data),
          },
          {
            type: "button",
            label: "删除",
            className: "text-error/70! hover:bg-error/5!",
            icon: Trash2,
            permissions: [permissions.rcm.figurineCard.delete],
            hidden: (data) => !!data.useBy,
            handler: handleDelete,
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
