"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

import {
  createColumnHelper,
  EditableCellInput,
  EditableCellTextarea,
  TableActions,
  type TableAction,
  type UpdateFieldDto,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import type { TunedLLM } from "@/features/tuned-llm";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

import { deleteTunedLlmModelAction, updateTunedLlmModelAction } from "./action";
import { editTunedLlmModelSchema } from "./schema";
import { useTunedLlmModel } from "./use-tuned-llm-model";

const columnHelper = createColumnHelper<TunedLLM>();

export const useTunedLlmModelColumns = () => {
  const toaster = useToast();
  const router = useRouter();
  const { tunedLlmModels } = useTunedLlmModel();
  const { confirm } = useConfirmDialog();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dce.delete],
  });

  const handleUpdate = useCallback(
    async ({ rowIndex, columnId, value }: UpdateFieldDto): Promise<void> => {
      const tunedLlmModel = tunedLlmModels[rowIndex];
      // 清除当前字段的错误
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`${rowIndex}-${columnId}`];
        return newErrors;
      });
      try {
        const response = await callActionWithIntercept(
          () =>
            updateTunedLlmModelAction(tunedLlmModel.id, { [columnId]: value }),
          { toast: toaster },
        );

        if (!response) return;

        if (response.success) {
          toaster.success("预训练大模型更新成功");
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
              toaster.error(response.message || "预训练大模型更新失败");
            }
          } else {
            toaster.error(response.message || "预训练大模型更新失败");
            router.refresh();
          }
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [toaster, router, tunedLlmModels],
  );

  const handleDelete = useCallback(
    async (tunedLlmModel: TunedLLM) => {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除预训练大模型 <b>{tunedLlmModel.name}</b>
            。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          try {
            const response = await callActionWithIntercept(
              () => deleteTunedLlmModelAction(tunedLlmModel.id),
              { toast: toaster },
            );

            if (!response) return;

            if (response.success) {
              toaster.success("预训练大模型删除成功");
            } else {
              toaster.error(response.message || "预训练大模型删除失败");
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
      columnHelper.accessor("name", {
        id: "name",
        header: "预训练大模型名",
        meta: { inlineEditing: true, fixed: "left" },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="name"
            rowIndex={row.index}
            schema={editTunedLlmModelSchema.shape.name}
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
      columnHelper.accessor("key", {
        id: "key",
        header: "预训练大模型 KEY",
        meta: { inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="key"
            rowIndex={row.index}
            schema={editTunedLlmModelSchema.shape.key}
            table={table}
            updateField={handleUpdate}
            value={cell.getValue()}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
            fieldError={fieldErrors[`${row.index}-key`] || null}
          />
        ),
      }),
      columnHelper.accessor("llm", {
        id: "llm",
        header: "大模型",
        meta: { inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="llm"
            rowIndex={row.index}
            schema={editTunedLlmModelSchema.shape.llm}
            table={table}
            updateField={handleUpdate}
            value={cell.getValue()}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
            fieldError={fieldErrors[`${row.index}-llm`] || null}
          />
        ),
      }),
      columnHelper.accessor("driver", {
        id: "driver",
        header: "驱动程序",
        cell: ({ row, table }) => (
          <EditableCellTextarea
            columnId="driver"
            rowIndex={row.index}
            schema={editTunedLlmModelSchema.shape.driver}
            table={table}
            title={`预训练大模型"${row.original.name}"的驱动程序`}
            updateField={handleUpdate}
            value={row.original.driver}
            editTrigger="button"
            editorProps={{ className: "font-mono" }}
          />
        ),
      }),
      columnHelper.accessor("parameter", {
        id: "parameter",
        header: "配置参数",
        cell: ({ row, table }) => (
          <EditableCellTextarea
            columnId="parameter"
            rowIndex={row.index}
            schema={editTunedLlmModelSchema.shape.parameter}
            table={table}
            title={`预训练大模型"${row.original.name}"的配置参数`}
            updateField={handleUpdate}
            value={row.original.parameter}
            editTrigger="button"
            editorProps={{ className: "font-mono" }}
          />
        ),
      }),
      ...(canEdit
        ? [
            columnHelper.accessor("secrets", {
              id: "secrets",
              header: "敏感数据",
              cell: ({ row, table }) => (
                <EditableCellTextarea
                  columnId="secrets"
                  rowIndex={row.index}
                  schema={editTunedLlmModelSchema.shape.secrets}
                  table={table}
                  title={`预训练大模型"${row.original.name}"的敏感数据`}
                  updateField={handleUpdate}
                  value={row.original.secrets}
                  editTrigger="button"
                  showViewButton={false}
                  hintText="内容已隐藏,如需更新请填写新的内容"
                  editorProps={{ className: "font-mono" }}
                />
              ),
            }),
          ]
        : []),
      columnHelper.accessor("id", {
        id: "id",
        header: "预训练大模型 ID",
        cell: ({ cell }) => (
          <span className="font-mono">{cell.getValue()}</span>
        ),
      }),
      columnHelper.accessor("createAt", {
        id: "createAt",
        header: "创建时间",
        enableSorting: true,
        cell: ({ row }) =>
          row.original?.createAt ? ymdhms(row.original.createAt) : "--",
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
                const actions: TableAction<TunedLLM>[] = [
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
    [handleUpdate, handleDelete, canEdit, canDelete, fieldErrors],
  );

  return columns;
};
