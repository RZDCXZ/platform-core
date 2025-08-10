"use client";

import { FileType2, Package } from "lucide-react";
import { useMemo } from "react";

import type {
  Plugin,
  PluginContext,
  UploadFile,
} from "@/components/file-upload/types";
import { type PresetLabelKey } from "@/features/resource-label";

import { syncResourceAction } from "./action";

export interface UseResourcePluginOptions {
  onShowResourceModal?: (context: PluginContext) => void;
  onShowInfoModal?: () => void;
  showInfoEdit?: boolean;
  showResourceSelect?: boolean;
  syncResource?: boolean;
  presetLabelKeys?: PresetLabelKey[];
}

/**
 * 资源选择插件 Hook
 * 提供资源库选择功能的插件实现
 */
export function useResourcePlugin(options: UseResourcePluginOptions = {}) {
  const plugin: Plugin = useMemo(() => {
    const actions = [];

    // 资源库选择菜单项
    if (options.showResourceSelect) {
      actions.push({
        name: "resource-select",
        label: "资源库",
        icon: <Package size={18} />,
        displayOrder: 1,
        execute: (context: PluginContext) => {
          options.onShowResourceModal?.(context);
        },
      });
    }

    // 信息编辑菜单项
    if (options.showInfoEdit) {
      actions.push({
        name: "info-edit",
        label: "信息",
        icon: <FileType2 size={18} />,
        displayOrder: 2,
        shouldShow: (context: PluginContext) => context.currentFiles.length > 0,
        execute: () => {
          options.onShowInfoModal?.();
        },
      });
    }

    // 资源同步逻辑
    const onUploadDone = options.syncResource ? async (files: UploadFile[]) => {
      try {
        for (const file of files) {
          if (file.hash) {
            await syncResourceAction({
              md5Metadata: file.hash,
              name: file.name!,
              fileUrl: file.url,
              contentType: file.mimeType!,
              labelKeys: options.presetLabelKeys,
            });
          }
        }
      } catch (error) {
        console.error("Failed to sync resource:", error);
      }
    } : undefined;

    return {
      name: "resource-library",
      actions,
      onUploadDone,
    };
  }, [options]);

  return plugin;
}
