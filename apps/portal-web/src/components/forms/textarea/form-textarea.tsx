import {
  type ControllerProps,
  type FieldValues,
  type Path,
} from "react-hook-form";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export interface FormControlledTextareaProps<T extends FieldValues>
  extends Omit<TextareaProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormTextarea<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...textareaProps
}: FormControlledTextareaProps<T>) {
  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem>
          {label ? (
            <FormLabel className="text-foreground/60 text-sm font-normal leading-5">
              {label}
            </FormLabel>
          ) : null}
          <FormControl>
            <Textarea
              {...textareaProps}
              {...field}
              // 使用 onBlur 而不是 onChange, 避免输入不了空格
              onBlur={(e) => {
                // 失去焦点时自动去除前后空格，但保留换行符
                e.target.value = e.target.value
                  .replace(/^[ \t]+/, "")
                  .replace(/[ \t]+$/, "");
                field.onChange(e);
                field.onBlur();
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
