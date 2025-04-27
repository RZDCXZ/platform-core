import { lodash } from "@repo/ts-utils/lodash";
import { useCallback, useState } from "react";

import { MAX_TABLE_RECORDS } from "src/config";
import { writeXlsx } from "src/lib/xlsx";

export interface ApiResult<T> {
  result: T[];
  total: number;
}

export enum ExportStatus {
  INIT = "INIT",
  FETCHING = "FETCHING",
  WRITING = "WRITING",
  SUCCESS = "SUCCESS",
  FAILURE = "FAILURE",
}

export type XlsxExportState = {
  total: number; // 总数
  progress: number; // 进度
  status: ExportStatus; // 导出状态
  error?: string; // 错误信息
};

export const useExport = <K extends object, T extends object = object>(
  list: (params: K) => Promise<ApiResult<T> | undefined>,
  columns: any[],
  options?: {
    onSuccess?: () => void;
    onFailure?: (error: any) => void;
    showRowNo?: boolean;
  },
  dataSource?: any[],
) => {
  const [progress, setProgress] = useState(0);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState(ExportStatus.INIT);
  const [error, setError] = useState<string>();

  const call = useCallback(
    async (args?: K, filename?: string) => {
      let page = 1;
      let result: T[] = [];
      const pageSize = 1000;

      async function _func(
        list: (params: K) => Promise<ApiResult<T> | undefined>,
        args?: K,
      ) {
        const res = await list(
          Object.assign(args || {}, {
            limit: pageSize,
            offset: (page - 1) * pageSize,
          }) as K,
        );
        if (!res) return;
        const { result: data, total: totalCount } = res;
        if (data) {
          result = result.concat(data);
        }
        const total = Math.min(MAX_TABLE_RECORDS, totalCount);
        setProgress(Math.floor((page * pageSize * 100) / total));
        setTotal(total);

        if (page * pageSize < total) {
          page++;
          await _func(list, args);
        }
      }

      try {
        setStatus(ExportStatus.FETCHING);
        if (dataSource) {
          result = dataSource;
          setProgress(100);
          setTotal(dataSource.length);
        } else {
          await _func(list, args);
        }
        setStatus(ExportStatus.WRITING);

        // 根据 columns 转换
        const exportColumns = columns.filter(
          (col) => col.accessorFn || col.accessorKey, // 过滤掉 display 类型列
        );
        const records = result.map((row) => {
          const record: Record<string, any> = {};
          for (const col of exportColumns) {
            let value;

            if (col.accessorFn) {
              value = col.accessorFn(row);
            } else if (col.accessorKey) {
              value = lodash.get(row, col.accessorKey);
            }

            if (value !== undefined) {
              lodash.set(record, col.id || col.accessorKey, value);
            }
          }

          return record;
        });
        writeXlsx({
          rows: options?.showRowNo
            ? records.map((item, index) => ({ ...item, rowNo: index + 1 }))
            : records,
          columns: options?.showRowNo
            ? [...[{ header: "序号", accessorKey: "rowNo" }], ...exportColumns]
            : exportColumns,
          distFile: filename,
        });

        setStatus(ExportStatus.SUCCESS);
        options?.onSuccess?.();
      } catch (e) {
        setStatus(ExportStatus.FAILURE);
        setError((e as unknown as Error)?.message);
        options?.onFailure?.(e);
        console.log(e);
      }
    },
    [list, columns],
  );

  return [{ total, progress, status, error }, call] as const;
};
