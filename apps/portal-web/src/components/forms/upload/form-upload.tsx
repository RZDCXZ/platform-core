import {
  type FieldValues,
  type Path,
  type ControllerProps,
} from "react-hook-form";

import {
  FileUpload,
  type FileUploadProps,
  type UploadFile,
} from "@/components/file-upload";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn } from "@/lib/utils";

export interface FormUploadProps<T extends FieldValues>
  extends Omit<FileUploadProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
  defaultFiles?: (UploadFile | string)[];
  onUploadResult?: (files: UploadFile[]) => void;
  labelClassName?: string;
}
export function FormUpload<T extends FieldValues>({
  name,
  control,
  label,
  description,
  defaultFiles,
  onUploadResult,
  labelClassName,
  ...rest
}: FormUploadProps<T>) {
  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem>
          {label ? (
            <FormLabel className={cn(labelClassName, "text-foreground/60 text-sm font-normal leading-5")}>
              {label}
            </FormLabel>
          ) : null}
          <FormControl>
            <FileUpload
              {...rest}
              disabled={field.disabled || rest.disabled}
              defaultFiles={
                defaultFiles ??
                (field.value
                  ? rest.multiple || (rest.maxFiles ?? 1) > 1
                    ? field.value // 多文件模式，field.value 已经是数组
                    : [field.value] // 单文件模式，需要包装成数组
                  : [])
              }
              onUploadDone={(files) => {
                const result =
                  rest.multiple || (rest.maxFiles ?? 1) > 1
                    ? files.map((f) => f.url)
                    : (files[0]?.url ?? "");
                field.onChange(result);
                onUploadResult?.(files);
              }}
              onDelete={(file) => {
                const currentValue =
                  rest.multiple || (rest.maxFiles ?? 1) > 1
                    ? (Array.isArray(field.value)
                        ? field.value
                        : [field.value]
                      ).filter(Boolean)
                    : field.value;

                let newValue: string | string[] = "";
                if (Array.isArray(currentValue)) {
                  newValue = currentValue.filter((url) => url !== file.url);
                }

                field.onChange(newValue);
                onUploadResult?.([]);
                if (rest.onDelete) {
                  rest.onDelete(file);
                }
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
