"use client";

import { Check, Loader2, X } from "lucide-react";
import { ReactNode } from "react";

import { DIALOG_STYLES } from "@/components/dialog/styles";
import TextTruncate from "@/components/text-truncate/text-truncate";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface BaseDialogProps {
  /**
   * 对话框是否打开
   */
  open: boolean;
  /**
   * 对话框打开状态变化回调
   */
  onOpenChange: (open: boolean) => void;
  /**
   * 对话框标题
   */
  title: string | ReactNode;
  /**
   * 对话框内容
   */
  children: ReactNode;
  /**
   * 对话框底部内容（可选）
   * 当提供时，会覆盖默认的按钮区域
   */
  footer?: ReactNode;
  /**
   * 禁用配置
   */
  disabled?: {
    /** 是否禁用确认按钮 */
    confirm?: boolean;
    /** 是否禁用取消按钮 */
    cancel?: boolean;
    /** 是否禁用对话框关闭（阻止用户通过ESC或点击遮罩关闭） */
    close?: boolean;
  };
  /**
   * 按钮配置（当没有自定义 footer 时生效）
   */
  buttons?: {
    /** 是否显示确认按钮 */
    showConfirm?: boolean;
    /** 是否显示取消按钮 */
    showCancel?: boolean;
    /** 确认按钮文本 */
    confirmText?: string;
    /** 取消按钮文本 */
    cancelText?: string;
    /** 确认按钮点击回调 */
    onConfirm?: () => void;
    /** 取消按钮点击回调 */
    onCancel?: () => void;
    /** 确认按钮是否加载中 */
    confirmLoading?: boolean;
  };
  /**
   * 自定义样式类名
   */
  classNames?: {
    /** 对话框内容容器样式 */
    content?: string;
    /** 对话框标题头部样式 */
    header?: string;
    /** 对话框主体内容样式 */
    body?: string;
    /** 对话框标题样式 */
    title?: string;
    /** 对话框底部样式 */
    footer?: string;
  };
  /**
   * 标题最多显示的行数，超出部分显示省略号
   * 默认为 1
   */
  maxTitleLines?: number;
}

/**
 * 通用弹窗容器组件
 *
 * 提供统一的对话框布局和样式，可作为所有弹窗组件的基础容器
 * 包含标题栏、内容区域和可选的底部区域的标准布局，参考 FormDialog 的设计
 * 支持默认按钮配置、禁用状态控制，也可以完全自定义 footer
 *
 * @example
 * ```tsx
 * // 使用默认按钮
 * <BaseDialog
 *   open={open}
 *   onOpenChange={setOpen}
 *   title="确认删除"
 *   buttons={{
 *     showConfirm: true,
 *     showCancel: true,
 *     onConfirm: handleDelete,
 *     confirmLoading: isDeleting
 *   }}
 * >
 *   确定要删除这个项目吗？
 * </BaseDialog>
 *
 * // 使用禁用配置
 * <BaseDialog
 *   open={open}
 *   onOpenChange={setOpen}
 *   title="处理中..."
 *   disabled={{
 *     confirm: isProcessing,
 *     close: isProcessing
 *   }}
 *   buttons={{
 *     showConfirm: true,
 *     showCancel: true,
 *     onConfirm: handleConfirm
 *   }}
 * >
 *   正在处理中，请稍候...
 * </BaseDialog>
 *
 * // 使用自定义 footer
 * <BaseDialog
 *   open={open}
 *   onOpenChange={setOpen}
 *   title="查看详细信息"
 *   footer={<Button onClick={onConfirm}>确认</Button>}
 * >
 *   <YourContent />
 * </BaseDialog>
 *
 * // 仅展示内容，无按钮
 * <BaseDialog
 *   open={open}
 *   onOpenChange={setOpen}
 *   title="详细信息"
 * >
 *   <YourContent />
 * </BaseDialog>
 * ```
 */
export function BaseDialog({
  open,
  onOpenChange,
  title,
  children,
  footer,
  disabled,
  buttons,
  classNames,
  maxTitleLines = 1,
}: BaseDialogProps) {
  // 处理对话框关闭
  const handleOpenChange = (newOpen: boolean) => {
    // 如果设置了禁用关闭，且试图关闭对话框，则不执行
    if (disabled?.close && !newOpen) {
      return;
    }
    onOpenChange(newOpen);
  };

  // 渲染默认按钮
  const renderDefaultButtons = () => {
    if (!buttons) return null;

    const {
      showConfirm = false,
      showCancel = false,
      confirmText = "确定",
      cancelText = "取消",
      onConfirm,
      onCancel,
      confirmLoading = false,
    } = buttons;

    if (!showConfirm && !showCancel) return null;

    // 计算按钮禁用状态
    const confirmDisabled = disabled?.confirm || confirmLoading;
    const cancelDisabled = disabled?.cancel || confirmLoading;

    return (
      <DialogFooter className={cn(
        DIALOG_STYLES.footer,
        classNames?.footer
      )}>
        {showConfirm && (
          <Button
            color="primary"
            disabled={confirmDisabled}
            size="sm"
            onClick={onConfirm}
            className="gap-1.5 rounded-lg text-xs"
          >
            {confirmLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Check size={16} />
            )}
            {confirmText}
          </Button>
        )}

        {showCancel && (
          <DialogClose asChild disabled={disabled?.close}>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCancel}
              disabled={cancelDisabled}
              className="gap-1.5 rounded-lg text-xs"
            >
              <X size={16} />
              {cancelText}
            </Button>
          </DialogClose>
        )}
      </DialogFooter>
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className={cn(
        DIALOG_STYLES.content,
        classNames?.content
      )}>
        <DialogHeader className={cn(
          DIALOG_STYLES.header,
          classNames?.header
        )}>
          <DialogTitle className={cn(
            DIALOG_STYLES.title,
            classNames?.title
          )}>
            {typeof title === "string" ? (
              <TextTruncate
                text={title}
                lines={maxTitleLines}
              />
            ) : (
              title
            )}
          </DialogTitle>
        </DialogHeader>

        <DialogBody className={cn(
          DIALOG_STYLES.body,
          classNames?.body
        )}>
          {children}
        </DialogBody>

        {/* 优先使用自定义 footer，否则使用默认按钮 */}
        {footer ? (
          <DialogFooter className={cn(
            DIALOG_STYLES.footer,
            classNames?.footer
          )}>
            {footer}
          </DialogFooter>
        ) : (
          renderDefaultButtons()
        )}
      </DialogContent>
    </Dialog>
  );
}
