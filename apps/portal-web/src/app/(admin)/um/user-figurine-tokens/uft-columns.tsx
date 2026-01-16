"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { Redo, Eye, PackageOpen, Trash2 } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellDatePicker,
  EditableCellInput,
  TableActions,
  type TableAction,
  type UpdateFieldDto,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { FileThumbnail } from "@/components/file-viewer/file-thumbnail";
import { TextTruncate } from "@/components/text-truncate";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  stateOptions,
  type UserFigurineToken,
} from "@/features/user-figurine-tokens";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

import { deleteUftAction, openUftAction, updateUftAction } from "./action";
import { editUftSchema } from "./schema";
import { TransferUftDialog } from "./transfer-uft-dialog";
import { UftDetailDialog } from "./uft-detail-dialog";
import { useUft } from "./use-uft";

const columnHelper = createColumnHelper<UserFigurineToken>();

function UftActionsCell({ uft }: { uft: UserFigurineToken }) {
  const [showDetail, setShowDetail] = useState(false);
  const [showTransferDialog, setShowTransferDialog] = useState(false);
  const toaster = useToast();
  const { confirm } = useConfirmDialog();

  const handleDelete = () => {
    confirm({
      title: "确认删除",
      description: `确定要删除 UFT "${uft.nickname || uft.id}" 吗？此操作不可撤销。`,
      variant: "destructive",
      onConfirm: async () => {
        const response = await callActionWithIntercept(
          () => deleteUftAction(uft.id),
          { toast: toaster },
        );

        if (!response) return;

        if (response.success) {
          toaster.success("删除成功");
        } else {
          toaster.error(response.message || "删除失败");
        }
      },
    });
  };

  const handleOpen = () => {
    confirm({
      title: "确认开盒",
      description: `确定要开盒 UFT "${uft.nickname || uft.id}" 吗？`,
      variant: "default",
      onConfirm: async () => {
        const response = await callActionWithIntercept(
          () => openUftAction(uft.id),
          { toast: toaster },
        );

        if (!response) return;

        if (response.success) {
          toaster.success("开盒成功");
        } else {
          toaster.error(response.message || "开盒失败");
        }
      },
    });
  };

  const isPending = uft.state === "0.0.10";

  // 转移条件：当前时间 > transferUnlockAt 且没有目标转移用户
  const canTransfer =
    (!uft.transferUnlockAt || new Date() > new Date(uft.transferUnlockAt)) &&
    !uft.transferringTo;

  // 获取不可转移的原因
  const getTransferDisabledReason = () => {
    if (uft.transferUnlockAt && new Date() <= new Date(uft.transferUnlockAt)) {
      return "当前时间<可转移时间，不可进行转移";
    }
    if (uft.transferringTo) {
      return "当前已有目标转移用户，不可进行转移";
    }
    return "";
  };

  const actions: TableAction<UserFigurineToken>[] = [
    {
      type: "button",
      label: "查看",
      icon: Eye,
      handler: () => setShowDetail(true),
    },
    {
      type: "button",
      label: "转移",
      icon: Redo,
      handler: () => setShowTransferDialog(true),
      permissions: [permissions.um.uft.transfer],
      renderAction: !canTransfer
        ? () => (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex">
                <Button
                  aria-label="转移"
                  variant="ghost"
                  size="sm"
                  disabled
                  className="!h-4 cursor-not-allowed !p-0 opacity-50"
                >
                  <Redo size={16} />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>{getTransferDisabledReason()}</TooltipContent>
          </Tooltip>
        )
        : undefined,
    },
    {
      type: "button",
      label: "开盒",
      icon: PackageOpen,
      handler: handleOpen,
      permissions: [permissions.um.uft.open],
      renderAction: !isPending
        ? () => (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex">
                <Button
                  aria-label="开盒"
                  variant="ghost"
                  size="sm"
                  disabled
                  className="!h-4 cursor-not-allowed !p-0 opacity-50"
                >
                  <PackageOpen size={16} />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>仅pending状态可开盒</TooltipContent>
          </Tooltip>
        )
        : undefined,
    },
    {
      type: "button",
      label: "删除",
      icon: Trash2,
      handler: handleDelete,
      permissions: [permissions.um.uft.delete],
      className: "text-error/70! hover:bg-error/5!",
    },
  ];

  return (
    <>
      <TableActions actions={actions} data={uft} />
      <UftDetailDialog
        uft={uft}
        open={showDetail}
        onOpenChange={setShowDetail}
      />
      <TransferUftDialog
        uft={uft}
        open={showTransferDialog}
        onOpenChange={setShowTransferDialog}
      />
    </>
  );
}

