import { createColumnHelper } from "@tanstack/react-table";
import { useState } from "react";

import { EditableCellInput, UpdateFieldDto } from "@/components/data-table";
import { DeviceSeries } from "@/features/device-series";
import { useToast } from "@/hooks/use-toast";

import { updateDeviceSeriesAction } from "./action";
import { editDeviceSeriesSchema } from "./schema";
import { useDeviceSeries } from "./use-device-series";

const columnHelper = createColumnHelper<DeviceSeries>();

export const useDeviceSeriesColumns = () => {
  const { deviceSeries } = useDeviceSeries();
  const toaster = useToast();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleUpdate = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    const deviceSerie = deviceSeries[rowIndex];
    // 清除当前字段的错误
    setFieldErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[`${rowIndex}-${columnId}`];
      return newErrors;
    });
    try {
      const response = await updateDeviceSeriesAction(deviceSerie.id, {
        [columnId]: value,
      });
      if (response.success) {
        toaster.success("设备系列列表更新成功");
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
            toaster.error(response.message || "设备系列列表更新失败");
          }
        } else {
          toaster.error(response.message || "设备系列列表更新失败");
        }
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  return [
    // 设备系列名称
    columnHelper.accessor("seriesName", {
      id: "seriesName",
      header: "设备系列名称",
      size: 480,
      meta: { fixed: "left", inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellInput
          columnId="seriesName"
          rowIndex={row.index}
          schema={editDeviceSeriesSchema.shape.seriesName}
          table={table}
          updateField={handleUpdate}
          value={row.original.seriesName}
          fieldError={fieldErrors[`${row.index}-seriesName`]}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    //设备系列编号
    columnHelper.accessor((row) => row.seriesNo, {
      id: "seriesNo",
      header: "设备系列编号",
      size: 104,
    }),
    // 商业单位BU
    columnHelper.accessor("bu", {
      id: "bu",
      header: "商业单位BU",
      maxSize: 480,
      meta: { inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellInput
          columnId="bu"
          rowIndex={row.index}
          schema={editDeviceSeriesSchema.shape.bu}
          table={table}
          updateField={handleUpdate}
          fieldError={fieldErrors[`${row.index}-bu`]}
          value={row.original.bu}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("id", {
      header: "设备系列 ID",
      cell: ({ cell }) => {
        const id = cell.getValue();
        return <span className="font-mono">{id}</span>;
      },
    }),
  ];
};
