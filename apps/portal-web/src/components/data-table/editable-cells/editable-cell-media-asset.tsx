"use client";

import { Eye, PenLine } from "lucide-react";
import React, { useState, useCallback } from "react";

import { EditableCellProps } from "@/components/data-table/types";
import { BaseDialog } from "@/components/dialog";
import { MediaAssetContent } from "@/components/reource-uploader/media-asset/media-asset-content";
import {
  MediaAssetField,
  MediaAssetMode,
} from "@/components/reource-uploader/media-asset/types";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { MediaAssets } from "@/features";

/**
 * 可编辑单元格媒体资源属性
 */
interface EditableCellMediaAssetProps {
  /** 媒体资源字段数据 */
  value: MediaAssetField[];
  /** 更新回调函数，直接传递当前的媒体资源数据 */
  onUpdate?: (mediaAssets: Record<string, MediaAssets>) => void;
  /** 表格实例，用于获取 disableEdit 状态 */
  table: EditableCellProps["table"];
  /** 是否可以查看 */
  canView?: boolean;
  /** 弹窗标题 */
  title?: string;
}

/**
 * 可编辑媒体资源单元格组件
 * 提供查看和编辑媒体资源的弹窗界面
 */
export function EditableCellMediaAsset({
  value,
  onUpdate,
  table,
  canView = true,
  title = "媒体资源",
}: EditableCellMediaAssetProps) {
  const [mode, setMode] = useState<MediaAssetMode | null>(null);
  const [currentMediaAssets, setCurrentMediaAssets] = useState<Record<
    string,
    MediaAssets
  > | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  /**
   * 错误状态控制 - 层级1（最外层）
   *
   * 该状态用于控制模态框确认按钮的启用/禁用状态
   * 当子组件中有任何文件上传失败时，此状态会被设置为 true，从而禁用确认按钮
   *
   * 数据流向：
   * MediaAssetCell (错误发生) → MediaAssetContent (汇总错误) → 此处 (禁用按钮)
   */
  const [hasError, setHasError] = useState<boolean>(false);
  const disableEdit = table?.options?.meta?.context?.disableEdit;

  const handleFieldUpdate = useCallback(
    (mediaAssets: Record<string, MediaAssets>) => {
      // 只在编辑模式下记录当前状态
      if (mode === "edit") {
        setCurrentMediaAssets(mediaAssets);
      }
    },
    [mode],
  );

  const openModal = useCallback(
    (modalMode: MediaAssetMode) => {
      setMode(modalMode);
      /**
       * 重置错误状态
       * 每次打开模态框时都需要清空错误状态，确保不会受到上次操作的影响
       */
      setHasError(false);

      if (modalMode === "edit") {
        // 在编辑模式下，初始化当前媒体资源状态
        const initialMediaAssets: Record<string, MediaAssets> = {};
        value.forEach((field) => {
          // 包含所有字段，即使没有初始值
          initialMediaAssets[field.id] = field.value || {};
        });
        setCurrentMediaAssets(initialMediaAssets);
      } else {
        setCurrentMediaAssets(null);
      }
    },
    [value],
  );

  const closeModal = useCallback(() => {
    setMode(null);
    setCurrentMediaAssets(null);
    /**
     * 清理错误状态
     * 关闭模态框时重置错误状态，避免状态泄漏到下次打开
     */
    setHasError(false);
  }, []);

  const handleConfirm = useCallback(() => {
    // 如果有当前状态，应用更新；否则保持原有数据不变
    if (currentMediaAssets) {
      setLoading(true);
      // 使用 setTimeout 模拟加载过程
      setTimeout(() => {
        onUpdate?.(currentMediaAssets);
        setLoading(false);
        closeModal();
      }, 500);
    } else {
      closeModal();
    }
  }, [currentMediaAssets, onUpdate, closeModal]);

  return (
    <>
      <div className="size-full">
        <div className="flex items-center justify-start gap-1">
          {canView && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" onClick={() => openModal("view")}>
                  <Eye size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>查看</TooltipContent>
            </Tooltip>
          )}

          {!disableEdit && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" onClick={() => openModal("edit")}>
                  <PenLine size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>编辑</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
      {mode && (
        <BaseDialog
          title={mode === "view" ? `查看${title}` : `编辑${title}`}
          open={mode !== null}
          onOpenChange={(open) => {
            if (!open) {
              closeModal();
            }
          }}
          classNames={{
            content:
              "w-[800px]! max-w-[800px]! max-h-[90vh] overflow-y-auto px-0 pb-3",
          }}
          disabled={{
            /**
             * 确认按钮禁用控制
             *
             * 当 hasError 为 true 时禁用确认按钮，防止用户在有文件上传失败的情况下提交表单
             * hasError 的值由子组件 MediaAssetContent 通过 onErrorStateChange 回调设置
             */
            confirm: hasError,
          }}
          buttons={{
            showCancel: mode === "edit",
            showConfirm: mode === "edit",
            onConfirm: handleConfirm,
            confirmLoading: loading,
          }}
        >
          <MediaAssetContent
            mode={mode}
            fields={value}
            onUpdate={mode === "edit" ? handleFieldUpdate : undefined}
            /**
             * 错误状态变化回调
             *
             * 当 MediaAssetContent 中的任何文件上传失败或成功时，都会调用此回调
             * 直接传递 setHasError 函数，让子组件可以更新父组件的错误状态
             *
             * 工作流程：
             * 1. MediaAssetCell 检测到文件上传失败/成功
             * 2. MediaAssetContent 汇总所有上传器的错误状态
             * 3. 通过此回调通知父组件更新 hasError
             * 4. hasError 变化触发确认按钮的启用/禁用
             */
            onErrorStateChange={setHasError}
          />
        </BaseDialog>
      )}
    </>
  );
}
