"use client";

import { useMemo, useState } from "react";

import { type Campaign } from "@/features/campaign";
import { type Plan } from "@/features/plan";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchCampaignSchema, type SearchCampaignSchemaType } from "./schema";

interface HookProp {
  campaigns: Campaign[];
  labels: string[];
  plans: Plan[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  campaigns,
  plans,
  labels,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  // 创建模态框状态
  const [showCreateModal, setShowCreateModal] = useState(false);

  const searchList = useSearchList<SearchCampaignSchemaType>({
    defaultValues: {
      name: "",
      planId: "",
      gtmLabels: [],
    },
    schema: searchCampaignSchema,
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
    campaigns,
    total,
    gtmLabelOptions,
    showCreateModal,
    setShowCreateModal,
    planOptions,
    labels,
  };
};

const [useCampaign, CampaignProvider] = createHookedContext(useHook);
export { useCampaign, CampaignProvider };
