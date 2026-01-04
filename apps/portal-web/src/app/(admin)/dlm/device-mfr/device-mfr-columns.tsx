"use client";

import { useCallback, useMemo } from "react";

import { createColumnHelper, EditableCellInput } from "@/components/data-table";
import type { DeviceMfr } from "@/features/device-mfr";
import { useToast } from "@/hooks/use-toast";

import { updateManufacturerAction } from "./action";
import { editDeviceMfrSchema } from "./schema";

const columnHelper = createColumnHelper<DeviceMfr>();

export const useDeviceMfrColumns = () => {
  const toaster = useToast();

  const handleUpdate = useCallback(
    async (manufacturerId: string, columnId: string, value: unknown) => {
      try {
        const response = await updateManufacturerAction(manufacturerId, {
          [columnId]: value,
        });
        if (response.success) {
          toaster.success("制造商更新成功");
        } else {
          toaster.error(response.message || "制造商更新失败");
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [toaster],
  );

  const columns = useMemo(
    () => [
      columnHelper.accessor("mfrName", {
        header: "制造商名称",
        meta: {
          fixed: "left",
          inlineEditing: true,
        },
        size: 480,
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="mfrName"
            rowIndex={row.index}
            schema={editDeviceMfrSchema.shape.mfrName}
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
      columnHelper.accessor("mfrNo", {
        header: "制造商编号",
        size: 104,
      }),
      columnHelper.accessor("id", {
        header: "制造商 ID",
        cell: ({ cell }) => (
          <span className="font-mono">{cell.getValue()}</span>
        ),
      }),
    ],
    [handleUpdate],
  );

  return columns;
};
