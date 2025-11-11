"use client";

import { Eye, PenLine } from "lucide-react";
import React, { useState, useCallback } from "react";

import { EditableCellProps } from "@/components/data-table/types";
import { BaseDialog } from "@/components/dialog";
import { MediaAssetContent } from "@/components/reource-uploader/media-asset/media-asset-content";
import { MediaAssetField, MediaAssetMode } from "@/components/reource-uploader/media-asset/types";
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
  const [currentMediaAssets, setCurrentMediaAssets] = useState<Record<string, MediaAssets> | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const disableEdit = table?.options?.meta?.context?.disableEdit;

  const handleFieldUpdate = useCallback(
    (mediaAssets: Record<string, MediaAssets>) => {
      // 只在编辑模式下记录当前状态
      if (mode === "edit") {
        setCurrentMediaAssets(mediaAssets);
      }
    },
    [mode]
  );

  const openModal = useCallback((modalMode: MediaAssetMode) => {
    setMode(modalMode);

    if (modalMode === "edit") {
      // 在编辑模式下，初始化当前媒体资源状态
      const initialMediaAssets: Record<string, MediaAssets> = {};
      value.forEach(field => {
        // 包含所有字段，即使没有初始值
        initialMediaAssets[field.id] = field.value || {};
      });
      setCurrentMediaAssets(initialMediaAssets);
    } else {
      setCurrentMediaAssets(null);
    }
  }, [value]);

  const closeModal = useCallback(() => {
    setMode(null);
    setCurrentMediaAssets(null);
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
          title={title}
          open={mode !== null}
          onOpenChange={(open) => {
            if (!open) {
              closeModal();
            }
          }}
          classNames={{ content: "w-[800px]! max-w-[800px]! max-h-[90vh] overflow-y-auto px-0 pb-3" }}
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
          />
        </BaseDialog>
      )}
    </>
  );
}
