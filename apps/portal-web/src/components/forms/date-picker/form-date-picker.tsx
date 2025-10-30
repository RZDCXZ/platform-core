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
import { cn } from "@/lib/utils";

import {
  ControlledDatePicker,
  type ControlledDatePickerProps,
} from "./controlled-date-picker";

interface FormDatePickerProps<T extends FieldValues>
  extends Omit<ControlledDatePickerProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
  /** 在日期选择器右侧显示的组件 */
  rightComponent?: React.ReactNode;
  /** 包装容器的样式类名 */
  wrapperClassName?: string;
}

export function FormDatePicker<T extends FieldValues>({
  name,
  control,
  label,
  description,
  rightComponent,
  wrapperClassName,
  ...datePickerProps
}: FormDatePickerProps<T>) {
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
            {rightComponent ? (
              <div className={cn("flex items-center gap-4", wrapperClassName)}>
                <div className="flex-1">
                  <ControlledDatePicker {...datePickerProps} {...field} />
                </div>
                {rightComponent}
              </div>
            ) : (
              <ControlledDatePicker {...datePickerProps} {...field} />
            )}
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
