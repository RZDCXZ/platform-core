"use client";

import { useEffect, useRef, useState } from "react";

import { type AccessPolicyListResult } from "@/features/access-policy";
import { ShelfStatus } from "@/features/common/shelf";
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

  const [operationType, setOperationType] = useState<ShelfStatus>();

  const [showShelfDialog, setShowShelfDialog] = useState(false);
  const [showBatchShelfDialog, setShowBatchShelfDialog] = useState(false);
  const [shelfVoice, setShelfVoice] = useState<VoiceWithAccessPolicy>();
  const [voiceDetail, setVoiceDetail] = useState<
    VoiceWithAccessPolicy | null
  >(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  useEffect(() => {
    setSortList(accessPolicies);
  }, [accessPolicies]);

  const showVoiceInfo = (voice: VoiceWithAccessPolicy) => {
    voiceInfoRef.current?.showModal();
    setVoiceInfo(voice);
  };

  const showAccessPolicyOperation = (voice?: VoiceWithAccessPolicy) => {
    if (voice) {
      setShelfVoice(voice);
      const type = voice.accessPolicy ? ShelfStatus.UNLIST : ShelfStatus.LIST;
      setOperationType(type);
      setShowShelfDialog(true);
    } else {
      setShowShelfDialog(false);
      setOperationType(undefined);
    }
  };

  const showAllAccessPolicyOperation = (operation: ShelfStatus) => {
    setOperationType(operation);
    setShowBatchShelfDialog(true);
  };

  const resetSortList = () => {
    setSortList(accessPolicies);
  };

  const handleSetDisplayOrder = async () => {
    const ids = sortList.map((item) => item.id ?? "");
    await setDisplayOrder(ids, characterId);
    setShowSortVoiceModal(false);
  };

  const closeBatchOperation = () => {
    setShowBatchShelfDialog(false);
    setOperationType(undefined);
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
    operationType,
    setOperationType,
    showShelfDialog,
    setShowShelfDialog,
    shelfVoice,
    setShelfVoice,
    showBatchShelfDialog,
    setShowBatchShelfDialog,
    showAccessPolicyOperation,
    showAllAccessPolicyOperation,
    closeBatchOperation,
    sortList,
    setSortList,
    showSortVoiceModal,
    handleSetDisplayOrder,
    setShowSortVoiceModal,
    resetSortList,
    voiceDetail,
    showDetailDialog,
    showVoiceDetail,
    hideVoiceDetail
  };
};

const [useVoice, VoiceProvider] = createHookedContext(useHook);
export { useVoice, VoiceProvider };
