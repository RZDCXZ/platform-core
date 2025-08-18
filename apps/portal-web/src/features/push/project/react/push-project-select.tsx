"use client";

import { useEffect, useMemo, useState } from "react";
import { ControllerProps, FieldValues, Path } from "react-hook-form";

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

import { ListPushProject } from "../service";
import { ListPushProjectQuery, PushProject } from "../types";

interface PushProjectSelectProps
  extends Omit<ControlledComboboxProps, "options"> {
  query?: ListPushProjectQuery; // 查询条件
}

export function PushProjectSelect({
  query,
  ...comboboxProps
}: PushProjectSelectProps) {
  const [projects, setProjects] = useState<PushProject[]>([]);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const result = await ListPushProject({ limit: 1000, ...query });
        setProjects(result.result);
      } catch (error) {
        console.error("Failed to fetch push projects:", error);
        setProjects([]);
      }
    };

    fetchProjects();
  }, [query]);

  const options = useMemo(
    () =>
      projects.map((project) => ({
        label: project.name,
        value: project.id,
      })),
    [projects],
  );

  return <ControlledCombobox {...comboboxProps} options={options} />;
}

interface FormPushProjectSelectProps<T extends FieldValues>
  extends Omit<PushProjectSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormPushProjectSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...pushProjectSelectProps
}: FormPushProjectSelectProps<T>) {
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
            <PushProjectSelect {...pushProjectSelectProps} {...field} />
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
