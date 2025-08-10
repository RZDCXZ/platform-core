"use client";

import { Check, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

export interface BatchProgressData {
  current: number;
  total: number;
  success: number;
  processing: boolean;
  completed: boolean;
}

export interface BatchProgressModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  onExecute: () => {
    items: unknown[];
    processItem: (item: unknown, index: number) => Promise<void>;
  };
}

export function BatchProgressModal({
  open,
  title,
  onClose,
  onExecute,
}: BatchProgressModalProps) {
  const [progress, setProgress] = useState<BatchProgressData>({
    current: 0,
    total: 0,
    success: 0,
    processing: false,
    completed: false,
  });

  useEffect(() => {
    if (open && !progress.processing && !progress.completed) {
      void executeBatch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ignore
  }, [open]);

  const executeBatch = async () => {
    try {
      const { items, processItem } = onExecute();

      if (items.length === 0) {
        setProgress({
          current: 0,
          total: 0,
          success: 0,
          processing: false,
          completed: true,
        });
        return;
      }

      // 初始化进度
      setProgress({
        current: 0,
        total: items.length,
        success: 0,
        processing: true,
        completed: false,
      });

      let completedCount = 0;
      let successCount = 0;

      const promises = items.map((item, index) =>
        processItem(item, index)
          .then(() => {
            successCount++;
          })
          .catch((error) => {
            console.error(`项目 ${index + 1} 处理失败:`, error);
          })
          .finally(() => {
            completedCount++;
            // 实时更新进度
            setProgress({
              current: completedCount,
              total: items.length,
              success: successCount,
              processing: completedCount < items.length,
              completed: completedCount === items.length,
            });
          }),
      );

      // 等待所有任务完成
      await Promise.allSettled(promises);

      // 记录最终结果
      const failureCount = items.length - successCount;
      if (failureCount > 0) {
        console.warn(
          `批量操作完成，成功: ${successCount}，失败: ${failureCount}`,
        );
      }
    } catch (error) {
      console.error("批量操作执行失败:", error);
      setProgress({
        current: 0,
        total: 0,
        success: 0,
        processing: false,
        completed: true,
      });
    }
  };

  const handleClose = () => {
    // 重置进度状态
    setProgress({
      current: 0,
      total: 0,
      success: 0,
      processing: false,
      completed: false,
    });
    onClose();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={progress.processing ? undefined : handleClose}
    >
      <DialogContent className="gap-0 p-0">
        <DialogHeader>
          <DialogTitle className="border-border text-foreground font-medium/80 border-b px-5 py-5 text-sm">
            {title}
          </DialogTitle>
        </DialogHeader>
        <div className="h-25 space-y-3 p-5">
          <Progress
            value={
              progress.total > 0 ? (progress.current / progress.total) * 100 : 0
            }
            className="w-full"
          />
          <div className="text-muted-foreground text-sm">
            <span>
              操作{progress.processing ? "中" : "完成"}：{progress.success}/
              {progress.total}
            </span>
          </div>
        </div>
        <DialogFooter className="border-border border-t px-5 py-3">
          <Button
            onClick={handleClose}
            className="rounded"
            disabled={progress.processing}
            type="button"
          >
            {progress.processing ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Check size={16} />
            )}
            完成
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
