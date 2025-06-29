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
          {label ? <FormLabel>{label}</FormLabel> : null}
          <FormControl>
            <Textarea
              {...textareaProps}
              {...field}
              onChange={(e) => {
                // 自动去除前后空格，但保留换行符
                e.target.value = e.target.value
                  .replace(/^[ \t]+/, "")
                  .replace(/[ \t]+$/, "");
                field.onChange(e);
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
