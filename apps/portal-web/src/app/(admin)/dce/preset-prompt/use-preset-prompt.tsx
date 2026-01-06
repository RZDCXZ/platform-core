"use client";

import { type PresetPrompt } from "@/features/preset-prompt";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import {
  searchPresetPromptSchema,
  SearchPresetPromptSchemaType,
} from "./schema";

interface HookProp {
  presetPrompts: PresetPrompt[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  presetPrompts,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const searchList = useSearchList<SearchPresetPromptSchemaType>({
    defaultValues: {
      title_like: "",
      id: "",
    },
    schema: searchPresetPromptSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    presetPrompts,
    total,
    pageSize,
    pageIndex,
    sorting,
  };
};

const [usePresetPrompt, PresetPromptProvider] = createHookedContext(useHook);
export { PresetPromptProvider, usePresetPrompt };
