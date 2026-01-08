"use client";

import { AchievementType } from "@/features/achievement-type";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import {
  searchAchievementTypeSchema,
  SearchAchievementTypeSchemaType,
} from "./schema";

interface HookProps {
  achievementTypes: AchievementType[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  achievementTypes,
  total,
  pageIndex,
  pageSize,
  sorting,
}: HookProps) => {
  const searchList = useSearchList<SearchAchievementTypeSchemaType>({
    defaultValues: {
      name_like: "",
      id: "",
    },
    schema: searchAchievementTypeSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    achievementTypes,
    total,
    pageIndex,
    pageSize,
    sorting,
  };
};

const [useAchievementType, AchievementTypeProvider] =
  createHookedContext(useHook);
export { AchievementTypeProvider, useAchievementType };

