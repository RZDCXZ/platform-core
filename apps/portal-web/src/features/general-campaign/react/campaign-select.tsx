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

import { listGeneralCampaigns } from "../service";

import type { GeneralCampaign, ListGeneralCampaignQuery } from "../type";

interface GeneralCampaignSelectProps
  extends Omit<ControlledComboboxProps, "options"> {
  query?: ListGeneralCampaignQuery; // 查询条件
}

export function GeneralCampaignSelect({
  query,
  ...comboboxProps
}: GeneralCampaignSelectProps) {
  const [campaigns, setCampaigns] = useState<GeneralCampaign[]>([]);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const result = await listGeneralCampaigns({ limit: 1000, ...query });
        setCampaigns(result.result);
      } catch (error) {
        console.error("Failed to fetch campaigns:", error);
        setCampaigns([]);
      }
    };

    fetchCampaigns();
  }, [query]);

  const options = useMemo(
    () =>
      campaigns.map((campaign) => ({
        label: campaign.name,
        value: campaign.id,
      })),
    [campaigns],
  );

  return <ControlledCombobox {...comboboxProps} options={options} />;
}

interface FormGeneralCampaignSelectProps<T extends FieldValues>
  extends Omit<GeneralCampaignSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormGeneralCampaignSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...campaignSelectProps
}: FormGeneralCampaignSelectProps<T>) {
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
            <GeneralCampaignSelect {...campaignSelectProps} {...field} />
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
