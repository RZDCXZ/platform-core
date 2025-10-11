"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import type { Label } from "@/features/label";
import type { TtsModel, Voice } from "@/features/voice";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

import { updateVoiceAction } from "./action";
import { searchDceVoiceSchema } from "./schema";

import type { SearchDceVoiceSchemaType } from "./schema";

interface HookProp {
  voices: Voice[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  ttsModels?: TtsModel[];
  labels?: Label[];
}

const useHook = ({
  voices,
  pageSize,
  pageIndex,
  sorting,
  total,
  ttsModels = [],
  labels = [],
}: HookProp) => {
  const searchParams = useSearchParams();

  // 获取当前标签页
  const currentTab = searchParams.get("tab") || "base-info";
  const [voice, setVoice] = useState<Voice | undefined>(undefined);
  const [toBeDeleteVoice, setToBeDeleteVoice] = useState<Voice | undefined>();
  const [showShelfDrawer, setShowShelfDrawer] = useState(false);
  const [shelfVoice, setShelfVoice] = useState<Voice | undefined>();

  const toaster = useToast();
  const ttsModelOptions = useMemo(
    () =>
      ttsModels.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [ttsModels],
  );

  const labelOptions = useMemo(
    () =>
      labels.map((item) => ({
        label: item.name,
        value: item.id,
        color: item.color,
      })),
    [labels],
  );

  // 使用 useSearchList 管理查询逻辑
  const searchList = useSearchList<SearchDceVoiceSchemaType>({
    defaultValues: {
      name_like: "",
      labelIds: [],
    },
    schema: searchDceVoiceSchema,
    pageSize,
    pageIndex,
    sorting,
    currentTab,
  });

  const handleUpdateVoice = async (
    voiceId: string,
    columnId: string,
    value: unknown,
  ) => {
    try {
      const updatePayload =
        columnId === "ttsModelIdBackupId" && value === ""
          ? { [columnId]: null }
          : { [columnId]: value };
      const response = await updateVoiceAction(voiceId, updatePayload);
      if (response.success) {
        toaster.success("声音列表已更新");
      } else {
        toaster.error(response.message || "声音列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  const showDeleteConfirm = (voice?: Voice) => {
    setToBeDeleteVoice(voice);
  };

  const handleShowShelfDrawer = (open: boolean, voice?: Voice) => {
    setShelfVoice(voice);
    setShowShelfDrawer(open);
  };

  return {
    ...searchList,
    total,
    voices,
    ttsModelOptions,
    labelOptions,
    voice,
    setVoice,
    currentTab,
    handleUpdateVoice,
    showDeleteConfirm,
    handleShowShelfDrawer,
    toBeDeleteVoice,
    setToBeDeleteVoice,
    showShelfDrawer,
    setShowShelfDrawer,
    shelfVoice,
  };
};

const [useVoice, VoiceProvider] = createHookedContext(useHook);
export { useVoice, VoiceProvider };
