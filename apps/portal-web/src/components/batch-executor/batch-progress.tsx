"use client";

import { Check, Loader2, X } from "lucide-react";
import { useEffect } from "react";

import { BaseDialog } from "@/components/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

import { BatchExecutorStatus, useBatchExecutor, type BatchExecutorOptions } from "./use-batch-executor";

export interface BatchProgressProps<T, R> extends BatchExecutorOptions<T, R> {
  open: boolean;
  title: string;
  onClose: () => void;
  onCancel?: () => void;
  // UI customization
  showSuccessCount?: boolean;
  showCancelButton?: boolean;
  closeButtonText?: string;
  cancelButtonText?: string;
}

export function BatchProgress<T, R>({
  open,
  title,
  onClose,
  onCancel,
  items,
  execute,
  concurrency,
  onProgress,
  showSuccessCount = true,
  showCancelButton = false,
  closeButtonText = "完成",
  cancelButtonText = "取消",
}: BatchProgressProps<T, R>) {
  // 内部使用 useBatchExecutor
  const executor = useBatchExecutor({
    items,
    execute,
    concurrency,
    onProgress,
  });

  const { results, status, completed, total } = executor;
  const processing = status === BatchExecutorStatus.RUNNING;
  const success = results.filter(result => !result.error).length;
  const progressPercent = total > 0 ? (completed / total) * 100 : 0;

  // 当对话框打开时自动开始执行
  useEffect(() => {
    if (open && status === BatchExecutorStatus.IDLE) {
      executor.start();
    }
  }, [open, status, executor]);

  const handleCancel = () => {
    if (onCancel && processing) {
      onCancel();
    }
    if (processing) {
      executor.cancel();
    }
  };

  const handleClose = () => {
    if (!processing) {
      executor.reset();
      onClose();
    }
  };

  const footer = (
    <div className="flex gap-2">
      {showCancelButton && processing && (
        <Button
          onClick={handleCancel}
          className="rounded"
          variant="outline"
          type="button"
          disabled={!onCancel}
        >
          <X size={16} />
          {cancelButtonText}
        </Button>
      )}

      <Button
        onClick={handleClose}
        className="rounded"
        disabled={processing}
        type="button"
      >
        {processing ? (
          <Loader2 className="animate-spin" size={16} />
        ) : (
          <Check size={16} />
        )}
        {closeButtonText}
      </Button>
    </div>
  );

  return (
    <BaseDialog
      open={open}
      onOpenChange={processing ? () => {} : handleClose}
      title={title}
      footer={footer}
    >
        <Progress
          value={progressPercent}
          className="w-full mb-2"
        />

        <div className="text-muted-foreground text-sm">
          {showSuccessCount ? (
            <span>
              操作{processing ? "中" : "完成"}：{success}/{total}
            </span>
          ) : (
            <span>
              进度：{completed}/{total}
            </span>
          )}
        </div>
    </BaseDialog>
  );
}
