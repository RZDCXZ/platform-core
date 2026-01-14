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
  UpdateFieldDto,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import type { TtsModel } from "@/features/tts-model";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

import { deleteTtsModelAction, updateTtsModelAction } from "./action";
import { editTtsModelSchema } from "./schema";
import { useTtsModel } from "./use-tts-model";

const columnHelper = createColumnHelper<TtsModel>();

export const useTtsModelColumns = () => {
  const toaster = useToast();
  const router = useRouter();
  const { ttsModels } = useTtsModel();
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
      const ttsModel = ttsModels[rowIndex];
      // 清除当前字段的错误
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`${rowIndex}-${columnId}`];
        return newErrors;
      });
      try {
        const response = await callActionWithIntercept(
          () => updateTtsModelAction(ttsModel.id, { [columnId]: value }),
          { toast: toaster },
        );

        if (!response) return;

        if (response.success) {
          toaster.success("声音模型更新成功");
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
              toaster.error(response.message || "声音模型更新失败");
            }
          } else {
            toaster.error(response.message || "声音模型更新失败");
            router.refresh();
          }
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [toaster, router, ttsModels],
  );

  const handleDelete = useCallback(
    async (ttsModel: TtsModel) => {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除声音模型 <b>{ttsModel.name}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          try {
            const response = await callActionWithIntercept(
              () => deleteTtsModelAction(ttsModel.id),
              { toast: toaster },
            );

            if (!response) return;

            if (response.success) {
              toaster.success("声音模型删除成功");
            } else {
              toaster.error(response.message || "声音模型删除失败");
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
        header: "声音模型名",
        meta: { inlineEditing: true, fixed: "left" },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="name"
            rowIndex={row.index}
            schema={editTtsModelSchema.shape.name}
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
      columnHelper.accessor("vendor", {
        id: "vendor",
        header: "供应商",
        meta: { inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="vendor"
            rowIndex={row.index}
            schema={editTtsModelSchema.shape.vendor}
            table={table}
            updateField={handleUpdate}
            value={cell.getValue()}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
            fieldError={fieldErrors[`${row.index}-vendor`] || null}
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
            schema={editTtsModelSchema.shape.driver}
            table={table}
            title={`声音模型"${row.original.name}"的驱动程序`}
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
            schema={editTtsModelSchema.shape.parameter}
            table={table}
            title={`声音模型"${row.original.name}"的配置参数`}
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
                schema={editTtsModelSchema.shape.secrets}
                table={table}
                title={`声音模型"${row.original.name}"的敏感数据`}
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
        header: "声音模型 ID",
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
              const actions: TableAction<TtsModel>[] = [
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
