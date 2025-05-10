"use client";

import type { FileUploadProps } from "../../file-upload";
import { FileUpload } from "../../file-upload";
import type { EditableCellProps, UpdateFieldDto } from "../types";

import { useFieldValidator } from "./use-field-validator";

export interface EditableCellUploadProps
  extends Omit<EditableCellProps, "value"> {
  editorProps?: Omit<FileUploadProps, "onUploadDone" | "mode" | "listType">;
  value?: string | string[];
}

export function EditableCellUpload({
  columnId,
  rowIndex,
  schema,
  updateField,
  valueTransForm,
  editorProps,
  error: initialError,
  value,
}: EditableCellUploadProps) {
  const { validateAndUpdate, error, reset } = useFieldValidator({
    schema,
    columnId,
    rowIndex,
    onValid: (props: UpdateFieldDto) => {
      updateField(
        valueTransForm
          ? { ...props, value: valueTransForm(props.value) }
          : props,
      );
    },
    initialError,
  });

  return (
    <div className="ui-w-full ui-h-full">
      <FileUpload
        {...editorProps}
        listType="media"
        mode="media"
        onDelete={(file) => {
          const currentValue = editorProps?.multiple || (editorProps?.maxFiles ?? 1) > 1
            ? (Array.isArray(value) ? value : [value]).filter(Boolean)
            : value;
          
          const newValue = Array.isArray(currentValue)
            ? currentValue.filter(url => url !== file.url)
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
      />
      {error ? (
        <div className="ui-text-sm ui-text-error ui-whitespace-nowrap">
          {error}
        </div>
      ) : null}
    </div>
  );
}
