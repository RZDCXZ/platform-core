"use client";

import type { TunedLLM } from "@/features/tuned-llm";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import {
  searchTunedLlmModelSchema,
  type SearchTunedLlmModelSchemaType,
} from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  tunedLlmModels: TunedLLM[];
}

const useHook = ({
  pageSize,
  pageIndex,
  sorting,
  total,
  tunedLlmModels,
}: HookProp) => {
  const searchList = useSearchList<SearchTunedLlmModelSchemaType>({
    defaultValues: {
      name_like: "",
      key: "",
      llm: "",
      id: "",
    },
    schema: searchTunedLlmModelSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    tunedLlmModels,
    total,
  };
};

const [useTunedLlmModel, TunedLlmModelProvider] = createHookedContext(useHook);
export { TunedLlmModelProvider, useTunedLlmModel };
