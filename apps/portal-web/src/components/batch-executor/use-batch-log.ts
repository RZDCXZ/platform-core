"use client";

import { useCallback } from "react";
import * as XLSX from "xlsx-js-style";

import { useAuthContext } from "@/contexts/auth";

import { StatusText } from "./batch-table";

import type {
  BatchTableColumn,
  ProcessableItem,
  SyncStatus,
} from "./batch-table";

export interface UseBatchLogOptions<T extends ProcessableItem> {
  title?: string;
  columns: BatchTableColumn<T>[];
}

export function useBatchLog<T extends ProcessableItem>({
  title = "批量操作",
  columns,
}: UseBatchLogOptions<T>) {
  const {
    state: { user },
  } = useAuthContext();

  const downloadLog = useCallback(
    (processedData: T[], startTime?: number, endTime?: number) => {
      if (processedData.length === 0) return;

      // 计算用时
      let formattedDuration = "未知";
      if (startTime && endTime) {
        const duration = endTime - startTime;
        formattedDuration = `${Math.floor(duration / 1000 / 60)}分${Math.floor((duration / 1000) % 60)}秒`;
      }

      // 计算统计信息
      let errorCount = 0;
      processedData.forEach((item) => {
        const statusEntries = Object.entries(item.multiStatus || {});
        const hasError = statusEntries.some(([_, s]) => s.status === "danger");
        if (hasError) errorCount++;
      });

      // 获取当前时间用于文件名
      const now = new Date();
      const dateStr = now.toISOString().split("T")[0];
      const timeStr = now.toTimeString().split(" ")[0].replace(/:/g, "-");

      // 创建工作簿
      const wb = XLSX.utils.book_new();

      // 动态生成表头
      const statusColumns = columns.filter((col): col is BatchTableColumn<T> =>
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
    },
    [title, columns, user?.username, user?.nickname],
  );

  return { downloadLog };
}
