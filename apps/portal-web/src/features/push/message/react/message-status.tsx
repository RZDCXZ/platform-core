"use client";

import { useMemo } from "react";
import {
  type ControllerProps,
  type FieldValues,
  type Path,
} from "react-hook-form";

import {
  ControlledCombobox,
  type ControlledComboboxProps,
} from "@/components/forms/combobox/controlled-combobox";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// 定义消息状态选项
const messageStatusOptions = [
  { text: "草稿", value: "DRAFT" },
  { text: "等待中", value: "PENDING" },
  { text: "发送中", value: "SENDING" },
  { text: "已发送", value: "SENT" },
  { text: "失败", value: "FAILED" },
  { text: "已撤销", value: "REVOKED" },
  { text: "已过期", value: "EXPIRED" },
];

export type MessageStatusProps = Omit<ControlledComboboxProps, "options">;

export function MessageStatusSelect({ ...comboboxProps }: MessageStatusProps) {
  const options = useMemo(
    () =>
      messageStatusOptions.map((status) => ({
        label: status.text,
        value: status.value,
      })),
    [],
  );

  return (
    <ControlledCombobox
      {...comboboxProps}
      options={options}
      searchAble
      placeholder={comboboxProps.placeholder || "请选择消息状态"}
    />
  );
}

interface FormMessageStatusSelectProps<T extends FieldValues>
  extends Omit<MessageStatusProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormMessageStatusSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...messageStatusSelectProps
}: FormMessageStatusSelectProps<T>) {
  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem>
          {label ? (
            <FormLabel className="text-foreground/60 text-sm font-normal">
              {label}
            </FormLabel>
          ) : null}
          <FormControl>
            <MessageStatusSelect {...messageStatusSelectProps} {...field} />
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
