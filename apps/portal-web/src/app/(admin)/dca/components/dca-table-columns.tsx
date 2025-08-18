"use client";

import { Eye, FilePen } from "lucide-react";
import { useCallback } from "react";
import { z } from "zod";

import { updateDigitalContentDraftAction } from "@/app/(admin)/dca/action";
import { useDca } from "@/app/(admin)/dca/context";
import {
  createColumnHelper,
  EditableCellInput,
  TableActions,
  type TableAction,
  type UpdateFieldDto,
} from "@/components/data-table";
import dayjs from "@/dayjs-config";
import {
  type DigitalContentDraft,
  toDigitalContentDraftStatusText,
  toDigitalContentDraftTypeText,
} from "@/features/digital-content-draft";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

const editDigitalContentDraftSchema = z.object({
  title: z.string().min(1, "请输入数字内容名称"),
});

const columnHelper = createColumnHelper<DigitalContentDraft>();

export const useDcaColumns = () => {
  const {
    digitalContentDrafts,
    showAssignTo,
    setSelectedDraft,
    setEditingDraft,
  } = useDca();
  const toaster = useToast();

  const handleUpdateDigitalContentDraft = useCallback(
    async ({ rowIndex, columnId, value }: UpdateFieldDto) => {
      const digitalContentDraft = digitalContentDrafts[rowIndex];
      try {
        await updateDigitalContentDraftAction(digitalContentDraft.id, {
          [columnId]: value,
        });
        toaster.success("数字内容已成功更新");
      } catch (error) {
        toaster.error("更新数字内容失败");
      }
    },
    [digitalContentDrafts, toaster],
  );
  const baseColumns = [
    columnHelper.accessor("title", {
      header: "数字内容名称",
      size: 200,
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="title"
          rowIndex={row.index}
          schema={editDigitalContentDraftSchema.shape.title}
          table={table}
          updateField={handleUpdateDigitalContentDraft}
          value={cell.getValue() || ""}
        />
      ),
    }),
    columnHelper.accessor("audioTrackMetadata.title", {
      header: "文件名称",
      cell: ({ cell }) => {
        const fileName = cell.getValue();
        return <div className="truncate">{fileName || ""}</div>;
      },
    }),
    columnHelper.accessor("audioTrackMetadata.author", {
      header: "作者",
      cell: ({ cell }) => {
        const author = cell.getValue();
        return <div className="truncate">{author || ""}</div>;
      },
    }),
    columnHelper.accessor("type", {
      header: "类型",
      cell: ({ cell }) => {
        const type = cell.getValue();
        const typeText = toDigitalContentDraftTypeText(type);
        return <span>{typeText}</span>;
      },
    }),
    columnHelper.accessor("status", {
      header: "状态",
      cell: ({ cell }) => {
        const status = cell.getValue();
        const statusText = status
          ? toDigitalContentDraftStatusText(status)
          : "";
        return <span>{statusText}</span>;
      },
    }),
  ];

  const assignToColumn = showAssignTo
    ? [
        columnHelper.display({
          id: "assignToUser",
          header: "评审人",
          cell: ({ row }) => {
            const assignToUser = row.original.assignToUser;
            return (
              <div className="truncate">{assignToUser?.username || ""}</div>
            );
          },
        }),
      ]
    : [];

  const finalColumns = [
    columnHelper.display({
      id: "updateAt",
      header: "更新时间",
      cell: ({ row }) => {
        const updateAt = row.original.updateAt;
        return updateAt ? dayjs(updateAt).format("YYYY-MM-DD HH:mm:ss") : "";
      },
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      cell: ({ row }) => {
        const actions: TableAction<DigitalContentDraft>[] = [
          {
            type: "button",
            label: "详情",
            icon: Eye,
            handler: (data) => setSelectedDraft(data),
          },
          {
            type: "button",
            label: "备注",
            icon: FilePen,
            permissions: [permissions.dca.edit],
            handler: (data) => setEditingDraft(data),
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];

  return [...baseColumns, ...assignToColumn, ...finalColumns];
};
