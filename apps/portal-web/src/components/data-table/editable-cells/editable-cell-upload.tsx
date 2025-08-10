"use client";

import type {
  EditableCellProps,
  UpdateFieldDto,
} from "@/components/data-table/types";
import { FilePreview } from "@/components/file-preview";
import { FileUpload, type FileUploadProps } from "@/components/file-upload";

import { useFieldValidator } from "./use-field-validator";

export interface EditableCellUploadProps
  extends Omit<EditableCellProps, "value"> {
  editorProps?: Omit<FileUploadProps, "onUploadDone" | "mode" | "listType">;
  value?: string | string[];
  uploadInputClassName?: string;
  uploadItemClassName?: string;
  uploadItemPreviewClassName?: string;
  iconClassName?: string;
  overlayClassName?: string;
}

export function EditableCellUpload({
  columnId,
  rowIndex,
  schema,
  updateField,
  valueTransForm,
  editorProps,
  error: initialError,
  table,
  value,
  uploadInputClassName,
  uploadItemClassName,
  uploadItemPreviewClassName,
  iconClassName,
  overlayClassName,
}: EditableCellUploadProps) {
  const disableEdit = table.options.meta?.context.disableEdit;

  const { validateAndUpdate, error, reset } = useFieldValidator({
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
      {!disableEdit ? (
        <FileUpload
          {...editorProps}
          listType="media"
          mode="media"
          onDelete={(file) => {
            const currentValue =
              editorProps?.multiple || (editorProps?.maxFiles ?? 1) > 1
                ? (Array.isArray(value) ? value : [value]).filter(Boolean)
                : value;

            const newValue = Array.isArray(currentValue)
              ? currentValue.filter((url) => url !== file.url)
              : "";

            queueMicrotask(() => {
              reset();
              validateAndUpdate(newValue);
            });
          }}
          onUploadDone={(files) => {
            const result =
              editorProps?.multiple || (editorProps?.maxFiles ?? 1) > 1
                ? files.map((f) => f.url)
                : (files[0]?.url ?? "");
            queueMicrotask(() => {
              reset();
              validateAndUpdate(result);
            });
          }}
          uploadInputClassName={uploadInputClassName}
          uploadItemClassName={uploadItemClassName}
          uploadItemPreviewClassName={uploadItemPreviewClassName}
          iconClassName={iconClassName}
          overlayClassName={overlayClassName}
        />
      ) : (
        <div className="flex items-center gap-3">
          {editorProps?.defaultFiles?.length
            ? editorProps.defaultFiles.map((file, index) => (
                <FilePreview
                  key={`${index + 1}`}
                  file={typeof file === "string" ? file : file.url}
                  className="rounded"
                />
              ))
            : null}
        </div>
      )}

      {error ? (
        <div className="text-error absolute bottom-[-10px] whitespace-nowrap text-sm">
          {error}
        </div>
      ) : null}
    </div>
  );
}
