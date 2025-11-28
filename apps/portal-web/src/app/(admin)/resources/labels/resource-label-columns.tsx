"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";

import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellInput,
  TableAction,
  TableActions,
  UpdateFieldDto,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { SmartTagList } from "@/components/smart-tag-list";
import type { ResourceLabel } from "@/features/resource-label/types";
import { useToast } from "@/hooks/use-toast";

import { deleteResourceLabelAction, updateResourceLabelById } from "./action";
import {
  CreateResourceLabelSchemaType,
  editResourceLabelSchema,
} from "./schema";
import { useResourceLabel } from "./use-resource-label";

const columnHelper = createColumnHelper<ResourceLabel>();

export const useResourceLabelColumns = () => {
  const { canDelete, resourceLabels } = useResourceLabel();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  useState<CreateResourceLabelSchemaType | null>(null);

  const handleDelete = async (label: ResourceLabel) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除标签 <b>{label.name}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deleteResourceLabelAction(label.id);
          if (response.success) {
            toaster.success("资源标签删除成功");
          } else {
            toaster.error(response.message || "资源标签删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };
  const handleUpdateResourceLabel = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    const resourceLabel = resourceLabels[rowIndex];
    // 清除当前字段的错误
    setFieldErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[`${rowIndex}-${columnId}`];
      return newErrors;
    });
    try {
      const response = await updateResourceLabelById(resourceLabel.id, {
        [columnId]: value,
      });
      if (!response.success) {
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
            toaster.error(response.message || "资源标签更新失败");
          }
        } else {
          toaster.error(response.message || "资源标签更新失败");
        }
      } else {
        toaster.success("标签列表更新成功");
      }
    } catch (error) {
      toaster.error("更新失败，请重试");
    }
  };
  return [
    columnHelper.display({
      id: "tagPreview",
      header: "标签效果",
      meta: {
        fixed: "left",
      },
      cell: ({ row }) => (
        <SmartTagList
          tags={[
            {
              value: row.original.id,
              label: row.original.name,
              color: row.original.color,
            },
          ]}
          renderType="tag"
          preferredWidth={480}
        />
      ),
    }),
    columnHelper.accessor("name", {
      header: "标签名",
      maxSize: 480,
      meta: { inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellInput
          columnId="name"
          rowIndex={row.index}
          schema={editResourceLabelSchema.shape.name}
          table={table}
          updateField={handleUpdateResourceLabel}
          value={row.original.name}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("key", {
      header: "标签key",
      meta: { inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellInput
          columnId="key"
          rowIndex={row.index}
          schema={editResourceLabelSchema.shape.key}
          table={table}
          updateField={handleUpdateResourceLabel}
          value={row.original.key || ""}
          fieldError={fieldErrors[`${row.index}-key`]}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("description", {
      header: "标签描述",
      maxSize: 480,
      meta: { inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellInput
          columnId="description"
          rowIndex={row.index}
          schema={editResourceLabelSchema.shape.description}
          table={table}
          updateField={handleUpdateResourceLabel}
          value={row.original.description || ""}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("color", {
      header: "标签颜色",
      cell: ({ row, table }) => (
        <EditableCellColorPicker
          columnId="color"
          rowIndex={row.index}
          schema={editResourceLabelSchema.shape.color}
          table={table}
          updateField={handleUpdateResourceLabel}
          value={row.original.color || ""}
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
              const actions: TableAction<ResourceLabel>[] = [
                {
                  type: "button",
                  label: "删除",
                  icon: Trash2,
                  handler: () => {
                    handleDelete(row.original);
                  },
                  className: "text-error/70! hover:bg-error/5!",
                },
              ];
              return <TableActions actions={actions} data={row.original} />;
            },
          }),
        ]
      : []),
  ];
};
