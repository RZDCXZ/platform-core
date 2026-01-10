"use client";

import { Trash2 } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellInput,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { Series } from "@/features/series";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

import { deleteSeriesAction, updateSeriesAction } from "./action";
import { editSeriesSchema } from "./schema";
import { useSeries } from "./use-series";

const columnHelper = createColumnHelper<Series>();

export const useSeriesColumns = () => {
  const toaster = useToast();
  const { confirm } = useConfirmDialog();
  const { firmwareDepotOptions, firmwareVersionOptions } =
    useSeries();

  // 检查删除权限
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dcpam.series.delete],
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleUpdate = useCallback(
    async (id: string, columnId: string, value: unknown) => {
      // 清除当前字段的错误
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`${id}-${columnId}`];
        return newErrors;
      });
      const updateDto = columnId === "depot"
        ? {
          depot: value as string,
          firmwareMin: null as unknown as string,
          firmwareEdge: null as unknown as string,
        }
        : { [columnId]: value };
      try {
        const res = await callActionWithIntercept(
          () => updateSeriesAction(id, updateDto),
          { toast: toaster },
        );

        if (!res) return;
        if (res.success) {
          toaster.success("设备系列编号更新成功");
        } else if (res.errors) {
          const errorMessages = Object.values(res.errors);
          const errorMessage = errorMessages[0] || "设备系列编号更新失败";
          toaster.error(errorMessage);
          // 设置字段特定的错误
          Object.keys(res.errors).forEach((field) => {
            const fieldKey = `${id}-${field}`;
            const fieldError = res.errors?.[field];
            if (fieldError) {
              setFieldErrors((prev) => ({
                ...prev,
                [fieldKey]: fieldError,
              }));
            }
          });
        } else {
          toaster.error(res.message || "设备系列编号更新失败");
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [toaster],
  );

  const handleDelete = useCallback(
    async (toDelete: Series) => {
      try {
        await confirm({
          title: "确认删除",
          description: (
            <div>
              您即将删除设备系列编号 <b>{toDelete.seriesCode}</b>。您确定要继续吗？
            </div>
          ),
          onConfirm: async () => {
            const response = await callActionWithIntercept(
              () => deleteSeriesAction(toDelete.id),
              { toast: toaster },
            );

            if (!response) return;

            if (response.success) {
              toaster.success("设备系列编号删除成功");
            } else {
              toaster.error(response.message || "设备系列编号删除失败");
            }
          },
        });
      } catch {
        toaster.error("删除失败，请重试");
      }
    },
    [toaster, confirm],
  );

  const columns = useMemo(
    () => [
      columnHelper.accessor("seriesCode", {
        id: "seriesCode",
        header: "设备系列编号",
        meta: { inlineEditing: true, fixed: "left" },
        cell: ({ row, table }) => (
          <EditableCellInput
            columnId="seriesCode"
            rowIndex={row.index}
            table={table}
            schema={editSeriesSchema.shape.seriesCode}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={row.original.seriesCode}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
            fieldError={fieldErrors[`${row.original.id}-seriesCode`]}
            onlyNumber
          />
        ),
      }),
      columnHelper.accessor("depot", {
        id: "depot",
        header: "固件仓库",
        meta: { inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="depot"
            rowIndex={row.index}
            table={table}
            schema={editSeriesSchema.shape.depot}
            updateField={({ columnId, value }) => {
              table.options.meta?.updateData(row.index, "firmwareMin", null);
              table.options.meta?.updateData(row.index, "firmwareEdge", null);
              handleUpdate(row.original.id, columnId, value);
            }}
            value={row.original.depot}
            editorProps={{
              options: firmwareDepotOptions,
              classNames: "w-full",
              multiple: false,
              placeholder: "请选择",
              searchAble: true,
              renderValue: () => row.original.depot,
            }}
            fieldError={fieldErrors[`${row.original.id}-depot`]}
          />
        ),
      }),
      columnHelper.accessor("firmwareMin", {
        id: "firmwareMin",
        header: "最小支持版本",
        meta: { inlineEditing: true },
        cell: ({ row, table }) => {
          return (
            <EditableCellCombobox
              columnId="firmwareMin"
              rowIndex={row.index}
              table={table}
              schema={editSeriesSchema.shape.firmwareMin}
              updateField={({ columnId, value }) =>
                handleUpdate(row.original.id, columnId, value)
              }
              valueTransForm={(value) => (value === "" ? null : value)}
              value={row.original.firmwareMin || ""}
              editorProps={{
                options: firmwareVersionOptions(row.original.depot) || [],
                classNames: "w-full",
                multiple: false,
                placeholder: "请选择",
                searchAble: true,
                allowClear: true,
              }}
              fieldError={fieldErrors[`${row.original.id}-firmwareMin`]}
            />
          );
        },
      }),
      columnHelper.accessor("firmwareEdge", {
        id: "firmwareEdge",
        header: "边缘版本",
        meta: { inlineEditing: true },
        cell: ({ row, table }) => {
          return (
            <EditableCellCombobox
              columnId="firmwareEdge"
              rowIndex={row.index}
              table={table}
              schema={editSeriesSchema.shape.firmwareEdge}
              updateField={({ columnId, value }) =>
                handleUpdate(row.original.id, columnId, value)
              }
              valueTransForm={(value) => (value === "" ? null : value)}
              value={row.original.firmwareEdge || ""}
              editorProps={{
                options: firmwareVersionOptions(row.original.depot) || [],
                classNames: "w-full",
                multiple: false,
                placeholder: "请选择",
                searchAble: true,
                allowClear: true,
              }}
              fieldError={fieldErrors[`${row.original.id}-firmwareEdge`]}
            />
          );
        },
      }),

      // 操作列
      ...(canDelete
        ? [
          columnHelper.display({
            id: "actions",
            header: "操作",
            meta: {
              fixed: "right",
            },
            cell: ({ row }) => {
              const actions: TableAction<Series>[] = [
                {
                  type: "button",
                  label: "删除",
                  icon: Trash2,
                  permissions: [permissions.dcpam.series.delete],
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
    [
      handleUpdate,
      canDelete,
      handleDelete,
      firmwareDepotOptions,
      fieldErrors,
      firmwareVersionOptions,
    ],
  );
  return columns;
};

