"use client";

import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellInput,
} from "@/components/data-table";
import { licenseTypeOptions } from "@/features/device-seller/dto";
import type { DeviceSeller } from "@/features/device-seller/types";
import { useToast } from "@/hooks/use-toast";

import { updateDeviceSellerAction } from "./action";
import { editDeviceSellerSchema } from "./schema";

const columnHelper = createColumnHelper<DeviceSeller>();

export const useDeviceSellerColumns = () => {
  const toaster = useToast();

  const handleUpdate = async (id: string, columnId: string, value: unknown) => {
    try {
      const response = await updateDeviceSellerAction(id, {
        [columnId]: value,
      });
      if (response.success) {
        toaster.success("销售渠道更新成功");
      } else {
        toaster.error(response.message || "销售渠道更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  return [
    // 销售渠道名称（可编辑）
    columnHelper.accessor("sellerName", {
      header: "销售渠道名称",
      meta: {
        fixed: "left",
        inlineEditing: true,
      },
      cell: ({ row, table }) => (
        <EditableCellInput
          columnId="sellerName"
          rowIndex={row.index}
          schema={editDeviceSellerSchema.shape.sellerName}
          table={table}
          updateField={({ columnId, value }) =>
            handleUpdate(row.original.id, columnId, value)
          }
          value={row.original.sellerName}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),

    // 销售渠道编号（静态，固定宽度 104px）
    columnHelper.accessor("sellerNo", {
      header: "销售渠道编号",
      size: 104,
      cell: ({ cell }) => <span>{cell.getValue()}</span>,
    }),

    // 许可证类型（可编辑下拉框）
    columnHelper.accessor("licenseType", {
      header: "许可证类型",
      meta: {
        inlineEditing: true,
      },
      size: 400,
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="licenseType"
          rowIndex={row.index}
          schema={editDeviceSellerSchema.shape.licenseType}
          table={table}
          updateField={({ columnId, value }) =>
            handleUpdate(row.original.id, columnId, value)
          }
          value={row.original.licenseType || []}
          editorProps={{
            options: licenseTypeOptions,
            multiple: true,
            placeholder: "选择许可证类型",
            searchAble: true,
          }}
        />
      ),
    }),

    // 销售渠道 ID（等宽字体）
    columnHelper.accessor("id", {
      header: "销售渠道 ID",
      cell: ({ cell }) => <span className="font-mono">{cell.getValue()}</span>,
    }),
  ];
};
