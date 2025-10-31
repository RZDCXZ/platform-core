"use client";

import { Check, Loader2, X } from "lucide-react";
import React, { ReactNode, useState } from "react";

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

export interface ConfirmDialogProps {
  open: boolean;
  title?: string;
  description?: string | ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "destructive";
  isLoading?: boolean;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
  onOpenChange?: (open: boolean) => void;
}

/**
 * 确认对话框 UI 组件
 *
 * 这是一个纯 UI 组件，可以独立使用，也可以配合 ConfirmDialogProvider 使用
 *
 * @example
 * // 直接使用
 * <ConfirmDialog
 *   open={isOpen}
 *   title="确认删除"
 *   description="您确定要删除这个项目吗？"
 *   variant="destructive"
 *   onConfirm={handleConfirm}
 *   onCancel={() => setIsOpen(false)}
 * />
 */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title = "确认操作",
  description = "您确定要执行此操作吗？",
  confirmText = "确认",
  cancelText = "取消",
  variant = "default",
  isLoading = false,
  onConfirm,
  onCancel,
  onOpenChange,
}) => {
  const [internalLoading, setInternalLoading] = useState(false);

  const handleConfirm = async (e: React.MouseEvent) => {
    if (!onConfirm) return;
    e.preventDefault();

    setInternalLoading(true);
    try {
      await onConfirm();
    } catch (error) {
      // 让调用方处理错误
      console.warn("ConfirmDialog onConfirm error:", error);
    } finally {
      setInternalLoading(false);
    }
  };

  const loading = isLoading || internalLoading;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-card gap-0 p-0">
        <AlertDialogHeader className="border-b-[0.5px] border-[#2222220D] p-5">
          <AlertDialogTitle className="text-sm font-medium">
            {title}
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription asChild={typeof description !== "string"} className="text-foreground/100 border-b-[0.5px] border-[#2222220D] p-5">
          {description}
        </AlertDialogDescription>
        <AlertDialogFooter className="gap-3 px-5 py-3">
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={loading}
            className={`h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px] ${
              variant === "destructive"
                ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                : ""
            }`}
          >
            {loading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Check size={16} />
            )}
            {confirmText}
          </AlertDialogAction>
          <AlertDialogCancel
            onClick={onCancel}
            disabled={loading}
            className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
          >
            <X className="size-4" />
            {cancelText}
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
