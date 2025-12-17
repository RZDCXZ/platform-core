"use client";

import { Trash2 } from "lucide-react";
import { useCallback, useMemo } from "react";

import {
  createColumnHelper,
  TableActions,
  type TableAction,
  EditableCellInput,
  EditableCellCombobox,
} from "@/components/data-table";
import { EditableCellCustomContent } from "@/components/data-table/editable-cells/editable-cell-custom-content";
import { useConfirmDialog } from "@/components/dialog";
import { SmartTagList } from "@/components/smart-tag-list";
import {
  Plan,
  planPeriodOptions,
  planTypeOptions,
  toPlanChannelText,
  toPlanPeriodText,
  toPlanTypeText,
} from "@/features/plan";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { deletePlanAction, updatePlanAction } from "./action";
import { FirsttimePriceCell } from "./components/firsttime-price-cell";
import { editPlanSchema } from "./schema";

const columnHelper = createColumnHelper<Plan>();

export const usePlanColumns = ({
  onViewChannel,
  onEditChannel,
}: {
  onViewChannel: (plan: Plan) => void;
  onEditChannel: (plan: Plan) => void;
}) => {
  const toaster = useToast();
  const { confirm } = useConfirmDialog();
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.rcm.plan.delete],
  });

  const handleUpdate = useCallback(
    async (planId: string, columnId: string, value: unknown) => {
      try {
        const response = await updatePlanAction(planId, {
          [columnId]: value,
        });
        if (response.success) {
          toaster.success("套餐更新成功");
        } else {
          toaster.error(response.message || "套餐更新失败");
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [toaster],
  );

  const handleDelete = useCallback(
    async (plan: Plan) => {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除套餐 <b>{plan.name}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          try {
            const response = await deletePlanAction(plan.id);
            if (response.success) {
              toaster.success("套餐删除成功");
            } else {
              toaster.error(response.message || "套餐删除失败");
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
        header: "套餐名",
        meta: { fixed: "left", inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="name"
            rowIndex={row.index}
            schema={editPlanSchema.shape.name}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={cell.getValue()}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
          />
        ),
      }),

      columnHelper.accessor(
        (row) =>
          row.channels.map((channel) => toPlanChannelText(channel)).join(","),
        {
          id: "channels",
          header: "支付渠道",
          maxSize: 480,
          cell: ({ row }) => {
            const tags = row.original.channels.map((channel) => ({
              value: channel,
              label: toPlanChannelText(channel),
            }));
            return (
              <SmartTagList
                key={`${row.original.id}-${row.original.channels.join(",")}`}
                tags={tags}
                renderType="tag"
                preferredWidth={480}
              />
            );
          },
        },
      ),

      columnHelper.display({
        id: "channelActions",
        header: "支付渠道操作",
        cell: ({ row, table }) => (
          <EditableCellCustomContent
            onView={() => onViewChannel(row.original)}
            onEdit={() => onEditChannel(row.original)}
            table={table}
          />
        ),
      }),

      columnHelper.accessor(
        (row) => toPlanTypeText(row.type),
        {
          id: "type",
          header: "属性",
          size: 120,
          meta: { inlineEditing: true },
          cell: ({ row, table }) => (
            <EditableCellCombobox
              columnId="type"
              rowIndex={row.index}
              schema={editPlanSchema.shape.type}
              table={table}
              updateField={({ columnId, value }) =>
                handleUpdate(row.original.id, columnId, value)
              }
              value={row.original.type}
              editorProps={{
                options: planTypeOptions,
                placeholder: "请选择属性",
              }}
            />
          ),
        },
      ),

      columnHelper.accessor(
        (row) => toPlanPeriodText(row.period),
        {
          id: "period",
          header: "时长",
          size: 120,
          meta: { inlineEditing: true },
          cell: ({ row, table }) => (
            <EditableCellCombobox
              columnId="period"
              rowIndex={row.index}
              schema={editPlanSchema.shape.period}
              table={table}
              updateField={({ columnId, value }) =>
                handleUpdate(row.original.id, columnId, value)
              }
              value={row.original.period}
              editorProps={{
                options: planPeriodOptions,
                placeholder: "请选择时长",
              }}
            />
          ),
        },
      ),

      columnHelper.accessor("originalPrice", {
        id: "originalPrice",
        header: "原价",
        size: 120,
        meta: { inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="originalPrice"
            rowIndex={row.index}
            schema={editPlanSchema.shape.originalPrice}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={cell.getValue() || ""}
          />
        ),
      }),

      columnHelper.accessor("discountPrice", {
        id: "discountPrice",
        header: "优惠价",
        size: 120,
        meta: { inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="discountPrice"
            rowIndex={row.index}
            schema={editPlanSchema.shape.discountPrice}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={cell.getValue() || ""}
          />
        ),
      }),

      columnHelper.accessor(
        (row) => {
          const enabled = row.enableFirsttimePrice ?? false;
          if (!enabled) {
            return "否";
          }
          const price = row.firsttimePrice ?? row.discountPrice;
          return `是 ${price}`;
        },
        {
          id: "firsttimePrice",
          header: "首购优惠价",
          size: 240,
          meta: { inlineEditing: true },
          cell: ({ row, table }) => {
            return (
              <FirsttimePriceCell
                enabled={row.original.enableFirsttimePrice ?? false}
                value={row.original.firsttimePrice}
                discountPrice={row.original.discountPrice}
                rowIndex={row.index}
                table={table}
                updateField={({ columnId, value }) =>
                  handleUpdate(row.original.id, columnId, value)
                }
              />
            );
          },
        },
      ),

      ...(canDelete
        ? [
          columnHelper.display({
            id: "actions",
            header: "操作",
            meta: {
              fixed: "right",
            },
            cell: ({ row }) => {
              const actions: TableAction<Plan>[] = [
                {
                  type: "button",
                  label: "删除",
                  icon: Trash2,
                  permissions: [permissions.rcm.plan.delete],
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
    [onViewChannel, onEditChannel, handleUpdate, handleDelete, canDelete],
  );

  return columns;
};

