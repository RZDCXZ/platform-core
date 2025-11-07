"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { Eye, Ticket, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellInput,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { DeviceGiftCard } from "@/features/device-gift-card/type";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { deleteDeviceGiftCardAction } from "./action";
import { editDeviceGiftCardSchema } from "./schema";
import { useDeviceGiftCard } from "./use-device-gift-card";

const columnHelper = createColumnHelper<DeviceGiftCard>();

export const useDeviceGiftCardColumns = () => {
  const { showDeviceGiftCardDetail, showDeviceGiftCardRedeem } =
    useDeviceGiftCard();
    const { confirm } = useConfirmDialog();
    const toaster = useToast();

    const handleDelete = async (deviceGiftCard: DeviceGiftCard) => {
      try {
        await confirm({
          title: "确认删除",
          description: `您即将删除设备礼品卡 ${deviceGiftCard.code}。您确定要继续吗？`,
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

  return [
    columnHelper.accessor("code", {
      id: "code",
      header: "code",
      meta: { inlineEditing: true },
      maxSize: 240,
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="code"
          rowIndex={row.index}
          schema={editDeviceGiftCardSchema.shape.code}
          table={table}
          updateField={() => { }}
          value={cell.getValue()}
          className="font-mono"
          editorProps={{
            classNames: {
              input: "field-sizing-content font-mono",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("campaign.name", {
      id: "name",
      header: "促销名",
      meta: { inlineEditing: true },
      maxSize: 240,
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="code"
          rowIndex={row.index}
          schema={editDeviceGiftCardSchema.shape.name}
          table={table}
          updateField={() => { }}
          value={cell.getValue()}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("expireAt", {
      id: "expireAt",
      header: "兑换截止时间",
      meta: { inlineEditing: true },
      maxSize: 240,
      cell: ({ cell }) => {
        const time = cell.getValue();
        return time ? ymdhms(time) : "--";
      },
    }),
    columnHelper.accessor("tags", {
      header: "标签",
      size: 480,
      meta: { inlineEditing: true },
      cell: ({ row, table, cell }) => {
        const tags = cell.getValue() || [];
        const tagOptions = tags.map((item) => ({
          label: item,
          value: item,
        }));
        const selectedValues = tags.map((item) => item);
        return (
          <EditableCellCombobox
            columnId="tags"
            editorProps={{
              options: tagOptions,
              classNames: "w-full text-sm",
              multiple: true,
              placeholder: "请选择或创建标签",
              searchAble: true,
            }}
            dataFieldName="tags"
            rowIndex={row.index}
            schema={editDeviceGiftCardSchema.shape.tags}
            table={table}
            updateField={() => { }}
            value={selectedValues}
          />
        );
      },
    }),
    columnHelper.accessor("sn", {
      header: "使用设备 SN",
      cell: ({ cell }) => cell.getValue() || "--",
    }),
    columnHelper.accessor("useAt", {
      header: "使用时间",
      enableSorting: true,
      cell: ({ cell }) => {
        const time = cell.getValue();
        return time ? ymdhms(time) : "--";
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
            label: "详细信息",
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
