"use client";

import { useMemo } from "react";

import { Achievement } from "@/features/achievement";
import { AchievementType } from "@/features/achievement-type";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchAchievementSchema, SearchAchievementSchemaType } from "./schema";

interface HookProps {
  achievementTypes: AchievementType[];
  achievements: Achievement[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  achievementTypes,
  achievements,
  total,
  pageIndex,
  pageSize,
  sorting,
}: HookProps) => {
  const searchList = useSearchList<SearchAchievementSchemaType>({
    defaultValues: {
      name_like: "",
      id: "",
      achievementTypeId: "",
    },
    schema: searchAchievementSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  const achievementTypeOptions = useMemo(() => {
    return achievementTypes.map((item) => ({
      label: `${item.name} (${item.id})`,
      value: item.id,
      origin: item,
    }));
  }, [achievementTypes]);

  return {
    ...searchList,
    achievements,
    total,
    pageIndex,
    pageSize,
    sorting,
    achievementTypeOptions,
  };
};

const [useAchievementConfig, AchievementConfigProvider] =
  createHookedContext(useHook);
export { AchievementConfigProvider, useAchievementConfig };
