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
import type { ListTTSModelsQuery, TtsModel } from "@/features/tts-model";
import { listTTSModels } from "@/features/tts-model";

interface TtsModelSelectProps extends Omit<ControlledComboboxProps, "options"> {
  query?: ListTTSModelsQuery; // 查询条件
}

export function TtsModelSelect({
  query,
  ...comboboxProps
}: TtsModelSelectProps) {
  const [ttsModels, setTtsModels] = useState<TtsModel[]>([]);

  useEffect(() => {
    const fetchTtsModels = async () => {
      try {
        const result = await listTTSModels({ limit: 1000, ...query });
        setTtsModels(result.result);
      } catch (error) {
        console.error("Failed to fetch TTS models:", error);
        setTtsModels([]);
      }
    };

    fetchTtsModels();
  }, [query]);

  const options = useMemo(
    () =>
      ttsModels.map((model) => ({
        label: model.name,
        value: model.id,
      })),
    [ttsModels],
  );

  return <ControlledCombobox {...comboboxProps} options={options} />;
}

interface FormTtsModelSelectProps<T extends FieldValues>
  extends Omit<TtsModelSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormTtsModelSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...ttsModelSelectProps
}: FormTtsModelSelectProps<T>) {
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
            <TtsModelSelect {...ttsModelSelectProps} {...field} />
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
