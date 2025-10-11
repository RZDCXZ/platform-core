"use client";

import { Eye, FilePen, Link, TimerReset } from "lucide-react";
import { z } from "zod";

import { useDca } from "@/app/(admin)/dca/context";
import {
  createColumnHelper,
  EditableCellInput,
  TableActions,
  type TableAction,
  EditableCellCombobox,
} from "@/components/data-table";
import dayjs from "@/dayjs-config";
import {
  type DigitalContentDraft,
  toDigitalContentDraftStatusText,
  toDigitalContentDraftTypeText,
} from "@/features/digital-content-draft";
import { permissions } from "@/lib/route";

const editDigitalContentDraftSchema = z.object({
  title: z.string().min(1, "请输入数字内容名称"),
  tags: z.array(z.string()),
});

const columnHelper = createColumnHelper<DigitalContentDraft>();

export const useDcaColumns = (canReset?: boolean) => {
  const {
    showAssignTo,
    showResetStatusConfirm,
    setSelectedDraft,
    setEditingDraft,
    handleUpdate,
    tagOptions,
    handleCopyLink,
  } = useDca();

  const baseColumns = [
    columnHelper.accessor("title", {
      header: "数字内容名称",
      maxSize: 480,
      meta: { inlineEditing: true },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="title"
          rowIndex={row.index}
          schema={editDigitalContentDraftSchema.shape.title}
          table={table}
          updateField={({ columnId, value }) =>
            handleUpdate(row.original.id, columnId, value)
          }
          value={cell.getValue() || ""}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("audioTrackMetadata.title", {
      header: "文件名称",
      maxSize: 480,
    }),
    columnHelper.accessor("tags", {
      id: "tags",
      header: "标签",
      size: 400,
      meta: { inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="tags"
          editorProps={{
            options: tagOptions,
            classNames: "w-full",
            multiple: true,
            placeholder: "请选择或创建标签",
            searchAble: true,
            createAble: true,
            onCreateOption: async (inputValue) => {
              const value = inputValue.trim();
              if (!value)
                return null as unknown as {
                  value: string;
                  label: string;
                };
              // 如果不存在则添加到选项
              const exists = tagOptions.some(
                (opt: { value: string; label: string }) => opt.value === value,
              );
              if (!exists) {
                tagOptions.push({ value, label: value });
              }
              return { value, label: value };
            },
          }}
          dataFieldName="tags"
          rowIndex={row.index}
          schema={editDigitalContentDraftSchema.shape.tags}
          table={table}
          updateField={({ columnId, value }) =>
            handleUpdate(row.original.id, columnId, value)
          }
          value={row.original.tags || []}
          valueTransformForTable={(value: unknown) =>
            Array.isArray(value)
              ? (value as string[])
              : (value as string[] | null)
          }
        />
      ),
    }),
    columnHelper.accessor("audioTrackMetadata.author", {
      header: "作者",
      maxSize: 480,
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
          maxSize: 480,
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
        const status = row.original.status;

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

        if (canReset && status === "STORED") {
          actions.push({
            type: "button",
            label: "重置状态",
            icon: TimerReset,
            permissions: [permissions.dca.reset],
            handler: (digitalContentDraft: DigitalContentDraft) =>
              showResetStatusConfirm(digitalContentDraft),
          });
        }

        if (status==="STORED") {
          actions.push({
            type: "button",
            label: "复制链接",
            icon: Link,
            permissions: [permissions.dca.view],
            handler: (digitalContentDraft: DigitalContentDraft) => {
              handleCopyLink(digitalContentDraft?.audioTrack?.url);
            }
          });
        }
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];

  return [...baseColumns, ...assignToColumn, ...finalColumns];
};
