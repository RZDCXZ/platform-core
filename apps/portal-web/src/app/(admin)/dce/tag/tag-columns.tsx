"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellInput,
  TableActions,
  type TableAction,
  UpdateFieldDto,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import TextTruncate from "@/components/text-truncate/text-truncate";
import { Badge } from "@/components/ui/badge";
import type { Tag } from "@/features/tag";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

import { deleteTagAction, updateTagAction } from "./action";
import { editTagSchema } from "./schema";
import { useTag } from "./use-tag";

const columnHelper = createColumnHelper<Tag>();

export const useTagColumns = () => {
  const toaster = useToast();
  const router = useRouter();
  const { tags } = useTag();
  const { confirm } = useConfirmDialog();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dce.delete],
  });

  const handleUpdate = useCallback(
    async ({ rowIndex, columnId, value }: UpdateFieldDto) => {
      const tag = tags[rowIndex];
      // 清除当前字段的错误
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`${rowIndex}-${columnId}`];
        return newErrors;
      });
      try {
        const response = await callActionWithIntercept(
          () => updateTagAction(tag.id, { [columnId]: value }),
          { toast: toaster },
        );

        if (!response) return;

        if (response.success) {
          toaster.success("标签更新成功");
        } else {
          if (response.errors) {
            // 设置字段特定的错误
            const fieldKey = `${rowIndex}-${columnId}`;
            const fieldError = response.errors[columnId];
            if (fieldError) {
              setFieldErrors((prev) => ({
                ...prev,
                [fieldKey]: fieldError,
              }));
            } else {
              toaster.error(response.message || "标签更新失败");
            }
          } else {
            toaster.error(response.message || "标签更新失败");
            router.refresh();
          }
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [toaster, router, tags],
  );

  const handleDelete = useCallback(
    async (tag: Tag) => {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除标签 <b>{tag.name}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          try {
            const response = await callActionWithIntercept(
              () => deleteTagAction(tag.id),
              { toast: toaster },
            );

            if (!response) return;

            if (response.success) {
              toaster.success("标签删除成功");
            } else {
              toaster.error(response.message || "标签删除失败");
            }
          } catch {
            toaster.error("删除失败，请重试");
          }
        },
      });
    },
    [confirm, toaster],
  );

  const columns = useMemo(
    () => [
      columnHelper.display({
        id: "tagPreview",
        header: "标签效果",
        meta: {
          fixed: "left",
        },
        cell: ({ row }) => (
          <Badge
            variant="secondary"
            style={{
              color: row.original.color,
              backgroundColor: row.original.color
                ? `${row.original.color}1A`
                : undefined,
            }}
            className="shrink-0 max-w-[480px]"
          >
            <TextTruncate text={row.original.name} lines={1} />
          </Badge>
        ),
      }),
      columnHelper.accessor("name", {
        id: "name",
        header: "标签名",
        meta: { inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="name"
            rowIndex={row.index}
            schema={editTagSchema.shape.name}
            table={table}
            updateField={handleUpdate}
            value={cell.getValue()}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
            fieldError={fieldErrors[`${row.index}-name`] || null}
          />
        ),
      }),
      columnHelper.accessor("color", {
        id: "color",
        header: "标签颜色",
        meta: { inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellColorPicker
            columnId="color"
            rowIndex={row.index}
            schema={editTagSchema.shape.color}
            table={table}
            updateField={handleUpdate}
            value={row.original.color}
          />
        ),
      }),
      ...(canDelete
        ? [
          columnHelper.display({
            id: "actions",
            header: "操作",
            meta: {
              fixed: "right",
            },
            cell: ({ row }) => {
              const actions: TableAction<Tag>[] = [
                {
                  type: "button",
                  label: "删除",
                  icon: Trash2,
                  permissions: [permissions.dce.delete],
                  handler: handleDelete,
                  className: "text-error/70! hover:bg-error/5!",
                },
              ];
              return <TableActions actions={actions} data={row.original} />;
            },
          }),
        ]
        : []),
    ],
    [handleUpdate, handleDelete, canDelete, fieldErrors],
  );

  return columns;
};
