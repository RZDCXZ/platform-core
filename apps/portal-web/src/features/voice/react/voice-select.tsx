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

import { listVoices } from "../service";

import type { ListVoiceQuery, Voice } from "../types";

interface VoiceSelectProps extends Omit<ControlledComboboxProps, "options"> {
  query?: ListVoiceQuery; // 查询条件
}

export function VoiceSelect({ query, ...comboboxProps }: VoiceSelectProps) {
  const [voices, setVoices] = useState<Voice[]>([]);

  useEffect(() => {
    const fetchVoices = async () => {
      try {
        const result = await listVoices({ limit: 1000, ...query });
        setVoices(result.result);
      } catch (error) {
        console.error("Failed to fetch voices:", error);
        setVoices([]);
      }
    };

    fetchVoices();
  }, [query]);

  const options = useMemo(
    () =>
      voices.map((voice) => ({
        label: voice.name,
        value: voice.id,
      })),
    [voices],
  );

  return <ControlledCombobox {...comboboxProps} options={options} />;
}

interface FormVoiceSelectProps<T extends FieldValues>
  extends Omit<VoiceSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormVoiceSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...voiceSelectProps
}: FormVoiceSelectProps<T>) {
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
            <VoiceSelect {...voiceSelectProps} {...field} />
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
