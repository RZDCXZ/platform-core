import { Loader2, Check, X } from "lucide-react";
import React from "react";

import { DIALOG_STYLES } from "@/components/dialog/styles";
import { TextTruncate } from "@/components/text-truncate";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogBody,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { cn } from "@/lib/utils";

import type { UseFormReturn } from "react-hook-form";

export interface FormDialogProps {
  /** 弹窗标题 */
  title: string;
  /** 弹窗开关状态 */
  open: boolean;
  /** 弹窗状态改变回调 */
  onOpenChange: (open: boolean) => void;
  /** react-hook-form 实例 */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 通用表单实例
  form: UseFormReturn<any>;
  /** 加载状态 */
  isLoading?: boolean;
  /** 表单提交回调 */
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  /** 表单内容 */
  children: React.ReactNode;
  /** 表单重置回调，在弹窗关闭时调用 */
  onReset?: () => void;
  /** 自定义样式类名 */
  classNames?: {
    content?: string;
    header?: string;
    body?: string;
    footer?: string;
  };
  /** 自定义按钮文本 */
  buttonText?: {
    submit?: string;
    cancel?: string;
  };
  /** 是否禁用取消按钮 */
  disableCancel?: boolean;
  /** 标题最多显示的行数，超出部分显示省略号 */
  maxTitleLines?: number;
}

export function FormDialog({
  title,
  open,
  onOpenChange,
  form,
  isLoading = false,
  onSubmit,
  children,
  classNames,
  buttonText = { submit: "确定", cancel: "取消" },
  disableCancel = false,
  onReset,
  maxTitleLines = 1,
}: FormDialogProps) {
  // 处理弹窗关闭，确保重置表单
  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && onReset) {
      onReset(); // 关闭时重置表单
    }
    onOpenChange(newOpen);
  };

  // 处理提交函数
  const handleSubmit = async (e?: React.BaseSyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    await onSubmit(e);
  };

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      void handleSubmit();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className={cn(
          DIALOG_STYLES.content,
          classNames?.content
        )}
        onKeyDown={handleKeyDown}
      >
        <DialogHeader className={cn(
          DIALOG_STYLES.header,
          classNames?.header
        )}>
          <DialogTitle className={DIALOG_STYLES.title}>
            <TextTruncate
              text={title}
              lines={maxTitleLines}
            />
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={handleSubmit} className="contents">
            <DialogBody className={cn(
              DIALOG_STYLES.formBody,
              classNames?.body
            )}>
              {children}
            </DialogBody>

            <DialogFooter className={cn(
              DIALOG_STYLES.footer,
              classNames?.footer
            )}>
              <Button
                color="primary"
                disabled={isLoading}
                size="sm"
                type="button"
                onClick={handleSubmit}
                className="gap-1.5 rounded-lg text-xs"
              >
                {isLoading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Check size={16} />
                )}
                {buttonText.submit}
              </Button>

              {!disableCancel && (
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isLoading}
                    className="gap-1.5 rounded-lg text-xs"
                  >
                    <X size={16} />
                    {buttonText.cancel}
                  </Button>
                </DialogClose>
              )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
