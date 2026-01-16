"use client";

import type {
  EditableCellProps,
  UpdateFieldDto,
} from "@/components/data-table/types";
import {
  ResourceUploader,
  type ResourceUploaderProps,
} from "@/components/reource-uploader/resource-uploader";
import type { InitialFileInfo, UploadFileInfo } from "@/components/uploader";

import { useFieldValidator } from "./use-field-validator";

/**
 * 将表单值转换为 initialFiles 格式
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

  return urls.map((url) => ({ url }));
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
            },
          },
          ...editorProps?.layout,
          readonly: disableEdit || editorProps?.layout?.readonly,
        }}
        context={{
          initialFiles: convertFieldValueToInitialFiles(value),
          callbacks: {
            onSuccess: (fileInfo: UploadFileInfo) => {
              // 直接更新值
              if (fileInfo.status === "success" && fileInfo.url) {
                validateAndUpdate(fileInfo.url, fileInfo);
              }
            },
            onRemove: () => {
              // 单选模式下移除文件就是清空值
              validateAndUpdate("");
            },
          },
        }}
      />

      {error ? (
        <div className="text-error relative bottom-[-10px] whitespace-nowrap text-sm">
          {error}
        </div>
      ) : null}
    </div>
  );
}
