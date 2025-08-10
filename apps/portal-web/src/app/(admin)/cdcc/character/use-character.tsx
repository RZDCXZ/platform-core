"use client";

import type { Character } from "@/features/character";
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

  return {
    ...searchList,
    characters,
    total,
  };
};

const [useCharacters, CharactersProvider] = createHookedContext(useHook);
export { useCharacters, CharactersProvider };
