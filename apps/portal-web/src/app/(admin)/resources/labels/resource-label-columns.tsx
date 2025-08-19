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
import { SmartTagList } from "@/components/smart-tag-list";
import type { ResourceLabel } from "@/features/resource-label/types";
import { useToast } from "@/hooks/use-toast";

import { updateResourceLabelById } from "./action";
import { CreateResourceLabelSchemaType, editResourceLabelSchema } from "./schema";
import { useResourceLabel } from "./use-resource-label";

const columnHelper = createColumnHelper<ResourceLabel>();

export const useResourceLabelColumns = () => {
  const {
    showDeleteConfirm,
    canDelete,
    resourceLabels
  } = useResourceLabel();
  const toaster = useToast();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  useState<CreateResourceLabelSchemaType | null>(null);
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
      }
    } catch (error) {
      toaster.error("更新失败，请重试");
    }

  };
  return [
    columnHelper.display({
      id: "tagPreview",
      header: "标签效果",
      size: 280,
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <SmartTagList
            tags={[
              {
                value: row.original.id,
                label: row.original.name,
                color: row.original.color,
              },
            ]}
            renderType="tag"
          />
        </div>
      ),
    }),
    columnHelper.accessor("name", {
      header: "标签名",
      size: 280,
      cell: ({ row, table }) => (
        <EditableCellInput
          columnId="name"
          rowIndex={row.index}
          schema={editResourceLabelSchema.shape.name}
          table={table}
          updateField={handleUpdateResourceLabel}
          value={row.original.name}
        />
      ),
    }),
    columnHelper.accessor("key", {
      header: "标签key",
      size: 280,
      cell: ({ row, table }) => (
        <EditableCellInput
          columnId="key"
          rowIndex={row.index}
          schema={editResourceLabelSchema.shape.key}
          table={table}
          updateField={handleUpdateResourceLabel}
          value={row.original.key || ""}
          fieldError={fieldErrors[`${row.index}-key`]}
        />
      ),
    }),
    columnHelper.accessor("description", {
      header: "标签描述",
      size: 376,
      cell: ({ row, table }) => (
        <EditableCellInput
          columnId="description"
          rowIndex={row.index}
          schema={editResourceLabelSchema.shape.description}
          table={table}
          updateField={handleUpdateResourceLabel}
          value={row.original.description || ""}
        />
      ),
    }),
    columnHelper.accessor("color", {
      header: "标签颜色",
      size: 136,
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
          size: 64,
          cell: ({ row }) => {
            const actions: TableAction<ResourceLabel>[] = [
              {
                type: "button",
                label: "删除",
                icon: Trash2,
                handler: () => {
                  showDeleteConfirm(row.original.id);
                },
                className: "text-error hover:text-error",
              },
            ];
            return <TableActions actions={actions} data={row.original} />;
          },
        }),
      ]
      : []),
  ];
};
