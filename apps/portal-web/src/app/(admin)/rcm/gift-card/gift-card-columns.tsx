"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { Eye, Info, Ticket, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";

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
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Campaign } from "@/features/campaign";
import { toGiftCardText } from "@/features/gift-card";
import { GiftCard, GiftCardCreateType } from "@/features/gift-card/type";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { deleteGiftCardAction, updateGiftCardAction } from "./action";
import { editGiftCardSchema } from "./schema";
import { useGiftCard } from "./use-gift-card";

const columnHelper = createColumnHelper<GiftCard>();

// 判断通用促销的套餐是否已被删除
const isGeneralCampaignPlanDeleted = (
  campaignId: string | number,
  campaigns: Array<Campaign>,
  planOptions: Array<{ label: string; value: string }>,
): boolean => {
  const campaign = campaigns.find((c) => c.id === campaignId);
  if (!campaign || planOptions.length === 0) return false;
  return !planOptions.some((plan) => plan.value === campaign.freePlan.id);
};

// 创建通用促销下拉选项的辅助函数
const createGeneralCampaignEditorProps = (
  campaignOptions: Array<{ label: string; value: string }>,
  campaigns: Array<Campaign>,
  planOptions: Array<{ label: string; value: string }>,
  currentCampaign: Campaign,
) => {
  const currentCampaignId = currentCampaign.id;
  // 获取促销名称
  const getCampaignName = (value: string | number): string => {
    const campaign = campaigns.find((c) => c.id === value) || currentCampaign;
    const option = campaignOptions.find((opt) => opt.value === value);
    return campaign?.name || option?.label || String(value);
  };

  return {
    options: campaignOptions
      .map((opt) => ({
        ...opt,
        color: isGeneralCampaignPlanDeleted(opt.value, campaigns, planOptions)
          ? "text-destructive"
          : undefined,
      }))
      .filter((opt) => {
        const deleted = isGeneralCampaignPlanDeleted(
          opt.value,
          campaigns,
          planOptions,
        );
        return !deleted || opt.value === currentCampaignId;
      }),
    searchAble: true,
    placeholder: "请选择促销",
    renderOption: (option: { label: string; color?: string }) => (
      <span
        className={
          option.color === "text-destructive" ? "text-destructive" : ""
        }
      >
        {option.label}
      </span>
    ),
    renderValue: (value: string | number) => {
      const campaignName = getCampaignName(value);
      const deleted = isGeneralCampaignPlanDeleted(
        value,
        campaigns,
        planOptions,
      );

      return (
        <div className="flex min-w-0 items-center gap-1.5">
          <span className={`truncate ${deleted ? "text-destructive" : ""}`}>
            {campaignName}
          </span>
          {deleted && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="shrink-0" size={14} />
              </TooltipTrigger>
              <TooltipContent>
                <p>该促销的套餐已被删除</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      );
    },
  };
};

export const useGiftCardColumns = () => {
  const {
    showGiftCardDetail,
    showGiftCardRedeem,
    generalCampaignOptions,
    tagOptions,
    mfrOptions,
    sellerOptions,
    mfrs,
    sellers,
    giftCards,
    planOptions,
    generalCampaigns,
  } = useGiftCard();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const { hasPermission: canDisable } = usePermission({
    requiredPermissions: [permissions.rcm.giftCard.disable],
  });

  const handleDelete = async (giftCard: GiftCard) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除通用礼品卡 <b>{giftCard.code}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deleteGiftCardAction(giftCard.id);
          if (response.success) {
            toaster.success("通用礼品卡删除成功");
          } else {
            toaster.error(response.message || "通用礼品卡删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

  const handleUpdate = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    const giftCard = giftCards[rowIndex];
    // 清除当前字段的错误
    setFieldErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[`${rowIndex}-${columnId}`];
      return newErrors;
    });
    try {
      const response = await updateGiftCardAction(giftCard.id, {
        [columnId]: value,
      });
      if (response.success) {
        toaster.success("通用礼品卡更新成功");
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
            toaster.error(response.message || "通用礼品卡更新失败");
          }
        } else {
          toaster.error(response.message || "通用礼品卡更新失败");
        }
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  const handleToggleActive = useCallback(
    async (giftCardId: string, isActive: boolean) => {
      try {
        const response = await updateGiftCardAction(giftCardId, {
          isActive,
        });
        if (response.success) {
          toaster.success(isActive ? "已解除禁用" : "已禁用");
        } else {
          toaster.error(response.message || "操作失败");
        }
      } catch {
        toaster.error("操作失败，请重试");
      }
    },
    [toaster],
  );

  return [
    columnHelper.accessor("code", {
      id: "code",
      header: "code",
      meta: { inlineEditing: true, fixed: "left" },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="code"
          rowIndex={row.index}
          schema={editGiftCardSchema.shape.code}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue()}
          fieldError={fieldErrors[`${row.index}-code`]}
          className="font-mono"
          disableEdit={
            !!row.original.useAt ||
            row.original.createType === GiftCardCreateType.BATCH
          }
          maxWidth={200}
          editorProps={{
            classNames: {
              input: "field-sizing-content font-mono",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor((row) => row.generalCampaign.name || "--", {
      id: "generalCampaignId",
      header: "促销名",
      meta: { inlineEditing: true },
      size: 400,
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="generalCampaignId"
          rowIndex={row.index}
          schema={editGiftCardSchema.shape.generalCampaignId}
          table={table}
          updateField={handleUpdate}
          value={row.original.generalCampaign.id}
          disableEdit={!!row.original.useAt}
          fieldError={fieldErrors[`${row.index}-generalCampaignId`]}
          valueTransformForTable={(value) => {
            // 找到对应的 campaign 对象
            const selectedCampaign = generalCampaignOptions.find(
              (opt) => opt.value === value,
            );
            return {
              id: value,
              name: selectedCampaign?.label || "",
            };
          }}
          dataFieldName="generalCampaign"
          editorProps={createGeneralCampaignEditorProps(
            generalCampaignOptions,
            generalCampaigns,
            planOptions,
            row.original.generalCampaign,
          )}
        />
      ),
    }),
    columnHelper.accessor((row) => row.week, {
      id: "week",
      header: "生产批次",
    }),
    columnHelper.accessor((row) => (row.expireAt ? ymdhms(row.expireAt) : ""), {
      id: "expireAt",
      header: "兑换截止时间",
      meta: { inlineEditing: true },
      size: 210,
      cell: ({ cell, row, table }) => (
        <EditableCellDatePicker
          columnId="expireAt"
          rowIndex={row.index}
          schema={editGiftCardSchema.shape.expireAt}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue()}
          disableEdit={!!row.original.useAt}
          editorProps={{
            allowClear: false,
            placeholder: "请选择时间",
            showTime: true,
          }}
        />
      ),
    }),
    columnHelper.accessor((row) => row.tags?.join(", ") || "", {
      id: "tags",
      header: "标签",
      size: 400,
      meta: { inlineEditing: true },
      cell: ({ row, table }) => {
        const selectedValues = row.original.tags || [];
        return (
          <EditableCellCombobox
            columnId="tags"
            editorProps={{
              options: tagOptions,
              classNames: "w-full text-sm",
              multiple: true,
              allowClear: true,
              placeholder: "请选择或创建标签",
              searchAble: true,
              createAble: true,
            }}
            dataFieldName="tags"
            rowIndex={row.index}
            schema={editGiftCardSchema.shape.tags}
            table={table}
            updateField={handleUpdate}
            value={selectedValues}
            disableEdit={!!row.original.useAt}
          />
        );
      },
    }),
    columnHelper.accessor(
      (row) => {
        if (!row.deviceSellerId) return "--";
        return (
          sellers.find((item) => item.id === row.deviceSellerId)?.sellerName ||
          "--"
        );
      },
      {
        id: "deviceSellerId",
        header: "销售渠道",
        meta: { inlineEditing: true },
        size: 400,
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="deviceSellerId"
            rowIndex={row.index}
            schema={editGiftCardSchema.shape.deviceSellerId}
            table={table}
            updateField={handleUpdate}
            value={row.original.deviceSellerId}
            disableEdit={!!row.original.useAt}
            editorProps={{
              options: sellerOptions,
              searchAble: true,
              placeholder: "请选择销售渠道",
            }}
          />
        ),
      },
    ),
    columnHelper.accessor(
      (row) => {
        if (!row.deviceMfrId) return "--";
        return (
          mfrs.find((item) => item.id === row.deviceMfrId)?.mfrName || "--"
        );
      },
      {
        id: "deviceMfrId",
        header: "制造商",
        meta: { inlineEditing: true },
        size: 400,
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="deviceMfrId"
            rowIndex={row.index}
            schema={editGiftCardSchema.shape.deviceMfrId}
            table={table}
            updateField={handleUpdate}
            value={row.original.deviceMfrId}
            disableEdit={!!row.original.useAt}
            editorProps={{
              options: mfrOptions,
              searchAble: true,
              placeholder: "请选择制造商",
            }}
          />
        ),
      },
    ),
    columnHelper.accessor((row) => (row.useAt ? ymdhms(row.useAt) : ""), {
      id: "useAt",
      header: "使用时间",
      enableSorting: true,
      cell: ({ cell }) => {
        const time = cell.getValue();
        return time ? ymdhms(time) : "--";
      },
    }),
    columnHelper.accessor("createType", {
      header: "创建方式",
      cell: ({ getValue }) => {
        const createType = getValue();
        const text = createType ? toGiftCardText(createType) : undefined;
        if (createType === GiftCardCreateType.BATCH) {
          return (
            <div className="flex items-center gap-1">
              {text || "批量创建"}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="text-muted-foreground" size={14} />
                </TooltipTrigger>
                <TooltipContent className="text-xs" side="top">
                  批量创建的礼品卡不可编辑code
                </TooltipContent>
              </Tooltip>
            </div>
          );
        }
        return text || "--";
      },
    }),
    columnHelper.accessor((row) => (row.isActive ? "否" : "是"), {
      id: "isActive",
      header: "禁用",
      cell: ({ row }) => {
        // 已兑换的礼品卡不显示开关
        if (row.original.useAt) {
          return null;
        }

        // 无禁用权限，显示文字
        if (!canDisable) {
          return row.original.isActive ? "否" : "是";
        }

        return (
          <Switch
            checked={!row.original.isActive} // 反转：checked=true 表示禁用（红色）
            onCheckedChange={(checked) => {
              handleToggleActive(row.original.id, !checked);
            }}
            className="data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 data-[state=checked]:border-[rgb(210,30,30)] data-[state=checked]:bg-[rgba(210,30,30,0.1)] [&>span]:size-3 [&>span]:data-[state=checked]:bg-[rgba(213,30,30,1)]"
          />
        );
      },
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: { fixed: "right", tabs: ["base-info"] },
      cell: ({ row }) => {
        const actions: TableAction<GiftCard>[] = [];

        // 只有未兑换的礼品卡才显示兑换按钮
        if (!row.original.useAt) {
          const isDisabled = !row.original.isActive;

          actions.push({
            type: "button",
            label: "兑换",
            icon: Ticket,
            permissions: [permissions.rcm.giftCard.redeem],
            handler: (data) => showGiftCardRedeem(data),
            renderAction: isDisabled
              ? () => (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="inline-flex">
                        <Button
                          aria-label="兑换"
                          variant="ghost"
                          size="sm"
                          disabled
                          className="!h-4 cursor-not-allowed !p-0 opacity-50"
                        >
                          <Ticket size={16} />
                        </Button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>已被禁用，不可兑换</TooltipContent>
                  </Tooltip>
                )
              : undefined,
          });
        }

        // 查看、删除按钮
        actions.push(
          {
            type: "button",
            label: "查看",
            icon: Eye,
            permissions: [permissions.rcm.giftCard.view],
            handler: showGiftCardDetail,
          },
          {
            type: "button",
            label: "删除",
            icon: Trash2,
            className: "text-error/70! hover:bg-error/5!",
            permissions: [permissions.rcm.giftCard.delete],
            hidden: (data) => !!data.useAt,
            handler: handleDelete,
          },
        );

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
