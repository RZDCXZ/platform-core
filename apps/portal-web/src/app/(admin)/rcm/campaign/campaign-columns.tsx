"use client";

import { Trash2 } from "lucide-react";
import { useMemo } from "react";

import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellDatePicker,
  EditableCellInput,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { type Campaign } from "@/features/campaign";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { editCampaignSchema } from "./schema";
import { useCampaign } from "./use-campaign";

const columnHelper = createColumnHelper<Campaign>();

export const useCampaignColumns = () => {
  const { plans, gtmLabelOptions, handleUpdateCampaign } = useCampaign();

  // 检查删除权限
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.rcm.campaign.delete],
  });

  const columns = useMemo(
    () => [
      // 促销名
      columnHelper.accessor("name", {
        id: "name",
        header: "促销名",
        meta: { fixed: "left", inlineEditing: true },
        size: 144,
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="name"
            rowIndex={row.index}
            schema={editCampaignSchema.shape.name}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCampaign(row.original.id, columnId, value)
            }
            value={cell.getValue()}
          />
        ),
      }),

      // GTM标记
      columnHelper.accessor("gtmLabels", {
        id: "gtmLabels",
        header: "GTM标记",
        meta: { inlineEditing: true },
        size: 304,
        cell: ({ cell, row, table }) => {
          const labels = cell.getValue() || [];

          return (
            <EditableCellCombobox
              columnId="gtmLabels"
              rowIndex={row.index}
              schema={editCampaignSchema.shape.gtmLabels}
              table={table}
              updateField={({ columnId, value }) =>
                handleUpdateCampaign(row.original.id, columnId, value)
              }
              value={labels}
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
      columnHelper.accessor("freePlan.id", {
        id: "planId",
        header: "套餐",
        meta: { inlineEditing: true },
        size: 144,
        cell: ({ cell, row, table }) => {
          const planId = cell.getValue();
          const planOptions = plans.map((plan) => ({
            label: plan.name,
            value: plan.id,
          }));

          return (
            <EditableCellCombobox
              columnId="planId"
              rowIndex={row.index}
              schema={editCampaignSchema.shape.planId}
              table={table}
              updateField={({ columnId, value }) =>
                handleUpdateCampaign(row.original.id, columnId, value)
              }
              value={planId}
              editorProps={{
                options: planOptions,
                searchAble: true,
                allowClear: true,
                placeholder: "请选择套餐",
              }}
            />
          );
        },
      }),

      // 数量
      columnHelper.accessor("freePlan.quantity", {
        id: "quantity",
        header: "数量",
        meta: { inlineEditing: true },
        size: 80,
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="quantity"
            rowIndex={row.index}
            schema={editCampaignSchema.shape.quantity}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCampaign(row.original.id, columnId, Number(value))
            }
            value={cell.getValue()}
            onlyNumber
          />
        ),
      }),

      // 兑换截止时间
      columnHelper.accessor("expireAt", {
        id: "expireAt",
        header: "兑换截止时间",
        meta: { inlineEditing: true },
        size: 184,
        enableSorting: true,
        cell: ({ cell, row, table }) => (
          <EditableCellDatePicker
            columnId="expireAt"
            rowIndex={row.index}
            schema={editCampaignSchema.shape.expireAt}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCampaign(row.original.id, columnId, value)
            }
            value={cell.getValue()}
            editorProps={{
              allowClear: false,
              placeholder: "请选择时间",
              showTime: true,
            }}
          />
        ),
      }),

      // 操作列
      ...(canDelete
        ? [
            columnHelper.display({
              id: "actions",
              header: "操作",
              size: 72,
              cell: ({ row }) => {
                const actions: TableAction<Campaign>[] = [
                  {
                    type: "button",
                    label: "删除",
                    icon: Trash2,
                    permissions: [permissions.rcm.campaign.delete],
                    handler: () => {
                      // TODO: 实现删除功能
                    },
                    className: "text-error hover:text-error",
                  },
                ];
                return <TableActions actions={actions} data={row.original} />;
              },
            }),
          ]
        : []),
    ],
    [plans, gtmLabelOptions, handleUpdateCampaign, canDelete],
  );

  return columns;
};