export const useUftColumns = () => {
  const { ufts } = useUft();
  const toaster = useToast();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleUpdate = useCallback(
    async ({ rowIndex, columnId, value }: UpdateFieldDto) => {
      const uft = ufts[rowIndex];
      // 清除当前字段的错误
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`${rowIndex}-${columnId}`];
        return newErrors;
      });
      try {
        const response = await callActionWithIntercept(
          () =>
            updateUftAction(uft.id, {
              [columnId]: value,
            }),
          { toast: toaster },
        );

        // 如果返回 null，说明已经被拦截处理了（权限错误或404）
        if (!response) return;

        if (response.success) {
          toaster.success("更新成功");
        } else {
          if (response.errors) {
            const fieldKey = `${rowIndex}-${columnId}`;
            const fieldError = response.errors[columnId];
            if (fieldError) {
              setFieldErrors((prev) => ({
                ...prev,
                [fieldKey]: fieldError,
              }));
            } else {
              toaster.error(response.message || "更新失败");
            }
          } else {
            toaster.error(response.message || "更新失败");
          }
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [ufts, toaster],
  );

  const columns = useMemo(
    () => [
      // 名称
      columnHelper.accessor("nickname", {
        id: "nickname",
        header: "名称",
        meta: { fixed: "left", inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="nickname"
            rowIndex={row.index}
            schema={editUftSchema.shape.nickname}
            table={table}
            updateField={handleUpdate}
            value={cell.getValue() || ""}
            fieldError={fieldErrors[`${row.index}-nickname`]}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
          />
        ),
      }),

      // 状态
      columnHelper.accessor("state", {
        id: "state",
        header: "状态",
        meta: { inlineEditing: true },
        size: 144,
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="state"
            rowIndex={row.index}
            schema={editUftSchema.shape.state}
            table={table}
            updateField={handleUpdate}
            value={row.original.state}
            fieldError={fieldErrors[`${row.index}-state`]}
            editorProps={{
              options: stateOptions,
              placeholder: "请选择状态",
              getLabelByValue: (value: string) =>
                stateOptions.find((opt) => opt.value === value)?.label || value,
            }}
          />
        ),
      }),

      // 小塑像（只读）
      columnHelper.accessor((row) => row.figurine?.name || "", {
        id: "figurine",
        header: "小塑像",
        minSize: 200,
        maxSize: 480,
        cell: ({ row }) => {
          const figurine = row.original.figurine;
          // 如果小塑像被删除，显示提示
          if (!figurine?.name) {
            return (
              <span className="text-muted-foreground">查找不到对应小塑像</span>
            );
          }
          // 展示小塑像形象字段，按优先级获取url
          const imageUrl =
            figurine.figure?.riv?.url ??
            figurine.figure?.mp4?.url ??
            figurine.figure?.gif?.url ??
            figurine.figure?.image?.url;
          return (
            <div className="flex items-center gap-3">
              {imageUrl && (
                <FileThumbnail
                  name={figurine.name || ""}
                  fileUrl={imageUrl}
                  className="size-11 flex-shrink-0"
                  rounded="default"
                />
              )}
              <TextTruncate text={figurine.name} lines={1} />
            </div>
          );
        },
      }),

      // 角色（只读）
      columnHelper.accessor((row) => row.figurine?.character?.name || "", {
        id: "character",
        header: "角色",
        minSize: 200,
        maxSize: 480,
        cell: ({ row }) => {
          const character = row.original.figurine?.character;
          // 如果角色被删除，显示提示
          if (!character?.name) {
            return <span className="text-muted-foreground">查找不到对应角色</span>;
          }
          return (
            <div className="flex items-center gap-3">
              {character.avatar && (
                <FileThumbnail
                  name={character.name}
                  fileUrl={character.avatar}
                  className="size-11 flex-shrink-0"
                  rounded="default"
                />
              )}
              <TextTruncate text={character.name} lines={1} />
            </div>
          );
        },
      }),

      // 所属用户 ID（只读）
      columnHelper.accessor("owner", {
        id: "owner",
        header: "所属用户 ID",
        cell: ({ cell }) => (
          <span className="font-mono text-sm">{cell.getValue() || "--"}</span>
        ),
      }),

      // 转移目标用户 ID（只读）
      columnHelper.accessor("transferringTo", {
        id: "transferringTo",
        header: "转移目标用户 ID",
        cell: ({ cell }) => (
          <span className="font-mono text-sm">{cell.getValue() || "--"}</span>
        ),
      }),

      // 获得时间（可排序，只读）
      columnHelper.accessor(
        (row) => (row.obtainAt ? ymdhms(row.obtainAt) : ""),
        {
          id: "obtainAt",
          header: "获得时间",
          enableSorting: true,
          cell: ({ cell }) => <span>{cell.getValue() || "--"}</span>,
        },
      ),

      // 此后可转移（可编辑）
      columnHelper.accessor(
        (row) => (row.transferUnlockAt ? ymdhms(row.transferUnlockAt) : ""),
        {
          id: "transferUnlockAt",
          header: "此后可转移",
          meta: { inlineEditing: true },
          enableSorting: true,
          size: 208,
          cell: ({ cell, row, table }) => (
            <EditableCellDatePicker
              columnId="transferUnlockAt"
              rowIndex={row.index}
              schema={editUftSchema.shape.transferUnlockAt}
              table={table}
              updateField={handleUpdate}
              value={cell.getValue()}
              editorProps={{
                allowClear: true,
                placeholder: "请选择时间",
                showTime: true,
              }}
            />
          ),
        },
      ),

      // 开始转移时间（可编辑）
      columnHelper.accessor(
        (row) => (row.startTransferAt ? ymdhms(row.startTransferAt) : ""),
        {
          id: "startTransferAt",
          header: "开始转移时间",
          meta: { inlineEditing: true },
          enableSorting: true,
          size: 208,
          cell: ({ cell, row, table }) => (
            <EditableCellDatePicker
              columnId="startTransferAt"
              rowIndex={row.index}
              schema={editUftSchema.shape.startTransferAt}
              table={table}
              updateField={handleUpdate}
              value={cell.getValue()}
              editorProps={{
                allowClear: true,
                placeholder: "请选择时间",
                showTime: true,
              }}
            />
          ),
        },
      ),

      // 此后可取消转移（可编辑）
      columnHelper.accessor(
        (row) => (row.withdrawableAfter ? ymdhms(row.withdrawableAfter) : ""),
        {
          id: "withdrawableAfter",
          header: "此后可取消转移",
          meta: { inlineEditing: true },
          enableSorting: true,
          size: 208,
          cell: ({ cell, row, table }) => (
            <EditableCellDatePicker
              columnId="withdrawableAfter"
              rowIndex={row.index}
              schema={editUftSchema.shape.withdrawableAfter}
              table={table}
              updateField={handleUpdate}
              value={cell.getValue()}
              editorProps={{
                allowClear: true,
                placeholder: "请选择时间",
                showTime: true,
              }}
            />
          ),
        },
      ),

      // 创建时间（可排序，只读）
      columnHelper.accessor(
        (row) => (row.createAt ? ymdhms(row.createAt) : ""),
        {
          id: "createAt",
          header: "创建时间",
          enableSorting: true,
          cell: ({ cell }) => <span>{cell.getValue() || "--"}</span>,
        },
      ),

      // 操作列
      columnHelper.display({
        id: "actions",
        header: "操作",
        meta: { fixed: "right" },
        cell: ({ row }) => <UftActionsCell uft={row.original} />,
      }),
    ],
    [handleUpdate, fieldErrors],
  );

  return columns;
};
