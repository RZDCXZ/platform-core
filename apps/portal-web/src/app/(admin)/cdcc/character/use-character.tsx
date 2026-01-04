"use client";

import { useState } from "react";

import type {
  Character,
  CharacterWithAccessPolicy,
} from "@/features/character";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchCharacterSchema } from "./schema";

import type { SearchCharacterSchemaType } from "./schema";

interface HookProp {
  characters: Character[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  characters,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const [characterDetail, setCharacterDetail] = useState<Character | null>(
    null,
  );
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const searchList = useSearchList<SearchCharacterSchemaType>({
    defaultValues: {
      name_like: "",
      id: "",
      series: "",
      gender: "",
      tagIds: [],
      designerName: "",
      animatorName: "",
      albumIds: [],
      chatThemeIds: [],
      chatTopicIds: [],
      voiceIds: [],
    },
    schema: searchCharacterSchema,
    pageSize,
    pageIndex,
    sorting,
  });
  const showCharacterDetail = (character: CharacterWithAccessPolicy) => {
    setCharacterDetail(character);
    setShowDetailDialog(true);
  };
  const hideCharacterDetail = () => {
    setCharacterDetail(null);
    setShowDetailDialog(false);
  };
  return {
    ...searchList,
    characters,
    total,
    showCharacterDetail,
    hideCharacterDetail,
    characterDetail,
    showDetailDialog,
  };
};

const [useCharacters, CharactersProvider] = createHookedContext(useHook);
export { useCharacters, CharactersProvider };
