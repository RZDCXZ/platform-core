"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { Eye } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

import {
  createColumnHelper,
  EditableCellInput,
  EditableCellTextarea,
  UpdateFieldDto,
} from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Gear } from "@/features/aiot/gear";
import { useToast } from "@/hooks/use-toast";

import { updateGearAction } from "./action";
import { editGearSchema } from "./schema";
import { useGear } from "./use-gear";

const columnHelper = createColumnHelper<Gear>();

export const useGearColumns = () => {
  const {
    gears,
    projectId,
    setDebugGearId,
    setShowDebugDialog,
    setStateGearId,
    setShowStateDialog,
  } = useGear();
  const toaster = useToast();
  const router = useRouter();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleUpdateGear = useCallback(
    async ({ rowIndex, columnId, value }: UpdateFieldDto) => {
      const gear = gears[rowIndex];
      // 清除当前字段的错误
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`${rowIndex}-${columnId}`];
        return newErrors;
      });
      try {
        const response = await updateGearAction(projectId, gear.id, {
          [columnId]: value,
        });
        if (response.success) {
          toaster.success("设备更新成功");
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
              toaster.error(response.message || "设备更新失败");
            }
          } else {
            toaster.error(response.message || "设备更新失败");
            router.refresh();
          }
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [gears, projectId, router, toaster],
  );

  return useMemo(
    () => [
      columnHelper.accessor("eid", {
        id: "eid",
        header: "EID",
        meta: { inlineEditing: true, fixed: "left" },
        cell: ({ row, table }) => {
          const fieldKey = `${row.index}-eid`;
          return (
            <EditableCellInput
              columnId="eid"
              rowIndex={row.index}
              schema={editGearSchema.shape.eid}
              table={table}
              updateField={handleUpdateGear}
              value={row.original.eid || ""}
              editorProps={{ classNames: { input: "field-sizing-content" } }}
              fieldError={fieldErrors[fieldKey] || null}
            />
          );
        },
      }),
      columnHelper.accessor("sn", {
        id: "sn",
        header: "SN",
        meta: { inlineEditing: true },
        cell: ({ row, table }) => {
          const fieldKey = `${row.index}-sn`;
          return (
            <EditableCellInput
              columnId="sn"
              rowIndex={row.index}
              schema={editGearSchema.shape.sn}
              table={table}
              updateField={handleUpdateGear}
              value={row.original.sn || ""}
              editorProps={{ classNames: { input: "field-sizing-content" } }}
              fieldError={fieldErrors[fieldKey] || null}
            />
          );
        },
      }),
      columnHelper.accessor("bindTo", {
        id: "bindTo",
        header: "绑定用户 ID",
        size: 250,
        meta: { inlineEditing: true },
        cell: ({ row, table }) => {
          const fieldKey = `${row.index}-bindTo`;
          return (
            <EditableCellInput
              columnId="bindTo"
              rowIndex={row.index}
              schema={editGearSchema.shape.bindTo}
              table={table}
              updateField={handleUpdateGear}
              value={row.original.bindTo || ""}
              editorProps={{
                classNames: { input: "field-sizing-content font-mono" },
              }}
              fieldError={fieldErrors[fieldKey] || null}
              className="font-mono"
            />
          );
        },
      }),
      columnHelper.accessor("id", {
        header: "设备 ID",
        cell: ({ row }) => <span className="font-mono">{row.original.id}</span>,
      }),
      columnHelper.accessor("data", {
        id: "data",
        header: "DATA",
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="data"
            rowIndex={row.index}
            schema={editGearSchema.shape.data}
            title={`设备"${row.original.eid}"的DATA`}
            table={table}
            updateField={handleUpdateGear}
            value={getValue()}
            editorProps={{ className: "font-mono" }}
          />
        ),
      }),
      columnHelper.accessor("createAt", {
        header: "创建时间",
        cell: ({ row }) =>
          row.original?.createAt ? ymdhms(row.original.createAt) : "--",
      }),
      columnHelper.accessor("updateAt", {
        header: "更新时间",
        cell: ({ row }) =>
          row.original?.updateAt ? ymdhms(row.original.updateAt) : "--",
      }),
      columnHelper.display({
        id: "real-time-status",
        header: "实时状态",
        cell: ({ row }) => (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStateGearId(row.original.id);
                  setShowStateDialog(true);
                }}
              >
                <Eye className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>查看</p>
            </TooltipContent>
          </Tooltip>
        ),
      }),
      columnHelper.display({
        id: "debug-info",
        header: "调试信息",
        cell: ({ row }) => (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDebugGearId(row.original.id);
                  setShowDebugDialog(true);
                }}
              >
                <Eye className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>查看</p>
            </TooltipContent>
          </Tooltip>
        ),
      }),
    ],
    [
      handleUpdateGear,
      setDebugGearId,
      setShowDebugDialog,
      setStateGearId,
      setShowStateDialog,
      fieldErrors,
    ],
  );
};
