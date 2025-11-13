import React, { useRef, useCallback } from "react";
import {
  type FieldValues,
  type Path,
  type ControllerProps,
} from "react-hook-form";

import { ResourceUploader, type ResourceUploaderProps } from "@/components/reource-uploader";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  type InitialFileInfo,
  type UploadFileInfo,
} from "@/components/uploader";
import { cn } from "@/lib/utils";

/**
 * 将表单值转换为 initialFiles 格式，包含稳定的 ID
 * @param fieldValue 表单字段的当前值
 * @param isMultiple 是否为多文件模式
 * @returns 转换后的 InitialFileInfo 数组
 */
function convertFieldValueToInitialFiles(
  fieldValue: unknown,
  isMultiple: boolean,
): InitialFileInfo[] {
  if (!fieldValue) {
    return [];
  }

  const urls: string[] = [];
  if (isMultiple) {
    if (Array.isArray(fieldValue)) {
      urls.push(...fieldValue.filter(Boolean));
    } else if (fieldValue) {
      urls.push(fieldValue as string);
    }
  } else {
    if (fieldValue) {
      urls.push(fieldValue as string);
    }
  }

  return urls.map((url, index) => ({
    id: `existing-${index}-${Math.random().toString(36).substr(2, 9)}`,
    url,
  }));
}

export interface FormUploaderProps<T extends FieldValues>
  extends Omit<ResourceUploaderProps, "context"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
  labelClassName?: string;
}

export function FormUploader<T extends FieldValues>({
  name,
  control,
  label,
  description,
  labelClassName,
  ...rest
}: FormUploaderProps<T>) {
  // 维护文件 ID 到 URL 的映射关系
  const fileIdToUrlRef = useRef<Map<string, string>>(new Map());

  // 记录初始化是否已完成
  const initializedRef = useRef(false);

  // 缓存初始文件列表，只在第一次渲染时计算
  const initialFilesRef = useRef<InitialFileInfo[]>([]);

  // 判断是否为多文件模式
  const isMultiple = rest.multiple || (rest.maxFiles ?? 1) > 1;

  // 初始化文件映射（只执行一次）
  const initializeFileMap = useCallback((fieldValue: unknown) => {
    if (initializedRef.current) {
      return initialFilesRef.current;
    }

    const initialFiles = convertFieldValueToInitialFiles(fieldValue, isMultiple);

    // 清空并重建映射关系
    fileIdToUrlRef.current.clear();
    initialFiles.forEach(file => {
      if (file.id && file.url) {
        fileIdToUrlRef.current.set(file.id, file.url);
      }
    });

    // 缓存结果并标记为已初始化
    initialFilesRef.current = initialFiles;
    initializedRef.current = true;

    return initialFiles;
  }, [isMultiple]);

  // 基于 ID 的简单文件管理
  const calculateFormValueWithIdBasedManagement = useCallback((
    fileInfos: UploadFileInfo[],
    isMultiple: boolean,
  ): unknown => {
    // 直接遍历 fileInfos 更新映射关系
    fileInfos.forEach(fileInfo => {
      if (fileInfo.status === "success" && fileInfo.url) {
        fileIdToUrlRef.current.set(fileInfo.id, fileInfo.url);
      }
    });

    // 遍历 fileIdToUrlRef.current 获取最新的所有 URL
    const resultUrls = Array.from(fileIdToUrlRef.current.values());

    return isMultiple ? resultUrls : (resultUrls[0] || "");
  }, [fileIdToUrlRef]);

  // 重新生成表单值并更新
  const updateFormValue = useCallback(
    (fieldOnChange: (value: unknown) => void) => {
      const resultUrls = Array.from(fileIdToUrlRef.current.values());
      const newValue = isMultiple ? resultUrls : (resultUrls[0] || "");

      queueMicrotask(() => {
        fieldOnChange(newValue);
      });

      return newValue;
    },
    [isMultiple, fileIdToUrlRef]
  );

  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem>
          {label ? (
            <FormLabel
              className={cn(
                labelClassName,
                "text-foreground/60 text-sm font-normal leading-5",
              )}
            >
              {label}
            </FormLabel>
          ) : null}
          <FormControl>
            <ResourceUploader
              {...rest}
              layout={{
                selector: "media",
                listType: "media-list",
                selectorConfigs: {
                  media: {
                    borderRadius: "xl",
                    borderStyle: "none",
                  },
                },
                listConfigs: {
                  fileItemMedia: {
                    borderRadius: "xl",
                    borderStyle: "none",
                  }
                },
                ...rest.layout
              }}
              context={{
                initialFiles: initializeFileMap(field.value),
                callbacks: {
                  onSuccess: (fileInfo: UploadFileInfo) => {
                    // 处理单个文件成功（包括 URL 添加和上传成功）
                    if (fileInfo.url) {
                      fileIdToUrlRef.current.set(fileInfo.id, fileInfo.url);
                      updateFormValue(field.onChange);
                    }
                  },
                  onBatchSuccess: (fileInfos: UploadFileInfo[]) => {
                    calculateFormValueWithIdBasedManagement(
                      fileInfos,
                      isMultiple,
                    );
                    updateFormValue(field.onChange);
                  },
                  onRemove: (fileInfo: UploadFileInfo) => {
                    // 直接从映射中删除文件 ID
                    if (
                      fileInfo.id &&
                      fileIdToUrlRef.current.has(fileInfo.id)
                    ) {
                      fileIdToUrlRef.current.delete(fileInfo.id);
                      updateFormValue(field.onChange);
                    }
                  },
                },
              }}
            />
          </FormControl>
          {description ? (
            <FormDescription>{description}</FormDescription>
          ) : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
