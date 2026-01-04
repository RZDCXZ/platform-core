"use client";

import {
  type Control,
  type FieldValues,
  type Path,
  type UseFormSetValue,
  useWatch,
} from "react-hook-form";

import { ControlledCombobox } from "@/components/forms/combobox/controlled-combobox";
import { ControlledInput } from "@/components/forms/input/controlled-input";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn } from "@/lib/utils";

import { planChannelOptions } from "../dto";

interface FormChannelSelectProps<T extends FieldValues> {
  control: Control<T>;
  channelField: Path<T>;
  configField: Path<T>;
  label?: string;
  description?: string;
  setValue?: UseFormSetValue<T>;
  disabled?: boolean;
  containerClassName?: string;
}

export function FormChannelSelect<T extends FieldValues>({
  control,
  channelField,
  configField,
  label,
  description,
  setValue,
  disabled = false,
  containerClassName,
}: FormChannelSelectProps<T>) {
  const channelValue = useWatch({
    control,
    name: channelField,
  });

  return (
    <FormItem className="w-full gap-0">
      {label ? (
        <FormLabel className="text-foreground/60 mb-2 text-sm font-normal">
          {label}
        </FormLabel>
      ) : null}
      <FormControl>
        <div
          className={cn(
            "flex w-full min-w-0 flex-row items-center gap-2 h-9 border-border border-[0.5px] rounded-lg px-3",
            containerClassName,
          )}
        >
          <FormField
            name={channelField}
            control={control}
            render={({ field }) => (
              <ControlledCombobox
                options={planChannelOptions}
                value={field.value}
                onChange={(value) => {
                  field.onChange(value);
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里无法确定类型
                  setValue?.(configField, "" as any);
                }}
                placeholder="请选择"
                allowClear
                disabled={disabled}
                classNames="w-26 border-0 p-0 text-xs"
                popoverClassName="min-w-36"
              />
            )}
          />

          <div className="bg-separator mt-[1px] h-4 w-[0.5px]" />

          <FormField
            name={configField}
            control={control}
            render={({ field, fieldState }) => (
              <ControlledInput
                value={field.value || ""}
                onChange={(e) => {
                  field.onChange(e.target.value);
                }}
                onBlur={field.onBlur}
                placeholder="请输入商品ID"
                allowClear
                disabled={disabled || !channelValue}
                classNames={{
                  input: "text-sm border-0 p-0",
                  wrapper: "flex-1 min-w-0 border-0 p-0 h-auto !opacity-100",
                }}
                aria-invalid={!!fieldState.error}
              />
            )}
          />
        </div>
      </FormControl>
      {description ? <FormDescription>{description}</FormDescription> : null}
      {/* 针对两个字段分别渲染错误信息 */}
      <div className="space-y-1">
        <FormField
          name={channelField}
          control={control}
          render={() => <FormMessage />}
        />
        <FormField
          name={configField}
          control={control}
          render={() => <FormMessage />}
        />
      </div>
    </FormItem>
  );
}

