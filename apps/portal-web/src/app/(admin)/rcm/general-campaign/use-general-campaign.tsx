"use client";

import { useMemo } from "react";

import { GeneralCampaign } from "@/features/general-campaign";
import { type Plan } from "@/features/plan";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import {
  searchGeneralCampaignSchema,
  SearchGeneralCampaignSchemaType,
} from "./schema";

interface HookProp {
  generalCampaigns: GeneralCampaign[];
  labels: string[];
  plans: Plan[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  generalCampaigns,
  plans,
  labels,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const searchList = useSearchList<SearchGeneralCampaignSchemaType>({
    defaultValues: {
      name: "",
      planId: "",
      gtmLabels: [],
    },
    schema: searchGeneralCampaignSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  // GTM 标签选项
  const gtmLabelOptions = useMemo(() => {
    return labels.map((label) => ({
      label,
      value: label,
    }));
  }, [labels]);

  const planOptions = useMemo(
    () =>
      plans.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [plans],
  );

  return {
    ...searchList,
    generalCampaigns,
    total,
    gtmLabelOptions,
    planOptions,
    labels,
  };
};

const [useGeneralCampaign, GeneralCampaignProvider] =
  createHookedContext(useHook);
export { GeneralCampaignProvider, useGeneralCampaign };
