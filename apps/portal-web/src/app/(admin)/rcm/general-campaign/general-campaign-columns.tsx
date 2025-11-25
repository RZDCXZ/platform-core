"use client";

import { ymdhms } from "@repo/ts-utils/time";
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
import { GeneralCampaign } from "@/features/general-campaign";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { editGeneralCampaignSchema } from "./schema";
import { useGeneralCampaign } from "./use-general-campaign";

const columnHelper = createColumnHelper<GeneralCampaign>();

export const useGeneralCampaignColumns = () => {
  const { planOptions, gtmLabelOptions } = useGeneralCampaign();

  // 检查删除权限
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.rcm.generalCampaign.delete],
  });

  const columns = useMemo(
    () => [
      // 促销名
      columnHelper.accessor("name", {
        id: "name",
        header: "促销名",
        meta: { fixed: "left", inlineEditing: true },
        maxSize: 480,
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="name"
            rowIndex={row.index}
            schema={editGeneralCampaignSchema.shape.name}
            table={table}
            updateField={() => {}}
            value={cell.getValue()}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
          />
        ),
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
              updateField={() => {}}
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
            return (
              <EditableCellCombobox
                columnId="planId"
                rowIndex={row.index}
                schema={editGeneralCampaignSchema.shape.planId}
                table={table}
                updateField={() => {}}
                value={row.original.freePlan.id}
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
            updateField={() => {}}
            value={row.original.freePlan.quantity}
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
              updateField={() => {}}
              value={cell.getValue()}
              editorProps={{
                allowClear: false,
                placeholder: "请选择时间",
                showTime: true,
                showIcon: !table.options.meta?.context.disableEdit,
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
                const actions: TableAction<Campaign>[] = [
                  {
                    type: "button",
                    label: "删除",
                    icon: Trash2,
                    permissions: [permissions.rcm.generalCampaign.delete],
                    handler: () => {},
                    className: "text-error hover:text-error",
                  },
                ];
                return <TableActions actions={actions} data={row.original} />;
              },
            }),
          ]
        : []),
    ],
    [gtmLabelOptions, planOptions, canDelete],
  );

  return columns;
};
