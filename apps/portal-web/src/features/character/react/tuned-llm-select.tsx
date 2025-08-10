"use client";

import { useEffect, useMemo, useState } from "react";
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

import { listTunedLlm } from "../service";

import type { ListTunedLlmQuery, TunedLLM } from "../types";

interface TunedLlmSelectProps extends Omit<ControlledComboboxProps, "options"> {
  query?: ListTunedLlmQuery; // 查询条件
}

export function TunedLlmSelect({
  query,
  ...comboboxProps
}: TunedLlmSelectProps) {
  const [tunedLlms, setTunedLlms] = useState<TunedLLM[]>([]);

  useEffect(() => {
    const fetchTunedLlms = async () => {
      try {
        const result = await listTunedLlm({ limit: 1000, ...query });
        setTunedLlms(result.result);
      } catch (error) {
        console.error("Failed to fetch tuned LLMs:", error);
        setTunedLlms([]);
      }
    };

    fetchTunedLlms();
  }, [query]);

  const options = useMemo(
    () =>
      tunedLlms.map((llm) => ({
        label: llm.name,
        value: llm.id,
      })),
    [tunedLlms],
  );

  return <ControlledCombobox {...comboboxProps} options={options} />;
}

interface FormTunedLlmSelectProps<T extends FieldValues>
  extends Omit<TunedLlmSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormTunedLlmSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...tunedLlmSelectProps
}: FormTunedLlmSelectProps<T>) {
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
            <TunedLlmSelect {...tunedLlmSelectProps} {...field} />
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
