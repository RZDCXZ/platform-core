"use client";

import { useMemo } from "react";

import { type Campaign } from "@/features/campaign";
import { type Plan } from "@/features/plan";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

interface HookProp {
  campaigns: Campaign[];
  plans: Plan[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  campaigns,
  plans,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const searchList = useSearchList({
    defaultValues: {},
    pageSize,
    pageIndex,
    sorting,
  });

  // GTM 标签选项
  const gtmLabelOptions = useMemo(() => {
    const labelSet = new Set<string>();
    campaigns.forEach((campaign) => {
      campaign.gtmLabels?.forEach((label) => {
        labelSet.add(label);
      });
    });
    return Array.from(labelSet).map((label) => ({
      label,
      value: label,
    }));
  }, [campaigns]);

  // 更新函数
  const handleUpdateCampaign = async (
    id: string,
    field: string,
    value: unknown,
  ) => {
    // TODO: 实现更新促销功能
    void id;
    void field;
    void value;
  };

  return {
    ...searchList,
    campaigns,
    plans,
    total,
    gtmLabelOptions,
    handleUpdateCampaign,
  };
};

const [useCampaign, CampaignProvider] = createHookedContext(useHook);
export { useCampaign, CampaignProvider };
