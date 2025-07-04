"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import dayjs from "@repo/ts-utils/dayjs";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import type { SortingState } from "@/components/data-table";
import { type TableInstaceProps } from "@/components/data-table/data-table";
import { useAuthContext } from "@/contexts/auth";
import { type AccessPolicyListResult } from "@/features/access-policy";
import { type TtsModel, type VoiceWithAccessPolicy } from "@/features/voice";
import {
  generateQueryString,
  parseAndSetFormValues,
  sortingStateToString,
} from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { permissions, checkPermission } from "@/lib/route";

import { setAccessPolicyInVoices, setDisplayOrder } from "./action";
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
  ttsModels: TtsModel[];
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
  ttsModels,
}: HookProp) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [voiceInfo, setVoiceInfo] = useState<VoiceWithAccessPolicy>();
  const [showAccessPolicyOptionModal, setShowAccessPolicyOptionModal] =
    useState<boolean>(false);
  const voiceInfoRef = useRef<HTMLDialogElement>(null);
  const [showAllAccessPolicyOptionModal, setShowAllAccessPolicyOptionModal] =
    useState<boolean>(false);
  const [showBatchProgressModal, setShowBatchProgressModal] = useState(false);

  const [amount, setAmount] = useState(0);
  const [showSortVoiceModal, setShowSortVoiceModal] = useState<boolean>(false);
  const [sortList, setSortList] =
    useState<AccessPolicyListResult[]>(accessPolicies);
  const [isAllListed, setIsAllListed] = useState<boolean>(false);
  const [isAllUnlisted, setIsAllUnlisted] = useState<boolean>(false);

  const [listedCount, setListedCount] = useState<number>(0);
  const [canPublish, setCanPublish] = useState<boolean>(false);

  useEffect(() => {
    const listed = voices.filter((char) => char.accessPolicy).length;
    const unlisted = voices.filter((char) => !char.accessPolicy).length;
    setListedCount(listed);
    setIsAllListed(listed === voices.length || !voices.length);
    setIsAllUnlisted(unlisted === voices.length || !voices.length);
  }, [voices]);
  useEffect(() => {
    setSortList(accessPolicies);
  }, [accessPolicies]);
  const {
    state: { user },
  } = useAuthContext();
  useEffect(() => {
    const requiredPermissions = [permissions.cdcc.publish];
    const userRoles = user?.permissions ?? [];
    const hasPermission = checkPermission({
      requiredPermissions,
      userPermissions: userRoles,
    });
    setCanPublish(hasPermission);
  }, [user]);
  const tableInstance = useRef<TableInstaceProps<VoiceWithAccessPolicy>>(null);

  const [batchOperationType, setBatchOperationType] = useState<
    "put" | "remove" | undefined
  >(undefined);
  const ttsModelsOptions = useMemo(
    () =>
      ttsModels.map((tag) => ({
        label: tag.name,
        value: tag.id,
      })),
    [ttsModels],
  );
  const showVoiceInfo = (voice: VoiceWithAccessPolicy) => {
    voiceInfoRef.current?.showModal();
    setVoiceInfo(voice);
  };

  const showAccessPolicyOperation = (voice?: VoiceWithAccessPolicy) => {
    if (!canPublish) {
      return;
    }
    if (voice) {
      setVoiceInfo(voice);
      setShowAccessPolicyOptionModal(true);
    } else {
      setVoiceInfo(undefined);
      setShowAccessPolicyOptionModal(false);
    }
  };

  const resetSortList = () => {
    setSortList(accessPolicies);
  };

  const showAllAccessPolicyOperation = (operation?: "put" | "remove") => {
    if (operation) {
      setAmount(tableInstance.current?.table.getRowModel().rows.length ?? 0);
      setBatchOperationType(operation);
      setShowAllAccessPolicyOptionModal(true);
    } else {
      setAmount(0);
      setBatchOperationType(undefined);
      setShowAllAccessPolicyOptionModal(false);
    }
  };

  const handleSetPolicy = async () => {
    if (!voiceInfo) {
      return;
    }
    await setAccessPolicyInVoices(voiceInfo, characterId);
    showAccessPolicyOperation();
  };

  const handleSetDisplayOrder = async () => {
    const ids = sortList.map((item) => item.id ?? "");
    await setDisplayOrder(ids, characterId);
    setShowSortVoiceModal(false);
  };

  const handleSetAllPolicies = () => {
    setShowAllAccessPolicyOptionModal(false);
    setShowBatchProgressModal(true);
  };

  const executeBatchOperation = () => {
    const currentPageData = tableInstance.current
      ? tableInstance.current.table
          .getRowModel()
          .rows.map((row) => row.original)
      : [];

    if (!currentPageData.length || !batchOperationType) {
      return { items: [], processItem: async () => {} };
    }

    const voicesToProcess =
      batchOperationType === "put"
        ? currentPageData.filter((voice) => !voice.accessPolicy)
        : currentPageData.filter((voice) => voice.accessPolicy);

    // 固定基准时间，确保批量操作中的时间戳稳定
    const baseTime = dayjs().unix();

    return {
      items: voicesToProcess,
      processItem: async (item: unknown, index: number) => {
        const voice = item as VoiceWithAccessPolicy;
        // 传递计算好的 displayOrder，排序在前的更大
        await setAccessPolicyInVoices(
          voice,
          characterId,
          baseTime - index / 1000,
        );
      },
    };
  };

  const closeBatchOperation = () => {
    setShowBatchProgressModal(false);
    setBatchOperationType(undefined);
    setAmount(0);
  };

  const cancelBatchOperation = () => {
    setBatchOperationType(undefined);
    setShowAllAccessPolicyOptionModal(false);
  };

  const statusOptions = [
    {
      label: "已上架",
      value: "put",
    },
    {
      label: "已下架",
      value: "remove",
    },
  ];

  const filterForm = useForm<SearchVoiceSchemaType>({
    resolver: zodResolver(searchVoiceSchema),
    defaultValues: {
      name: "",
      ttsModelId: "",
      status: undefined,
    },
  });

  const { handleSubmit, reset, setValue, getValues } = filterForm;

  useEffect(() => {
    parseAndSetFormValues<SearchVoiceSchemaType>(
      searchParams,
      setValue,
      getValues,
    );
  }, [searchParams, setValue, getValues]);

  const handleSearch = handleSubmit((data) => {
    const queryString = generateQueryString({
      ...data,
      pageIndex: 0,
      pageSize,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  });
  const handlePageChange = (index: number, size: number) => {
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: index,
      pageSize: size,
      sort: sorting,
    });
    router.push(`?${queryString}`);
  };

  const handleSortChange = (sortingState: SortingState) => {
    const queryString = generateQueryString({
      ...getValues(),
      pageIndex: 0,
      pageSize,
      sort: sortingStateToString(sortingState),
    });
    router.push(`?${queryString}`);
  };

  return {
    characterName,
    voices,
    statusOptions,
    reset,
    handleSearch,
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
    voiceInfoRef,
    showVoiceInfo,
    voiceInfo,
    showAccessPolicyOptionModal,
    showAccessPolicyOperation,
    handleSetPolicy,
    handleSetAllPolicies,
    showAllAccessPolicyOperation,
    showAllAccessPolicyOptionModal,
    batchOperationType,
    tableInstance,
    amount,
    isAllListed,
    isAllUnlisted,
    canPublish,
    filterForm,
    showBatchProgressModal,
    closeBatchOperation,
    cancelBatchOperation,
    ttsModelsOptions,
    executeBatchOperation,
    sortList,
    setSortList,
    showSortVoiceModal,
    handleSetDisplayOrder,
    setShowSortVoiceModal,
    listedCount,
    resetSortList,
  };
};

const [useVoice, VoiceProvider] = createHookedContext(useHook);
export { VoiceProvider, useVoice };
