"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { FileSpreadsheet, Info, Lock, Unlock } from "lucide-react";
import { useCallback } from "react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { GicGenRecord } from "@/features/gic-gen-record";
import { GiftCard } from "@/features/gift-card";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { updateGicStatusAction } from "./action";
import { useGicGenRecord } from "./use-gic-gen-record";

const columnHelper = createColumnHelper<GicGenRecord>();
const exportColumnHelper = createColumnHelper<GiftCard>();

export const useGicGenRecordColumns = () => {
  const {
    mfrOptions,
    sellerOptions,
    setExportData,
    setExportVisible,
    planOptions,
  } = useGicGenRecord();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDownload = (record: GicGenRecord) => {
    setExportData({
      id: record.id,
      createAt: record.createAt?.toISOString() || "",
    });
    setExportVisible(true);
  };

  const handleBatchToggleStatus = useCallback(
    async (record: GicGenRecord, isActive: boolean) => {
      const actionText = isActive ? "解禁" : "禁用";
      const confirmMessage = isActive
        ? "是否要解除对这批通用礼品卡的禁用？"
        : "是否要禁用这批通用礼品卡？";
      await confirm({
        title: `确认批量${actionText}`,
        description: <div>{confirmMessage}</div>,
        onConfirm: async () => {
          try {
            const response = await updateGicStatusAction(record.id, {
              isActive,
            });
            if (response.success) {
              toaster.success(`批量${actionText}成功`);
            } else {
              toaster.error(response.message || `批量${actionText}失败`);
            }
          } catch {
            toaster.error(`批量${actionText}失败，请重试`);
          }
        },
      });
    },
    [confirm, toaster],
  );

  return [
    columnHelper.accessor("generalCampaign.name", {
      maxSize: 480,
      header: "促销名",
      meta: {
        fixed: "left",
      },
      cell: ({ row }) => {
        const isPlanDeleted =
          planOptions.length > 0 &&
          !planOptions.some(
            (plan) => plan.value === row.original.generalCampaign.freePlan.id,
          );

        return (
          <div className="flex min-w-0 items-center gap-1.5">
            <span
              className={`block min-w-0 truncate ${isPlanDeleted ? "text-destructive" : ""}`}
            >
              {row.original.generalCampaign.name}
            </span>
            {isPlanDeleted && (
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
    }),
    columnHelper.accessor(
      (row) => {
        const inactiveCount = row.inactiveCount ?? 0;
        return `${row.quantity}/${inactiveCount}`;
      },
      {
        id: "quantity",
        header: "创建数量/禁用数量",
      },
    ),
    columnHelper.accessor("createAt", {
      header: "创建时间",
      enableSorting: true,
      cell: ({ row }) =>
        row.original?.createAt ? ymdhms(row.original.createAt) : "--",
    }),
    columnHelper.accessor("week", {
      header: "生产批次",
    }),
    columnHelper.accessor(
      (row) => {
        const seller = sellerOptions.find(
          (item) => item.value === row.deviceSellerId,
        );
        return seller?.label || "--";
      },
      {
        id: "deviceSellerId",
        header: "销售渠道",
      },
    ),
    columnHelper.accessor(
      (row) => {
        const mfr = mfrOptions.find((item) => item.value === row.deviceMfrId);
        return mfr?.label || "--";
      },
      {
        id: "deviceMfrId",
        header: "制造商",
      },
    ),
    columnHelper.display({
      id: "actions",
      meta: {
        fixed: "right",
      },
      header: "操作",
      cell: ({ row }) => {
        const inactiveCount = row.original.inactiveCount ?? 0;

        const actions: TableAction<GicGenRecord>[] = [
          {
            type: "button",
            label: "查看结果",
            icon: FileSpreadsheet,
            permissions: [permissions.rcm.gicGenRecord.export],
            handler: handleDownload,
          },
          {
            type: "button",
            label: "批量解禁",
            icon: Unlock,
            permissions: [permissions.rcm.gicGenRecord.disable],
            handler: (record: GicGenRecord) =>
              handleBatchToggleStatus(record, true),
            renderAction:
              inactiveCount === 0
                ? () => (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="inline-flex">
                          <Button
                            aria-label="批量解禁"
                            variant="ghost"
                            size="sm"
                            disabled
                            className="!h-4 cursor-not-allowed !p-0 opacity-50"
                          >
                            <Unlock size={16} />
                          </Button>
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>均处于解禁状态</TooltipContent>
                    </Tooltip>
                  )
                : undefined,
          },
          {
            type: "button",
            label: "批量禁用",
            icon: Lock,
            permissions: [permissions.rcm.gicGenRecord.disable],
            handler: (record: GicGenRecord) =>
              handleBatchToggleStatus(record, false),
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};

export const useGicGenRecordExportColumns = () => {
  const { mfrOptions, sellerOptions } = useGicGenRecord();

  return [
    exportColumnHelper.accessor("code", {
      header: "礼品卡code",
    }),
    exportColumnHelper.accessor("generalCampaign.name", {
      header: "促销名",
    }),
    exportColumnHelper.accessor(
      (row) => (row.tags && row.tags.length > 0 ? row.tags.join(",") : "--"),
      {
        id: "tags",
        header: "标签",
      },
    ),
    exportColumnHelper.accessor(
      (row) => (row.expireAt ? ymdhms(row.expireAt) : "--"),
      {
        id: "expireAt",
        header: "促销有效期",
      },
    ),
    columnHelper.accessor(
      (row) => {
        const mfr = mfrOptions.find((item) => item.value === row.deviceMfrId);
        return mfr?.label || "--";
      },
      {
        id: "deviceMfrId",
        header: "制造商",
      },
    ),
    columnHelper.accessor(
      (row) => {
        const seller = sellerOptions.find(
          (item) => item.value === row.deviceSellerId,
        );
        return seller?.label || "--";
      },
      {
        id: "deviceSellerId",
        header: "销售渠道",
      },
    ),
    exportColumnHelper.accessor("week", {
      header: "生产批次",
    }),
  ];
};
