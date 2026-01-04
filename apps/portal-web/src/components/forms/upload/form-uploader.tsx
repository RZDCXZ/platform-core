import React, { useCallback, useState } from "react";
import {
  type FieldValues,
  type Path,
  type ControllerProps,
} from "react-hook-form";

import {
  ResourceUploader,
  type ResourceUploaderProps,
} from "@/components/reource-uploader";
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
 * 将表单值转换为 initialFiles 格式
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

  return urls.map((url) => ({ url }));
}

export interface FormUploaderProps<T extends FieldValues>
  extends Omit<ResourceUploaderProps, "context"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
  labelClassName?: string;
  onBatchSuccess?: (files: UploadFileInfo[]) => void;
}

export function FormUploader<T extends FieldValues>({
  name,
  control,
  label,
  description,
  labelClassName,
  onBatchSuccess,
  ...rest
}: FormUploaderProps<T>) {
  // 判断是否为多文件模式
  const isMultiple = rest.multiple || (rest.maxFiles ?? 1) > 1;

  // 维护当前文件列表的状态
  const [currentFiles, setCurrentFiles] = useState<UploadFileInfo[]>([]);

  // 根据成功文件生成表单值
  const generateFormValue = useCallback(
    (fileInfos: UploadFileInfo[]) => {
      const successUrls = fileInfos
        .filter((file) => file.status === "success" && file.url)
        .map((file) => file.url!);

      return isMultiple ? successUrls : successUrls[0] || "";
    },
    [isMultiple],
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
                  },
                },
                ...rest.layout,
              }}
              context={{
                initialFiles: convertFieldValueToInitialFiles(
                  field.value,
                  isMultiple,
                ),
                callbacks: {
                  onBatchSuccess: (fileInfos: UploadFileInfo[]) => {
                    setCurrentFiles(fileInfos);
                    const newValue = generateFormValue(fileInfos);
                    field.onChange(newValue);
                    onBatchSuccess?.(fileInfos);
                  },
                  onRemove: (removedFileInfo: UploadFileInfo) => {
                    // 从当前文件列表中移除被删除的文件
                    const updatedFiles = currentFiles.filter(
                      (file) => file.id !== removedFileInfo.id,
                    );
                    setCurrentFiles(updatedFiles);
                    const newValue = generateFormValue(updatedFiles);
                    field.onChange(newValue);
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
