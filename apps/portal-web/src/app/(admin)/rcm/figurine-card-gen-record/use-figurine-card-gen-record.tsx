"use client";

import { useMemo, useState } from "react";

import { Character } from "@/features/character";
import { FigurineCardGenRecord } from "@/features/figurine-card-gen-record";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import {
  searchFigurineCardGenRecordSchema,
  SearchFigurineCardGenRecordSchemaType,
} from "./schema";
interface HookProp {
  figurineCardGenRecords: FigurineCardGenRecord[];
  characters: Character[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  figurineCardGenRecords,
  characters,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {

  const [exportVisible, setExportVisible] = useState(false);
  const [exportData, setExportData] = useState<{
    id: string;
    createAt: string;
  } | null>(null);
  const searchList = useSearchList<SearchFigurineCardGenRecordSchemaType>({
    defaultValues: {
      characterId: "",
      description_like: "",
      createAt: {
        start: null,
        end: null,
      },
      updateAt: {
        start: null,
        end: null,
      },
    },
    schema: searchFigurineCardGenRecordSchema,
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

  return {
    ...searchList,
    figurineCardGenRecords,
    total,
    characterOptions,
    exportVisible,
    setExportVisible,
    setExportData,
    exportData,
  };
};

const [
  useFigurineCardGenRecord,
  FigurineCardGenRecordProvider,
] = createHookedContext(useHook);
export { FigurineCardGenRecordProvider, useFigurineCardGenRecord };

