"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { Eye, Info, Ticket, Trash2 } from "lucide-react";
import { useState } from "react";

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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Campaign } from "@/features/campaign";
import { toDeviceGiftCardText } from "@/features/device-gift-card";
import {
  DeviceGiftCard,
  DeviceGiftCardCreateType,
} from "@/features/device-gift-card/type";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import {
  deleteDeviceGiftCardAction,
  updateDeviceGiftCardAction,
} from "./action";
import { editDeviceGiftCardSchema } from "./schema";
import { useDeviceGiftCard } from "./use-device-gift-card";

const columnHelper = createColumnHelper<DeviceGiftCard>();

// 判断促销的套餐是否已被删除
const isCampaignPlanDeleted = (
  campaignId: string | number,
  campaigns: Array<Campaign>,
  planOptions: Array<{ label: string; value: string }>,
): boolean => {
  const campaign = campaigns.find((c) => c.id === campaignId);
  if (!campaign || planOptions.length === 0) return false;
  return !planOptions.some((plan) => plan.value === campaign.freePlan.id);
};

// 创建促销下拉选项的辅助函数
const createCampaignEditorProps = (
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
        color: isCampaignPlanDeleted(opt.value, campaigns, planOptions)
          ? "text-destructive"
          : undefined,
      }))
      .filter((opt) => {
        const deleted = isCampaignPlanDeleted(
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
      const deleted = isCampaignPlanDeleted(value, campaigns, planOptions);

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

export const useDeviceGiftCardColumns = () => {
  const {
    showDeviceGiftCardDetail,
    showDeviceGiftCardRedeem,
    campaignOptions,
    tagOptions,
    deviceGiftCards,
    planOptions,
    campaigns,
  } = useDeviceGiftCard();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleDelete = async (deviceGiftCard: DeviceGiftCard) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除设备礼品卡 <b>{deviceGiftCard.code}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deleteDeviceGiftCardAction(deviceGiftCard.id);
          if (response.success) {
            toaster.success("设备礼品卡删除成功");
          } else {
            toaster.error(response.message || "设备礼品卡删除失败");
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
    const deviceGiftCard = deviceGiftCards[rowIndex];
    // 清除当前字段的错误
    setFieldErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[`${rowIndex}-${columnId}`];
      return newErrors;
    });
    try {
      const response = await updateDeviceGiftCardAction(deviceGiftCard.id, {
        [columnId]: value,
      });
      if (response.success) {
        toaster.success("设备礼品卡列表更新成功");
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
            toaster.error(response.message || "设备礼品卡列表更新失败");
          }
        } else {
          toaster.error(response.message || "设备礼品卡列表更新失败");
        }
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  return [
    columnHelper.accessor("code", {
      id: "code",
      header: "code",
      meta: { inlineEditing: true },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="code"
          rowIndex={row.index}
          schema={editDeviceGiftCardSchema.shape.code}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue()}
          fieldError={fieldErrors[`${row.index}-code`]}
          disableEdit={
            !!row.original.sn ||
            row.original.createType === DeviceGiftCardCreateType.BATCH
          }
          className="font-mono"
          maxWidth={200}
          editorProps={{
            classNames: {
              input: "field-sizing-content font-mono",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor((row) => row.campaign.name || "--", {
      id: "campaignId",
      header: "促销名",
      meta: { inlineEditing: true },
      size: 400,
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="campaignId"
          rowIndex={row.index}
          schema={editDeviceGiftCardSchema.shape.campaignId}
          table={table}
          updateField={handleUpdate}
          value={row.original.campaign.id}
          disableEdit={!!row.original.sn}
          fieldError={fieldErrors[`${row.index}-campaignId`]}
          valueTransformForTable={(value) => {
            // 找到对应的 campaign 对象
            const selectedCampaign = campaignOptions.find(
              (opt) => opt.value === value,
            );
            return {
              id: value,
              name: selectedCampaign?.label || "",
            };
          }}
          dataFieldName="campaign"
          editorProps={createCampaignEditorProps(
            campaignOptions,
            campaigns,
            planOptions,
            row.original.campaign,
          )}
        />
      ),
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
          schema={editDeviceGiftCardSchema.shape.expireAt}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue()}
          disableEdit={!!row.original.sn}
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
            disableEdit={!!row.original.sn}
            schema={editDeviceGiftCardSchema.shape.tags}
            table={table}
            updateField={handleUpdate}
            value={selectedValues}
          />
        );
      },
    }),
    columnHelper.accessor("sn", {
      header: "使用设备 SN",
      cell: ({ cell }) => cell.getValue() || "--",
    }),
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
        const text = createType ? toDeviceGiftCardText(createType) : undefined;
        if (createType === DeviceGiftCardCreateType.BATCH) {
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
    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: { fixed: "right", tabs: ["base-info"] },
      cell: ({ row }) => {
        const actions: TableAction<DeviceGiftCard>[] = [
          {
            type: "button",
            label: "兑换",
            icon: Ticket,
            permissions: [permissions.rcm.deviceGiftCard.redeem],
            hidden: (data) => !!data.sn,
            handler: (data) => showDeviceGiftCardRedeem(data),
          },
          {
            type: "button",
            label: "查看",
            icon: Eye,
            permissions: [permissions.rcm.deviceGiftCard.view],
            handler: showDeviceGiftCardDetail,
          },
          {
            type: "button",
            label: "删除",
            icon: Trash2,
            className: "text-error/70! hover:bg-error/5!",
            permissions: [permissions.rcm.deviceGiftCard.delete],
            hidden: (data) => !!data.sn,
            handler: handleDelete,
          },
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
