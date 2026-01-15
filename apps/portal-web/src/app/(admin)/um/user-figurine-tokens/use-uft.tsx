"use client";

import { useMemo } from "react";

import type { Character } from "@/features/character";
import type { Figurine } from "@/features/figurine";
import type { UserFigurineToken } from "@/features/user-figurine-tokens";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import {
  searchUftSchema,
  type SearchUftSchemaType,
} from "./schema";

interface HookProp {
  ufts: UserFigurineToken[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  characters: Character[];
  figurines: Figurine[];
}

const useHook = ({
  ufts,
  pageSize,
  pageIndex,
  sorting,
  total,
  characters,
  figurines,
}: HookProp) => {
  const searchList = useSearchList<SearchUftSchemaType>({
    defaultValues: {
      nickname: "",
      state: "",
      figurineId: "",
      characterId: "",
      owner: "",
      transferringTo: "",
      isTradable: "",
      transferringTo_exists: "",
      isInProtectionPeriod: "",
      startTransferAt: {
        start: null,
        end: null,
      },
      createAt: {
        start: null,
        end: null,
      },
    },
    schema: searchUftSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  const characterOptions = useMemo(
    () =>
      characters.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [characters],
  );

  const figurineOptions = useMemo(
    () =>
      figurines.map((item) => ({
        label: item.name || "",
        value: item.id,
      })),
    [figurines],
  );

  return {
    ...searchList,
    ufts,
    total,
    characterOptions,
    figurineOptions,
  };
};

const [useUft, UftProvider] = createHookedContext(useHook);
export { useUft, UftProvider };
