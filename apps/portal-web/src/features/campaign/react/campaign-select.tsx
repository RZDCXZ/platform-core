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

import { listCampaigns } from "../service";

import type { ListCampaignQuery, Campaign } from "../type";

interface CampaignSelectProps extends Omit<ControlledComboboxProps, "options"> {
  query?: ListCampaignQuery; // 查询条件
}

export function CampaignSelect({
  query,
  ...comboboxProps
}: CampaignSelectProps) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const result = await listCampaigns({ limit: 1000, ...query });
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

interface FormCampaignSelectProps<T extends FieldValues>
  extends Omit<CampaignSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormCampaignSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...campaignSelectProps
}: FormCampaignSelectProps<T>) {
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
            <CampaignSelect {...campaignSelectProps} {...field} />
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
