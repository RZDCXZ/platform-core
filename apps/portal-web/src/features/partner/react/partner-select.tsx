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

import { listPartners } from "../service";

import type { ListPartnerQuery, Partner } from "../types";

interface PartnerSelectProps extends Omit<ControlledComboboxProps, "options"> {
  query?: ListPartnerQuery;
}

export function PartnerSelect({ query, ...comboboxProps }: PartnerSelectProps) {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchPartners = async () => {
      setLoading(true);
      try {
        const result = await listPartners({ limit: 1000, ...query });
        setPartners(result.result);
      } catch (error) {
        console.error("Failed to fetch partners:", error);
        setPartners([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPartners();
  }, [query]);

  const options = useMemo(
    () =>
      partners.map((partner) => {
        const displayName =
          partner.name.length > 20
            ? partner.name.substring(0, 20) + "..."
            : partner.name;
        return {
          label: `${displayName} (${partner.id})`,
          value: partner.id,
        };
      }),
    [partners],
  );

  return (
    <ControlledCombobox
      {...comboboxProps}
      options={options}
      searchAble
      placeholder={
        loading ? "加载中..." : comboboxProps.placeholder || "请选择合作伙伴"
      }
      disabled={loading || comboboxProps.disabled}
    />
  );
}

interface FormPartnerSelectProps<T extends FieldValues>
  extends Omit<PartnerSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormPartnerSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...partnerSelectProps
}: FormPartnerSelectProps<T>) {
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
            <PartnerSelect {...partnerSelectProps} {...field} />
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
