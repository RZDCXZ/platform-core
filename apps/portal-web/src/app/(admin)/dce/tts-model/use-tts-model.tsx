"use client";

import type { TtsModel } from "@/features/tts-model";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchTtsModelSchema, type SearchTtsModelSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  ttsModels: TtsModel[];
}

const useHook = ({
  pageSize,
  pageIndex,
  sorting,
  total,
  ttsModels,
}: HookProp) => {
  const searchList = useSearchList<SearchTtsModelSchemaType>({
    defaultValues: {
      name_like: "",
      vendor: "",
      id: "",
    },
    schema: searchTtsModelSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    ttsModels,
    total,
  };
};

const [useTtsModel, TtsModelProvider] = createHookedContext(useHook);
export { TtsModelProvider, useTtsModel };
