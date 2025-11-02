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

import { listSuppliers } from "../service";

import type { ListSupplierQuery, Supplier } from "../type";

interface SupplierSelectProps extends Omit<ControlledComboboxProps, "options"> {
  query?: ListSupplierQuery; // 查询条件
}

export function SupplierSelect({
  query,
  ...comboboxProps
}: SupplierSelectProps) {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const result = await listSuppliers({ limit: 1000, ...query });
        setSuppliers(result.result);
      } catch (error) {
        console.error("Failed to fetch suppliers:", error);
        setSuppliers([]);
      }
    };

    fetchSuppliers();
  }, [query]);

  const options = useMemo(
    () =>
      suppliers.map((supplier) => ({
        label: supplier.name,
        value: supplier.id,
      })),
    [suppliers],
  );

  return <ControlledCombobox {...comboboxProps} options={options} />;
}

interface FormSupplierSelectProps<T extends FieldValues>
  extends Omit<SupplierSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormSupplierSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...supplierSelectProps
}: FormSupplierSelectProps<T>) {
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
            <SupplierSelect {...supplierSelectProps} {...field} />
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
