"use client";
import { ymdhms } from "@repo/ts-utils/time";
import { FileText } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { FileThumbnail } from "@/components/file-viewer";
import { TextTruncate } from "@/components/text-truncate";
import { FigurineCard } from "@/features/figurine-card";
import { FigurineCardGenRecord } from "@/features/figurine-card-gen-record";
import { permissions } from "@/lib/route";

import { useFigurineCardGenRecord } from "./use-figurine-card-gen-record";

const columnHelper = createColumnHelper<FigurineCardGenRecord>();
const exportColumnHelper = createColumnHelper<FigurineCard>();

export const useFigurineCardGenRecordColumns = () => {
  const { setExportData, setExportVisible } = useFigurineCardGenRecord();
  const handleDownload = (record: FigurineCardGenRecord) => {
    setExportData({
      id: record.id,
      createAt: record.createAt?.toISOString() || "",
    });
    setExportVisible(true);
  };
  return [
    columnHelper.accessor("figurineAsset", {
      header: "小塑像形象",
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
    }),
    columnHelper.accessor("quantity", {
      header: "创建数量",
    }),
    columnHelper.accessor("description", {
      header: "备注",
      maxSize: 480,
      cell: ({ row }) => (
        <TextTruncate text={row.original.description || "--"} lines={1} />
      ),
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
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<FigurineCardGenRecord>[] = [
          {
            type: "button",
            label: "查看结果",
            icon: FileText,
            permissions: [permissions.rcm.figurineCardGenRecord.export],
            handler: handleDownload,
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};

export const useFigurineCardGenRecordExportColumns = () => {
  return [
    exportColumnHelper.accessor("code", {
      header: "F卡 code",
    }),
    exportColumnHelper.accessor("id", {
      header: "F卡 ID",
    }),
  ];
};
