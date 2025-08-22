"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import type { TtsModel, Voice } from "@/features/voice";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchDceVoiceSchema } from "./schema";

import type { SearchDceVoiceSchemaType } from "./schema";

interface HookProp {
  voices: Voice[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  ttsModels?: TtsModel[];
}

const useHook = ({
  voices,
  pageSize,
  pageIndex,
  sorting,
  total,
  ttsModels = [],
}: HookProp) => {
  const searchParams = useSearchParams();

  // 获取当前标签页
  const currentTab = searchParams.get("tab") || undefined;
  const [voice, setVoice] = useState<Voice | undefined>(undefined);
  const ttsModelOptions = useMemo(
    () =>
      ttsModels.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [ttsModels],
  );

  // 使用 useSearchList 管理查询逻辑
  const searchList = useSearchList<SearchDceVoiceSchemaType>({
    defaultValues: {
      name_like: "",
    },
    schema: searchDceVoiceSchema,
    pageSize,
    pageIndex,
    sorting,
    currentTab,
  });

  return {
    ...searchList,
    total,
    voices,
    ttsModelOptions,
    voice,
    setVoice,
  };
};

const [useVoice, VoiceProvider] = createHookedContext(useHook);
export { useVoice, VoiceProvider };
