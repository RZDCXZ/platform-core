"use client";

import { BadgeCheck, Loader2, MinusCircle, XCircle } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx-js-style";

import { type ColumnDef, DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuthContext } from "@/contexts/auth";
import dayjs from "@/dayjs-config";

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
export type BatchModalColumn<T> = ColumnDef<T> & {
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

// 修改BatchActionModalProps接口
interface BatchActionModalProps<T extends ProcessableItem> {
  rawData?: T[];
  processItem?: (item: T) => Promise<T>;
  isOpen?: boolean;
  title?: string;
  columns: BatchModalColumn<T>[];
  onClose?: () => void;
}

export function BatchActionModal<T extends ProcessableItem>({
  rawData = [],
  processItem,
  isOpen = false,
  title = "零售数据同步",
  onClose,
  columns,
}: BatchActionModalProps<T>) {
  const [processedData, setProcessedData] = useState<T[]>([]);
  const [finishCount, setFinishCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const {
    state: { user },
  } = useAuthContext();

  // 使用ref来跟踪处理状态，避免触发额外的渲染
  const processingRef = useRef(false);
  const initializedRef = useRef(false);

  const timeRef = useRef({
    startTime: 0,
    endTime: 0,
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

  // 初始化数据并开始处理
  const initAndProcess = useCallback(() => {
    if (
      !isOpen ||
      rawData.length === 0 ||
      initializedRef.current ||
      !processItem
    )
      return;

    initializedRef.current = true;

    // 初始化数据
    const initialProcessData = rawData.map((item, index) => ({
      ...item,
      key: index,
      actionTime: dayjs().format("YYYY-MM-DD HH:mm:ss"),
      multiStatus: Object.fromEntries(
        columns
          .filter((col): col is BatchModalColumn<T> & { id: string } =>
            Boolean(col.isStatusColumn && col.id),
          )
          .map((col) => [col.id, { status: "waiting" } as StatusItem]),
      ),
    }));

    setProcessedData(initialProcessData);
    setFinishCount(0);
    setErrorCount(0);

    // 开始处理
    processingRef.current = true;
    timeRef.current.startTime = new Date().getTime();

    // 处理所有项目
    const processAllItems = async () => {
      await Promise.allSettled(
        initialProcessData.map(async (item, index) => {
          try {
            // 更新所有状态列为处理中
            setProcessedData((prev) => {
              const newData = [...prev];
              newData[index] = {
                ...newData[index],
                multiStatus: Object.fromEntries(
                  Object.entries(newData[index].multiStatus || {}).map(
                    ([key]) => [key, { status: "doing" }],
                  ),
                ),
              };
              return newData;
            });

            // 调用外部处理函数
            const result = await processItem(item);

            // 更新处理结果
            setProcessedData((prev) => {
              const newData = [...prev];
              newData[index] = {
                ...newData[index],
                ...result,
                multiStatus: {
                  ...newData[index].multiStatus,
                  ...result.multiStatus, // 合并返回的状态
                },
              };
              return newData;
            });
          } catch (error) {
            // 更新为失败状态
            setProcessedData((prev) => {
              const newData = [...prev];
              newData[index] = {
                ...newData[index],
                multiStatus: Object.fromEntries(
                  Object.entries(newData[index].multiStatus || {}).map(
                    ([key]) => [
                      key,
                      {
                        status: "danger",
                        errorMsg:
                          error instanceof Error ? error.message : "未知错误",
                      },
                    ],
                  ),
                ),
              };
              return newData;
            });
          }
        }),
      );

      // 记录结束时间
      timeRef.current.endTime = new Date().getTime();
      processingRef.current = false;
    };

    void processAllItems();
  }, [isOpen, rawData, processItem, columns]);

  // 监听isOpen变化
  useEffect(() => {
    if (isOpen) {
      initAndProcess();
    } else {
      // 重置状态
      initializedRef.current = false;
      processingRef.current = false;
    }
  }, [isOpen, initAndProcess]);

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
  const handleDownloadLog = useCallback(() => {
    if (processedData.length === 0) return;

    // 计算用时
    const duration = timeRef.current.endTime - timeRef.current.startTime;
    const formattedDuration = `${Math.floor(duration / 1000 / 60)}分${Math.floor((duration / 1000) % 60)}秒`;

    // 获取当前时间
    const now = new Date();
    const dateStr = now.toISOString().split("T")[0];
    const timeStr = now.toTimeString().split(" ")[0].replace(/:/g, "-");

    // 创建工作簿
    const wb = XLSX.utils.book_new();

    // 动态生成表头
    const statusColumns = columns.filter((col): col is BatchModalColumn<T> =>
      Boolean(col.isStatusColumn),
    );

    // 普通列（非状态列且不是操作时间列）
    const normalColumns = columns.filter(
      (col) =>
        !col.isStatusColumn &&
        col.id !== "actionTime" &&
        col.accessorKey !== "actionTime",
    );

    // 构建表头，确保操作时间在最后
    const headers = [
      ...normalColumns.map((col) => col.header),
      ...statusColumns.map((col) => col.header),
      "操作时间",
    ];

    // 创建工作表，添加标题和描述
    const ws = XLSX.utils.aoa_to_sheet([
      [`${title}批量操作记录`],
      [
        `操作内容：${title}\n操作人：${user?.username || user?.nickname || ""}\n共 ${processedData.length} 条，成功 ${processedData.length - errorCount} 条，失败 ${errorCount} 条，用时 ${formattedDuration}`,
      ],
      headers,
    ]);

    ws["!merges"] = [
      {
        s: {
          r: 0,
          c: 0,
        },
        e: {
          r: 0,
          c: headers.length - 1,
        },
      },
      {
        s: {
          r: 1,
          c: 0,
        },
        e: {
          r: 1,
          c: headers.length - 1,
        },
      },
    ];

    ws["!rows"] = [{ hpt: 20 }, { hpt: 100 }];
    ws["!cols"] = headers.map(() => ({ wch: 30 }));

    // 设置合并单元格的样式，启用自动换行
    const cellA1 = ws.A1 as XLSX.CellObject | undefined;
    const cellA2 = ws.A2 as XLSX.CellObject | undefined;
    if (cellA1)
      cellA1.s = {
        alignment: {
          wrapText: true,
          vertical: "center",
        },
      };
    if (cellA2)
      cellA2.s = {
        alignment: {
          wrapText: true,
          vertical: "center",
        },
      };

    // 动态生成数据行
    XLSX.utils.sheet_add_json(
      ws,
      processedData.map((item) => {
        const rowData: Record<string, string | number | undefined> = {};

        // 普通列 - 确保正确获取数据
        normalColumns.forEach((col) => {
          const accessor = col.accessorKey || col.id;
          if (typeof accessor === "string" && col.header) {
            const value = item[accessor as keyof T];
            rowData[accessor] =
              typeof value === "string" || typeof value === "number"
                ? value
                : undefined;
          }
        });

        // 状态列
        statusColumns.forEach((col) => {
          const id = col.id;

          if (col.header && typeof id === "string") {
            const status = item.multiStatus?.[id] || {
              status: "waiting" as SyncStatus,
            };

            rowData[id] = `${StatusText[status.status]}${
              status.status === "danger" && status.errorMsg
                ? `：错误，${status.errorMsg}`
                : ""
            }`;
          }
        });

        rowData["操作时间"] = item.actionTime || "";
        return rowData;
      }),
      {
        skipHeader: true,
        origin: "A4",
      },
    );

    // 添加工作表到工作簿
    XLSX.utils.book_append_sheet(wb, ws, title);

    // 生成文件名
    const fileName = `${title}批量操作记录_${dateStr}_${timeStr}.xlsx`;

    // 下载文件
    XLSX.writeFile(wb, fileName);
  }, [
    processedData,
    columns,
    title,
    user?.username,
    user?.nickname,
    errorCount,
  ]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="flex !max-h-[500px] !w-auto !min-w-[660px] !max-w-full flex-col gap-0 !px-0">
        <DialogHeader className="border-border shrink-0 border-b pb-4 pl-5">
          <DialogTitle className="text-foreground/80 text-sm font-medium">
            {title}
          </DialogTitle>
        </DialogHeader>
        <div className="border-border flex shrink-0 items-center justify-between border-b px-5 pb-4">
          <div className="text-foreground/80 pt-4 text-sm font-semibold">
            <span className="font-medium">已完成</span> {finishCount}/
            {processedData.length} <span className="font-medium">失败</span>{" "}
            {errorCount}
          </div>
          <Button
            className="underline"
            disabled={
              finishCount !== processedData.length || processedData.length === 0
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
      </DialogContent>
    </Dialog>
  );
}
