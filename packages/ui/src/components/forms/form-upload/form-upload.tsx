import { Controller } from "react-hook-form";

import { cn } from "../../../helpers";
import { FileUpload } from "../../file-upload";

import type { FileUploadProps, UploadFile } from "../../file-upload";
import type { Control, FieldPath, FieldValues } from "react-hook-form";

export interface FormUploadProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> extends Omit<FileUploadProps, "onUploadDone"> {
  control: Control<TFieldValues>;
  name: TName;
  wrapperClassName?: string;
  uploadRef?: React.RefObject<HTMLDivElement>;
  onUploadResult?: (files: UploadFile[]) => void;
  hashFile?: boolean;
}

function FormUpload<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  wrapperClassName,
  uploadRef,
  onUploadResult,
  ...other
}: FormUploadProps<TFieldValues, TName>) {
  return (
    <Controller<TFieldValues, TName>
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <>
          <div
            className={cn("ui-form-control ui-rounded-box", wrapperClassName, {
              "ui-border-error/60": fieldState.invalid,
            })}
          >
            <FileUpload
              ref={uploadRef}
              {...other}
              onDelete={(file) => {
                const currentValue =
                  other.multiple || (other.maxFiles ?? 1) > 1
                    ? (Array.isArray(field.value)
                        ? field.value
                        : [field.value]
                      ).filter(Boolean)
                    : field.value;

                const newValue = Array.isArray(currentValue)
                  ? currentValue.filter((url) => url !== file.url)
                  : "";

                field.onChange(newValue);
                onUploadResult?.([]);
                other.onDelete?.(file);
              }}
              onUploadDone={(files) => {
                // 上传完成后，调用 onChange 方法更新表单数据.
                const result =
                  other.multiple || (other.maxFiles ?? 1) > 1
                    ? files.map((f) => f.url)
                    : (files[0]?.url ?? "");
                field.onChange(result);
                onUploadResult?.(files);
              }}
            />
          </div>
          {fieldState.invalid ? (
            <span
              className="ui-mt-1 ui-text-sm ui-text-error"
              data-cy="error-message"
            >
              {fieldState.error?.message}
            </span>
          ) : null}
        </>
      )}
    />
  );
}

export { FormUpload };
