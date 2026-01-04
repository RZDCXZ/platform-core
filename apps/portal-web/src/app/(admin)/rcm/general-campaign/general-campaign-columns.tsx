"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { Info, Trash2 } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellDatePicker,
  EditableCellInput,
  TableActions,
  UpdateFieldDto,
  type TableAction,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { type GeneralCampaign } from "@/features/general-campaign";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";
import { cn } from "@/lib/utils";

import {
  deleteGeneralCampaignAction,
  listGiftCardByGeneralCampaignId,
  updateGeneralCampaignAction,
} from "./action";
import { editGeneralCampaignSchema } from "./schema";
import { useGeneralCampaign } from "./use-general-campaign";

const columnHelper = createColumnHelper<GeneralCampaign>();

export const useGeneralCampaignColumns = () => {
  const { planOptions, gtmLabelOptions, generalCampaigns } =
    useGeneralCampaign();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // 检查删除权限
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.rcm.generalCampaign.delete],
  });

  const handleUpdate = useCallback(
    async ({ rowIndex, columnId, value }: UpdateFieldDto) => {
      const generalCampaign = generalCampaigns[rowIndex];
      // 清除当前字段的错误
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`${rowIndex}-${columnId}`];
        return newErrors;
      });
      try {
        const response = await updateGeneralCampaignAction(generalCampaign.id, {
          [columnId]: value,
        });
        if (response.success) {
          toaster.success("促销更新成功");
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
              toaster.error(response.message || "促销列表更新失败");
            }
          } else {
            toaster.error(response.message || "促销更新失败");
          }
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [generalCampaigns, toaster],
  );

  const handleDelete = useCallback(
    async (generalCampaign: GeneralCampaign) => {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除促销 <b>{generalCampaign.name}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          try {
            // 检查是否可以删除
            const gc = await listGiftCardByGeneralCampaignId(
              generalCampaign.id,
            );
            const canDelete = gc.data?.result.length === 0;

            if (!canDelete) {
              toaster.error("促销下已有通用礼品卡，不可删除");
              return;
            }

            // 执行删除
            const response = await deleteGeneralCampaignAction(
              generalCampaign.id,
            );
            if (response.success) {
              toaster.success("促销删除成功");
            } else {
              toaster.error(response.message || "促销删除失败");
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
      // 促销名
      columnHelper.accessor("name", {
        id: "name",
        header: "促销名",
        meta: { fixed: "left", inlineEditing: true },
        cell: ({ cell, row, table }) => {
          // 检查套餐是否被删除
          const planExists = planOptions.some(
            (item) => item.value === row.original.freePlan.id,
          );
          const infoIcon = !planExists ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Info
                  className="text-foreground shrink-0 cursor-pointer"
                  size={14}
                />
              </TooltipTrigger>
              <TooltipContent>
                <p>该促销的套餐已被删除</p>
              </TooltipContent>
            </Tooltip>
          ) : null;

          return (
            <EditableCellInput
              columnId="name"
              rowIndex={row.index}
              schema={editGeneralCampaignSchema.shape.name}
              table={table}
              updateField={handleUpdate}
              value={cell.getValue()}
              fieldError={fieldErrors[`${row.index}-name`]}
              className={!planExists ? "text-destructive" : ""}
              displaySuffix={infoIcon}
              editorProps={{
                classNames: {
                  input: cn(
                    "field-sizing-content",
                    !planExists && "text-destructive",
                  ),
                },
              }}
            />
          );
        },
      }),

      // GTM标记
      columnHelper.accessor((row) => (row.gtmLabels || []).join(","), {
        id: "gtmLabels",
        header: "GTM标记",
        meta: { inlineEditing: true },
        size: 400,
        cell: ({ row, table }) => {
          return (
            <EditableCellCombobox
              columnId="gtmLabels"
              rowIndex={row.index}
              schema={editGeneralCampaignSchema.shape.gtmLabels}
              table={table}
              updateField={handleUpdate}
              value={row.original.gtmLabels || []}
              editorProps={{
                options: gtmLabelOptions,
                multiple: true,
                searchAble: true,
                createAble: true,
                allowClear: true,
                placeholder: "请选择GTM标记",
              }}
              renderType="tag"
            />
          );
        },
      }),

      // 套餐
      columnHelper.accessor(
        (row) =>
          planOptions.find((item) => item.value === row.freePlan.id)?.label ||
          "",
        {
          id: "planId",
          header: "套餐",
          meta: { inlineEditing: true },
          size: 400,
          cell: ({ row, table }) => {
            // 如果套餐被删除，在 planOptions 中找不到，则显示为空
            const planExists = planOptions.some(
              (item) => item.value === row.original.freePlan.id,
            );
            return (
              <EditableCellCombobox
                columnId="planId"
                rowIndex={row.index}
                schema={editGeneralCampaignSchema.shape.planId}
                table={table}
                updateField={handleUpdate}
                value={planExists ? row.original.freePlan.id : ""}
                fieldError={fieldErrors[`${row.index}-planId`]}
                valueTransformForTable={(value) => {
                  // 找到对应的 plan 对象
                  const selectedPlan = planOptions.find(
                    (opt) => opt.value === value,
                  );
                  return {
                    id: value,
                    name: selectedPlan?.label || "",
                  };
                }}
                dataFieldName="freePlan"
                editorProps={{
                  options: planOptions,
                  searchAble: true,
                  placeholder: "请选择套餐",
                }}
              />
            );
          },
        },
      ),

      // 数量
      columnHelper.accessor((row) => row.freePlan.quantity, {
        id: "quantity",
        header: "数量",
        meta: { inlineEditing: true },
        size: 120,
        cell: ({ row, table }) => (
          <EditableCellInput
            columnId="quantity"
            rowIndex={row.index}
            schema={editGeneralCampaignSchema.shape.quantity}
            table={table}
            updateField={handleUpdate}
            value={row.original.freePlan.quantity}
            dataFieldName="freePlan"
            valueTransformForTable={(value) => ({
              id: row.original.freePlan.id,
              quantity: value,
            })}
            editorProps={{ classNames: { wrapper: "w-[120px]" } }}
            onlyNumber
          />
        ),
      }),

      // 兑换截止时间
      columnHelper.accessor(
        (row) => (row.expireAt ? ymdhms(row.expireAt) : ""),
        {
          id: "expireAt",
          header: "兑换截止时间",
          meta: { inlineEditing: true },
          size: 210,
          enableSorting: true,
          cell: ({ cell, row, table }) => (
            <EditableCellDatePicker
              columnId="expireAt"
              rowIndex={row.index}
              schema={editGeneralCampaignSchema.shape.expireAt}
              table={table}
              updateField={handleUpdate}
              value={cell.getValue()}
              editorProps={{
                allowClear: false,
                placeholder: "请选择时间",
                showTime: true,
              }}
            />
          ),
        },
      ),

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
                const actions: TableAction<GeneralCampaign>[] = [
                  {
                    type: "button",
                    label: "删除",
                    icon: Trash2,
                    permissions: [permissions.rcm.generalCampaign.delete],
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
      canDelete,
      gtmLabelOptions,
      planOptions,
      handleDelete,
      handleUpdate,
      fieldErrors,
    ],
  );

  return columns;
};
