"use client";

import { useRef, useCallback } from "react";

import type {
  EditableCellProps,
  UpdateFieldDto,
} from "@/components/data-table/types";
import {
  ResourceUploader,
  type ResourceUploaderProps,
} from "@/components/reource-uploader/resource-uploader";
import type { UploadFileInfo, InitialFileInfo } from "@/components/uploader";

import { useFieldValidator } from "./use-field-validator";

/**
 * 将表单值转换为 initialFiles 格式，包含稳定的 ID
 * @param fieldValue 表单字段的当前值
 * @returns 转换后的 InitialFileInfo 数组
 */
function convertFieldValueToInitialFiles(
  fieldValue: unknown,
): InitialFileInfo[] {
  if (!fieldValue) {
    return [];
  }

  const urls: string[] = [];
  if (Array.isArray(fieldValue)) {
    urls.push(...fieldValue.filter(Boolean));
  } else if (fieldValue) {
    urls.push(fieldValue as string);
  }

  return urls.map((url, index) => ({
    id: `existing-${index}-${Math.random().toString(36).substr(2, 9)}`,
    url,
  }));
}

export interface EditableCellUploaderProps
  extends Omit<EditableCellProps, "value"> {
  editorProps?: Omit<ResourceUploaderProps, "context">;
  value?: string | string[];
}

export function EditableCellUploader({
  columnId,
  rowIndex,
  schema,
  updateField,
  valueTransForm,
  editorProps,
  error: initialError,
  table,
  value,
}: EditableCellUploaderProps) {
  const disableEdit = table.options.meta?.context.disableEdit;

  // 记录初始化是否已完成
  const initializedRef = useRef(false);

  // 缓存初始文件列表，只在第一次渲染时计算
  const initialFilesRef = useRef<InitialFileInfo[]>([]);

  // 初始化文件映射（只执行一次）
  const getInitialFiles = useCallback(() => {
    if (initializedRef.current) {
      return initialFilesRef.current;
    }
    const initialFiles = convertFieldValueToInitialFiles(value);

    // 缓存结果并标记为已初始化
    initialFilesRef.current = initialFiles;
    initializedRef.current = true;

    return initialFiles;
  }, [value]);

  const { validateAndUpdate, error } = useFieldValidator({
    schema,
    columnId,
    rowIndex,
    onValid: (props: UpdateFieldDto) => {
      table.options.meta?.updateData(rowIndex, columnId, props.value);
      updateField(
        valueTransForm
          ? {
              ...props,
              value: valueTransForm(props.value),
            }
          : props,
      );
    },
    initialError,
  });

  return (
    <div className="relative size-full py-4">
      <ResourceUploader
        {...editorProps}
        className="gap-0"
        layout={{
          selector: "media",
          listType: "media-list",
          listConfigs: {
            fileItemMedia: {
              size: "xs",
            },
          },
          selectorConfigs: {
            media: {
              size: "xs",
            }
          },
          ...editorProps?.layout,
          readonly: disableEdit || editorProps?.layout?.readonly,
        }}
        context={{
          initialFiles: getInitialFiles(),
          callbacks: {
            onSuccess: (fileInfo: UploadFileInfo) => {
              // 直接更新值
              if (fileInfo.status === "success" && fileInfo.url) {
                validateAndUpdate(fileInfo.url);
              }
            },
            onRemove: () => {
              // 单选模式下移除文件就是清空值
              validateAndUpdate("");
            },
            onUrlAdd: (fileInfo: UploadFileInfo) => {
              // 处理 URL 输入文件添加
              if (fileInfo.url) {
                validateAndUpdate(fileInfo.url);
              }
            },
          },
        }}
      />

      {error ? (
        <div className="text-error absolute bottom-[-10px] whitespace-nowrap text-sm">
          {error}
        </div>
      ) : null}
    </div>
  );
}
