"use client";

import { useState } from "react";

import type { CharacterWithResourcePolicy } from "@/features/character";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import {
  searchCharacterSchema,
  type SearchCharacterSchemaType,
} from "./schema";

interface HookProp {
  characters: CharacterWithResourcePolicy[];
  scope: string;
  partnerId: string;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  characters,
  scope,
  partnerId,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const [characterInfo, setCharacterInfo] =
    useState<CharacterWithResourcePolicy>();
  const [showCharacterInfo, setShowCharacterInfo] = useState(false);

  const searchList = useSearchList<SearchCharacterSchemaType>({
    defaultValues: {
      id: "",
      name_like: "",
      tagIds: [],
      tunedLLMId: "",
      status: undefined,
    },
    schema: searchCharacterSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    scope,
    partnerId,
    characters,
    total,
    showCharacterInfo,
    setShowCharacterInfo,
    characterInfo,
    setCharacterInfo,
  };
};

const [useCharacters, CharactersProvider] = createHookedContext(useHook);
export { CharactersProvider, useCharacters };
