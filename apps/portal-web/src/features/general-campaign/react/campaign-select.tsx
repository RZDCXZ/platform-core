"use client";

import { Info } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  type ControllerProps,
  type FieldValues,
  type Path,
} from "react-hook-form";

import {
  ControlledCombobox,
  type ControlledComboboxOption,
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { listGeneralCampaigns } from "../service";

import type { GeneralCampaign, ListGeneralCampaignQuery } from "../type";

interface GeneralCampaignSelectProps
  extends Omit<ControlledComboboxProps, "options"> {
  query?: ListGeneralCampaignQuery; // 查询条件
  planOptions?: Array<{ label: string; value: string }>; // 套餐选项，用于判断套餐是否被删除
  filterDeletedPlans?: boolean; // 是否过滤掉套餐已被删除的促销
}

export function GeneralCampaignSelect({
  query,
  planOptions = [],
  filterDeletedPlans = false,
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

  const options = useMemo(() => {
    // 判断促销的套餐是否被删除
    const isPlanDeleted = (campaign: GeneralCampaign) => {
      if (planOptions.length === 0) return false;
      return !planOptions.some((plan) => plan.value === campaign.freePlan.id);
    };

    let filteredCampaigns = campaigns;

    // 如果 filterDeletedPlans 为 true，过滤掉套餐已被删除的促销
    if (filterDeletedPlans) {
      filteredCampaigns = campaigns.filter(
        (campaign) => !isPlanDeleted(campaign),
      );
    }

    return filteredCampaigns.map((campaign) => {
      const deleted = isPlanDeleted(campaign);
      return {
        label: campaign.name,
        value: campaign.id,
        color: deleted ? "text-destructive" : undefined,
      } as ControlledComboboxOption;
    });
  }, [campaigns, planOptions, filterDeletedPlans]);

  // 自定义渲染选项，显示红色字体
  const renderOption = (option: ControlledComboboxOption) => {
    const deleted = option.color === "text-destructive";
    return (
      <span className={deleted ? "text-destructive" : ""}>{option.label}</span>
    );
  };

  // 自定义渲染选中值，显示红色字体和icon
  const renderValue = (value: string | number) => {
    const option = options.find((opt) => opt.value === value);
    if (!option) return String(value);

    const deleted = option.color === "text-destructive";
    return (
      <div className="flex min-w-0 items-center gap-1.5">
        <span className={`truncate ${deleted ? "text-destructive" : ""}`}>
          {option.label}
        </span>
        {deleted && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="shrink-0" size={14} />
            </TooltipTrigger>
            <TooltipContent>
              <p>该促销的套餐已被删除</p>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    );
  };

  return (
    <ControlledCombobox
      {...comboboxProps}
      options={options}
      renderOption={renderOption}
      renderValue={renderValue}
    />
  );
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
