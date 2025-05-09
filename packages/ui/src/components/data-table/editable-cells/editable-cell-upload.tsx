"use client";

import { useFieldValidator } from "./use-field-validator";
import { FilePreview } from "../../file-preview";
import { FileUpload } from "../../file-upload";

import type { FileUploadProps } from "../../file-upload";
import type { EditableCellProps, UpdateFieldDto } from "../types";

export interface EditableCellUploadProps
  extends Omit<EditableCellProps, "value"> {
  editorProps?: Omit<FileUploadProps, "mode" | "listType">;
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
}: EditableCellUploadProps) {
  const disableEdit = table?.options.meta?.context.disableEdit;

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
    <div className="ui-size-full ui-relative ui-py-3">
      {!disableEdit ? (
        <FileUpload
          className="!ui-gap-0"
          {...editorProps}
          listType="media"
          mode="media"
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
        />
      ) : (
        <div className="ui-flex ui-items-center ui-gap-3">
          {editorProps?.defaultFiles?.length &&
            editorProps.defaultFiles.map((file, index) => (
              <FilePreview
                key={index}
                file={typeof file === "string" ? file : file.url}
              />
            ))}
        </div>
      )}
      {error ? (
        <div className="ui-text-sm ui-absolute ui-bottom-[-10px] ui-text-error ui-whitespace-nowrap">
          {error}
        </div>
      ) : null}
    </div>
  );
}
