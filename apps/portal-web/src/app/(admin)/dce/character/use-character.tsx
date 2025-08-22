"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { type Character, type Tag, type TunedLLM } from "@/features/character";
import type { Voice } from "@/features/voice";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchDceCharacterSchema } from "./schema";

import type { SearchDceCharacterSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  voices?: Voice[];
  tags?: Tag[];
  tunedLlms?: TunedLLM[];
  characters: Character[];
}

const useHook = ({
  pageIndex,
  pageSize,
  sorting,
  total,
  voices = [],
  tags = [],
  tunedLlms = [],
  characters,
}: HookProp) => {
  const searchParams = useSearchParams();

  // 获取当前标签页
  const currentTab = searchParams.get("tab") || undefined;
  const [character, setCharacter] = useState<Character | undefined>(undefined);
  const [openDrawer, setOpenDrawer] = useState<string | false>(false);

  const voiceOptions = useMemo(
    () =>
      voices.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [voices],
  );

  const tagOptions = useMemo(
    () =>
      tags.map((item) => ({
        label: item.name,
        value: item.id,
        color: item.color,
      })),
    [tags],
  );

  const tunedLlmOptions = useMemo(
    () =>
      tunedLlms.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [tunedLlms],
  );

  // 使用 useSearchList 管理查询逻辑
  const searchList = useSearchList<SearchDceCharacterSchemaType>({
    defaultValues: {
      voiceId: "",
      tunedLLMId: "",
      gender: "",
      tagIds: [],
      name_like: "",
    },
    schema: searchDceCharacterSchema,
    pageSize,
    pageIndex,
    sorting,
    currentTab,
  });

  return {
    ...searchList,
    total,
    voiceOptions,
    tagOptions,
    tunedLlmOptions,
    characters,
    character,
    setCharacter,
    openDrawer,
    setOpenDrawer,
  };
};

const [useCharacter, CharacterProvider] = createHookedContext(useHook);
export { CharacterProvider, useCharacter };
