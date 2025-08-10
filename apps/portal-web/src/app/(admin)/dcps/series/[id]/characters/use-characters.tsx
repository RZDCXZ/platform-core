"use client";

import { useEffect, useMemo, useState } from "react";

import {
  setDisplayOrder,
} from "@/app/(admin)/dcps/series/[id]/characters/action";
import type { AccessPolicyListResult } from "@/features/access-policy";
import type { CharacterWithAccessPolicy, Tag } from "@/features/character";
import { ShelfStatus } from "@/features/common/shelf";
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

  const [showShelfDialog, setShowShelfDialog] = useState(false);

  const [characterInfo, setCharacterInfo] =
    useState<CharacterWithAccessPolicy>();
  const [showCharacterInfo, setShowCharacterInfo] = useState(false);

  const [operationType, setOperationType] = useState<ShelfStatus>();
  const [showBatchShelfDialog, setShowBatchShelfDialog] = useState(false);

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

  const showAccessPolicyOperation = (character?: CharacterWithAccessPolicy) => {
    if (character) {
      setCharacterInfo(character);
      const type = character.accessPolicy
        ? ShelfStatus.UNLIST
        : ShelfStatus.LIST;
      setOperationType(type);
      setShowShelfDialog(true);
    } else {
      setShowShelfDialog(false);
      setCharacterInfo(undefined);
      setOperationType(undefined)
    }
  };

  const resetSortList = () => {
    setSortList(accessPolicies);
  };

  const showAllAccessPolicyOperation = (operation?: ShelfStatus) => {
    setOperationType(operation);
    setShowBatchShelfDialog(true);
  };

  const closeBatchOperation = () => {
    setShowBatchShelfDialog(false);
    setOperationType(undefined);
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
    showAccessPolicyOperation,
    showAllAccessPolicyOperation,
    resetSortList,
    showSortCharacterModal,
    setShowSortCharacterModal,
    handleSetDisplayOrder,
    closeBatchOperation,
    operationType,
    setOperationType,
    showShelfDialog,
    setShowShelfDialog,
    showBatchShelfDialog,
    setShowBatchShelfDialog,
  };
};

const [useCharactersInSeries, CharactersInSeriesProvider] =
  createHookedContext(useHook);
export { CharactersInSeriesProvider, useCharactersInSeries };
