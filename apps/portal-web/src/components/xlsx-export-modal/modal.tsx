import { lodash } from "@repo/ts-utils/lodash";
import { Check, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";

import { MAX_TABLE_RECORDS } from "src/config";
import { ExportStatus, useExport } from "src/lib/react-xlsx";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

import type { ApiResult } from "src/lib/react-xlsx";

interface ModalExportProps<K extends object, T extends object = object> {
  api: (params: K) => Promise<ApiResult<T> | undefined>;
  dataSource?: unknown[];
  args?: K;
  columns: unknown[];
  filename?: string;
  onClose: () => void;
  onFinish?: () => void;
  title?: string;
  total?: number;
  options?: {
    onSuccess?: () => void;
    onFailure?: (error: unknown) => void;
    showRowNo?: boolean;
  };
}

function getTip(status: ExportStatus, error?: string) {
  switch (status) {
    case ExportStatus.INIT:
      return "准备导出";
    case ExportStatus.FETCHING:
      return "正在下载...";
    case ExportStatus.WRITING:
      return "正在写入文件...";
    case ExportStatus.SUCCESS:
      return "导出成功";
    case ExportStatus.FAILURE:
      return error || "导出失败";
  }
}

function getColor(status: ExportStatus) {
  switch (status) {
    case ExportStatus.FAILURE:
      return "red";
    default:
  }
}

function getLoading(status: ExportStatus) {
  switch (status) {
    case ExportStatus.FETCHING:
    case ExportStatus.WRITING:
      return true;
    default:
      return false;
  }
}

function getOkText(status: ExportStatus) {
  switch (status) {
    case ExportStatus.SUCCESS:
      return "完成";
    case ExportStatus.FAILURE:
      return "关闭";
    default:
      return "导出";
  }
}

export function ExportModal<K extends object, T extends object = object>(
  props: ModalExportProps<K, T>,
) {
  const {
    api,
    dataSource,
    args,
    columns,
    filename,
    onClose,
    onFinish,
    title,
    total: totalProps,
    options,
  } = props;
  const [state, callExport] = useExport<K, T>(
    api,
    columns,
    options,
    dataSource,
  );

  const { progress, status, error } = state;
  const [total, setTotal] = useState(totalProps);

  const handleClose = () => {
    onClose();
  };
  const handleOk = async (): Promise<void> => {
    if (status === ExportStatus.INIT) {
      await callExport(args, filename);
    }
    if (status === ExportStatus.SUCCESS || status === ExportStatus.FAILURE) {
      onFinish?.();
      onClose();
    }
  };

  useEffect(() => {
    if (!totalProps) {
      const getTotalCount = async () => {
        const res = await api({
          ...(args || {}),
          limit: 10,
        } as K);
        if (res) {
          setTotal(res.total);
        }
      };
      void getTotalCount();
    }
  }, [api, args, totalProps]);

  return (
    <AlertDialog open>
      <AlertDialogContent className="bg-card gap-0 p-0">
        <AlertDialogHeader className="border-border border-b-[0.5px] px-5 py-4">
          <AlertDialogTitle className="text-foreground text-sm font-medium">
            {title}
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription
          className="border-border flex flex-col gap-6 border-b-[0.5px] p-5"
          asChild
        >
          <div>
            {total === undefined
              ? null
              : total === 0
                ? "没有可导出的记录。"
                : `本次将导出 ${lodash.min([total, MAX_TABLE_RECORDS])} 条记录。`}
            <p className="my-2" style={{ color: getColor(status) }}>
              {getTip(status, error)}
            </p>
            <Progress
              className={cn(
                "h-[20px] w-[450px]",
                status === ExportStatus.FAILURE && "[&>div]:bg-error", // 失败时进度条颜色为error色
              )}
              value={progress}
            />
          </div>
        </AlertDialogDescription>
        <AlertDialogFooter className="gap-3 px-5 py-3">
          <AlertDialogAction
            className="h-8 cursor-pointer rounded"
            onClick={handleOk}
            disabled={[ExportStatus.FETCHING].includes(status) || total === 0}
          >
            {getLoading(status) ? (
              <Loader2 className="mr-2 animate-spin" />
            ) : (
              <Check size={16} />
            )}
            {getOkText(status)}
          </AlertDialogAction>
          <AlertDialogCancel
            className="h-8 cursor-pointer rounded"
            disabled={
              status !== ExportStatus.WRITING && status !== ExportStatus.INIT
            }
            onClick={handleClose}
          >
            <X size={16} />
            取消
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
