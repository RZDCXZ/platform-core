"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { Eye } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useMemo } from "react";

import {
  createColumnHelper,
  EditableCellTextarea,
  UpdateFieldDto,
} from "@/components/data-table";
import { TextTruncate } from "@/components/text-truncate";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Agent } from "@/features/aiot/agent";
import { useToast } from "@/hooks/use-toast";

import { updateAgentAction } from "./action";
import { editAgentSchema } from "./schema";
import { useAgent } from "./use-agent";

const columnHelper = createColumnHelper<Agent>();

export const useAgentColumns = () => {
  const { agents, projectId, setDebugAgentId, setShowDebugDialog } = useAgent();
  const toaster = useToast();
  const router = useRouter();

  const handleUpdateAgent = useCallback(
    async ({ rowIndex, columnId, value }: UpdateFieldDto) => {
      const agent = agents[rowIndex];
      try {
        const response = await updateAgentAction(projectId, agent.id, {
          [columnId]: value,
        });
        if (response.success) {
          toaster.success("Agent更新成功");
        } else {
          toaster.error(response.message || "Agent更新失败");
          router.refresh();
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [agents, projectId, router, toaster],
  );

  return useMemo(
    () => [
      columnHelper.accessor("id", {
        header: "ID",
        size: 176,
        cell: ({ row }) => (
          <TextTruncate
            text={row.original.id}
            lines={1}
            className="font-mono"
          />
        ),
      }),
      columnHelper.accessor("gearId", {
        header: "对应设备 ID",
        size: 176,
        cell: ({ row }) => (
          <TextTruncate
            text={row.original.gearId || "--"}
            lines={1}
            className="font-mono"
          />
        ),
      }),
      columnHelper.accessor("data", {
        id: "data",
        header: "DATA",
        size: 76,
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="data"
            rowIndex={row.index}
            schema={editAgentSchema.shape.data}
            title={`agents"${row.original.id}"的DATA`}
            table={table}
            updateField={handleUpdateAgent}
            value={getValue()}
            editorProps={{ className: "font-mono" }}
          />
        ),
      }),
      columnHelper.accessor("createAt", {
        header: "创建时间",
        size: 176,
        cell: ({ row }) =>
          row.original?.createAt ? ymdhms(row.original.createAt) : "--",
      }),
      columnHelper.accessor("updateAt", {
        header: "更新时间",
        size: 176,
        cell: ({ row }) =>
          row.original?.updateAt ? ymdhms(row.original.updateAt) : "--",
      }),
      columnHelper.display({
        id: "debug-info",
        header: "调试信息",
        size: 88,
        cell: ({ row }) => (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDebugAgentId(row.original.id);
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
      handleUpdateAgent,
      setDebugAgentId,
      setShowDebugDialog,
    ],
  );
};

