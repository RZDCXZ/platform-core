"use client";

import { useEffect, useMemo, useState } from "react";

import { setDisplayOrder } from "@/app/(admin)/dcps/series/[id]/characters/action";
import type { AccessPolicyListResult } from "@/features/access-policy";
import type { CharacterWithAccessPolicy } from "@/features/character";
import { Tag } from "@/features/tag";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list.tsx";

import {
  searchCharacterSchema,
  type SearchCharacterSchemaType,
} from "./schema";

interface HookProp {
  characters: CharacterWithAccessPolicy[];
  accessPolicies: AccessPolicyListResult[];
  tags: Tag[];
  seriesNo: string;
  seriesId: string;
  seriesName: string;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  characters,
  tags,
  seriesNo,
  seriesId,
  seriesName,
  pageSize,
  pageIndex,
  sorting,
  total,
  accessPolicies,
}: HookProp) => {
  const [characterInfo, setCharacterInfo] =
    useState<CharacterWithAccessPolicy>();
  const [showCharacterInfo, setShowCharacterInfo] = useState(false);

  const [showSortCharacterModal, setShowSortCharacterModal] = useState(false);
  const [sortList, setSortList] =
    useState<AccessPolicyListResult[]>(accessPolicies);
  useEffect(() => {
    setSortList(accessPolicies);
  }, [accessPolicies]);

  const tagsOptions = useMemo(
    () =>
      tags.map((tag) => ({
        label: tag.name,
        value: tag.id,
      })),
    [tags],
  );

  const resetSortList = () => {
    setSortList(accessPolicies);
  };

  const searchList = useSearchList<SearchCharacterSchemaType>({
    defaultValues: {
      id: "",
      name: "",
      tagIds: [],
      status: undefined,
    },
    schema: searchCharacterSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  const handleSetDisplayOrder = async () => {
    const ids = sortList.map((item) => item.id ?? "");
    await setDisplayOrder(ids, seriesNo);
    setShowSortCharacterModal(false);
  };

  return {
    ...searchList,
    seriesName,
    characters,
    seriesId,
    seriesNo,
    sortList,
    setSortList,
    tagsOptions,
    total,
    pageIndex,
    pageSize,
    sorting,
    setShowCharacterInfo,
    setCharacterInfo,
    showCharacterInfo,
    characterInfo,
    resetSortList,
    showSortCharacterModal,
    setShowSortCharacterModal,
    handleSetDisplayOrder,
  };
};

const [useCharactersInSeries, CharactersInSeriesProvider] =
  createHookedContext(useHook);
export { CharactersInSeriesProvider, useCharactersInSeries };
