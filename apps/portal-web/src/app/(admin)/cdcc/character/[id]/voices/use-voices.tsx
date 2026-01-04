"use client";

import { useEffect, useRef, useState } from "react";

import { type AccessPolicyListResult } from "@/features/access-policy";
import { type VoiceWithAccessPolicy } from "@/features/voice";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { setDisplayOrder } from "./action";
import { searchVoiceSchema } from "./schema";

import type { SearchVoiceSchemaType } from "./schema";

interface HookProp {
  voices: VoiceWithAccessPolicy[];
  characterId: string;
  characterName: string;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  accessPolicies: AccessPolicyListResult[];
}

const useHook = ({
  voices,
  characterId,
  characterName,
  pageSize,
  pageIndex,
  sorting,
  accessPolicies,
  total,
}: HookProp) => {
  const [voiceInfo, setVoiceInfo] = useState<VoiceWithAccessPolicy>();

  const voiceInfoRef = useRef<HTMLDialogElement>(null);

  const [showSortVoiceModal, setShowSortVoiceModal] = useState<boolean>(false);
  const [sortList, setSortList] =
    useState<AccessPolicyListResult[]>(accessPolicies);

  const [voiceDetail, setVoiceDetail] = useState<VoiceWithAccessPolicy | null>(
    null,
  );
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  useEffect(() => {
    setSortList(accessPolicies);
  }, [accessPolicies]);

  const showVoiceInfo = (voice: VoiceWithAccessPolicy) => {
    voiceInfoRef.current?.showModal();
    setVoiceInfo(voice);
  };

  const resetSortList = () => {
    setSortList(accessPolicies);
  };

  const handleSetDisplayOrder = async () => {
    const ids = sortList.map((item) => item.id ?? "");
    await setDisplayOrder(ids, characterId);
    setShowSortVoiceModal(false);
  };

  const searchList = useSearchList<SearchVoiceSchemaType>({
    defaultValues: {
      name: "",
      ttsModelId: "",
      status: undefined,
    },
    schema: searchVoiceSchema,
    pageSize,
    pageIndex,
    sorting,
  });
  const showVoiceDetail = (voice: VoiceWithAccessPolicy) => {
    setVoiceDetail(voice);
    setShowDetailDialog(true);
  };
  const hideVoiceDetail = () => {
    setVoiceDetail(null);
    setShowDetailDialog(false);
  };
  return {
    ...searchList,
    characterName,
    characterId,
    voices,
    total,
    pageIndex,
    pageSize,
    sorting,
    voiceInfoRef,
    showVoiceInfo,
    voiceInfo,
    sortList,
    setSortList,
    showSortVoiceModal,
    handleSetDisplayOrder,
    setShowSortVoiceModal,
    resetSortList,
    voiceDetail,
    showDetailDialog,
    showVoiceDetail,
    hideVoiceDetail,
  };
};

const [useVoice, VoiceProvider] = createHookedContext(useHook);
export { useVoice, VoiceProvider };
