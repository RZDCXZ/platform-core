"use client";
import { ymdhms } from "@repo/ts-utils/time";
import { FileText } from "lucide-react";

import { createColumnHelper, TableAction, TableActions } from "@/components/data-table";
import { FileThumbnail } from "@/components/file-viewer";
import { FigurineCardGenRecord } from "@/features/figurine-card-gen-record";
import { permissions } from "@/lib/route";

const columnHelper = createColumnHelper<FigurineCardGenRecord>();

export const useFigurineCardGenRecordColumns = () => {
  return [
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
    }),
    columnHelper.accessor("quantity", {
      header: "创建数量",
    }),
    columnHelper.accessor("description", {
      header: "备注",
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
        const actions: TableAction<FigurineCardGenRecord>[] = [
          {
            type: "button",
            label: "查看结果",
            icon: FileText,
            permissions: [permissions.rcm.figurineCardGenRecord.export],
            handler: () => {
              // TODO: 实现查看结果功能
            },
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};

