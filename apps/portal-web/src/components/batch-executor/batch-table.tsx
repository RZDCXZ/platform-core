"use client";

import { BadgeCheck, Loader2, MinusCircle, XCircle } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { type ColumnDef, DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import dayjs from "@/dayjs-config";

import {
  BatchExecutorStatus,
  useBatchExecutor,
  type BatchExecutorOptions,
} from "./use-batch-executor";
import { useBatchLog } from "./use-batch-log";

// 定义基础类型
export type SyncStatus = "waiting" | "doing" | "success" | "danger";

// 定义状态对象类型
export interface StatusItem {
  status: SyncStatus;
  errorMsg?: string;
}

// 状态图标映射
export const StatusIcon = {
  waiting: <MinusCircle className="text-gray-400" size={16} />,
  doing: <Loader2 className="animate-spin text-blue-500" size={16} />,
  success: <BadgeCheck className="text-green-500" size={16} />,
  danger: <XCircle className="text-red-500" size={16} />,
};

// 状态文本映射
export const StatusText = {
  waiting: "等待中",
  doing: "处理中",
  success: "成功",
  danger: "失败",
};

// 定义列配置类型
export type BatchTableColumn<T> = ColumnDef<T> & {
  isStatusColumn?: boolean;
  accessorKey?: string;
  id?: string;
  statusColumnOptions?: {
    statusKey?: string; // 可选，指定状态字段的路径，默认为multiStatus.[id]
  };
};

// 定义可处理项目的基础接口
export interface ProcessableItem {
  key?: number;
  actionTime?: string;
  multiStatus?: Record<string, StatusItem>;
}

// BatchTable 组件的 Props 接口
export interface BatchTableProps<
  T extends ProcessableItem,
  R extends ProcessableItem,
> extends BatchExecutorOptions<T, R> {
  open: boolean;
  title?: string;
  columns: BatchTableColumn<T>[];
  onClose?: () => void;
}

export function BatchTable<
  T extends ProcessableItem,
  R extends ProcessableItem,
>({
  open,
  title = "批量操作",
  columns,
  items,
  execute,
  concurrency = 5,
  onClose,
  onProgress,
}: BatchTableProps<T, R>) {
  const [processedData, setProcessedData] = useState<T[]>([]);
  const [finishCount, setFinishCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const startedRef = useRef(false);

  // 辅助函数：更新单个项目的状态
  const updateItemStatus = useCallback((index: number, updates: Partial<T>) => {
    setProcessedData((prev) => {
      const newData = [...prev];
      if (newData[index]) {
        newData[index] = { ...newData[index], ...updates };
      }
      return newData;
    });
  }, []);

  // 辅助函数：更新项目的 multiStatus
  const updateItemMultiStatus = useCallback(
    (
      index: number,
      statusUpdater: (
        currentStatus: Record<string, StatusItem>,
      ) => Record<string, StatusItem>,
    ) => {
      setProcessedData((prev) => {
        const newData = [...prev];
        if (newData[index]) {
          const currentMultiStatus = newData[index].multiStatus || {};
          newData[index] = {
            ...newData[index],
            multiStatus: statusUpdater(currentMultiStatus),
          };
        }
        return newData;
      });
    },
    [],
  );

  // 辅助函数：初始化处理数据
  const initializeProcessedData = useCallback(
    (itemsToProcess: T[]) => {
      const initialProcessData = itemsToProcess.map((item, index) => ({
        ...item,
        key: index,
        actionTime: dayjs().format("YYYY-MM-DD HH:mm:ss"),
        multiStatus: Object.fromEntries(
          columns
            .filter((col): col is BatchTableColumn<T> & { id: string } =>
              Boolean(col.isStatusColumn && col.id),
            )
            .map((col) => [col.id, { status: "waiting" } as StatusItem]),
        ),
      }));

      setProcessedData(initialProcessData);
      setFinishCount(0);
      setErrorCount(0);
    },
    [columns],
  );

  const executor = useBatchExecutor({
    items,
    execute: async (item: T, index: number) => {
      try {
        // 更新所有状态列为处理中
        updateItemMultiStatus(index, (currentStatus) =>
          Object.fromEntries(
            Object.entries(currentStatus).map(([key]) => [
              key,
              { status: "doing" },
            ]),
          ),
        );

        // 调用外部处理函数
        const result = await execute(item, index);

        // 更新处理结果
        updateItemStatus(index, {
          ...(result as unknown as Partial<T>),
          multiStatus: {
            ...(processedData[index]?.multiStatus || {}),
            ...result.multiStatus, // 合并返回的状态
          },
        });

        return result;
      } catch (error) {
        // 更新为失败状态
        updateItemMultiStatus(index, (currentStatus) =>
          Object.fromEntries(
            Object.entries(currentStatus).map(([key]) => [
              key,
              {
                status: "danger",
                errorMsg: error instanceof Error ? error.message : "未知错误",
              },
            ]),
          ),
        );
        throw error;
      }
    },
    concurrency,
    onProgress,
  });

  const { status, start, reset, startTime, endTime } = executor;

  // 使用批量日志 hook
  const { downloadLog } = useBatchLog({
    title,
    columns,
  });

  // 使用useMemo优化表格数据
  const tableData = useMemo(() => processedData, [processedData]);

  // 处理列配置，为状态列添加默认的cell渲染函数
  const processedColumns = useMemo(
    () =>
      columns.map((col) => {
        if (col.isStatusColumn && !col.cell) {
          const statusKey =
            col.statusColumnOptions?.statusKey ||
            (col.id ? `multiStatus.${col.id}` : undefined);

          // 将cell函数提取为独立常量
          const statusCell = ({ row }: { row: { original: unknown } }) => {
            let status: StatusItem = { status: "waiting" };
            if (statusKey) {
              const parts = statusKey.split(".");
              let value: unknown = row.original;
              for (const part of parts) {
                value = (value as Record<string, unknown>)[part];
                if (value === undefined) break;
              }
              status = value as StatusItem;
            } else if (col.id) {
              // 否则使用默认的multiStatus.[id]
              status = (
                row.original as { multiStatus?: Record<string, StatusItem> }
              ).multiStatus?.[col.id] || { status: "waiting" };
            }

            return (
              <div className="flex items-center gap-1">
                {StatusIcon[status.status]}
                <span
                  className={status.status === "danger" ? "text-red-500" : ""}
                >
                  {StatusText[status.status]}
                  {status.status === "danger" && status.errorMsg
                    ? `: ${status.errorMsg}`
                    : ""}
                </span>
              </div>
            );
          };

          return {
            ...col,
            cell: statusCell,
          };
        }
        return col;
      }),
    [columns],
  );

  // 初始化数据
  useEffect(() => {
    if (!open || items.length === 0) {
      setProcessedData([]);
      setFinishCount(0);
      setErrorCount(0);
      return;
    }

    initializeProcessedData(items);
  }, [open, items, initializeProcessedData]);

  // 开始执行
  useEffect(() => {
    if (
      open &&
      items.length > 0 &&
      status === BatchExecutorStatus.IDLE &&
      !startedRef.current
    ) {
      startedRef.current = true;
      start();
    } else if (!open) {
      startedRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intended
  }, [open, status, start]);

  // 计算完成数和错误数
  useEffect(() => {
    if (!processedData.length) {
      setFinishCount(0);
      setErrorCount(0);
      return;
    }

    let finished = 0;
    let errors = 0;

    processedData.forEach((item) => {
      const statusEntries = Object.entries(item.multiStatus || {});
      const allFinished = statusEntries.every(
        ([_, s]) => s.status !== "waiting" && s.status !== "doing",
      );
      const hasError = statusEntries.some(([_, s]) => s.status === "danger");

      if (allFinished) {
        finished++;
        if (hasError) errors++;
      }
    });

    setFinishCount(finished);
    setErrorCount(errors);
  }, [processedData]);

  // 下载日志
  const handleDownloadLog = () => {
    downloadLog(processedData, startTime, endTime);
  };

  const handleClose = () => {
    if (status !== BatchExecutorStatus.RUNNING) {
      reset();
      startedRef.current = false;
      onClose?.();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="flex !max-h-[500px] !w-auto !min-w-[660px] !max-w-full flex-col gap-0 !px-0 py-4">
        <DialogHeader className="border-border shrink-0 border-b pb-4 pl-5">
          <DialogTitle className="text-foreground/80 text-sm font-medium">
            {title}
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="p-0">
          <div className="border-border flex shrink-0 items-center justify-between border-b px-5 py-2">
            <div className="text-foreground/80 text-sm font-semibold">
              <span className="font-medium">已完成</span> {finishCount}/
              {processedData.length} <span className="font-medium">失败</span>{" "}
              {errorCount}
            </div>
            <Button
              className="underline"
              disabled={
                finishCount !== processedData.length ||
                processedData.length === 0
              }
              onClick={handleDownloadLog}
              size="sm"
              variant="link"
            >
              点击下载日志
            </Button>
          </div>
          <div className="flex-1 overflow-auto">
            <DataTable
              columns={processedColumns}
              data={tableData}
              showPagination={false}
            />
          </div>
        </DialogBody>

      </DialogContent>
    </Dialog>
  );
}
